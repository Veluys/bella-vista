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
}
