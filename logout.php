<?php
require_once __DIR__ . '/includes/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit('Use POST to sign out.');
}

$csrfToken = (string)($_POST['csrf_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
$origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
$originParts = parse_url($origin);
$requestScheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$expectedParts = parse_url($requestScheme . '://' . (string)($_SERVER['HTTP_HOST'] ?? ''));
$originPort = $originParts['port'] ?? (($originParts['scheme'] ?? '') === 'https' ? 443 : 80);
$expectedPort = $expectedParts['port'] ?? ($requestScheme === 'https' ? 443 : 80);
$sameOrigin = is_array($originParts) && is_array($expectedParts)
    && strtolower((string)($originParts['scheme'] ?? '')) === $requestScheme
    && strtolower((string)($originParts['host'] ?? '')) === strtolower((string)($expectedParts['host'] ?? ''))
    && $originPort === $expectedPort;
if (!verifyCsrfToken($csrfToken) && !$sameOrigin) {
    http_response_code(403);
    exit('This request could not be verified.');
}

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
}
session_destroy();
header('Location: signin.php', true, 303);
exit;
