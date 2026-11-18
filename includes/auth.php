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
