<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/reservation-lifecycle.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function respond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(['success' => false, 'error' => 'Use GET to load reservations.'], 405);
}

if (($_SESSION['role'] ?? '') !== 'customer' || (int)($_SESSION['user_id'] ?? 0) < 1) {
    respond(['success' => false, 'error' => 'Sign in to view reservations for your account.'], 401);
}

$customerId = (int)$_SESSION['user_id'];

try {
    $conn = getDB();
    refreshReservationStatuses($conn);
    $reservationStmt = $conn->prepare("SELECT r.reservation_id, r.table_id, r.reservation_date, r.start_time, r.end_time, r.guests_num, r.status, t.table_code, tt.table_type_name, GREATEST(COALESCE(payments.total_paid, 0) - COALESCE(refunds.refund_amount, 0), 0) AS paid_amount, COALESCE(refunds.refund_count, 0) AS refund_count, COALESCE(refunds.refund_amount, 0) AS refund_amount FROM reservations r JOIN `tables` t ON t.table_id = r.table_id JOIN table_types tt ON tt.table_type_id = t.table_type_id LEFT JOIN (SELECT reservation_id, SUM(paid_amount) AS total_paid FROM reservations_payment GROUP BY reservation_id) payments ON payments.reservation_id = r.reservation_id LEFT JOIN (SELECT reservation_id, COUNT(*) AS refund_count, SUM(refund_amount) AS refund_amount FROM reservations_refund GROUP BY reservation_id) refunds ON refunds.reservation_id = r.reservation_id WHERE r.cust_id = ? ORDER BY r.reservation_date DESC, r.start_time DESC, r.reservation_id DESC");
    $reservationStmt->bind_param('i', $customerId);
    $reservationStmt->execute();
    $reservationResult = $reservationStmt->get_result();
    $reservations = [];
    $bookingTimezone = new DateTimeZone('Asia/Manila');
    $now = new DateTimeImmutable('now', $bookingTimezone);
    $tomorrow = $now->setTime(0, 0)->modify('+1 day')->format('Y-m-d');
    while ($row = $reservationResult->fetch_assoc()) {
        $id = (int)$row['reservation_id'];
        $reservationStart = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', (string)$row['reservation_date'] . ' ' . (string)$row['start_time'], $bookingTimezone);
        if (!$reservationStart) {
            $reservationStart = new DateTimeImmutable('now', $bookingTimezone);
        }
        $canCancel = strtolower((string)$row['status']) === 'confirmed'
            && ($reservationStart->getTimestamp() - $now->getTimestamp()) > 86400;
        $canEdit = strtolower((string)$row['status']) === 'confirmed'
            && (string)$row['reservation_date'] !== $tomorrow;
        $reservations[$id] = [
            'id' => $id,
            'reference' => sprintf('VR-%02d-%s-%d', (int)$row['table_id'], date('md', strtotime((string)$row['reservation_date'])), $id),
            'date' => (string)$row['reservation_date'],
            'start' => (string)$row['start_time'],
            'end' => (string)$row['end_time'],
            'guests' => (int)$row['guests_num'],
            'status' => (string)$row['status'],
            'table' => (string)$row['table_code'],
            'tableType' => (string)$row['table_type_name'],
            'paidAmount' => (float)$row['paid_amount'],
            'refundCount' => (int)$row['refund_count'],
            'refundAmount' => (float)$row['refund_amount'],
            'canCancel' => $canCancel,
            'canEdit' => $canEdit,
            'items' => [],
        ];
    }

    if ($reservations) {
        $itemsStmt = $conn->prepare("SELECT r.reservation_id, mi.item_name, oi.quantity FROM reservations r JOIN orders o ON o.reservation_id = r.reservation_id JOIN order_items oi ON oi.order_id = o.order_id JOIN menu_items mi ON mi.menu_item_id = oi.menu_item_id WHERE r.cust_id = ? AND o.is_preorder = 1 AND o.status <> 'cancelled' ORDER BY r.reservation_date DESC, r.reservation_id DESC, oi.order_item_id");
        $itemsStmt->bind_param('i', $customerId);
        $itemsStmt->execute();
        $itemsResult = $itemsStmt->get_result();
        while ($item = $itemsResult->fetch_assoc()) {
            $reservationId = (int)$item['reservation_id'];
            if (isset($reservations[$reservationId])) {
                $reservations[$reservationId]['items'][] = [
                    'name' => (string)$item['item_name'],
                    'quantity' => (int)$item['quantity'],
                ];
            }
        }
    }

    $conn->close();
    respond(['success' => true, 'csrfToken' => csrfToken(), 'reservations' => array_values($reservations)]);
} catch (Throwable $exception) {
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    respond(['success' => false, 'error' => 'Your reservations could not be loaded. Please try again.'], 500);
}
