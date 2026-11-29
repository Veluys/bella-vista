<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('customer');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function inquiryResponse(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) inquiryResponse(['success' => false, 'error' => 'Invalid request.'], 400);
if (empty($_SESSION['inquiry_csrf']) || !hash_equals($_SESSION['inquiry_csrf'], (string)($input['csrf_token'] ?? ''))) {
    inquiryResponse(['success' => false, 'error' => 'This form has expired. Reload the page and try again.'], 403);
}
$name = trim((string)($input['name'] ?? ''));
$email = trim((string)($input['email'] ?? ''));
$message = trim((string)($input['message'] ?? ''));
if ($name === '' || mb_strlen($name) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 255 || $message === '' || mb_strlen($message) > 2000) {
    inquiryResponse(['success' => false, 'error' => 'Enter a valid name, email address, and message.'], 400);
}

try {
    $conn = getDB();
    $stmt = $conn->prepare("INSERT INTO customer_inquiries (cust_id, customer_name, customer_email, message, status, created_at) VALUES (?, ?, ?, ?, 'New', NOW())");
    $customerId = (int)($_SESSION['user_id'] ?? 0);
    $stmt->bind_param('isss', $customerId, $name, $email, $message);
    $stmt->execute();
    $conn->close();
    inquiryResponse(['success' => true]);
} catch (mysqli_sql_exception $exception) {
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    inquiryResponse(['success' => false, 'error' => 'Your inquiry could not be saved. Please try again later.'], 500);
}
