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

$date = (string)($_GET['date'] ?? '');
$start = (string)($_GET['start'] ?? '');
$guests = filter_var($_GET['guests'] ?? null, FILTER_VALIDATE_INT);
$editReservationId = filter_var($_GET['reservationId'] ?? 0, FILTER_VALIDATE_INT);
$validStarts = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
$parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
$dateErrors = DateTimeImmutable::getLastErrors();

if (!$parsedDate || ($dateErrors && ($dateErrors['warning_count'] || $dateErrors['error_count']))
    || $parsedDate->format('Y-m-d') !== $date || !in_array($start, $validStarts, true)
    || $guests === false || $guests < 1 || $guests > 20 || $editReservationId === false || $editReservationId < 0) {
    respond(['success' => false, 'error' => 'Choose a valid reservation date, time, and guest count.'], 400);
}

$startTime = DateTimeImmutable::createFromFormat('!H:i', $start);
$endTime = $startTime->modify('+2 hours')->format('H:i:s');

try {
    $conn = getDB();
    refreshReservationStatuses($conn);
    if ($editReservationId > 0) {
        if (($_SESSION['role'] ?? '') !== 'customer' || (int)($_SESSION['user_id'] ?? 0) < 1) {
            $conn->close();
            respond(['success' => false, 'error' => 'Sign in to edit a reservation.'], 401);
        }
        $ownerId = (int)$_SESSION['user_id'];
        $editStmt = $conn->prepare('SELECT reservation_date, status FROM reservations WHERE reservation_id = ? AND cust_id = ? LIMIT 1');
        $editStmt->bind_param('ii', $editReservationId, $ownerId);
        $editStmt->execute();
        $editReservation = $editStmt->get_result()->fetch_assoc();
        $tomorrow = (new DateTimeImmutable('tomorrow', new DateTimeZone('Asia/Manila')))->format('Y-m-d');
        if (!$editReservation || strtolower((string)$editReservation['status']) !== 'confirmed'
            || (string)$editReservation['reservation_date'] === $tomorrow) {
            $conn->close();
            respond(['success' => false, 'error' => 'This reservation is not eligible for editing.'], 409);
        }
    }
    $columnResult = $conn->query('SHOW COLUMNS FROM `tables`');
    $tableColumns = [];
    while ($column = $columnResult->fetch_assoc()) $tableColumns[] = (string)$column['Field'];
    $archiveColumn = in_array('is_archived', $tableColumns, true) ? 'is_archived' : (in_array('is_archive', $tableColumns, true) ? 'is_archive' : null);
    if ($archiveColumn === null) {
        $conn->close();
        respond(['success' => false, 'error' => 'Table availability could not be loaded. Please try again.'], 500);
    }
    $stmt = $conn->prepare("SELECT tt.table_type_id, tt.table_type_name, tt.max_capacity, tt.reservation_fee, tt.description, t.table_id, t.table_code FROM table_types tt JOIN `tables` t ON t.table_type_id = tt.table_type_id WHERE tt.max_capacity >= ? AND t.`{$archiveColumn}` = 0 AND NOT EXISTS (SELECT 1 FROM reservations r WHERE r.table_id = t.table_id AND r.reservation_date = ? AND r.reservation_id <> ? AND r.status NOT IN ('cancelled', 'no-show') AND r.start_time < ? AND r.end_time > ?) ORDER BY tt.table_type_id, t.table_code");
    $stmt->bind_param('isiss', $guests, $date, $editReservationId, $endTime, $start);
    $stmt->execute();
    $result = $stmt->get_result();
    $types = [];

    while ($row = $result->fetch_assoc()) {
        $typeId = (int)$row['table_type_id'];
        if (!isset($types[$typeId])) {
            $types[$typeId] = [
                'id' => $typeId,
                'name' => (string)$row['table_type_name'],
                'capacity' => (int)$row['max_capacity'],
                'fee' => (float)$row['reservation_fee'],
                'description' => (string)($row['description'] ?? ''),
                'tables' => [],
            ];
        }
        $types[$typeId]['tables'][] = [
            'id' => (int)$row['table_id'],
            'code' => (string)$row['table_code'],
        ];
    }
    $conn->close();
    respond(['success' => true, 'types' => array_values($types)]);
} catch (mysqli_sql_exception $exception) {
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
    respond(['success' => false, 'error' => 'Availability could not be loaded. Please try again.'], 500);
}
