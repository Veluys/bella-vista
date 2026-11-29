<?php

function refreshReservationStatuses(mysqli $conn): void
{
    $timezone = new DateTimeZone('Asia/Manila');
    $now = new DateTimeImmutable('now', $timezone);
    $today = $now->format('Y-m-d');
    $nowTime = $now->format('H:i:s');
    $updatedAt = $now->format('Y-m-d H:i:s');

    $startStmt = $conn->prepare("UPDATE reservations SET status = 'ongoing', updated_datetime = ? WHERE status = 'confirmed' AND (reservation_date < ? OR (reservation_date = ? AND start_time <= ?))");
    $startStmt->bind_param('ssss', $updatedAt, $today, $today, $nowTime);
    $startStmt->execute();

    $noShowThreshold = $now->modify('-15 minutes');
    $thresholdDate = $noShowThreshold->format('Y-m-d');
    if ($thresholdDate < $today) {
        $noShowStmt = $conn->prepare("UPDATE reservations r JOIN `tables` t ON t.table_id = r.table_id SET r.status = 'no-show', r.updated_datetime = ? WHERE r.status = 'ongoing' AND t.status <> 'occupied' AND r.reservation_date < ?");
        $noShowStmt->bind_param('ss', $updatedAt, $today);
    } else {
        $thresholdTime = $noShowThreshold->format('H:i:s');
        $noShowStmt = $conn->prepare("UPDATE reservations r JOIN `tables` t ON t.table_id = r.table_id SET r.status = 'no-show', r.updated_datetime = ? WHERE r.status = 'ongoing' AND t.status <> 'occupied' AND (r.reservation_date < ? OR (r.reservation_date = ? AND r.start_time <= ?))");
        $noShowStmt->bind_param('ssss', $updatedAt, $today, $today, $thresholdTime);
    }
    $noShowStmt->execute();

    $completeStmt = $conn->prepare("UPDATE reservations SET status = 'completed', updated_datetime = ? WHERE status = 'ongoing' AND (reservation_date < ? OR (reservation_date = ? AND end_time <= ?))");
    $completeStmt->bind_param('ssss', $updatedAt, $today, $today, $nowTime);
    $completeStmt->execute();

    settleCompletedReservations($conn, $updatedAt, $nowTime);
}

function settleCompletedReservations(mysqli $conn, string $settledAt, string $timeServed): void
{
    $menuItems = [];
    $menuResult = $conn->query('SELECT menu_item_id, price FROM menu_items WHERE price >= 0.01');
    while ($item = $menuResult->fetch_assoc()) {
        $menuItems[] = [
            'id' => (int)$item['menu_item_id'],
            'priceCents' => (int)round((float)$item['price'] * 100),
        ];
    }
    if ($menuItems === []) return;

    $candidateStmt = $conn->prepare("SELECT r.reservation_id FROM reservations r WHERE r.status = 'completed' AND NOT EXISTS (SELECT 1 FROM orders onsite WHERE onsite.reservation_id = r.reservation_id AND onsite.is_preorder = 0) ORDER BY r.reservation_id");
    $candidateStmt->execute();
    $candidateResult = $candidateStmt->get_result();
    $reservationIds = [];
    while ($row = $candidateResult->fetch_assoc()) {
        $reservationIds[] = (int)$row['reservation_id'];
    }

    foreach ($reservationIds as $reservationId) {
        try {
            $conn->begin_transaction();

            $reservationStmt = $conn->prepare("SELECT r.reservation_id, r.table_id, tt.table_type_name, tt.reservation_fee FROM reservations r JOIN `tables` t ON t.table_id = r.table_id JOIN table_types tt ON tt.table_type_id = t.table_type_id WHERE r.reservation_id = ? AND r.status = 'completed' FOR UPDATE");
            $reservationStmt->bind_param('i', $reservationId);
            $reservationStmt->execute();
            $reservation = $reservationStmt->get_result()->fetch_assoc();
            if (!$reservation) {
                $conn->rollback();
                continue;
            }

            $existingOnsiteStmt = $conn->prepare('SELECT order_id FROM orders WHERE reservation_id = ? AND is_preorder = 0 LIMIT 1 FOR UPDATE');
            $existingOnsiteStmt->bind_param('i', $reservationId);
            $existingOnsiteStmt->execute();
            if ($existingOnsiteStmt->get_result()->fetch_assoc()) {
                $conn->rollback();
                continue;
            }

            $preorderTotalCents = 0;
            $preorderItemsStmt = $conn->prepare("SELECT oi.quantity, oi.price FROM orders o JOIN order_items oi ON oi.order_id = o.order_id WHERE o.reservation_id = ? AND o.is_preorder = 1 AND o.status <> 'cancelled' FOR UPDATE");
            $preorderItemsStmt->bind_param('i', $reservationId);
            $preorderItemsStmt->execute();
            $preorderItemsResult = $preorderItemsStmt->get_result();
            while ($item = $preorderItemsResult->fetch_assoc()) {
                $preorderTotalCents += (int)round((float)$item['price'] * 100) * (int)$item['quantity'];
            }

            $reservationPaymentsCents = 0;
            $reservationPaymentsStmt = $conn->prepare('SELECT payment_id, paid_amount FROM reservations_payment WHERE reservation_id = ? FOR UPDATE');
            $reservationPaymentsStmt->bind_param('i', $reservationId);
            $reservationPaymentsStmt->execute();
            $paymentResult = $reservationPaymentsStmt->get_result();
            while ($payment = $paymentResult->fetch_assoc()) {
                $reservationPaymentsCents += (int)round((float)$payment['paid_amount'] * 100);
            }
            $refundStmt = $conn->prepare('SELECT refund_id, refund_amount FROM reservations_refund WHERE reservation_id = ? FOR UPDATE');
            $refundStmt->bind_param('i', $reservationId);
            $refundStmt->execute();
            $refundResult = $refundStmt->get_result();
            while ($refund = $refundResult->fetch_assoc()) {
                $reservationPaymentsCents -= (int)round((float)$refund['refund_amount'] * 100);
            }
            $reservationPaymentsCents = max(0, $reservationPaymentsCents);

            $reservationBillCents = (int)round((float)$reservation['reservation_fee'] * 100);
            $unpaidReservationCents = max(0, $reservationBillCents - $reservationPaymentsCents);
            if ($unpaidReservationCents > 0) {
                $reservationCharge = number_format($reservationBillCents / 100, 2, '.', '');
                $reservationPayment = number_format($unpaidReservationCents / 100, 2, '.', '');
                $reservationPayStmt = $conn->prepare("INSERT INTO reservations_payment (reservation_id, charged_fee, paid_amount, pay_method, pay_datetime) VALUES (?, ?, ?, 'cashless', ?)");
                $reservationPayStmt->bind_param('isss', $reservationId, $reservationCharge, $reservationPayment, $settledAt);
                $reservationPayStmt->execute();
                $reservationPaymentsCents += $unpaidReservationCents;
            }

            $isStandard = strtolower((string)$reservation['table_type_name']) === 'standard';
            $remainingToMinimumCents = $isStandard ? max(0, 100000 - $preorderTotalCents) : 0;
            $onsiteLines = [];
            $onsiteTotalCents = 0;
            do {
                $menuItem = $menuItems[random_int(0, count($menuItems) - 1)];
                $quantity = random_int(1, 3);
                if ($remainingToMinimumCents > $onsiteTotalCents) {
                    $minimumQuantity = (int)ceil(($remainingToMinimumCents - $onsiteTotalCents) / $menuItem['priceCents']);
                    $quantity = max($quantity, $minimumQuantity);
                }
                $onsiteLines[] = ['id' => $menuItem['id'], 'quantity' => $quantity, 'priceCents' => $menuItem['priceCents']];
                $onsiteTotalCents += $menuItem['priceCents'] * $quantity;
            } while (count($onsiteLines) < 1 || $onsiteTotalCents < $remainingToMinimumCents);

            $orderStmt = $conn->prepare("INSERT INTO orders (reservation_id, status, order_datetime, time_served, is_preorder) VALUES (?, 'served', ?, ?, 0)");
            $orderStmt->bind_param('iss', $reservationId, $settledAt, $timeServed);
            $orderStmt->execute();
            $onsiteOrderId = (int)$conn->insert_id;

            $insertItemStmt = $conn->prepare('INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)');
            foreach ($onsiteLines as $line) {
                $price = number_format($line['priceCents'] / 100, 2, '.', '');
                $insertItemStmt->bind_param('iiis', $onsiteOrderId, $line['id'], $line['quantity'], $price);
                $insertItemStmt->execute();
            }

            $ordersStmt = $conn->prepare("SELECT order_id FROM orders WHERE reservation_id = ? AND status <> 'cancelled' ORDER BY order_id FOR UPDATE");
            $ordersStmt->bind_param('i', $reservationId);
            $ordersStmt->execute();
            $ordersResult = $ordersStmt->get_result();
            $orderIds = [];
            while ($order = $ordersResult->fetch_assoc()) {
                $orderIds[] = (int)$order['order_id'];
            }

            $applyReservationCredit = in_array(strtolower((string)$reservation['table_type_name']), ['family', 'vip'], true);
            $creditCents = $applyReservationCredit ? $reservationPaymentsCents : 0;
            $billStmt = $conn->prepare('SELECT quantity, price FROM order_items WHERE order_id = ? FOR UPDATE');
            $existingOrderPaymentStmt = $conn->prepare('SELECT paid_amount FROM order_payment WHERE order_id = ? FOR UPDATE');
            $orderPaymentStmt = $conn->prepare("INSERT INTO order_payment (order_id, total_amount, paid_amount, pay_method, pay_datetime) VALUES (?, ?, ?, 'cashless', ?) ON DUPLICATE KEY UPDATE total_amount = VALUES(total_amount), paid_amount = VALUES(paid_amount), pay_method = VALUES(pay_method), pay_datetime = VALUES(pay_datetime)");
            foreach ($orderIds as $orderId) {
                $billStmt->bind_param('i', $orderId);
                $billStmt->execute();
                $billResult = $billStmt->get_result();
                $orderBillCents = 0;
                while ($item = $billResult->fetch_assoc()) {
                    $orderBillCents += (int)round((float)$item['price'] * 100) * (int)$item['quantity'];
                }
                $existingOrderPaymentStmt->bind_param('i', $orderId);
                $existingOrderPaymentStmt->execute();
                $existingOrderPayment = $existingOrderPaymentStmt->get_result()->fetch_assoc();
                $alreadyPaidCents = $existingOrderPayment
                    ? (int)round((float)$existingOrderPayment['paid_amount'] * 100)
                    : 0;
                $unpaidOrderCents = max(0, $orderBillCents - $alreadyPaidCents);
                $creditForOrderCents = min($unpaidOrderCents, $creditCents);
                $creditCents -= $creditForOrderCents;
                $settledOrderBillCents = max(0, $orderBillCents - $creditForOrderCents);
                $orderBill = number_format($settledOrderBillCents / 100, 2, '.', '');
                $orderPaymentStmt->bind_param('isss', $orderId, $orderBill, $orderBill, $settledAt);
                $orderPaymentStmt->execute();
            }

            $conn->commit();
        } catch (Throwable $exception) {
            try { $conn->rollback(); } catch (Throwable $ignored) {}
            error_log('Completed reservation settlement failed for reservation ' . $reservationId . ': ' . $exception->getMessage());
        }
    }
}
