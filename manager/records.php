<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('manager');
require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/reservation-lifecycle.php';
require_once __DIR__ . '/../includes/internal-user-mailer.php';
require_once __DIR__ . '/../includes/reservation-mailer.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function respond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function columns(mysqli $conn, string $table): array
{
    if (!in_array($table, ['tables', 'menu_items', 'table_types', 'internal_users', 'customers', 'customer_accounts', 'reservations'], true)) {
        throw new RuntimeException('Unsupported table.');
    }
    $result = $conn->query("SHOW COLUMNS FROM `{$table}`");
    $names = [];
    while ($row = $result->fetch_assoc()) {
        $names[] = (string)$row['Field'];
    }
    return $names;
}

function archiveColumn(array $names): string
{
    foreach (['is_archived', 'is_archive'] as $candidate) {
        if (in_array($candidate, $names, true)) return $candidate;
    }
    throw new RuntimeException('The archive field is missing from the database table.');
}

function statusColumn(array $names): ?string
{
    foreach (['status', 'table_status'] as $candidate) {
        if (in_array($candidate, $names, true)) return $candidate;
    }
    return null;
}

function minimumCapacityColumn(array $names): ?string
{
    foreach (['min_capacity', 'min_guests'] as $candidate) {
        if (in_array($candidate, $names, true)) return $candidate;
    }
    return null;
}

function oneMonthAfter(DateTimeImmutable $date): DateTimeImmutable
{
    $nextMonth = $date->modify('first day of next month');
    $dayOfMonth = min((int)$date->format('j'), (int)$nextMonth->format('t'));
    return $nextMonth->setDate(
        (int)$nextMonth->format('Y'),
        (int)$nextMonth->format('n'),
        $dayOfMonth
    );
}

function getTableTypes(mysqli $conn): array
{
    $minColumn = minimumCapacityColumn(columns($conn, 'table_types'));
    $minSelection = $minColumn ? "`{$minColumn}`" : 'NULL';
    $result = $conn->query("SELECT table_type_id, table_type_name, {$minSelection} AS min_capacity, max_capacity, reservation_fee, description FROM table_types ORDER BY table_type_id");
    $types = [];
    while ($row = $result->fetch_assoc()) {
        $name = (string)$row['table_type_name'];
        $capacity = (int)$row['max_capacity'];
        $min = $row['min_capacity'] !== null
            ? (int)$row['min_capacity']
            : (str_contains(strtolower($name), 'standard') ? 2 : (str_contains(strtolower($name), 'family') ? 5 : (str_contains(strtolower($name), 'vip') ? 9 : 1)));
        $types[] = [
            'id' => (int)$row['table_type_id'],
            'name' => $name,
            'min' => min($min, $capacity),
            'max' => $capacity,
            'fee' => (float)$row['reservation_fee'],
            'description' => (string)($row['description'] ?? ''),
        ];
    }
    return $types;
}

function listRecords(mysqli $conn): array
{
    $tableFields = columns($conn, 'tables');
    $menuFields = columns($conn, 'menu_items');
    $tableArchive = archiveColumn($tableFields);
    $menuArchive = archiveColumn($menuFields);
    $tableStatus = statusColumn($tableFields);
    $statusSelection = $tableStatus ? "t.`{$tableStatus}`" : "'Available'";

    $tableStmt = $conn->prepare("SELECT t.table_id, t.table_code, {$statusSelection} AS table_status, tt.table_type_id, tt.table_type_name, tt.max_capacity FROM `tables` t JOIN table_types tt ON tt.table_type_id = t.table_type_id WHERE t.`{$tableArchive}` = 0 ORDER BY tt.table_type_id, t.table_code");
    $tableStmt->execute();
    $tableResult = $tableStmt->get_result();
    $typesById = [];
    foreach (getTableTypes($conn) as $type) {
        $typesById[$type['id']] = $type;
        $typesById[$type['id']]['tables'] = [];
    }
    $tables = [];
    while ($row = $tableResult->fetch_assoc()) {
        $typeId = (int)$row['table_type_id'];
        $type = $typesById[$typeId] ?? null;
        $table = [
            'id' => (int)$row['table_id'],
            'code' => (string)$row['table_code'],
            'typeId' => $typeId,
            'type' => (string)$row['table_type_name'],
            'min' => $type['min'] ?? 1,
            'max' => (int)$row['max_capacity'],
            'status' => (string)($row['table_status'] ?: 'Available'),
            'occupants' => [],
        ];
        $tables[] = $table;
        if ($type) $typesById[$typeId]['tables'][] = $table;
    }

    $menuStmt = $conn->prepare("SELECT mi.menu_item_id, mi.menu_type_id, mt.menu_type_name, mi.item_name, mi.item_image, mi.description, mi.est_prep_in_min, mi.price, mi.is_available FROM menu_items mi JOIN menu_types mt ON mt.menu_type_id = mi.menu_type_id WHERE mi.`{$menuArchive}` = 0 ORDER BY mi.menu_type_id, mi.menu_item_id");
    $menuStmt->execute();
    $menuResult = $menuStmt->get_result();
    $menu = [];
    while ($row = $menuResult->fetch_assoc()) {
        $menu[] = [
            'id' => (int)$row['menu_item_id'],
            'categoryId' => (int)$row['menu_type_id'],
            'category' => (string)$row['menu_type_name'],
            'name' => (string)$row['item_name'],
            'itemImage' => (string)($row['item_image'] ?? ''),
            'description' => (string)($row['description'] ?? ''),
            'prepMinutes' => (int)$row['est_prep_in_min'],
            'price' => (float)$row['price'],
            'isAvailable' => (bool)$row['is_available'],
        ];
    }

    $categoryResult = $conn->query('SELECT menu_type_id, menu_type_name FROM menu_types ORDER BY menu_type_id');
    $categories = [];
    while ($row = $categoryResult->fetch_assoc()) {
        $categories[] = ['id' => (int)$row['menu_type_id'], 'name' => (string)$row['menu_type_name']];
    }

    $accountArchive = archiveColumn(columns($conn, 'internal_users'));
    $accountResult = $conn->query("SELECT iu.user_id, iu.surname, iu.firstname, iu.middlename, TRIM(CONCAT_WS(' ', NULLIF(TRIM(iu.firstname), ''), NULLIF(TRIM(iu.middlename), ''), NULLIF(TRIM(iu.surname), ''))) AS fullname, iu.email, iu.phone_num, iu.is_present, ir.role_name FROM internal_users iu JOIN internal_roles ir ON ir.role_id = iu.role_id WHERE iu.`{$accountArchive}` = 0 ORDER BY iu.user_id");
    $accounts = [];
    while ($row = $accountResult->fetch_assoc()) {
        $accounts[] = [
            'id' => (int)$row['user_id'],
            'fullname' => (string)$row['fullname'],
            'surname' => (string)$row['surname'],
            'firstName' => (string)$row['firstname'],
            'middleName' => (string)($row['middlename'] ?? ''),
            'email' => (string)$row['email'],
            'phone' => (string)$row['phone_num'],
            'role' => ucfirst(strtolower((string)$row['role_name'])),
            'status' => (bool)$row['is_present'] ? 'Active' : 'Inactive',
        ];
    }

    $customerArchive = archiveColumn(columns($conn, 'customer_accounts'));
    $customerResult = $conn->query("SELECT ca.acc_id, ca.cust_id, ca.username, c.surname, c.firstname, c.middlename, TRIM(CONCAT_WS(' ', NULLIF(TRIM(c.firstname), ''), NULLIF(TRIM(c.middlename), ''), NULLIF(TRIM(c.surname), ''))) AS fullname, c.email, c.phone_num FROM customer_accounts ca JOIN customers c ON c.cust_id = ca.cust_id WHERE ca.`{$customerArchive}` = 0 ORDER BY ca.acc_id");
    $customerAccounts = [];
    while ($row = $customerResult->fetch_assoc()) {
        $customerAccounts[(int)$row['cust_id']] = [
            'id' => 'CUST-' . (int)$row['cust_id'],
            'archiveId' => (int)$row['acc_id'],
            'name' => (string)$row['fullname'],
            'surname' => (string)$row['surname'],
            'firstName' => (string)$row['firstname'],
            'middleName' => (string)($row['middlename'] ?? ''),
            'email' => (string)$row['email'],
            'phone' => '+63 ' . (string)$row['phone_num'],
            'username' => (string)$row['username'],
            'status' => 'Active',
            'logs' => [],
        ];
    }
    if ($customerAccounts) {
        $reservationResult = $conn->query("SELECT r.cust_id, r.reservation_date, r.start_time, r.guests_num, t.table_code FROM reservations r JOIN `tables` t ON t.table_id = r.table_id ORDER BY r.reservation_date DESC, r.start_time DESC");
        while ($row = $reservationResult->fetch_assoc()) {
            $custId = (int)$row['cust_id'];
            if (isset($customerAccounts[$custId]) && count($customerAccounts[$custId]['logs']) < 5) {
                $customerAccounts[$custId]['logs'][] = [
                    'date' => date('M d, Y', strtotime((string)$row['reservation_date'])),
                    'table' => (string)$row['table_code'],
                    'guests' => (int)$row['guests_num'],
                ];
            }
        }
    }

    $inquiries = [];
    $inquiryTable = $conn->query("SHOW TABLES LIKE 'customer_inquiries'")->fetch_row();
    if ($inquiryTable) {
        $inquiryResult = $conn->query("SELECT inquiry_id, cust_id, customer_name, customer_email, message, reply, status, created_at FROM customer_inquiries WHERE is_archived = 0 ORDER BY created_at DESC, inquiry_id DESC");
        while ($row = $inquiryResult->fetch_assoc()) {
            $inquiries[] = ['id' => 'INQ-' . (int)$row['inquiry_id'], 'recordId' => (int)$row['inquiry_id'], 'customerId' => 'CUST-' . (int)$row['cust_id'], 'customer' => (string)$row['customer_name'], 'email' => (string)$row['customer_email'], 'message' => (string)$row['message'], 'reply' => (string)($row['reply'] ?? ''), 'date' => date('M d, Y', strtotime((string)$row['created_at'])), 'status' => (string)$row['status']];
        }
    }

    $bookingTimezone = new DateTimeZone('Asia/Manila');
    $today = new DateTimeImmutable('today', $bookingTimezone);
    $now = new DateTimeImmutable('now', $bookingTimezone);
    $preorderStmt = $conn->prepare("SELECT o.order_id, o.reservation_id, o.status AS order_status, COALESCE(op.paid_amount, 0) AS paid_amount, oi.menu_item_id, mi.item_name, oi.quantity, oi.price FROM orders o LEFT JOIN order_payment op ON op.order_id = o.order_id LEFT JOIN order_items oi ON oi.order_id = o.order_id LEFT JOIN menu_items mi ON mi.menu_item_id = oi.menu_item_id WHERE o.is_preorder = 1 AND o.status <> 'cancelled' AND o.order_id = (SELECT MAX(o2.order_id) FROM orders o2 WHERE o2.reservation_id = o.reservation_id AND o2.is_preorder = 1 AND o2.status <> 'cancelled') ORDER BY o.reservation_id, o.order_id, oi.order_item_id");
    $preorderStmt->execute();
    $preorderResult = $preorderStmt->get_result();
    $preordersByReservation = [];
    while ($row = $preorderResult->fetch_assoc()) {
        $reservationId = (int)$row['reservation_id'];
        if (!isset($preordersByReservation[$reservationId])) {
            $preordersByReservation[$reservationId] = [
                'orderId' => (int)$row['order_id'],
                'status' => (string)$row['order_status'],
                'paidAmount' => (float)$row['paid_amount'],
                'items' => [],
            ];
        }
        if ($row['menu_item_id'] !== null) {
            $preordersByReservation[$reservationId]['items'][] = [
                'id' => (int)$row['menu_item_id'],
                'name' => (string)($row['item_name'] ?? 'Unavailable dish'),
                'quantity' => (int)$row['quantity'],
                'price' => (float)$row['price'],
            ];
        }
    }

    $reservationStmt = $conn->prepare("SELECT r.reservation_id, r.cust_id, TRIM(CONCAT_WS(' ', NULLIF(TRIM(c.firstname), ''), NULLIF(TRIM(c.middlename), ''), NULLIF(TRIM(c.surname), ''))) AS fullname, c.email, c.phone_num, r.table_id, t.table_code, tt.table_type_name, tt.max_capacity, r.reservation_date, r.start_time, r.end_time, r.guests_num, r.status, r.notes, r.edit_frequency, GREATEST(COALESCE(rp.total_paid, 0) - COALESCE(refunds.total_refunded, 0), 0) AS paid_amount FROM reservations r JOIN customers c ON c.cust_id = r.cust_id JOIN `tables` t ON t.table_id = r.table_id JOIN table_types tt ON tt.table_type_id = t.table_type_id LEFT JOIN (SELECT reservation_id, SUM(paid_amount) AS total_paid FROM reservations_payment GROUP BY reservation_id) rp ON rp.reservation_id = r.reservation_id LEFT JOIN (SELECT reservation_id, SUM(refund_amount) AS total_refunded FROM reservations_refund GROUP BY reservation_id) refunds ON refunds.reservation_id = r.reservation_id ORDER BY r.reservation_date DESC, r.start_time DESC, r.reservation_id DESC");
    $reservationStmt->execute();
    $reservationResult = $reservationStmt->get_result();
    $reservations = [];
    while ($row = $reservationResult->fetch_assoc()) {
        $reservationId = (int)$row['reservation_id'];
        $preorder = $preordersByReservation[$reservationId] ?? ['orderId' => 0, 'status' => '', 'paidAmount' => 0.0, 'items' => []];
        $reservationStatus = strtolower((string)$row['status']);
        $reservationDate = (string)$row['reservation_date'];
        $startTime = (string)$row['start_time'];
        $endTime = (string)$row['end_time'];
        $isOngoing = $reservationStatus === 'ongoing'
            || ($reservationStatus === 'confirmed'
                && $reservationDate === $today->format('Y-m-d')
                && $now->format('H:i:s') >= $startTime
                && $now->format('H:i:s') < $endTime);
        $reservations[] = [
            'id' => $reservationId,
            'customerId' => (int)$row['cust_id'],
            'customer' => (string)$row['fullname'],
            'email' => (string)$row['email'],
            'phone' => (string)$row['phone_num'],
            'tableId' => (int)$row['table_id'],
            'table' => (string)$row['table_code'],
            'tableType' => (string)$row['table_type_name'],
            'maxCapacity' => (int)$row['max_capacity'],
            'date' => $reservationDate,
            'start' => $startTime,
            'end' => $endTime,
            'guests' => (int)$row['guests_num'],
            'status' => (string)$row['status'],
            'paidAmount' => (float)$row['paid_amount'],
            'isOngoing' => $isOngoing,
            'requests' => (string)($row['notes'] ?? ''),
            'editFrequency' => (int)$row['edit_frequency'],
            'preOrderOrderId' => (int)$preorder['orderId'],
            'preOrderEditable' => $preorder['orderId'] === 0 || ($preorder['status'] === 'pending' && $preorder['paidAmount'] <= 0),
            'preOrderItems' => $preorder['items'],
        ];
    }

    return [
        'tables' => $tables,
        'tableTypes' => array_values($typesById),
        'menuItems' => $menu,
        'menuTypes' => $categories,
        'staffAccounts' => $accounts,
        'customerAccounts' => array_values($customerAccounts),
        'inquiries' => $inquiries,
        'reservations' => $reservations,
        'reservationEditWindow' => [
            'min' => $today->modify('+1 day')->format('Y-m-d'),
            'max' => oneMonthAfter($today)->format('Y-m-d'),
        ],
    ];
}

function archivedRecords(mysqli $conn, string $kind): array
{
    if ($kind === 'tables') {
        $archive = archiveColumn(columns($conn, 'tables'));
        $status = statusColumn(columns($conn, 'tables'));
        $statusSelection = $status ? "t.`{$status}`" : "'Available'";
        $stmt = $conn->prepare("SELECT t.table_id, t.table_code, {$statusSelection} AS table_status, tt.table_type_id, tt.table_type_name, tt.max_capacity FROM `tables` t JOIN table_types tt ON tt.table_type_id = t.table_type_id WHERE t.`{$archive}` = 1 ORDER BY t.table_code");
        $stmt->execute();
        $result = $stmt->get_result();
        $items = [];
        $types = getTableTypes($conn);
        while ($row = $result->fetch_assoc()) {
            $type = array_values(array_filter($types, fn($item) => $item['id'] === (int)$row['table_type_id']))[0] ?? ['min' => 1];
            $items[] = ['id' => (int)$row['table_id'], 'code' => (string)$row['table_code'], 'typeId' => (int)$row['table_type_id'], 'type' => (string)$row['table_type_name'], 'min' => (int)$type['min'], 'max' => (int)$row['max_capacity'], 'status' => (string)$row['table_status']];
        }
        return $items;
    }
    if ($kind === 'inquiries') {
        $exists = $conn->query("SHOW TABLES LIKE 'customer_inquiries'")->fetch_row();
        if (!$exists) return [];
        $result = $conn->query("SELECT inquiry_id, cust_id, customer_name, customer_email, message, reply, status, created_at FROM customer_inquiries WHERE is_archived = 1 ORDER BY created_at DESC, inquiry_id DESC");
        $items = [];
        while ($row = $result->fetch_assoc()) $items[] = ['id' => 'INQ-' . (int)$row['inquiry_id'], 'recordId' => (int)$row['inquiry_id'], 'customerId' => 'CUST-' . (int)$row['cust_id'], 'customer' => (string)$row['customer_name'], 'email' => (string)$row['customer_email'], 'message' => (string)$row['message'], 'reply' => (string)($row['reply'] ?? ''), 'date' => date('M d, Y', strtotime((string)$row['created_at'])), 'status' => (string)$row['status']];
        return $items;
    }
    if ($kind === 'menu') {
        $archive = archiveColumn(columns($conn, 'menu_items'));
        $stmt = $conn->prepare("SELECT mi.menu_item_id, mi.item_name, mi.description, mt.menu_type_name, mi.est_prep_in_min, mi.price FROM menu_items mi JOIN menu_types mt ON mt.menu_type_id = mi.menu_type_id WHERE mi.`{$archive}` = 1 ORDER BY mi.menu_type_id, mi.menu_item_id");
        $stmt->execute();
        $result = $stmt->get_result();
        $items = [];
        while ($row = $result->fetch_assoc()) {
            $items[] = ['id' => (int)$row['menu_item_id'], 'name' => (string)$row['item_name'], 'description' => (string)($row['description'] ?? ''), 'category' => (string)$row['menu_type_name'], 'prepMinutes' => (int)$row['est_prep_in_min'], 'price' => (float)$row['price']];
        }
        return $items;
    }
    if ($kind === 'staff') {
        $archive = archiveColumn(columns($conn, 'internal_users'));
        $stmt = $conn->prepare("SELECT iu.user_id, iu.surname, iu.firstname, iu.middlename, TRIM(CONCAT_WS(' ', NULLIF(TRIM(iu.firstname), ''), NULLIF(TRIM(iu.middlename), ''), NULLIF(TRIM(iu.surname), ''))) AS fullname, iu.email, iu.phone_num, ir.role_name FROM internal_users iu JOIN internal_roles ir ON ir.role_id = iu.role_id WHERE iu.`{$archive}` = 1 ORDER BY iu.user_id");
        $stmt->execute();
        $result = $stmt->get_result();
        $accounts = [];
        while ($row = $result->fetch_assoc()) {
            $accounts[] = ['id' => (int)$row['user_id'], 'fullname' => (string)$row['fullname'], 'surname' => (string)$row['surname'], 'firstName' => (string)$row['firstname'], 'middleName' => (string)($row['middlename'] ?? ''), 'email' => (string)$row['email'], 'phone' => (string)$row['phone_num'], 'role' => ucfirst(strtolower((string)$row['role_name']))];
        }
        return $accounts;
    }
    if ($kind === 'customers') {
        $archive = archiveColumn(columns($conn, 'customer_accounts'));
        $stmt = $conn->prepare("SELECT ca.acc_id, ca.cust_id, ca.username, c.surname, c.firstname, c.middlename, TRIM(CONCAT_WS(' ', NULLIF(TRIM(c.firstname), ''), NULLIF(TRIM(c.middlename), ''), NULLIF(TRIM(c.surname), ''))) AS fullname, c.email, c.phone_num FROM customer_accounts ca JOIN customers c ON c.cust_id = ca.cust_id WHERE ca.`{$archive}` = 1 ORDER BY ca.acc_id");
        $stmt->execute();
        $result = $stmt->get_result();
        $customers = [];
        while ($row = $result->fetch_assoc()) {
            $customers[] = ['id' => (int)$row['acc_id'], 'customerId' => (int)$row['cust_id'], 'name' => (string)$row['fullname'], 'surname' => (string)$row['surname'], 'firstName' => (string)$row['firstname'], 'middleName' => (string)($row['middlename'] ?? ''), 'email' => (string)$row['email'], 'phone' => (string)$row['phone_num'], 'username' => (string)$row['username']];
        }
        return $customers;
    }
    throw new InvalidArgumentException('Choose a valid archive type.');
}

try {
    $conn = getDB();
    refreshReservationStatuses($conn);
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if (isset($_GET['archives'])) {
            $kind = (string)$_GET['archives'];
            $items = archivedRecords($conn, $kind);
            $conn->close();
            respond(['success' => true, 'items' => $items]);
        }
        $data = listRecords($conn);
        $conn->close();
        respond(['success' => true, 'csrfToken' => csrfToken()] + $data);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        $conn->close();
        respond(['success' => false, 'error' => 'Unsupported request method.'], 405);
    }
    $isMultipart = str_contains(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'multipart/form-data');
    $input = ($isMultipart || isset($_FILES['itemImage'])) ? $_POST : json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        $conn->close();
        respond(['success' => false, 'error' => $isMultipart ? 'The photo upload exceeded the server request limit. Choose a smaller photo.' : 'Invalid request.'], 400);
    }

    if (!verifyCsrfToken((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
        $conn->close();
        respond(['success' => false, 'error' => 'This request has expired. Reload the manager page and try again.'], 403);
    }

    $action = (string)($input['action'] ?? '');
    $kind = (string)($input['kind'] ?? '');
    $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

    if (in_array($action, ['archive', 'restore'], true) && $kind === 'inquiries' && $id !== false && $id > 0) {
        $archived = (int)($action === 'archive');
        $stmt = $conn->prepare('UPDATE customer_inquiries SET is_archived = ?, archived_datetime = ' . ($archived ? 'NOW()' : 'NULL') . ' WHERE inquiry_id = ? AND is_archived = ?');
        $expected = (int)!$archived;
        $stmt->bind_param('iii', $archived, $id, $expected);
        $stmt->execute();
        $updated = $stmt->affected_rows === 1;
        $conn->close();
        respond(['success' => $updated], $updated ? 200 : 404);
    }

    if ($action === 'reply' && $kind === 'inquiries' && $id !== false && $id > 0) {
        $reply = trim((string)($input['reply'] ?? ''));
        if ($reply === '' || mb_strlen($reply) > 5000) {
            $conn->close();
            respond(['success' => false, 'error' => 'Enter a reply of up to 5,000 characters.'], 400);
        }
        $stmt = $conn->prepare("UPDATE customer_inquiries SET reply = ?, status = 'Replied', replied_at = NOW() WHERE inquiry_id = ? AND is_archived = 0");
        $stmt->bind_param('si', $reply, $id);
        $stmt->execute();
        $updated = $stmt->affected_rows === 1;
        $conn->close();
        respond(['success' => $updated], $updated ? 200 : 404);
    }

    if (($action === 'delete' && $kind === 'table' || $action === 'archive' && $kind === 'table') && $id !== false && $id > 0) {
        $conn->begin_transaction();
        try {
            $tableStmt = $conn->prepare('SELECT table_id FROM `tables` WHERE table_id = ? FOR UPDATE');
            $tableStmt->bind_param('i', $id);
            $tableStmt->execute();
            if (!$tableStmt->get_result()->fetch_assoc()) {
                $conn->rollback();
                $conn->close();
                respond(['success' => false, 'error' => 'The table was not found.'], 404);
            }

            $reservationsStmt = $conn->prepare('SELECT reservation_id, reservation_date, start_time, end_time, status FROM reservations WHERE table_id = ? FOR UPDATE');
            $reservationsStmt->bind_param('i', $id);
            $reservationsStmt->execute();
            $reservationResult = $reservationsStmt->get_result();
            $tableReservations = [];
            $bookingTimezone = new DateTimeZone('Asia/Manila');
            $now = new DateTimeImmutable('now', $bookingTimezone);
            $today = $now->format('Y-m-d');
            $nowTime = $now->format('H:i:s');
            while ($reservation = $reservationResult->fetch_assoc()) {
                $status = strtolower((string)$reservation['status']);
                $isCurrentlyOngoing = $status === 'ongoing'
                    || ($status === 'confirmed'
                        && (string)$reservation['reservation_date'] === $today
                        && $nowTime >= (string)$reservation['start_time']
                        && $nowTime < (string)$reservation['end_time']);
                if ($isCurrentlyOngoing) {
                    throw new DomainException('This room or table has an ongoing reservation and cannot be deleted or archived.');
                }
                $tableReservations[] = $reservation;
            }

            $cancelledAt = $now->format('Y-m-d H:i:s');
            $refunds = [];
            foreach ($tableReservations as $reservation) {
                if (strtolower((string)$reservation['status']) !== 'confirmed') continue;
                $reservationId = (int)$reservation['reservation_id'];
                $emailRecord = getReservationEmailRecord($conn, $reservationId);

                $paymentsStmt = $conn->prepare('SELECT paid_amount FROM reservations_payment WHERE reservation_id = ? FOR UPDATE');
                $paymentsStmt->bind_param('i', $reservationId);
                $paymentsStmt->execute();
                $paymentsResult = $paymentsStmt->get_result();
                $paidCents = 0;
                while ($payment = $paymentsResult->fetch_assoc()) {
                    $paidCents += (int)round((float)$payment['paid_amount'] * 100);
                }

                $previousRefundsStmt = $conn->prepare('SELECT refund_amount FROM reservations_refund WHERE reservation_id = ? FOR UPDATE');
                $previousRefundsStmt->bind_param('i', $reservationId);
                $previousRefundsStmt->execute();
                $previousRefundsResult = $previousRefundsStmt->get_result();
                while ($previousRefund = $previousRefundsResult->fetch_assoc()) {
                    $paidCents -= (int)round((float)$previousRefund['refund_amount'] * 100);
                }
                $refundCents = max(0, $paidCents);
                if ($refundCents > 0) {
                    $refundAmount = number_format($refundCents / 100, 2, '.', '');
                    $refundStmt = $conn->prepare('INSERT INTO reservations_refund (reservation_id, refund_datetime, refund_amount) VALUES (?, ?, ?)');
                    $refundStmt->bind_param('iss', $reservationId, $cancelledAt, $refundAmount);
                    $refundStmt->execute();
                }

                $cancelStmt = $conn->prepare("UPDATE reservations SET status = 'cancelled', cancelled_datetime = ?, updated_datetime = ? WHERE reservation_id = ? AND status = 'confirmed'");
                $cancelStmt->bind_param('ssi', $cancelledAt, $cancelledAt, $reservationId);
                $cancelStmt->execute();
                if ($cancelStmt->affected_rows !== 1) {
                    throw new RuntimeException('A confirmed reservation could not be cancelled. Please reload and try again.');
                }
                if ($emailRecord) {
                    $refunds[] = ['reservationId' => $reservationId, 'emailRecord' => $emailRecord, 'refundCents' => $refundCents];
                }
            }

            if ($action === 'archive') {
                $archive = archiveColumn(columns($conn, 'tables'));
                $archiveStmt = $conn->prepare("UPDATE `tables` SET `{$archive}` = 1 WHERE table_id = ? AND `{$archive}` = 0");
                $archiveStmt->bind_param('i', $id);
                $archiveStmt->execute();
                if ($archiveStmt->affected_rows !== 1) {
                    throw new DomainException('The table was not found or is already archived.');
                }
            } else {
                $deleteStmt = $conn->prepare('DELETE FROM `tables` WHERE table_id = ?');
                $deleteStmt->bind_param('i', $id);
                $deleteStmt->execute();
                if ($deleteStmt->affected_rows !== 1) {
                    throw new RuntimeException('The table could not be deleted. Please try again.');
                }
            }
            $conn->commit();
        } catch (DomainException $exception) {
            $conn->rollback();
            $conn->close();
            respond(['success' => false, 'error' => $exception->getMessage()], 409);
        } catch (Throwable $exception) {
            $conn->rollback();
            $conn->close();
            throw $exception;
        }

        $conn->close();
        $emailWarning = false;
        $refundTotalCents = 0;
        foreach ($refunds as $refund) {
            $refundTotalCents += $refund['refundCents'];
            try {
                sendReservationCancelledEmail($refund['emailRecord']['email'], $refund['emailRecord']['details']);
            } catch (Throwable $emailException) {
                error_log(sprintf('Table removal cancellation email for reservation %d failed: %s', $refund['reservationId'], $emailException->getMessage()));
                $emailWarning = true;
            }
            if ($refund['refundCents'] <= 0) continue;
            try {
                $refundDetails = $refund['emailRecord']['details'];
                $refundDetails['refund_datetime'] = $now->format('F j, Y g:i A');
                $refundDetails['refund_amount'] = '₱' . number_format($refund['refundCents'] / 100, 2);
                $emailSent = sendReservationEmailWithRetry(
                    'refund',
                    $refund['reservationId'],
                    static fn() => sendReservationRefundEmail($refund['emailRecord']['email'], $refundDetails)
                );
                if (!$emailSent) $emailWarning = true;
            } catch (Throwable $emailException) {
                error_log(sprintf('Table removal refund email for reservation %d failed: %s', $refund['reservationId'], $emailException->getMessage()));
                $emailWarning = true;
            }
        }
        respond(['success' => true, 'emailWarning' => $emailWarning, 'cancelledReservations' => count($refunds), 'refundTotal' => number_format($refundTotalCents / 100, 2, '.', '')]);
    }

    if (in_array($action, ['archive', 'restore'], true) && in_array($kind, ['menu', 'staff', 'customers', 'table'], true) && $id !== false && $id > 0) {
        $tableName = ['menu' => 'menu_items', 'staff' => 'internal_users', 'customers' => 'customer_accounts', 'table' => 'tables'][$kind];
        $idColumn = ['menu' => 'menu_item_id', 'staff' => 'user_id', 'customers' => 'acc_id', 'table' => 'table_id'][$kind];
        $archive = archiveColumn(columns($conn, $tableName));
        $archiving = $action !== 'restore';
        if ($kind === 'staff' && $archiving && $id === (int)($_SESSION['user_id'] ?? 0)) {
            $conn->close();
            respond(['success' => false, 'error' => 'You cannot archive the account currently in use.'], 409);
        }
        $targetValue = (int)$archiving;
        $expectedValue = (int)!$archiving;
        $staffNotification = null;
        if ($kind === 'staff') {
            $staffLookup = $conn->prepare("SELECT email, firstname FROM internal_users WHERE user_id = ? AND `{$archive}` = ? LIMIT 1");
            $staffLookup->bind_param('ii', $id, $expectedValue);
            $staffLookup->execute();
            $staffNotification = $staffLookup->get_result()->fetch_assoc();
        }
        $archiveFields = columns($conn, $tableName);
        $archivedAtField = in_array('archived_datetime', $archiveFields, true) ? 'archived_datetime' : (in_array('archived_at', $archiveFields, true) ? 'archived_at' : null);
        $timestampChange = $archivedAtField ? ", `{$archivedAtField}` = " . ($archiving ? 'NOW()' : 'NULL') : '';
        $stmt = $conn->prepare("UPDATE `{$tableName}` SET `{$archive}` = ?{$timestampChange} WHERE `{$idColumn}` = ? AND `{$archive}` = ?");
        $stmt->bind_param('iii', $targetValue, $id, $expectedValue);
        $stmt->execute();
        if ($stmt->affected_rows !== 1) {
            $conn->close();
            respond(['success' => false, 'error' => 'The record was not found or is already in that archive state.'], 404);
        }
        $emailWarning = false;
        if ($kind === 'staff' && $staffNotification) {
            try {
                if ($archiving) {
                    sendInternalAccountArchivedEmail((string)$staffNotification['email'], (string)$staffNotification['firstname']);
                } else {
                    sendInternalAccountRestoredEmail((string)$staffNotification['email'], (string)$staffNotification['firstname']);
                }
            } catch (Throwable $exception) {
                error_log(sprintf('Internal user %d archive-state email failed: %s', $id, $exception->getMessage()));
                $emailWarning = true;
            }
        }
        $conn->close();
        respond(['success' => true, 'emailWarning' => $emailWarning]);
    }

    if ($action === 'save' && $kind === 'account') {
        $accountId = filter_var($input['id'] ?? 0, FILTER_VALIDATE_INT);
        $surname = trim((string)($input['surname'] ?? ''));
        $firstName = trim((string)($input['firstname'] ?? ''));
        $middleName = trim((string)($input['middlename'] ?? ''));
        $displayName = trim(implode(' ', array_filter([$firstName, $middleName, $surname], static fn($part) => $part !== '')));
        $email = trim((string)($input['email'] ?? ''));
        $role = trim((string)($input['role'] ?? 'Staff'));
        $status = trim((string)($input['status'] ?? 'Active'));
        $phone = preg_replace('/\D+/', '', (string)($input['phone'] ?? ''));
        $password = (string)($input['password'] ?? '');
        if ($accountId === false || $accountId < 0 || $surname === '' || $firstName === ''
            || mb_strlen($surname) > 255 || mb_strlen($firstName) > 255 || mb_strlen($middleName) > 255 || $displayName === ''
            || !filter_var($email, FILTER_VALIDATE_EMAIL)
            || !preg_match('/^[0-9]{10,11}$/', $phone) || !in_array($role, ['Manager', 'Staff'], true) || !in_array($status, ['Active', 'Inactive'], true)
            || ($accountId === 0 && (strlen($password) < 8 || strlen($password) > 72))
            || ($accountId > 0 && $password !== '' && (strlen($password) < 8 || strlen($password) > 72))) {
            $conn->close();
            respond(['success' => false, 'error' => 'Enter valid account details. Phone numbers need 10 or 11 digits and passwords need 8–72 characters.'], 400);
        }
        $roleName = strtolower($role);
        $roleStmt = $conn->prepare('SELECT role_id FROM internal_roles WHERE LOWER(role_name) = ? LIMIT 1');
        $roleStmt->bind_param('s', $roleName);
        $roleStmt->execute();
        $roleRow = $roleStmt->get_result()->fetch_assoc();
        if (!$roleRow) {
            $conn->close();
            respond(['success' => false, 'error' => 'The selected account role is unavailable.'], 400);
        }
        $roleId = (int)$roleRow['role_id'];
        $accountArchive = archiveColumn(columns($conn, 'internal_users'));
        $duplicate = $conn->prepare("SELECT user_id FROM internal_users WHERE (LOWER(email) = LOWER(?) OR phone_num = ?) AND user_id <> ? AND `{$accountArchive}` = 0 LIMIT 1");
        $duplicate->bind_param('ssi', $email, $phone, $accountId);
        $duplicate->execute();
        if ($duplicate->get_result()->fetch_assoc()) {
            $conn->close();
            respond(['success' => false, 'error' => 'That email is already used by an active account.'], 409);
        }
        $present = (int)($status === 'Active');
        if ($accountId > 0) {
            if ($password !== '') {
                if ($accountId !== (int)($_SESSION['user_id'] ?? 0)) {
                    $conn->close();
                    respond(['success' => false, 'error' => 'Managers can change their own password from the profile page.'], 403);
                }
                $currentPassword = (string)($input['currentPassword'] ?? '');
                $check = $conn->prepare("SELECT password_hash FROM internal_users WHERE user_id = ? AND `{$accountArchive}` = 0 LIMIT 1");
                $check->bind_param('i', $accountId);
                $check->execute();
                $account = $check->get_result()->fetch_assoc();
                if (!$account || !password_verify($currentPassword, (string)$account['password_hash'])) {
                    $conn->close();
                    respond(['success' => false, 'error' => 'Enter your current password to change it.'], 403);
                }
                $passwordHash = password_hash($password, PASSWORD_DEFAULT);
                $stmt = $conn->prepare("UPDATE internal_users SET role_id = ?, surname = ?, firstname = ?, middlename = ?, email = ?, phone_num = ?, is_present = ?, password_hash = ? WHERE user_id = ? AND `{$accountArchive}` = 0");
                $stmt->bind_param('isssssisi', $roleId, $surname, $firstName, $middleName, $email, $phone, $present, $passwordHash, $accountId);
            } else {
                $stmt = $conn->prepare("UPDATE internal_users SET role_id = ?, surname = ?, firstname = ?, middlename = ?, email = ?, phone_num = ?, is_present = ? WHERE user_id = ? AND `{$accountArchive}` = 0");
                $stmt->bind_param('isssssii', $roleId, $surname, $firstName, $middleName, $email, $phone, $present, $accountId);
            }
        } else {
            $passwordHash = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $conn->prepare("INSERT INTO internal_users (role_id, surname, firstname, middlename, is_present, email, phone_num, password_hash, creation_datetime, `{$accountArchive}`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), 0)");
            $stmt->bind_param('isssisss', $roleId, $surname, $firstName, $middleName, $present, $email, $phone, $passwordHash);
        }
        $stmt->execute();
        $newAccountId = $accountId === 0 ? (int)$conn->insert_id : 0;
        if ($accountId > 0 && $accountId === (int)($_SESSION['user_id'] ?? 0)) {
            $_SESSION['surname'] = $surname;
            $_SESSION['firstname'] = $firstName;
            $_SESSION['middlename'] = $middleName;
            $_SESSION['fullname'] = $displayName;
        }
        $conn->close();
        $emailWarning = false;
        if ($newAccountId > 0) {
            try {
                sendInternalAccountCreatedEmail($email, $firstName, $password);
            } catch (Throwable $exception) {
                error_log(sprintf('New internal user %d account email failed: %s', $newAccountId, $exception->getMessage()));
                $emailWarning = true;
            }
        }
        respond(['success' => true, 'emailWarning' => $emailWarning]);
    }

    if ($action === 'editReservation' && $kind === 'reservation' && $id !== false && $id > 0) {
        $reservationId = (int)$id;
        foreach (['status'] as $requiredField) {
            if (!array_key_exists($requiredField, $input)) {
                $conn->close();
                respond(['success' => false, 'error' => 'Reservation details are incomplete. Reload the reservation and try again.'], 400);
            }
        }
        $requestedStatus = strtolower(trim((string)$input['status']));
        $date = (string)($input['date'] ?? '');
        $requestedStart = (string)($input['start'] ?? '');
        $tableId = filter_var($input['tableId'] ?? null, FILTER_VALIDATE_INT);
        $guests = filter_var($input['guests'] ?? null, FILTER_VALIDATE_INT);
        $notes = (string)($input['notes'] ?? '');
        $items = $requestedStatus === 'cancelled' ? [] : ($input['items'] ?? []);
        if (($requestedStatus !== 'cancelled' && (!array_key_exists('date', $input) || !array_key_exists('start', $input)
            || !array_key_exists('tableId', $input) || !array_key_exists('guests', $input) || !array_key_exists('notes', $input) || !array_key_exists('items', $input)))
            || ($requestedStatus !== 'cancelled' && ($tableId === false || $tableId < 1 || $guests === false || $guests < 1 || !is_array($items) || strlen($notes) > 65535))) {
            $conn->close();
            respond(['success' => false, 'error' => 'Enter a valid table, guest count, special request, and preorder.'], 400);
        }

        $requestedItems = [];
        foreach ($items as $item) {
            if (!is_array($item)) {
                $conn->close();
                respond(['success' => false, 'error' => 'A preorder item is invalid.'], 400);
            }
            $itemId = filter_var($item['id'] ?? null, FILTER_VALIDATE_INT);
            $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
            if ($itemId === false || $itemId < 1 || $quantity === false || $quantity < 1 || $quantity > 99 || isset($requestedItems[$itemId])) {
                $conn->close();
                respond(['success' => false, 'error' => 'A preorder item or quantity is invalid.'], 400);
            }
            $requestedItems[$itemId] = $quantity;
        }
        ksort($requestedItems, SORT_NUMERIC);

        $conn->begin_transaction();
        $rejectEdit = static function (string $message, int $status = 409) use ($conn): void {
            $conn->rollback();
            $conn->close();
            respond(['success' => false, 'error' => $message], $status);
        };

        $currentStmt = $conn->prepare('SELECT reservation_id, table_id, reservation_date, start_time, end_time, guests_num, status, notes, edit_frequency FROM reservations WHERE reservation_id = ? FOR UPDATE');
        $currentStmt->bind_param('i', $reservationId);
        $currentStmt->execute();
        $currentReservation = $currentStmt->get_result()->fetch_assoc();
        if (!$currentReservation) $rejectEdit('This reservation could not be found.', 404);

        $currentStatus = strtolower((string)$currentReservation['status']);
        if (in_array($currentStatus, ['completed', 'cancelled', 'no-show', 'rejected'], true)) {
            $rejectEdit('Completed, cancelled, rejected, and no-show reservations cannot be edited.');
        }
        if ($currentStatus === 'ongoing' && (int)$currentReservation['edit_frequency'] >= 3) {
            $rejectEdit('This reservation has reached its edit limit.');
        }
        if (!in_array($currentStatus, ['confirmed', 'ongoing'], true)) {
            $rejectEdit('Only confirmed or ongoing reservations can be edited.');
        }
        $allowedStatuses = $currentStatus === 'confirmed' ? ['confirmed', 'cancelled'] : ['ongoing'];
        if (!in_array($requestedStatus, $allowedStatuses, true)) {
            $rejectEdit('Confirmed reservations can only be cancelled. Ongoing reservations keep their status until the scheduled end time.', 400);
        }
        if ($currentStatus === 'confirmed' && $requestedStatus === 'cancelled') {
            $bookingTimezone = new DateTimeZone('Asia/Manila');
            $cancelledAt = new DateTimeImmutable('now', $bookingTimezone);
            $cancelledAtString = $cancelledAt->format('Y-m-d H:i:s');
            $reservationStart = DateTimeImmutable::createFromFormat(
                '!Y-m-d H:i:s',
                (string)$currentReservation['reservation_date'] . ' ' . (string)$currentReservation['start_time'],
                $bookingTimezone
            );
            $refundEligible = $reservationStart !== false
                && ($reservationStart->getTimestamp() - $cancelledAt->getTimestamp()) >= 86400;

            $refundAmountCents = 0;
            if ($refundEligible) {
                $paymentsStmt = $conn->prepare('SELECT payment_id, paid_amount FROM reservations_payment WHERE reservation_id = ? FOR UPDATE');
                $paymentsStmt->bind_param('i', $reservationId);
                $paymentsStmt->execute();
                $paymentsResult = $paymentsStmt->get_result();
                $paidCents = 0;
                while ($paymentRow = $paymentsResult->fetch_assoc()) {
                    $paidCents += (int)round((float)$paymentRow['paid_amount'] * 100);
                }

                $refundsStmt = $conn->prepare('SELECT refund_id, refund_amount FROM reservations_refund WHERE reservation_id = ? FOR UPDATE');
                $refundsStmt->bind_param('i', $reservationId);
                $refundsStmt->execute();
                $refundsResult = $refundsStmt->get_result();
                while ($refundRow = $refundsResult->fetch_assoc()) {
                    $paidCents -= (int)round((float)$refundRow['refund_amount'] * 100);
                }
                $paidCents = max(0, $paidCents);

                if ($paidCents > 0) {
                    $refundAmount = number_format($paidCents / 100, 2, '.', '');
                    $refundStmt = $conn->prepare('INSERT INTO reservations_refund (reservation_id, refund_datetime, refund_amount) VALUES (?, ?, ?)');
                    $refundStmt->bind_param('iss', $reservationId, $cancelledAtString, $refundAmount);
                    $refundStmt->execute();
                    $refundAmountCents = $paidCents;
                }
            }

            $cancelStmt = $conn->prepare("UPDATE reservations SET status = 'cancelled', cancelled_datetime = ?, edit_frequency = edit_frequency + 1, updated_datetime = ? WHERE reservation_id = ? AND edit_frequency < 3 AND status = 'confirmed'");
            $cancelStmt->bind_param('ssi', $cancelledAtString, $cancelledAtString, $reservationId);
            $cancelStmt->execute();
            if ($cancelStmt->affected_rows !== 1) $rejectEdit('This reservation could not be cancelled. Reload and try again.');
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
                error_log(sprintf('Manager-cancelled reservation %d email failed: %s', $reservationId, $emailException->getMessage()));
                $emailWarning = true;
            }
            if ($refundAmountCents > 0) {
                try {
                    $refundEmailConn = getDB();
                    $refundEmailRecord = getReservationEmailRecord($refundEmailConn, $reservationId);
                    $refundEmailConn->close();
                    if (!$refundEmailRecord) throw new RuntimeException('Cancelled reservation refund email details could not be loaded.');
                    $refundEmailDetails = $refundEmailRecord['details'];
                    $refundDate = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $cancelledAtString, $bookingTimezone);
                    $refundEmailDetails['refund_datetime'] = $refundDate ? $refundDate->format('F j, Y g:i A') : $cancelledAtString;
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
                    error_log(sprintf('Manager-cancelled reservation %d refund email failed: %s', $reservationId, $emailException->getMessage()));
                    $refundEmailSent = false;
                    $emailWarning = true;
                }
            }
            respond(['success' => true, 'emailWarning' => $emailWarning, 'refundEmailSent' => $refundEmailSent]);
        }

        if ($currentStatus === 'confirmed') {
            $bookingTimezone = new DateTimeZone('Asia/Manila');
            $reservationStart = DateTimeImmutable::createFromFormat(
                '!Y-m-d H:i:s',
                (string)$currentReservation['reservation_date'] . ' ' . (string)$currentReservation['start_time'],
                $bookingTimezone
            );
            $now = new DateTimeImmutable('now', $bookingTimezone);
            if ($reservationStart === false
                || ($reservationStart->getTimestamp() - $now->getTimestamp()) < 86400) {
                $rejectEdit('Confirmed reservations can only be edited at least 24 hours before they start.');
            }
        }

        $bookingTimezone = new DateTimeZone('Asia/Manila');
        $today = new DateTimeImmutable('today', $bookingTimezone);
        $nowTime = (new DateTimeImmutable('now', $bookingTimezone))->format('H:i:s');
        $currentDate = (string)$currentReservation['reservation_date'];
        $currentStart = (string)$currentReservation['start_time'];
        $currentEnd = (string)$currentReservation['end_time'];
        $isOngoing = $currentStatus === 'ongoing'
            || ($currentStatus === 'confirmed' && $currentDate === $today->format('Y-m-d')
                && $nowTime >= $currentStart && $nowTime < $currentEnd);
        $currentTableId = (int)$currentReservation['table_id'];
        $dateParsed = DateTimeImmutable::createFromFormat('!Y-m-d', $date, $bookingTimezone);
        $dateErrors = DateTimeImmutable::getLastErrors();
        if ($isOngoing) {
            if ($date !== $currentDate || $tableId !== $currentTableId || $requestedStart !== substr($currentStart, 0, 5)
                || $notes !== (string)($currentReservation['notes'] ?? '')) {
                $rejectEdit('Only the guest count can be changed while a reservation is ongoing.', 400);
            }
            $startSql = $currentStart;
            $endSql = $currentEnd;
        } else {
            $minDate = $today->modify('+1 day');
            $maxDate = oneMonthAfter($today);
            $validStarts = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
            if (!$dateParsed || ($dateErrors && ($dateErrors['warning_count'] || $dateErrors['error_count']))
                || $dateParsed->format('Y-m-d') !== $date || $dateParsed < $minDate || $dateParsed > $maxDate
                || $dateParsed->format('N') === '1'
                || !in_array($requestedStart, $validStarts, true)) {
                $rejectEdit('Choose a date from tomorrow through one month from today, excluding Mondays, and a two-hour slot between 10:00 am and 10:00 pm.', 400);
            }
            $startSql = $requestedStart . ':00';
            $endSql = DateTimeImmutable::createFromFormat('!H:i', $requestedStart, $bookingTimezone)->modify('+2 hours')->format('H:i:s');
        }

        $orderStmt = $conn->prepare("SELECT order_id, status FROM orders WHERE reservation_id = ? AND is_preorder = 1 AND status <> 'cancelled' ORDER BY order_id DESC LIMIT 1 FOR UPDATE");
        $orderStmt->bind_param('i', $reservationId);
        $orderStmt->execute();
        $preorderOrder = $orderStmt->get_result()->fetch_assoc();
        $orderId = $preorderOrder ? (int)$preorderOrder['order_id'] : 0;
        $preorderPaidAmount = 0.0;
        if ($orderId > 0) {
            $paymentStmt = $conn->prepare('SELECT paid_amount FROM order_payment WHERE order_id = ? LIMIT 1 FOR UPDATE');
            $paymentStmt->bind_param('i', $orderId);
            $paymentStmt->execute();
            $paymentRow = $paymentStmt->get_result()->fetch_assoc();
            $preorderPaidAmount = (float)($paymentRow['paid_amount'] ?? 0);
        }
        $currentItems = [];
        $currentPrices = [];
        if ($orderId > 0) {
            $currentItemStmt = $conn->prepare('SELECT menu_item_id, quantity, price FROM order_items WHERE order_id = ?');
            $currentItemStmt->bind_param('i', $orderId);
            $currentItemStmt->execute();
            $currentItemResult = $currentItemStmt->get_result();
            while ($item = $currentItemResult->fetch_assoc()) {
                $itemId = (int)$item['menu_item_id'];
                $currentItems[$itemId] = (int)$item['quantity'];
                $currentPrices[$itemId] = (float)$item['price'];
            }
        }
        ksort($currentItems, SORT_NUMERIC);
        $preorderUnchanged = $currentItems === $requestedItems;
        $preorderEditable = !$preorderOrder || ((string)$preorderOrder['status'] === 'pending' && $preorderPaidAmount <= 0);
        if ($isOngoing && !$preorderUnchanged) {
            $rejectEdit('Only the guest count can be changed while a reservation is ongoing.', 400);
        }
        if (!$preorderEditable && !$preorderUnchanged) {
            $rejectEdit('This preorder can no longer be changed.');
        }

        $tableStmt = $conn->prepare('SELECT t.table_id, t.table_code, t.is_archived, tt.table_type_name, tt.max_capacity, tt.reservation_fee FROM `tables` t JOIN table_types tt ON tt.table_type_id = t.table_type_id WHERE t.table_id = ? FOR UPDATE');
        $tableStmt->bind_param('i', $tableId);
        $tableStmt->execute();
        $table = $tableStmt->get_result()->fetch_assoc();
        if (!$table || ((bool)$table['is_archived'] && $tableId !== $currentTableId)) {
            $rejectEdit('Choose an active room or table.');
        }
        if ($guests > (int)$table['max_capacity']) {
            $rejectEdit('The guest count cannot exceed the selected room or table capacity.', 400);
        }

        if (!$isOngoing) {
            $overlapStmt = $conn->prepare("SELECT reservation_id FROM reservations WHERE table_id = ? AND reservation_date = ? AND reservation_id <> ? AND status NOT IN ('cancelled', 'no-show') AND start_time < ? AND end_time > ? LIMIT 1");
            $overlapStmt->bind_param('isiss', $tableId, $date, $reservationId, $endSql, $startSql);
            $overlapStmt->execute();
            if ($overlapStmt->get_result()->num_rows > 0) {
                $rejectEdit('That room or table is already reserved for the selected date and time. Choose another combination.');
            }
        }

        $updateStmt = $conn->prepare("UPDATE reservations SET table_id = ?, reservation_date = ?, start_time = ?, end_time = ?, notes = ?, guests_num = ?, status = ?, edit_frequency = edit_frequency + 1, updated_datetime = NOW() WHERE reservation_id = ? AND status = ?");
        $updateStmt->bind_param('issssisis', $tableId, $date, $startSql, $endSql, $notes, $guests, $requestedStatus, $reservationId, $currentStatus);
        $updateStmt->execute();
        if ($updateStmt->affected_rows !== 1) $rejectEdit('This reservation could not be updated. Reload and try again.');

        if ($preorderEditable && !$preorderUnchanged) {
            $pricedItems = [];
            $totalCents = 0;
            foreach ($requestedItems as $itemId => $quantity) {
                if (array_key_exists($itemId, $currentPrices)) {
                    $itemPrice = $currentPrices[$itemId];
                } else {
                    $menuStmt = $conn->prepare('SELECT price, is_available, is_archived FROM menu_items WHERE menu_item_id = ? LIMIT 1');
                    $menuStmt->bind_param('i', $itemId);
                    $menuStmt->execute();
                    $menuItem = $menuStmt->get_result()->fetch_assoc();
                    if (!$menuItem || !(bool)$menuItem['is_available'] || (bool)$menuItem['is_archived']) {
                        $rejectEdit('A selected preorder dish is no longer available. Remove it or choose another dish.');
                    }
                    $itemPrice = (float)$menuItem['price'];
                }
                $priceCents = (int)round($itemPrice * 100);
                if ($priceCents < 1) $rejectEdit('A selected preorder dish has an invalid price.', 400);
                $pricedItems[] = ['id' => (int)$itemId, 'quantity' => (int)$quantity, 'price' => number_format($priceCents / 100, 2, '.', '')];
                $totalCents += $priceCents * $quantity;
            }

            if ($orderId === 0 && $pricedItems) {
                $newOrderStmt = $conn->prepare("INSERT INTO orders (reservation_id, status, order_datetime, is_preorder) VALUES (?, 'pending', NOW(), TRUE)");
                $newOrderStmt->bind_param('i', $reservationId);
                $newOrderStmt->execute();
                $orderId = (int)$conn->insert_id;
            }
            if ($orderId > 0) {
                $deleteItems = $conn->prepare('DELETE FROM order_items WHERE order_id = ?');
                $deleteItems->bind_param('i', $orderId);
                $deleteItems->execute();
                $insertItem = $conn->prepare('INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)');
                foreach ($pricedItems as $item) {
                    $insertItem->bind_param('iiis', $orderId, $item['id'], $item['quantity'], $item['price']);
                    $insertItem->execute();
                }
                $orderTotal = number_format($totalCents / 100, 2, '.', '');
                $paymentCheck = $conn->prepare('SELECT order_id FROM order_payment WHERE order_id = ? LIMIT 1');
                $paymentCheck->bind_param('i', $orderId);
                $paymentCheck->execute();
                if ($paymentCheck->get_result()->fetch_assoc()) {
                    $paymentUpdate = $conn->prepare('UPDATE order_payment SET total_amount = ? WHERE order_id = ?');
                    $paymentUpdate->bind_param('si', $orderTotal, $orderId);
                    $paymentUpdate->execute();
                } else {
                    $paymentInsert = $conn->prepare("INSERT INTO order_payment (order_id, total_amount, paid_amount, pay_method, pay_datetime) VALUES (?, ?, 0.00, 'cashless', NOW())");
                    $paymentInsert->bind_param('is', $orderId, $orderTotal);
                    $paymentInsert->execute();
                }
            }
        }

        $paymentRowsStmt = $conn->prepare('SELECT payment_id, paid_amount FROM reservations_payment WHERE reservation_id = ? FOR UPDATE');
        $paymentRowsStmt->bind_param('i', $reservationId);
        $paymentRowsStmt->execute();
        $previousPaymentsCents = 0;
        $paymentRowsResult = $paymentRowsStmt->get_result();
        while ($paymentRow = $paymentRowsResult->fetch_assoc()) {
            $previousPaymentsCents += (int)round((float)$paymentRow['paid_amount'] * 100);
        }
        $refundRowsStmt = $conn->prepare('SELECT refund_id, refund_amount FROM reservations_refund WHERE reservation_id = ? FOR UPDATE');
        $refundRowsStmt->bind_param('i', $reservationId);
        $refundRowsStmt->execute();
        $previousRefundsCents = 0;
        $refundRowsResult = $refundRowsStmt->get_result();
        while ($refundRow = $refundRowsResult->fetch_assoc()) {
            $previousRefundsCents += (int)round((float)$refundRow['refund_amount'] * 100);
        }
        $previouslyPaidCents = max(0, $previousPaymentsCents - $previousRefundsCents);
        $feeCents = (int)round((float)$table['reservation_fee'] * 100);
        $vipSurchargeCents = strtolower((string)$table['table_type_name']) === 'vip' ? max(0, $guests - 15) * 30000 : 0;
        $currentBillCents = $feeCents + $vipSurchargeCents;
        $refundDifferenceCents = max(0, $previouslyPaidCents - $currentBillCents);
        $additionalPaymentCents = max(0, $currentBillCents - $previouslyPaidCents);
        $paymentDateTime = (new DateTimeImmutable('now', $bookingTimezone))->format('Y-m-d H:i:s');
        $paymentRecordAdded = false;

        if ($refundDifferenceCents > 0) {
            $refundAmount = number_format($refundDifferenceCents / 100, 2, '.', '');
            $refundStmt = $conn->prepare('INSERT INTO reservations_refund (reservation_id, refund_datetime, refund_amount) VALUES (?, ?, ?)');
            $refundStmt->bind_param('iss', $reservationId, $paymentDateTime, $refundAmount);
            $refundStmt->execute();
        }
        if ($additionalPaymentCents > 0) {
            $chargedFee = number_format($currentBillCents / 100, 2, '.', '');
            $additionalPaid = number_format($additionalPaymentCents / 100, 2, '.', '');
            $paymentInsert = $conn->prepare("INSERT INTO reservations_payment (reservation_id, charged_fee, paid_amount, pay_method, pay_datetime) VALUES (?, ?, ?, 'cashless', ?)");
            $paymentInsert->bind_param('isss', $reservationId, $chargedFee, $additionalPaid, $paymentDateTime);
            $paymentInsert->execute();
            $paymentRecordAdded = true;
        }

        $conn->commit();
        $conn->close();
        $emailWarning = false;
        $paymentEmailSent = null;
        $refundEmailSent = null;
        try {
            $emailConn = getDB();
            $emailRecord = getReservationEmailRecord($emailConn, $reservationId);
            $emailConn->close();
            if (!$emailRecord) throw new RuntimeException('Updated reservation email details could not be loaded.');
            sendReservationDetailsEmail((string)$emailRecord['email'], $emailRecord['details'], true);
        } catch (Throwable $emailException) {
            if (isset($emailConn) && $emailConn instanceof mysqli) $emailConn->close();
            error_log(sprintf('Manager-edited reservation %d email failed: %s', $reservationId, $emailException->getMessage()));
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
                $paymentEmailDetails['payment_datetime'] = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $paymentDateTime, $bookingTimezone)->format('F j, Y g:i A');
                $paymentEmailDetails['payment_amount'] = '₱' . number_format($additionalPaymentCents / 100, 2);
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
                error_log(sprintf('Manager-edited reservation %d payment email failed: %s', $reservationId, $emailException->getMessage()));
                $paymentEmailSent = false;
                $emailWarning = true;
            }
        }
        if ($refundDifferenceCents > 0) {
            try {
                $refundEmailConn = getDB();
                $refundEmailRecord = getReservationEmailRecord($refundEmailConn, $reservationId);
                $refundEmailConn->close();
                if (!$refundEmailRecord) throw new RuntimeException('Updated reservation refund email details could not be loaded.');
                $refundEmailDetails = $refundEmailRecord['details'];
                $refundDate = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $paymentDateTime, $bookingTimezone);
                $refundEmailDetails['refund_datetime'] = $refundDate ? $refundDate->format('F j, Y g:i A') : $paymentDateTime;
                $refundEmailDetails['refund_amount'] = '₱' . number_format($refundDifferenceCents / 100, 2);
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
                error_log(sprintf('Manager-edited reservation %d refund email failed: %s', $reservationId, $emailException->getMessage()));
                $refundEmailSent = false;
                $emailWarning = true;
            }
        }
        respond(['success' => true, 'emailWarning' => $emailWarning, 'paymentEmailSent' => $paymentEmailSent, 'refundEmailSent' => $refundEmailSent]);
    }

    if ($action === 'save' && $kind === 'table') {
        $tableId = filter_var($input['id'] ?? 0, FILTER_VALIDATE_INT);
        $typeId = filter_var($input['typeId'] ?? null, FILTER_VALIDATE_INT);
        $minimum = filter_var($input['min'] ?? null, FILTER_VALIDATE_INT);
        $maximum = filter_var($input['max'] ?? null, FILTER_VALIDATE_INT);
        $code = trim((string)($input['code'] ?? ''));
        $status = trim((string)($input['status'] ?? 'Available'));
        if ($tableId === false || $tableId < 0 || $typeId === false || $typeId < 1 || $minimum === false || $maximum === false
            || $minimum < 1 || $maximum < $minimum || $maximum > 20 || $code === '' || mb_strlen($code) > 30
            || !in_array($status, ['Available', 'Reserved', 'Occupied', 'Clean-up'], true)) {
            $conn->close();
            respond(['success' => false, 'error' => 'Enter valid room or table details.'], 400);
        }
        $typeStmt = $conn->prepare('SELECT table_type_id FROM table_types WHERE table_type_id = ?');
        $typeStmt->bind_param('i', $typeId);
        $typeStmt->execute();
        if (!$typeStmt->get_result()->fetch_assoc()) {
            $conn->close();
            respond(['success' => false, 'error' => 'Choose a valid room or table type.'], 400);
        }
        $check = $conn->prepare('SELECT table_id FROM `tables` WHERE LOWER(table_code) = LOWER(?) AND table_id <> ? LIMIT 1');
        $check->bind_param('si', $code, $tableId);
        $check->execute();
        if ($check->get_result()->fetch_assoc()) {
            $conn->close();
            respond(['success' => false, 'error' => 'That room or table code is already in use.'], 409);
        }
        $minColumn = minimumCapacityColumn(columns($conn, 'table_types'));
        if ($minColumn) {
            $capacityStmt = $conn->prepare("UPDATE table_types SET `{$minColumn}` = ?, max_capacity = ? WHERE table_type_id = ?");
            $capacityStmt->bind_param('iii', $minimum, $maximum, $typeId);
        } else {
            $capacityStmt = $conn->prepare('UPDATE table_types SET max_capacity = ? WHERE table_type_id = ?');
            $capacityStmt->bind_param('ii', $maximum, $typeId);
        }
        $capacityStmt->execute();
        $fields = columns($conn, 'tables');
        $statusField = statusColumn($fields);
        $databaseStatus = strtolower($status);
        if ($tableId > 0) {
            if ($statusField) {
                $stmt = $conn->prepare("UPDATE `tables` SET table_code = ?, table_type_id = ?, `{$statusField}` = ? WHERE table_id = ? AND `" . archiveColumn($fields) . "` = 0");
                $stmt->bind_param('sisi', $code, $typeId, $databaseStatus, $tableId);
            } else {
                $stmt = $conn->prepare('UPDATE `tables` SET table_code = ?, table_type_id = ? WHERE table_id = ? AND `' . archiveColumn($fields) . '` = 0');
                $stmt->bind_param('sii', $code, $typeId, $tableId);
            }
            $stmt->execute();
            if ($stmt->affected_rows === 0) {
                $verify = $conn->prepare('SELECT table_id FROM `tables` WHERE table_id = ? AND `' . archiveColumn($fields) . '` = 0');
                $verify->bind_param('i', $tableId);
                $verify->execute();
                if (!$verify->get_result()->fetch_assoc()) {
                    $conn->close();
                    respond(['success' => false, 'error' => 'The room or table was not found.'], 404);
                }
            }
        } elseif ($statusField) {
            $stmt = $conn->prepare("INSERT INTO `tables` (table_code, table_type_id, `{$statusField}`) VALUES (?, ?, ?)");
            $stmt->bind_param('sis', $code, $typeId, $databaseStatus);
            $stmt->execute();
        } else {
            $stmt = $conn->prepare('INSERT INTO `tables` (table_code, table_type_id) VALUES (?, ?)');
            $stmt->bind_param('si', $code, $typeId);
            $stmt->execute();
        }
        $conn->close();
        respond(['success' => true]);
    }

    if ($action === 'save' && $kind === 'menu') {
        $menuId = filter_var($input['id'] ?? 0, FILTER_VALIDATE_INT);
        $categoryId = filter_var($input['categoryId'] ?? null, FILTER_VALIDATE_INT);
        $name = trim((string)($input['name'] ?? ''));
        $description = trim((string)($input['description'] ?? ''));
        $prep = filter_var($input['prepMinutes'] ?? null, FILTER_VALIDATE_INT);
        $price = filter_var($input['price'] ?? null, FILTER_VALIDATE_FLOAT);
        $isAvailable = filter_var($input['isAvailable'] ?? null, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        if ($menuId === false || $menuId < 0 || $categoryId === false || $categoryId < 1 || $name === '' || mb_strlen($name) > 255
            || mb_strlen($description) > 1000 || $prep === false || $prep < 1 || $prep > 999 || $price === false || $price < 0 || $isAvailable === null) {
            $conn->close();
            respond(['success' => false, 'error' => 'Enter valid menu item details.'], 400);
        }
        $categoryStmt = $conn->prepare('SELECT menu_type_id FROM menu_types WHERE menu_type_id = ?');
        $categoryStmt->bind_param('i', $categoryId);
        $categoryStmt->execute();
        if (!$categoryStmt->get_result()->fetch_assoc()) {
            $conn->close();
            respond(['success' => false, 'error' => 'Choose a valid menu category.'], 400);
        }
        $menuArchive = archiveColumn(columns($conn, 'menu_items'));
        $duplicateStmt = $conn->prepare("SELECT menu_item_id FROM menu_items WHERE LOWER(item_name) = LOWER(?) AND menu_item_id <> ? AND `{$menuArchive}` = 0 LIMIT 1");
        $duplicateStmt->bind_param('si', $name, $menuId);
        $duplicateStmt->execute();
        if ($duplicateStmt->get_result()->fetch_assoc()) {
            $conn->close();
            respond(['success' => false, 'error' => 'A dish with that name already exists.'], 409);
        }
        $removeImage = ($input['removeImage'] ?? '') === '1';
        $imageSelected = ($input['imageSelected'] ?? '') === '1';
        $uploadedImage = $_FILES['itemImage'] ?? null;
        $newImageName = null;
        if ($imageSelected && (!$uploadedImage || $uploadedImage['error'] === UPLOAD_ERR_NO_FILE)) {
            $conn->close();
            respond(['success' => false, 'error' => 'The selected photo did not reach the server. Choose it again and retry.'], 400);
        }
        if ($uploadedImage && $uploadedImage['error'] !== UPLOAD_ERR_NO_FILE) {
            if ($uploadedImage['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($uploadedImage['tmp_name']) || $uploadedImage['size'] > 5 * 1024 * 1024) {
                $conn->close();
                respond(['success' => false, 'error' => 'Choose a valid dish photo smaller than 5 MB.'], 400);
            }
            $mime = (new finfo(FILEINFO_MIME_TYPE))->file($uploadedImage['tmp_name']);
            $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/gif' => 'gif', 'image/webp' => 'webp'];
            if (!isset($extensions[$mime])) {
                $conn->close();
                respond(['success' => false, 'error' => 'Use a JPG, PNG, GIF, or WebP dish photo.'], 400);
            }
            $newImageName = 'dish-' . bin2hex(random_bytes(12)) . '.' . $extensions[$mime];
        }
        $oldImageName = '';
        if ($menuId > 0) {
            $imageStmt = $conn->prepare('SELECT item_image FROM menu_items WHERE menu_item_id = ?');
            $imageStmt->bind_param('i', $menuId);
            $imageStmt->execute();
            $oldImageName = (string)($imageStmt->get_result()->fetch_assoc()['item_image'] ?? '');
        }
        $availableValue = (int)$isAvailable;
        if ($menuId > 0) {
            $archive = $menuArchive;
            $stmt = $conn->prepare("UPDATE menu_items SET menu_type_id = ?, item_name = ?, description = ?, est_prep_in_min = ?, price = ?, is_available = ? WHERE menu_item_id = ? AND `{$archive}` = 0");
            $stmt->bind_param('issidii', $categoryId, $name, $description, $prep, $price, $availableValue, $menuId);
            $stmt->execute();
            if ($stmt->affected_rows === 0) {
                $verify = $conn->prepare("SELECT menu_item_id FROM menu_items WHERE menu_item_id = ? AND `{$archive}` = 0");
                $verify->bind_param('i', $menuId);
                $verify->execute();
                if (!$verify->get_result()->fetch_assoc()) {
                    $conn->close();
                    respond(['success' => false, 'error' => 'The menu item was not found.'], 404);
                }
            }
        } else {
            $imageValue = $newImageName ?? '';
            $stmt = $conn->prepare('INSERT INTO menu_items (menu_type_id, item_name, description, est_prep_in_min, price, is_available, item_image) VALUES (?, ?, ?, ?, ?, ?, ?)');
            $stmt->bind_param('issidis', $categoryId, $name, $description, $prep, $price, $availableValue, $imageValue);
            $stmt->execute();
            $menuId = (int)$conn->insert_id;
        }
        $imageDirectory = __DIR__ . '/../assets/menu-items';
        if ($newImageName !== null || $removeImage) {
            if (!is_dir($imageDirectory) && !mkdir($imageDirectory, 0755, true) && !is_dir($imageDirectory)) {
                $conn->close();
                respond(['success' => false, 'error' => 'The dish photo could not be saved.'], 500);
            }
        }
        if ($newImageName !== null) {
            $newImagePath = $imageDirectory . '/' . $newImageName;
            if (!move_uploaded_file($uploadedImage['tmp_name'], $newImagePath)) {
                $conn->close();
                respond(['success' => false, 'error' => 'The photo upload did not reach the server storage folder. Check the PHP upload size limit and try again.'], 500);
            }
        }
        if ($newImageName !== null || $removeImage) {
            $imageValue = $newImageName ?? '';
            try {
                $imageUpdate = $conn->prepare('UPDATE menu_items SET item_image = ? WHERE menu_item_id = ?');
                $imageUpdate->bind_param('si', $imageValue, $menuId);
                $imageUpdate->execute();
            } catch (Throwable $exception) {
                if ($newImageName !== null && isset($newImagePath) && is_file($newImagePath)) @unlink($newImagePath);
                throw $exception;
            }
        }
        if (($newImageName !== null || $removeImage) && $oldImageName !== '' && $oldImageName !== $newImageName) {
            $usageStmt = $conn->prepare('SELECT COUNT(*) AS image_uses FROM menu_items WHERE item_image = ?');
            $usageStmt->bind_param('s', $oldImageName);
            $usageStmt->execute();
            $imageUses = (int)($usageStmt->get_result()->fetch_assoc()['image_uses'] ?? 0);
            $oldImagePath = $imageDirectory . '/' . basename($oldImageName);
            if ($imageUses === 0 && is_file($oldImagePath)) @unlink($oldImagePath);
        }
        $conn->close();
        respond(['success' => true]);
    }

    $conn->close();
    respond(['success' => false, 'error' => 'Unknown action.'], 400);
} catch (mysqli_sql_exception $exception) {
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    $message = $exception->getCode() === 1062 ? 'That code or menu item already exists.' : 'The records could not be saved. Please try again.';
    respond(['success' => false, 'error' => $message], $exception->getCode() === 1062 ? 409 : 500);
} catch (Throwable $exception) {
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    respond(['success' => false, 'error' => 'The records could not be loaded. Please try again.'], 500);
}
