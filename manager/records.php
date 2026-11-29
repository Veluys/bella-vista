<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('manager');
require_once __DIR__ . '/../includes/config.php';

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
    if (!in_array($table, ['tables', 'menu_items', 'table_types'], true)) {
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

    $menuStmt = $conn->prepare("SELECT mi.menu_item_id, mi.menu_type_id, mt.menu_type_name, mi.item_name, mi.description, mi.est_prep_in_min, mi.price, mi.is_available FROM menu_items mi JOIN menu_types mt ON mt.menu_type_id = mi.menu_type_id WHERE mi.`{$menuArchive}` = 0 ORDER BY mi.menu_type_id, mi.menu_item_id");
    $menuStmt->execute();
    $menuResult = $menuStmt->get_result();
    $menu = [];
    while ($row = $menuResult->fetch_assoc()) {
        $menu[] = [
            'id' => (int)$row['menu_item_id'],
            'categoryId' => (int)$row['menu_type_id'],
            'category' => (string)$row['menu_type_name'],
            'name' => (string)$row['item_name'],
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

    return ['tables' => $tables, 'tableTypes' => array_values($typesById), 'menuItems' => $menu, 'menuTypes' => $categories];
}

try {
    $conn = getDB();
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $data = listRecords($conn);
        $conn->close();
        respond(['success' => true, 'csrfToken' => csrfToken()] + $data);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        $conn->close();
        respond(['success' => false, 'error' => 'Unsupported request method.'], 405);
    }
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        $conn->close();
        respond(['success' => false, 'error' => 'Invalid request.'], 400);
    }
    if (!verifyCsrfToken((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
        $conn->close();
        respond(['success' => false, 'error' => 'This request has expired. Reload the manager page and try again.'], 403);
    }

    $action = (string)($input['action'] ?? '');
    $kind = (string)($input['kind'] ?? '');
    $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

    if ($action === 'delete' && in_array($kind, ['table', 'menu'], true) && $id !== false && $id > 0) {
        $tableName = $kind === 'table' ? 'tables' : 'menu_items';
        $idColumn = $kind === 'table' ? 'table_id' : 'menu_item_id';
        $archive = archiveColumn(columns($conn, $tableName));
        $stmt = $conn->prepare("UPDATE `{$tableName}` SET `{$archive}` = 1 WHERE `{$idColumn}` = ? AND `{$archive}` = 0");
        $stmt->bind_param('i', $id);
        $stmt->execute();
        if ($stmt->affected_rows !== 1) {
            $conn->close();
            respond(['success' => false, 'error' => 'The record was not found or was already archived.'], 404);
        }
        $conn->close();
        respond(['success' => true]);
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
            || !in_array($status, ['Available', 'Reserved', 'Occupied', 'Under Maintenance'], true)) {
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
        if ($tableId > 0) {
            if ($statusField) {
                $stmt = $conn->prepare("UPDATE `tables` SET table_code = ?, table_type_id = ?, `{$statusField}` = ? WHERE table_id = ? AND `" . archiveColumn($fields) . "` = 0");
                $stmt->bind_param('sisi', $code, $typeId, $status, $tableId);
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
            $stmt->bind_param('sis', $code, $typeId, $status);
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
            $stmt = $conn->prepare('INSERT INTO menu_items (menu_type_id, item_name, description, est_prep_in_min, price, is_available) VALUES (?, ?, ?, ?, ?, ?)');
            $stmt->bind_param('issidi', $categoryId, $name, $description, $prep, $price, $availableValue);
            $stmt->execute();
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
