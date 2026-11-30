<?php
require_once __DIR__ . '/../includes/auth.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function respond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

try {
    $conn = getDB();
    $stmt = $conn->prepare("SELECT mi.menu_item_id, mi.menu_type_id, mt.menu_type_name, mi.item_name, mi.item_image, mi.description, mi.est_prep_in_min, mi.price, mi.is_available FROM menu_items mi JOIN menu_types mt ON mt.menu_type_id = mi.menu_type_id WHERE mi.is_archived = 0 ORDER BY mi.menu_type_id, mi.menu_item_id");
    $stmt->execute();
    $result = $stmt->get_result();
    $items = [];

    while ($row = $result->fetch_assoc()) {
        $items[] = [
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

    $customer = null;
    if (($_SESSION['role'] ?? '') === 'customer' && (int)($_SESSION['user_id'] ?? 0) > 0) {
        $customerStmt = $conn->prepare('SELECT surname, firstname, middlename, email, phone_num FROM customers WHERE cust_id = ? LIMIT 1');
        $customerId = (int)$_SESSION['user_id'];
        $customerStmt->bind_param('i', $customerId);
        $customerStmt->execute();
        $customerRow = $customerStmt->get_result()->fetch_assoc();
        if ($customerRow) {
            $customer = [
                'surname' => (string)$customerRow['surname'],
                'firstName' => (string)$customerRow['firstname'],
                'middleName' => (string)($customerRow['middlename'] ?? ''),
                'email' => (string)$customerRow['email'],
                'phone' => (string)$customerRow['phone_num'],
            ];
        }
    }

    $conn->close();
    respond(['success' => true, 'csrfToken' => csrfToken(), 'customer' => $customer, 'items' => $items]);
} catch (mysqli_sql_exception $exception) {
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
    respond(['success' => false, 'error' => 'Menu items could not be loaded. Please try again.'], 500);
}
