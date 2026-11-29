<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('staff');
require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/reservation-lifecycle.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function staffRespond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

try {
    $conn = getDB();
    $timezone = new DateTimeZone('Asia/Manila');
    date_default_timezone_set($timezone->getName());
    refreshReservationStatuses($conn);
    $today = (new DateTimeImmutable('now', $timezone))->format('Y-m-d');

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input) || !verifyCsrfToken((string)($input['csrfToken'] ?? ''))) {
            $conn->close();
            staffRespond(['success' => false, 'error' => 'Your session expired. Reload the page and try again.'], 403);
        }
        $action = (string)($input['action'] ?? '');
        if ($action === 'update-order-status') {
            $orderId = filter_var($input['orderId'] ?? null, FILTER_VALIDATE_INT);
            $nextStatus = strtolower(trim((string)($input['status'] ?? '')));
            if (!$orderId || !in_array($nextStatus, ['preparing', 'served'], true)) {
                $conn->close();
                staffRespond(['success' => false, 'error' => 'Choose a valid order status.'], 400);
            }
            $stmt = $conn->prepare("UPDATE orders o JOIN reservations r ON r.reservation_id = o.reservation_id SET o.status = ?, o.time_served = CASE WHEN ? = 'served' THEN CURRENT_TIME() ELSE o.time_served END WHERE o.order_id = ? AND r.reservation_date = ? AND ((o.status = 'pending' AND ? = 'preparing') OR (o.status = 'preparing' AND ? = 'served'))");
            $stmt->bind_param('ssisss', $nextStatus, $nextStatus, $orderId, $today, $nextStatus, $nextStatus);
            $stmt->execute();
            if ($stmt->affected_rows !== 1) {
                $conn->close();
                staffRespond(['success' => false, 'error' => 'This order can no longer be updated. Reload the staff dashboard.'], 409);
            }
            $conn->close();
            staffRespond(['success' => true]);
        }
        if ($action === 'update-table-status') {
            $tableCode = trim((string)($input['tableCode'] ?? ''));
            $nextStatus = strtolower(trim((string)($input['status'] ?? '')));
            if ($tableCode === '' || !in_array($nextStatus, ['available', 'occupied', 'clean-up'], true)) {
                $conn->close();
                staffRespond(['success' => false, 'error' => 'Choose a valid table status.'], 400);
            }
            $stmt = $conn->prepare('UPDATE `tables` SET status = ? WHERE table_code = ? AND is_archived = 0');
            $stmt->bind_param('ss', $nextStatus, $tableCode);
            $stmt->execute();
            if ($stmt->affected_rows !== 1) {
                $conn->close();
                staffRespond(['success' => false, 'error' => 'The table status could not be updated. Reload the staff dashboard.'], 409);
            }
            $conn->close();
            staffRespond(['success' => true]);
        }
        $conn->close();
        staffRespond(['success' => false, 'error' => 'Unknown action.'], 400);
    }

    $tableStmt = $conn->prepare("SELECT t.table_id, t.table_code, t.status, tt.table_type_name, tt.max_capacity FROM `tables` t JOIN table_types tt ON tt.table_type_id = t.table_type_id WHERE t.is_archived = 0 ORDER BY tt.table_type_id, t.table_code");
    $tableStmt->execute();
    $tableResult = $tableStmt->get_result();
    $tables = [];
    while ($row = $tableResult->fetch_assoc()) {
        $type = (string)$row['table_type_name'];
        $capacity = (int)$row['max_capacity'];
        $min = stripos($type, 'standard') !== false ? 2 : (stripos($type, 'family') !== false ? 5 : (stripos($type, 'vip') !== false ? 9 : 1));
        $tables[] = [
            'id' => (int)$row['table_id'],
            'code' => (string)$row['table_code'],
            'type' => $type,
            'min' => min($min, $capacity),
            'max' => $capacity,
            'status' => ucfirst(strtolower((string)$row['status'])),
            'bookings' => [],
        ];
    }

    $reservationStmt = $conn->prepare("SELECT r.reservation_id, r.cust_id, r.table_id, t.table_code, r.reservation_date, r.start_time, r.end_time, r.guests_num, r.status, TRIM(CONCAT_WS(' ', NULLIF(TRIM(c.firstname), ''), NULLIF(TRIM(c.middlename), ''), NULLIF(TRIM(c.surname), ''))) AS customer_name, COALESCE(rp.charged_fee, 0) AS charged_fee, tt.max_capacity FROM reservations r JOIN `tables` t ON t.table_id = r.table_id JOIN table_types tt ON tt.table_type_id = t.table_type_id JOIN customers c ON c.cust_id = r.cust_id LEFT JOIN (SELECT reservation_id, MAX(charged_fee) AS charged_fee FROM reservations_payment GROUP BY reservation_id) rp ON rp.reservation_id = r.reservation_id WHERE r.reservation_date = ? AND t.is_archived = 0 ORDER BY t.table_code, r.start_time, r.reservation_id");
    $reservationStmt->bind_param('s', $today);
    $reservationStmt->execute();
    $reservationResult = $reservationStmt->get_result();
    $reservations = [];
    $tableIndex = [];
    foreach ($tables as $index => $table) $tableIndex[$table['id']] = $index;
    while ($row = $reservationResult->fetch_assoc()) {
        $reservation = [
            'id' => (int)$row['reservation_id'],
            'customerId' => (int)$row['cust_id'],
            'customer' => (string)$row['customer_name'],
            'tableId' => (int)$row['table_id'],
            'table' => (string)$row['table_code'],
            'date' => (string)$row['reservation_date'],
            'start' => (string)$row['start_time'],
            'end' => (string)$row['end_time'],
            'guests' => (int)$row['guests_num'],
            'status' => ucfirst(strtolower((string)$row['status'])),
            'fee' => (float)$row['charged_fee'],
            'extra' => max(0, (int)$row['guests_num'] - (int)$row['max_capacity']),
        ];
        $reservations[] = $reservation;
        if (isset($tableIndex[$reservation['tableId']])) $tables[$tableIndex[$reservation['tableId']]]['bookings'][] = $reservation;
    }

    $orderStmt = $conn->prepare("SELECT o.order_id, o.status, o.order_datetime, r.reservation_id, r.cust_id, r.table_id, r.guests_num, t.table_code, TRIM(CONCAT_WS(' ', NULLIF(TRIM(c.firstname), ''), NULLIF(TRIM(c.middlename), ''), NULLIF(TRIM(c.surname), ''))) AS customer_name, COALESCE(op.total_amount, (SELECT SUM(oi_total.quantity * oi_total.price) FROM order_items oi_total WHERE oi_total.order_id = o.order_id), 0) AS total_amount, oi.quantity, oi.price, mi.item_name FROM orders o JOIN reservations r ON r.reservation_id = o.reservation_id JOIN `tables` t ON t.table_id = r.table_id JOIN customers c ON c.cust_id = r.cust_id LEFT JOIN order_payment op ON op.order_id = o.order_id LEFT JOIN order_items oi ON oi.order_id = o.order_id LEFT JOIN menu_items mi ON mi.menu_item_id = oi.menu_item_id WHERE r.reservation_date = ? AND t.is_archived = 0 ORDER BY FIELD(o.status, 'pending', 'preparing', 'served', 'cancelled'), o.order_datetime, o.order_id, oi.order_item_id");
    $orderStmt->bind_param('s', $today);
    $orderStmt->execute();
    $orderResult = $orderStmt->get_result();
    $ordersById = [];
    while ($row = $orderResult->fetch_assoc()) {
        $id = (int)$row['order_id'];
        if (!isset($ordersById[$id])) {
            $ordersById[$id] = [
                'id' => (string)$id,
                'orderNumber' => 'ORD-' . str_pad((string)$id, 3, '0', STR_PAD_LEFT),
                'status' => ucfirst(strtolower((string)$row['status'])),
                'placedDate' => date('M d, Y h:i A', strtotime((string)$row['order_datetime'])),
                'customer' => (string)$row['customer_name'],
                'table' => (string)$row['table_code'],
                'guests' => (int)$row['guests_num'],
                'total' => (float)$row['total_amount'],
                'items' => [],
            ];
        }
        if ($row['quantity'] !== null) {
            $ordersById[$id]['items'][] = [(string)($row['item_name'] ?? 'Unavailable dish'), (int)$row['quantity'], (float)$row['price']];
        }
    }
    $conn->close();
    staffRespond(['success' => true, 'today' => $today, 'csrfToken' => csrfToken(), 'tables' => $tables, 'reservations' => $reservations, 'orders' => array_values($ordersById)]);
} catch (Throwable $exception) {
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    staffRespond(['success' => false, 'error' => 'Staff records could not be loaded. Please try again.'], 500);
}
