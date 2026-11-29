<?php
require_once __DIR__ . '/config.php';

function requireRole(string $role): void
{
    if (($_SESSION['role'] ?? null) !== $role) {
        redirect('../signin.php');
    }
}

function h(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function csrfToken(): string
{
    if (empty($_SESSION['csrf_token']) || !is_string($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verifyCsrfToken(string $token): bool
{
    return isset($_SESSION['csrf_token']) && is_string($_SESSION['csrf_token'])
        && $token !== '' && hash_equals($_SESSION['csrf_token'], $token);
}
