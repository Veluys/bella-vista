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
    respond(['success' => false, 'error' => 'Use GET to load reservation details.'], 405);
}
if (($_SESSION['role'] ?? '') !== 'customer' || (int)($_SESSION['user_id'] ?? 0) < 1) {
    respond(['success' => false, 'error' => 'Sign in to edit a reservation.'], 401);
}
$reservationId = filter_var($_GET['reservationId'] ?? null, FILTER_VALIDATE_INT);
if ($reservationId === false || $reservationId < 1) {
    respond(['success' => false, 'error' => 'Choose a valid reservation to edit.'], 400);
}

$customerId = (int)$_SESSION['user_id'];
$timezone = new DateTimeZone('Asia/Manila');
$tomorrow = (new DateTimeImmutable('now', $timezone))->setTime(0, 0)->modify('+1 day')->format('Y-m-d');

try {
    $conn = getDB();
    refreshReservationStatuses($conn);
    $stmt = $conn->prepare("SELECT r.reservation_id, r.table_id, r.reservation_date, r.start_time, r.end_time, r.guests_num, r.notes, r.status, r.edit_frequency, t.table_code, t.is_archived, tt.table_type_id, tt.table_type_name, tt.max_capacity, tt.reservation_fee, c.surname, c.firstname, c.middlename, c.email, c.phone_num, GREATEST(COALESCE(rp.total_paid, 0) - COALESCE(refunds.total_refunded, 0), 0) AS paid_amount FROM reservations r JOIN customers c ON c.cust_id = r.cust_id JOIN `tables` t ON t.table_id = r.table_id JOIN table_types tt ON tt.table_type_id = t.table_type_id LEFT JOIN (SELECT reservation_id, SUM(paid_amount) AS total_paid FROM reservations_payment GROUP BY reservation_id) rp ON rp.reservation_id = r.reservation_id LEFT JOIN (SELECT reservation_id, SUM(refund_amount) AS total_refunded FROM reservations_refund GROUP BY reservation_id) refunds ON refunds.reservation_id = r.reservation_id WHERE r.reservation_id = ? AND r.cust_id = ? LIMIT 1");
    $stmt->bind_param('ii', $reservationId, $customerId);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    if (!$row) {
        $conn->close();
        respond(['success' => false, 'error' => 'This reservation could not be found.'], 404);
    }
    if (strtolower((string)$row['status']) !== 'confirmed' || (string)$row['reservation_date'] === $tomorrow) {
        $conn->close();
        respond(['success' => false, 'error' => 'This reservation is not eligible for editing.'], 409);
    }

    $itemsStmt = $conn->prepare("SELECT oi.menu_item_id, mi.item_name, mi.menu_type_id, mt.menu_type_name, mi.description, mi.est_prep_in_min, mi.is_available, mi.is_archived, oi.quantity, oi.price FROM orders o JOIN order_items oi ON oi.order_id = o.order_id JOIN menu_items mi ON mi.menu_item_id = oi.menu_item_id JOIN menu_types mt ON mt.menu_type_id = mi.menu_type_id WHERE o.reservation_id = ? AND o.is_preorder = 1 AND o.status <> 'cancelled' AND o.order_id = (SELECT MAX(o2.order_id) FROM orders o2 WHERE o2.reservation_id = o.reservation_id AND o2.is_preorder = 1 AND o2.status <> 'cancelled') ORDER BY oi.order_item_id");
    $itemsStmt->bind_param('i', $reservationId);
    $itemsStmt->execute();
    $itemsResult = $itemsStmt->get_result();
    $items = [];
    while ($item = $itemsResult->fetch_assoc()) {
        $items[] = ['id' => (int)$item['menu_item_id'], 'name' => (string)$item['item_name'], 'categoryId' => (int)$item['menu_type_id'], 'category' => (string)$item['menu_type_name'], 'description' => (string)($item['description'] ?? ''), 'prepMinutes' => (int)$item['est_prep_in_min'], 'isAvailable' => (bool)$item['is_available'] && !(bool)$item['is_archived'], 'quantity' => (int)$item['quantity'], 'price' => (float)$item['price']];
    }
    $conn->close();

    respond(['success' => true, 'reservation' => [
        'id' => (int)$row['reservation_id'],
        'date' => (string)$row['reservation_date'],
        'start' => substr((string)$row['start_time'], 0, 5),
        'end' => substr((string)$row['end_time'], 0, 5),
        'guests' => (int)$row['guests_num'],
        'notes' => (string)($row['notes'] ?? ''),
        'status' => (string)$row['status'],
        'tableId' => (int)$row['table_id'],
        'tableCode' => (string)$row['table_code'],
        'tableType' => (string)$row['table_type_name'],
        'tableTypeId' => (int)$row['table_type_id'],
        'capacity' => (int)$row['max_capacity'],
        'fee' => (float)$row['reservation_fee'],
        'tableArchived' => (bool)$row['is_archived'],
        'name' => trim(implode(' ', array_filter([(string)$row['firstname'], (string)($row['middlename'] ?? ''), (string)$row['surname']]))),
        'surname' => (string)$row['surname'],
        'firstName' => (string)$row['firstname'],
        'middleName' => (string)($row['middlename'] ?? ''),
        'email' => (string)$row['email'],
        'phone' => (string)$row['phone_num'],
        'paidAmount' => (float)$row['paid_amount'],
        'items' => $items,
    ]]);
} catch (Throwable $exception) {
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    error_log('Customer reservation edit details failed: ' . $exception->getMessage());
    respond(['success' => false, 'error' => 'Reservation details could not be loaded. Please try again.'], 500);
}
