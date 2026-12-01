<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('manager');
require_once __DIR__ . '/../includes/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

function reportResponse(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$weekStart = trim((string)($_GET['start'] ?? ''));
if ($weekStart === '') {
    $today = new DateTimeImmutable('today');
    $weekStart = $today->modify('-' . $today->format('w') . ' days')->format('Y-m-d');
}
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $weekStart)) {
    reportResponse(['success' => false, 'error' => 'Choose a valid report week.'], 400);
}
$start = DateTimeImmutable::createFromFormat('!Y-m-d', $weekStart);
$dateErrors = DateTimeImmutable::getLastErrors();
if (!$start || ($dateErrors !== false && ($dateErrors['warning_count'] > 0 || $dateErrors['error_count'] > 0)) || $start->format('Y-m-d') !== $weekStart || $start->format('w') !== '0') {
    reportResponse(['success' => false, 'error' => 'Choose a Sunday to start the report week.'], 400);
}
$end = $start->modify('+7 days');
$startDate = $start->format('Y-m-d');
$endDate = $end->format('Y-m-d');

try {
    $conn = getDB();

    $salesSql = "SELECT
        COALESCE((SELECT SUM(op.paid_amount) FROM order_payment op WHERE op.pay_datetime >= ? AND op.pay_datetime < ?), 0)
        + COALESCE((SELECT SUM(rp.paid_amount) FROM reservations_payment rp WHERE rp.pay_datetime >= ? AND rp.pay_datetime < ?), 0)
        - COALESCE((SELECT SUM(rf.refund_amount) FROM reservations_refund rf WHERE rf.refund_datetime >= ? AND rf.refund_datetime < ?), 0)
        AS total_sales";
    $salesStmt = $conn->prepare($salesSql);
    $salesStmt->bind_param('ssssss', $startDate, $endDate, $startDate, $endDate, $startDate, $endDate);
    $salesStmt->execute();
    $sales = (float)($salesStmt->get_result()->fetch_assoc()['total_sales'] ?? 0);

    $reservationsStmt = $conn->prepare('SELECT COUNT(*) AS total_reservations FROM reservations WHERE reservation_date >= ? AND reservation_date < ?');
    $reservationsStmt->bind_param('ss', $startDate, $endDate);
    $reservationsStmt->execute();
    $reservations = (int)($reservationsStmt->get_result()->fetch_assoc()['total_reservations'] ?? 0);

    $dishesStmt = $conn->prepare('SELECT COALESCE(SUM(oi.quantity), 0) AS total_dishes FROM order_payment op JOIN order_items oi ON oi.order_id = op.order_id WHERE op.pay_datetime >= ? AND op.pay_datetime < ?');
    $dishesStmt->bind_param('ss', $startDate, $endDate);
    $dishesStmt->execute();
    $dishes = (int)($dishesStmt->get_result()->fetch_assoc()['total_dishes'] ?? 0);

    $conn->close();
    reportResponse([
        'success' => true,
        'weekStart' => $weekStart,
        'startDate' => $startDate,
        'endDate' => $end->modify('-1 day')->format('Y-m-d'),
        'totalSales' => round($sales, 2),
        'dailyAverage' => round($sales / 7, 2),
        'totalReservations' => $reservations,
        'totalDishes' => $dishes,
    ]);
} catch (Throwable $error) {
    error_log('Manager report query failed: ' . $error->getMessage());
    reportResponse(['success' => false, 'error' => 'Report data could not be loaded from the database.'], 500);
}
