<?php
require_once __DIR__ . '/config.php';

function requireRole(string $role): void
{
    if (($_SESSION['role'] ?? null) !== $role) {
        redirect('../signin.php');
    }

    if (in_array($role, ['staff', 'manager'], true)) {
        $userId = (int)($_SESSION['user_id'] ?? 0);
        $conn = getDB();
        $stmt = $conn->prepare("SELECT iu.user_id FROM internal_users iu JOIN internal_roles ir ON ir.role_id = iu.role_id WHERE iu.user_id = ? AND iu.is_archived = 0 AND LOWER(ir.role_name) = ? LIMIT 1");
        $stmt->bind_param('is', $userId, $role);
        $stmt->execute();
        $activeAccount = $stmt->get_result()->fetch_assoc();
        $conn->close();
        if (!$activeAccount) {
            $_SESSION = [];
            session_destroy();
            redirect('../signin.php');
        }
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
