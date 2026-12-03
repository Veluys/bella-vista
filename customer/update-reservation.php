<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/reservation-lifecycle.php';
require_once __DIR__ . '/../includes/reservation-mailer.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function releaseReservationEmailLock(): void
{
    global $reservationEmailLockConnection, $reservationEmailLockName;
    if ($reservationEmailLockConnection instanceof mysqli && $reservationEmailLockName !== '') {
        try {
            $releaseStmt = $reservationEmailLockConnection->prepare('SELECT RELEASE_LOCK(?)');
            $releaseStmt->bind_param('s', $reservationEmailLockName);
            $releaseStmt->execute();
        } catch (Throwable $ignored) {
        }
        $reservationEmailLockConnection = null;
        $reservationEmailLockName = '';
    }
}

function respond(array $payload, int $status = 200): never
{
    releaseReservationEmailLock();
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['success' => false, 'error' => 'Use POST to update a reservation.'], 405);
}
if (($_SESSION['role'] ?? '') !== 'customer' || (int)($_SESSION['user_id'] ?? 0) < 1) {
    respond(['success' => false, 'error' => 'Sign in to edit a reservation.'], 401);
}
if (!verifyCsrfToken((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
    respond(['success' => false, 'error' => 'This request has expired. Reload the reservation page and try again.'], 403);
}

$input = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($input)) respond(['success' => false, 'error' => 'Reservation details are missing.'], 400);

$reservationId = filter_var($input['reservationId'] ?? null, FILTER_VALIDATE_INT);
$tableId = filter_var($input['tableId'] ?? null, FILTER_VALIDATE_INT);
$guests = filter_var($input['guests'] ?? null, FILTER_VALIDATE_INT);
$date = (string)($input['date'] ?? '');
$start = (string)($input['start'] ?? '');
$notes = trim((string)($input['notes'] ?? ''));
$paymentOption = (string)($input['payment'] ?? '');
$items = $input['items'] ?? null;
$validStarts = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
$timezone = new DateTimeZone('Asia/Manila');
$parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date, $timezone);
$dateErrors = DateTimeImmutable::getLastErrors();
$today = new DateTimeImmutable('today', $timezone);
$tomorrow = $today->modify('+1 day');
$lastBookableDate = $today->modify('+1 month');

if ($reservationId === false || $reservationId < 1 || $tableId === false || $tableId < 1
    || $guests === false || $guests < 1 || $guests > 20 || strlen($notes) > 65535
    || !$parsedDate || ($dateErrors && ($dateErrors['warning_count'] || $dateErrors['error_count']))
    || $parsedDate->format('Y-m-d') !== $date || $parsedDate < $tomorrow || $parsedDate > $lastBookableDate
    || $parsedDate->format('N') === '1' || !in_array($start, $validStarts, true)
    || $paymentOption !== 'full' || !is_array($items)) {
    respond(['success' => false, 'error' => 'Check the reservation details and try again.'], 400);
}

$customerId = (int)$_SESSION['user_id'];
$startSql = $start . ':00';
$endSql = DateTimeImmutable::createFromFormat('!H:i', $start, $timezone)->modify('+2 hours')->format('H:i:s');
$nowString = (new DateTimeImmutable('now', $timezone))->format('Y-m-d H:i:s');

try {
    $conn = getDB();
    refreshReservationStatuses($conn);
    $conn->begin_transaction();

    $currentStmt = $conn->prepare('SELECT reservation_date, status FROM reservations WHERE reservation_id = ? AND cust_id = ? FOR UPDATE');
    $currentStmt->bind_param('ii', $reservationId, $customerId);
    $currentStmt->execute();
    $current = $currentStmt->get_result()->fetch_assoc();
    if (!$current || strtolower((string)$current['status']) !== 'confirmed'
        || (string)$current['reservation_date'] === $tomorrow->format('Y-m-d')) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'This reservation is no longer eligible for editing.'], 409);
    }

    $emailStmt = $conn->prepare('SELECT email FROM customers WHERE cust_id = ? LIMIT 1');
    $emailStmt->bind_param('i', $customerId);
    $emailStmt->execute();
    $customerEmail = (string)($emailStmt->get_result()->fetch_assoc()['email'] ?? '');
    if ($customerEmail === '') throw new RuntimeException('Customer account could not be found.');

    $emailLockName = 'reservation_email_' . substr(hash('sha256', strtolower(trim($customerEmail))), 0, 46);
    $lockStmt = $conn->prepare('SELECT GET_LOCK(?, 5) AS acquired');
    $lockStmt->bind_param('s', $emailLockName);
    $lockStmt->execute();
    if ((int)($lockStmt->get_result()->fetch_assoc()['acquired'] ?? 0) !== 1) {
        throw new RuntimeException('We could not verify your reservation limit. Please try again.');
    }
    $reservationEmailLockConnection = $conn;
    $reservationEmailLockName = $emailLockName;

    $dailyBookingStmt = $conn->prepare("SELECT r.reservation_id FROM reservations r JOIN customers c ON c.cust_id = r.cust_id WHERE LOWER(c.email) = LOWER(?) AND r.reservation_date = ? AND r.reservation_id <> ? AND r.status IN ('confirmed', 'ongoing') LIMIT 1 FOR UPDATE");
    $dailyBookingStmt->bind_param('ssi', $customerEmail, $date, $reservationId);
    $dailyBookingStmt->execute();
    if ($dailyBookingStmt->get_result()->num_rows > 0) {
        $conn->rollback();
        respond(['success' => false, 'error' => 'You already have a confirmed reservation for this date. Please choose another day.'], 409);
    }

    $tableStmt = $conn->prepare('SELECT t.table_id, t.table_code, t.is_archived, tt.table_type_name, tt.max_capacity, tt.reservation_fee FROM `tables` t JOIN table_types tt ON tt.table_type_id = t.table_type_id WHERE t.table_id = ? FOR UPDATE');
    $tableStmt->bind_param('i', $tableId);
    $tableStmt->execute();
    $table = $tableStmt->get_result()->fetch_assoc();
    if (!$table || (bool)$table['is_archived'] || $guests > (int)$table['max_capacity']) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'Choose an active room or table that fits your guest count.'], 409);
    }

    $overlapStmt = $conn->prepare("SELECT reservation_id FROM reservations WHERE table_id = ? AND reservation_date = ? AND reservation_id <> ? AND status NOT IN ('cancelled', 'no-show') AND start_time < ? AND end_time > ? LIMIT 1");
    $overlapStmt->bind_param('isiss', $tableId, $date, $reservationId, $endSql, $startSql);
    $overlapStmt->execute();
    if ($overlapStmt->get_result()->num_rows > 0) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'That room or table is already reserved for the selected date and time. Choose another combination.'], 409);
    }

    $orderStmt = $conn->prepare("SELECT order_id, status FROM orders WHERE reservation_id = ? AND is_preorder = 1 AND status <> 'cancelled' ORDER BY order_id DESC LIMIT 1 FOR UPDATE");
    $orderStmt->bind_param('i', $reservationId);
    $orderStmt->execute();
    $order = $orderStmt->get_result()->fetch_assoc();
    $orderId = $order ? (int)$order['order_id'] : 0;
    $existingItems = [];
    $existingPrices = [];
    $orderPaid = 0.0;
    if ($orderId > 0) {
        $existingItemStmt = $conn->prepare('SELECT menu_item_id, quantity, price FROM order_items WHERE order_id = ? FOR UPDATE');
        $existingItemStmt->bind_param('i', $orderId);
        $existingItemStmt->execute();
        $existingItemResult = $existingItemStmt->get_result();
        while ($item = $existingItemResult->fetch_assoc()) {
            $itemId = (int)$item['menu_item_id'];
            $existingItems[$itemId] = (int)$item['quantity'];
            $existingPrices[$itemId] = (int)round((float)$item['price'] * 100);
        }
        $orderPaymentStmt = $conn->prepare('SELECT paid_amount FROM order_payment WHERE order_id = ? LIMIT 1 FOR UPDATE');
        $orderPaymentStmt->bind_param('i', $orderId);
        $orderPaymentStmt->execute();
        $orderPaid = (float)($orderPaymentStmt->get_result()->fetch_assoc()['paid_amount'] ?? 0);
    }

    $requestedItems = [];
    foreach ($items as $item) {
        if (!is_array($item)) throw new RuntimeException('A preorder item is invalid.');
        $itemId = filter_var($item['id'] ?? null, FILTER_VALIDATE_INT);
        $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
        if ($itemId === false || $itemId < 1 || $quantity === false || $quantity < 1 || $quantity > 99) {
            throw new RuntimeException('A preorder item is invalid.');
        }
        $requestedItems[$itemId] = ($requestedItems[$itemId] ?? 0) + $quantity;
        if ($requestedItems[$itemId] > 99) throw new RuntimeException('A preorder item quantity is too large.');
    }
    ksort($existingItems, SORT_NUMERIC);
    ksort($requestedItems, SORT_NUMERIC);
    $preorderUnchanged = $existingItems === $requestedItems;
    if ($order && (!$preorderUnchanged && ((string)$order['status'] !== 'pending' || $orderPaid > 0))) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'This preorder can no longer be changed.'], 409);
    }

    $pricedItems = [];
    $preorderCents = 0;
    foreach ($requestedItems as $itemId => $quantity) {
        if (isset($existingPrices[$itemId])) {
            $priceCents = $existingPrices[$itemId];
        } else {
            $menuStmt = $conn->prepare('SELECT price, is_available, is_archived FROM menu_items WHERE menu_item_id = ? LIMIT 1');
            $menuStmt->bind_param('i', $itemId);
            $menuStmt->execute();
            $menuItem = $menuStmt->get_result()->fetch_assoc();
            if (!$menuItem || !(bool)$menuItem['is_available'] || (bool)$menuItem['is_archived']) {
                throw new RuntimeException('A selected preorder dish is no longer available. Remove it or choose another dish.');
            }
            $priceCents = (int)round((float)$menuItem['price'] * 100);
        }
        if ($priceCents < 1) throw new RuntimeException('A selected preorder dish has an invalid price.');
        $pricedItems[] = ['id' => (int)$itemId, 'quantity' => (int)$quantity, 'price' => number_format($priceCents / 100, 2, '.', '')];
        $preorderCents += $priceCents * $quantity;
    }

    $feeCents = (int)round((float)$table['reservation_fee'] * 100);
    $vipSurchargeCents = strtolower((string)$table['table_type_name']) === 'vip' ? max(0, $guests - 15) * 30000 : 0;
    $currentBillCents = $feeCents + $vipSurchargeCents;
    $targetPaidCents = $currentBillCents;

    $paymentStmt = $conn->prepare('SELECT payment_id, paid_amount FROM reservations_payment WHERE reservation_id = ? FOR UPDATE');
    $paymentStmt->bind_param('i', $reservationId);
    $paymentStmt->execute();
    $paymentRows = $paymentStmt->get_result();
    $previouslyPaidCents = 0;
    while ($paymentRow = $paymentRows->fetch_assoc()) {
        $previouslyPaidCents += (int)round((float)$paymentRow['paid_amount'] * 100);
    }
    $existingRefundStmt = $conn->prepare('SELECT refund_id, refund_amount FROM reservations_refund WHERE reservation_id = ? FOR UPDATE');
    $existingRefundStmt->bind_param('i', $reservationId);
    $existingRefundStmt->execute();
    $refundRows = $existingRefundStmt->get_result();
    while ($refundRow = $refundRows->fetch_assoc()) {
        $previouslyPaidCents -= (int)round((float)$refundRow['refund_amount'] * 100);
    }
    $previouslyPaidCents = max(0, $previouslyPaidCents);
    $chargeCents = max(0, $targetPaidCents - $previouslyPaidCents);
    $refundCents = max(0, $previouslyPaidCents - $targetPaidCents);
    if ($refundCents > 0) {
        $refundAmount = number_format($refundCents / 100, 2, '.', '');
        $refundStmt = $conn->prepare('INSERT INTO reservations_refund (reservation_id, refund_datetime, refund_amount) VALUES (?, ?, ?)');
        $refundStmt->bind_param('iss', $reservationId, $nowString, $refundAmount);
        $refundStmt->execute();
    }

    $updateReservation = $conn->prepare("UPDATE reservations SET table_id = ?, reservation_date = ?, start_time = ?, end_time = ?, notes = ?, guests_num = ?, edit_frequency = edit_frequency + 1, updated_datetime = ? WHERE reservation_id = ? AND cust_id = ? AND status = 'confirmed'");
    $updateReservation->bind_param('issssisii', $tableId, $date, $startSql, $endSql, $notes, $guests, $nowString, $reservationId, $customerId);
    $updateReservation->execute();
    if ($updateReservation->affected_rows !== 1) {
        $conn->rollback();
        $conn->close();
        respond(['success' => false, 'error' => 'This reservation could not be updated. Reload and try again.'], 409);
    }

    $orderTotal = number_format($preorderCents / 100, 2, '.', '');
    if ($orderId === 0) {
        $newOrderStmt = $conn->prepare("INSERT INTO orders (reservation_id, status, order_datetime, is_preorder) VALUES (?, 'pending', NOW(), TRUE)");
        $newOrderStmt->bind_param('i', $reservationId);
        $newOrderStmt->execute();
        $orderId = (int)$conn->insert_id;
    }
    $deleteItems = $conn->prepare('DELETE FROM order_items WHERE order_id = ?');
    $deleteItems->bind_param('i', $orderId);
    $deleteItems->execute();
    $insertItem = $conn->prepare('INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)');
    foreach ($pricedItems as $item) {
        $insertItem->bind_param('iiis', $orderId, $item['id'], $item['quantity'], $item['price']);
        $insertItem->execute();
    }
    $orderPaymentCheck = $conn->prepare('SELECT order_id FROM order_payment WHERE order_id = ? LIMIT 1');
    $orderPaymentCheck->bind_param('i', $orderId);
    $orderPaymentCheck->execute();
    if ($orderPaymentCheck->get_result()->fetch_assoc()) {
        $updateOrderPayment = $conn->prepare('UPDATE order_payment SET total_amount = ? WHERE order_id = ?');
        $updateOrderPayment->bind_param('si', $orderTotal, $orderId);
        $updateOrderPayment->execute();
    } else {
        $insertOrderPayment = $conn->prepare("INSERT INTO order_payment (order_id, total_amount, paid_amount, pay_method, pay_datetime) VALUES (?, ?, 0.00, 'cashless', NOW())");
        $insertOrderPayment->bind_param('is', $orderId, $orderTotal);
        $insertOrderPayment->execute();
    }

    $chargeAmount = number_format($chargeCents / 100, 2, '.', '');
    $paymentRecordAdded = false;
    if ($chargeCents > 0) {
        $currentBill = number_format($targetPaidCents / 100, 2, '.', '');
        $insertPayment = $conn->prepare("INSERT INTO reservations_payment (reservation_id, charged_fee, paid_amount, pay_method, pay_datetime) VALUES (?, ?, ?, 'cashless', ?)");
        $insertPayment->bind_param('isss', $reservationId, $currentBill, $chargeAmount, $nowString);
        $insertPayment->execute();
        $paymentRecordAdded = true;
    }

    $conn->commit();
    releaseReservationEmailLock();
    $conn->close();
    $emailWarning = false;
    $reservationEmailSent = null;
    $paymentEmailSent = null;
    $refundEmailSent = null;
    try {
        $emailConn = getDB();
        $emailRecord = getReservationEmailRecord($emailConn, $reservationId);
        $emailConn->close();
        if (!$emailRecord) throw new RuntimeException('Updated reservation email details could not be loaded.');
        $reservationEmailSent = sendReservationEmailWithRetry(
            'updated reservation details',
            $reservationId,
            static fn() => sendReservationDetailsEmail((string)$emailRecord['email'], $emailRecord['details'], true)
        );
        if (!$reservationEmailSent) $emailWarning = true;
    } catch (Throwable $emailException) {
        if (isset($emailConn) && $emailConn instanceof mysqli) $emailConn->close();
        error_log(sprintf('Customer-edited reservation %d email failed: %s', $reservationId, $emailException->getMessage()));
        $reservationEmailSent = false;
        $emailWarning = true;
    }
    if ($paymentRecordAdded) {
        try {
            $paymentEmailConn = getDB();
            $paymentEmailRecord = getReservationEmailRecord($paymentEmailConn, $reservationId);
            $paymentEmailConn->close();
            if (!$paymentEmailRecord) throw new RuntimeException('Updated reservation payment email details could not be loaded.');
            $paymentEmailDetails = $paymentEmailRecord['details'];
            $paymentEmailDetails['payment_option'] = 'Additional payment';
            $paymentEmailDetails['payment_method'] = 'Cashless';
            $paymentEmailDetails['payment_datetime'] = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $nowString, $timezone)->format('F j, Y g:i A');
            $paymentEmailDetails['payment_amount'] = '₱' . number_format((float)$chargeAmount, 2);
            $paymentEmailSent = sendReservationEmailWithRetry(
                'payment',
                $reservationId,
                static fn() => sendReservationPaymentEmail((string)$paymentEmailRecord['email'], $paymentEmailDetails)
            );
            if (!$paymentEmailSent) {
                $emailWarning = true;
            }
        } catch (Throwable $emailException) {
            if (isset($paymentEmailConn) && $paymentEmailConn instanceof mysqli) $paymentEmailConn->close();
            error_log(sprintf('Customer-edited reservation %d payment email failed: %s', $reservationId, $emailException->getMessage()));
            $paymentEmailSent = false;
            $emailWarning = true;
        }
    }
    if ($refundCents > 0) {
        try {
            $refundEmailConn = getDB();
            $refundEmailRecord = getReservationEmailRecord($refundEmailConn, $reservationId);
            $refundEmailConn->close();
            if (!$refundEmailRecord) throw new RuntimeException('Updated reservation refund email details could not be loaded.');
            $refundEmailDetails = $refundEmailRecord['details'];
            $refundDate = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $nowString, $timezone);
            $refundEmailDetails['refund_datetime'] = $refundDate ? $refundDate->format('F j, Y g:i A') : $nowString;
            $refundEmailDetails['refund_amount'] = '₱' . number_format($refundCents / 100, 2);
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
            error_log(sprintf('Customer-edited reservation %d refund email failed: %s', $reservationId, $emailException->getMessage()));
            $refundEmailSent = false;
            $emailWarning = true;
        }
    }
    respond(['success' => true, 'emailWarning' => $emailWarning, 'reservationEmailSent' => $reservationEmailSent, 'paymentEmailSent' => $paymentEmailSent, 'refundEmailSent' => $refundEmailSent, 'reservation' => [
        'reservationId' => $reservationId,
        'reference' => sprintf('VR-%02d-%s-%d', $tableId, $parsedDate->format('md'), $reservationId),
        'date' => $date,
        'start' => $start,
        'end' => substr($endSql, 0, 5),
        'guests' => $guests,
        'tableId' => $tableId,
        'table' => (string)$table['table_code'],
        'tableType' => (string)$table['table_type_name'],
        'tableLabel' => (string)$table['table_type_name'] . ' ' . (string)$table['table_code'],
        'paymentAmount' => (float)$chargeAmount,
        'paidAmount' => (float)number_format($targetPaidCents / 100, 2, '.', ''),
        'vipSurcharge' => $vipSurchargeCents / 100,
        'refundAmount' => (float)number_format($refundCents / 100, 2, '.', ''),
        'items' => array_map(static fn($item) => ['id' => $item['id'], 'quantity' => $item['quantity']], $pricedItems),
    ]]);
} catch (Throwable $exception) {
    if (isset($conn) && $conn instanceof mysqli) {
        try { $conn->rollback(); } catch (Throwable $ignored) {}
        $conn->close();
    }
    error_log('Customer reservation update failed: ' . $exception->getMessage());
    respond(['success' => false, 'error' => $exception instanceof RuntimeException ? $exception->getMessage() : 'The reservation could not be updated. Please try again.'], 500);
}
