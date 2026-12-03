<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/reservation-mailer.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function respond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'error' => 'Use POST to cancel a reservation.'], 405);
}
if (($_SESSION['role'] ?? '') !== 'customer' || (int)($_SESSION['user_id'] ?? 0) < 1) {
    respond(['success' => false, 'error' => 'Sign in to cancel a reservation.'], 401);
}
if (!verifyCsrfToken((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
    respond(['success' => false, 'error' => 'This request has expired. Reload your reservations and try again.'], 403);
}

$input = json_decode((string)file_get_contents('php://input'), true);
$reservationId = is_array($input) ? filter_var($input['reservationId'] ?? null, FILTER_VALIDATE_INT) : false;
if ($reservationId === false || $reservationId < 1) {
    respond(['success' => false, 'error' => 'Choose a valid reservation to cancel.'], 400);
}

$customerId = (int)$_SESSION['user_id'];
$timezone = new DateTimeZone('Asia/Manila');
$now = new DateTimeImmutable('now', $timezone);
$nowString = $now->format('Y-m-d H:i:s');

try {
    $conn = getDB();
    $conn->begin_transaction();

    $reservationStmt = $conn->prepare('SELECT reservation_date, start_time, status FROM reservations WHERE reservation_id = ? AND cust_id = ? FOR UPDATE');
    $reservationStmt->bind_param('ii', $reservationId, $customerId);
    $reservationStmt->execute();
    $reservation = $reservationStmt->get_result()->fetch_assoc();
    if (!$reservation) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'This reservation could not be found.'], 404);
    }

    if (strtolower((string)$reservation['status']) !== 'confirmed') {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'Only confirmed reservations can be cancelled.'], 409);
    }

    $reservationStart = DateTimeImmutable::createFromFormat(
        '!Y-m-d H:i:s',
        (string)$reservation['reservation_date'] . ' ' . (string)$reservation['start_time'],
        $timezone
    );
    $refundEligible = $reservationStart !== false
        && ($reservationStart->getTimestamp() - $now->getTimestamp()) >= 86400;

    $paymentStmt = $conn->prepare('SELECT payment_id, paid_amount FROM reservations_payment WHERE reservation_id = ? FOR UPDATE');
    $paymentStmt->bind_param('i', $reservationId);
    $paymentStmt->execute();
    $paymentRows = $paymentStmt->get_result();
    $payment = false;
    $paidCents = 0;
    while ($paymentRow = $paymentRows->fetch_assoc()) {
        $payment = true;
        $paidCents += (int)round((float)$paymentRow['paid_amount'] * 100);
    }
    $refundCheckStmt = $conn->prepare('SELECT refund_id, refund_amount FROM reservations_refund WHERE reservation_id = ? FOR UPDATE');
    $refundCheckStmt->bind_param('i', $reservationId);
    $refundCheckStmt->execute();
    $refundRows = $refundCheckStmt->get_result();
    while ($refundRow = $refundRows->fetch_assoc()) {
        $paidCents -= (int)round((float)$refundRow['refund_amount'] * 100);
    }
    $paidCents = max(0, $paidCents);

    $refundAmountCents = 0;
    if ($payment && $refundEligible && $paidCents > 0) {
        $refundAmount = number_format($paidCents / 100, 2, '.', '');
        $refundStmt = $conn->prepare('INSERT INTO reservations_refund (reservation_id, refund_datetime, refund_amount) VALUES (?, ?, ?)');
        $refundStmt->bind_param('iss', $reservationId, $nowString, $refundAmount);
        $refundStmt->execute();
        $refundAmountCents = $paidCents;
    }

    $cancelStmt = $conn->prepare("UPDATE reservations SET status = 'cancelled', cancelled_datetime = ?, updated_datetime = ? WHERE reservation_id = ? AND cust_id = ? AND status = 'confirmed'");
    $cancelStmt->bind_param('ssii', $nowString, $nowString, $reservationId, $customerId);
    $cancelStmt->execute();
    if ($cancelStmt->affected_rows !== 1) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'This reservation could not be cancelled. Reload and try again.'], 409);
    }
    $conn->commit();
    $conn->close();
    $emailWarning = false;
    $refundEmailSent = null;
    try {
        $emailConn = getDB();
        $emailRecord = getReservationEmailRecord($emailConn, $reservationId);
        $emailConn->close();
        if (!$emailRecord) throw new RuntimeException('Cancelled reservation email details could not be loaded.');
        sendReservationCancelledEmail((string)$emailRecord['email'], $emailRecord['details']);
    } catch (Throwable $emailException) {
        if (isset($emailConn) && $emailConn instanceof mysqli) $emailConn->close();
        error_log(sprintf('Customer-cancelled reservation %d email failed: %s', $reservationId, $emailException->getMessage()));
        $emailWarning = true;
    }
    if ($refundAmountCents > 0) {
        try {
            $refundEmailConn = getDB();
            $refundEmailRecord = getReservationEmailRecord($refundEmailConn, $reservationId);
            $refundEmailConn->close();
            if (!$refundEmailRecord) throw new RuntimeException('Cancelled reservation refund email details could not be loaded.');
            $refundEmailDetails = $refundEmailRecord['details'];
            $refundDate = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $nowString, $timezone);
            $refundEmailDetails['refund_datetime'] = $refundDate ? $refundDate->format('F j, Y g:i A') : $nowString;
            $refundEmailDetails['refund_amount'] = '₱' . number_format($refundAmountCents / 100, 2);
            $refundEmailSent = sendReservationEmailWithRetry(
                'refund',
                $reservationId,
                static fn() => sendReservationRefundEmail((string)$refundEmailRecord['email'], $refundEmailDetails)
            );
            if (!$refundEmailSent) {
                $emailWarning = true;
            }
        } catch (Throwable $emailException) {
            if (isset($refundEmailConn) && $refundEmailConn instanceof mysqli) $refundEmailConn->close();
            error_log(sprintf('Customer-cancelled reservation %d refund email failed: %s', $reservationId, $emailException->getMessage()));
            $refundEmailSent = false;
            $emailWarning = true;
        }
    }
    respond(['success' => true, 'emailWarning' => $emailWarning, 'refundEmailSent' => $refundEmailSent]);
} catch (Throwable $exception) {
    if (isset($conn) && $conn instanceof mysqli) {
        try { $conn->rollback(); } catch (Throwable $ignored) {}
        $conn->close();
    }
    error_log('Customer reservation cancellation failed: ' . $exception->getMessage());
    respond(['success' => false, 'error' => 'The reservation could not be cancelled. Please try again.'], 500);
}
