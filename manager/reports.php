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
        COALESCE((SELECT SUM(op.paid_amount) FROM order_payment op WHERE op.pay_datetime >= ? AND op.pay_datetime < ?), 0) AS order_sales,
        COALESCE((SELECT SUM(rp.paid_amount) FROM reservations_payment rp WHERE rp.pay_datetime >= ? AND rp.pay_datetime < ?), 0) AS reservation_payments,
        COALESCE((SELECT SUM(rf.refund_amount) FROM reservations_refund rf WHERE rf.refund_datetime >= ? AND rf.refund_datetime < ?), 0) AS reservation_refunds";
    $salesStmt = $conn->prepare($salesSql);
    $salesStmt->bind_param('ssssss', $startDate, $endDate, $startDate, $endDate, $startDate, $endDate);
    $salesStmt->execute();
    $salesRow = $salesStmt->get_result()->fetch_assoc() ?? [];
    $orderSales = (float)($salesRow['order_sales'] ?? 0);
    $reservationPayments = (float)($salesRow['reservation_payments'] ?? 0);
    $reservationRefunds = (float)($salesRow['reservation_refunds'] ?? 0);
    $reservationSales = $reservationPayments - $reservationRefunds;
    $sales = $orderSales + $reservationSales;

    $reservationsStmt = $conn->prepare('SELECT COUNT(*) AS total_reservations, COALESCE(SUM(guests_num), 0) AS total_guests FROM reservations WHERE reservation_date >= ? AND reservation_date < ?');
    $reservationsStmt->bind_param('ss', $startDate, $endDate);
    $reservationsStmt->execute();
    $reservationTotals = $reservationsStmt->get_result()->fetch_assoc() ?? [];
    $reservations = (int)($reservationTotals['total_reservations'] ?? 0);
    $guests = (int)($reservationTotals['total_guests'] ?? 0);

    $dishesStmt = $conn->prepare('SELECT COALESCE(SUM(oi.quantity), 0) AS total_dishes FROM order_payment op JOIN order_items oi ON oi.order_id = op.order_id WHERE op.pay_datetime >= ? AND op.pay_datetime < ?');
    $dishesStmt->bind_param('ss', $startDate, $endDate);
    $dishesStmt->execute();
    $dishes = (int)($dishesStmt->get_result()->fetch_assoc()['total_dishes'] ?? 0);

    $previousStart = $start->modify('-7 days')->format('Y-m-d');
    $previousEnd = $startDate;
    $previousSummarySql = "SELECT
        COALESCE((SELECT SUM(op.paid_amount) FROM order_payment op WHERE op.pay_datetime >= ? AND op.pay_datetime < ?), 0)
          + COALESCE((SELECT SUM(rp.paid_amount) FROM reservations_payment rp WHERE rp.pay_datetime >= ? AND rp.pay_datetime < ?), 0)
          - COALESCE((SELECT SUM(rf.refund_amount) FROM reservations_refund rf WHERE rf.refund_datetime >= ? AND rf.refund_datetime < ?), 0) AS total_sales,
        (SELECT COUNT(*) FROM reservations WHERE reservation_date >= ? AND reservation_date < ?) AS total_reservations,
        (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_payment op JOIN order_items oi ON oi.order_id = op.order_id WHERE op.pay_datetime >= ? AND op.pay_datetime < ?) AS total_dishes";
    $previousSummaryStmt = $conn->prepare($previousSummarySql);
    $previousSummaryStmt->bind_param(
        'ssssssssss',
        $previousStart, $previousEnd,
        $previousStart, $previousEnd,
        $previousStart, $previousEnd,
        $previousStart, $previousEnd,
        $previousStart, $previousEnd
    );
    $previousSummaryStmt->execute();
    $previousSummary = $previousSummaryStmt->get_result()->fetch_assoc() ?? [];

    $dailyUniqueDishesStmt = $conn->prepare("SELECT COALESCE(SUM(daily_unique_dishes), 0) AS total_daily_unique_dishes FROM (
        SELECT DATE(op.pay_datetime) AS sales_date, COUNT(DISTINCT oi.menu_item_id) AS daily_unique_dishes
        FROM order_payment op
        JOIN order_items oi ON oi.order_id = op.order_id
        WHERE op.pay_datetime >= ? AND op.pay_datetime < ?
        GROUP BY DATE(op.pay_datetime)
    ) AS daily_unique_counts");
    $dailyUniqueDishesStmt->bind_param('ss', $startDate, $endDate);
    $dailyUniqueDishesStmt->execute();
    $totalDailyUniqueDishes = (int)($dailyUniqueDishesStmt->get_result()->fetch_assoc()['total_daily_unique_dishes'] ?? 0);

    $dailySales = [];
    for ($day = 0; $day < 7; $day++) {
        $date = $start->modify('+' . $day . ' days')->format('Y-m-d');
        $dailySales[$date] = 0.0;
    }
    $dailySalesSql = "SELECT sales_date, SUM(amount) AS daily_sales FROM (
        SELECT DATE(op.pay_datetime) AS sales_date, SUM(op.paid_amount) AS amount FROM order_payment op WHERE op.pay_datetime >= ? AND op.pay_datetime < ? GROUP BY DATE(op.pay_datetime)
        UNION ALL
        SELECT DATE(rp.pay_datetime) AS sales_date, SUM(rp.paid_amount) AS amount FROM reservations_payment rp WHERE rp.pay_datetime >= ? AND rp.pay_datetime < ? GROUP BY DATE(rp.pay_datetime)
        UNION ALL
        SELECT DATE(rf.refund_datetime) AS sales_date, -SUM(rf.refund_amount) AS amount FROM reservations_refund rf WHERE rf.refund_datetime >= ? AND rf.refund_datetime < ? GROUP BY DATE(rf.refund_datetime)
    ) AS daily_entries GROUP BY sales_date ORDER BY sales_date";
    $dailySalesStmt = $conn->prepare($dailySalesSql);
    $dailySalesStmt->bind_param('ssssss', $startDate, $endDate, $startDate, $endDate, $startDate, $endDate);
    $dailySalesStmt->execute();
    $dailySalesResult = $dailySalesStmt->get_result();
    while ($dailySalesRow = $dailySalesResult->fetch_assoc()) {
        $date = (string)$dailySalesRow['sales_date'];
        if (array_key_exists($date, $dailySales)) $dailySales[$date] = round((float)$dailySalesRow['daily_sales'], 2);
    }

    $reservationStatuses = [
        'confirmed' => ['label' => 'Confirmed', 'total' => 0, 'tableTypes' => []],
        'ongoing' => ['label' => 'Ongoing', 'total' => 0, 'tableTypes' => []],
        'completed' => ['label' => 'Completed', 'total' => 0, 'tableTypes' => []],
        'cancelled' => ['label' => 'Cancelled', 'total' => 0, 'tableTypes' => []],
        'no-show' => ['label' => 'No-Show', 'total' => 0, 'tableTypes' => []],
    ];
    $statusBreakdownStmt = $conn->prepare("SELECT LOWER(r.status) AS reservation_status, tt.table_type_id, tt.table_type_name, COUNT(*) AS reservation_count
        FROM reservations r
        JOIN `tables` t ON t.table_id = r.table_id
        JOIN table_types tt ON tt.table_type_id = t.table_type_id
        WHERE r.reservation_date >= ? AND r.reservation_date < ?
        GROUP BY LOWER(r.status), tt.table_type_id, tt.table_type_name
        ORDER BY tt.table_type_id");
    $statusBreakdownStmt->bind_param('ss', $startDate, $endDate);
    $statusBreakdownStmt->execute();
    $statusBreakdownResult = $statusBreakdownStmt->get_result();
    while ($statusRow = $statusBreakdownResult->fetch_assoc()) {
        $status = (string)$statusRow['reservation_status'];
        if (!isset($reservationStatuses[$status])) continue;
        $count = (int)$statusRow['reservation_count'];
        $reservationStatuses[$status]['total'] += $count;
        $reservationStatuses[$status]['tableTypes'][] = [
            'id' => (int)$statusRow['table_type_id'],
            'name' => (string)$statusRow['table_type_name'],
            'count' => $count,
        ];
    }

    $menuTypeSalesStmt = $conn->prepare("SELECT mt.menu_type_id AS id, mt.menu_type_name AS name, COALESCE(sales.total_sales, 0) AS total_sales
        FROM menu_types mt
        LEFT JOIN (
            SELECT mi.menu_type_id, SUM(oi.quantity * oi.price) AS total_sales
            FROM order_payment op
            JOIN order_items oi ON oi.order_id = op.order_id
            JOIN menu_items mi ON mi.menu_item_id = oi.menu_item_id
            WHERE op.pay_datetime >= ? AND op.pay_datetime < ?
            GROUP BY mi.menu_type_id
        ) sales ON sales.menu_type_id = mt.menu_type_id
        ORDER BY total_sales DESC, mt.menu_type_name");
    $menuTypeSalesStmt->bind_param('ss', $startDate, $endDate);
    $menuTypeSalesStmt->execute();
    $menuTypeSales = [];
    $menuTypeSalesResult = $menuTypeSalesStmt->get_result();
    while ($menuTypeRow = $menuTypeSalesResult->fetch_assoc()) {
        $menuTypeSales[] = [
            'id' => (int)$menuTypeRow['id'],
            'name' => (string)$menuTypeRow['name'],
            'totalSales' => round((float)$menuTypeRow['total_sales'], 2),
        ];
    }

    $topDishesStmt = $conn->prepare("SELECT mi.menu_item_id AS id, mi.item_name AS name, mt.menu_type_name AS menu_type,
        SUM(oi.quantity * oi.price) AS revenue, SUM(oi.quantity) AS quantity_sold
        FROM order_payment op
        JOIN order_items oi ON oi.order_id = op.order_id
        JOIN menu_items mi ON mi.menu_item_id = oi.menu_item_id
        JOIN menu_types mt ON mt.menu_type_id = mi.menu_type_id
        WHERE op.pay_datetime >= ? AND op.pay_datetime < ?
        GROUP BY mi.menu_item_id, mi.item_name, mt.menu_type_id, mt.menu_type_name
        ORDER BY revenue DESC, quantity_sold DESC, mi.item_name
        LIMIT 5");
    $topDishesStmt->bind_param('ss', $startDate, $endDate);
    $topDishesStmt->execute();
    $topDishes = [];
    $topDishesResult = $topDishesStmt->get_result();
    while ($dishRow = $topDishesResult->fetch_assoc()) {
        $topDishes[] = [
            'id' => (int)$dishRow['id'],
            'name' => (string)$dishRow['name'],
            'menuType' => (string)$dishRow['menu_type'],
            'revenue' => round((float)$dishRow['revenue'], 2),
            'quantitySold' => (int)$dishRow['quantity_sold'],
        ];
    }

    $averageDailyDishes = $dishes / 7;
    $averageDailyUniqueDishes = $totalDailyUniqueDishes / 7;
    $dishesPerGuest = $guests > 0 ? $dishes / $guests : 0;
    $dishesPerReservation = $reservations > 0 ? $dishes / $reservations : 0;

    $conn->close();
    reportResponse([
        'success' => true,
        'weekStart' => $weekStart,
        'startDate' => $startDate,
        'endDate' => $end->modify('-1 day')->format('Y-m-d'),
        'totalSales' => round($sales, 2),
        'dailyAverage' => round($sales / 7, 2),
        'previousWeek' => [
            'totalSales' => round((float)($previousSummary['total_sales'] ?? 0), 2),
            'dailyAverage' => round((float)($previousSummary['total_sales'] ?? 0) / 7, 2),
            'totalReservations' => (int)($previousSummary['total_reservations'] ?? 0),
            'totalDishes' => (int)($previousSummary['total_dishes'] ?? 0),
        ],
        'orderSales' => round($orderSales, 2),
        'reservationSales' => round($reservationSales, 2),
        'reservationPayments' => round($reservationPayments, 2),
        'totalReservations' => $reservations,
        'totalGuests' => $guests,
        'averageDailyReservations' => round($reservations / 7, 2),
        'averageDailyGuests' => round($guests / 7, 2),
        'totalDishes' => $dishes,
        'averageDailyDishes' => round($averageDailyDishes, 2),
        'averageDailyUniqueDishes' => round($averageDailyUniqueDishes, 2),
        'dishesPerGuest' => round($dishesPerGuest, 2),
        'dishesPerReservation' => round($dishesPerReservation, 2),
        'dailySales' => array_map(static fn(string $date, float $amount): array => ['date' => $date, 'amount' => $amount], array_keys($dailySales), array_values($dailySales)),
        'reservationStatusBreakdown' => array_values($reservationStatuses),
        'salesByMenuType' => $menuTypeSales,
        'topDishes' => $topDishes,
    ]);
} catch (Throwable $error) {
    error_log('Manager report query failed: ' . $error->getMessage());
    reportResponse(['success' => false, 'error' => 'Report data could not be loaded from the database.'], 500);
}
