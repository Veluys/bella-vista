<?php
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

define('DB_HOST', getenv('BELLA_DB_HOST') ?: 'localhost');
define('DB_USER', getenv('BELLA_DB_USER') ?: 'root');
define('DB_PASS', getenv('BELLA_DB_PASS') !== false ? getenv('BELLA_DB_PASS') : '');
define('DB_NAME', getenv('BELLA_DB_NAME') ?: 'restaurant');
define('DB_PORT', (int)(getenv('BELLA_DB_PORT') ?: 3307));

function getDB(): mysqli {
    if (!in_array(DB_HOST, ['localhost', '127.0.0.1', '::1'], true) && DB_PASS === '') {
        die('Database connection failed. Please try again later.');
    }
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT);
    if ($conn->connect_error) {
        die('Database connection failed. Please try again later.');
    }
    return $conn;
}

function redirect(string $url): never {
    header("Location: $url");
    exit;
}
