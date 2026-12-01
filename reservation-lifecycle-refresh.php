<?php
require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/reservation-lifecycle.php';

header('Cache-Control: no-store, max-age=0');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit;
}

$originHost = parse_url((string)($_SERVER['HTTP_ORIGIN'] ?? ''), PHP_URL_HOST);
$requestHost = parse_url('http://' . (string)($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
if (!$originHost || !$requestHost || strcasecmp((string)$originHost, (string)$requestHost) !== 0) {
    http_response_code(403);
    exit;
}

try {
    $conn = getDB();
    refreshReservationStatuses($conn);
    $conn->close();
    http_response_code(204);
} catch (Throwable $exception) {
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
    error_log('Reservation lifecycle refresh failed: ' . $exception->getMessage());
    http_response_code(503);
}
