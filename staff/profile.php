<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('staff');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function profileResponse(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (empty($_SESSION['staff_profile_csrf'])) $_SESSION['staff_profile_csrf'] = bin2hex(random_bytes(32));
$userId = (int)($_SESSION['user_id'] ?? 0);
try {
    $conn = getDB();
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $stmt = $conn->prepare("SELECT iu.surname, iu.firstname, iu.middlename, iu.email, iu.phone_num, ir.role_name FROM internal_users iu JOIN internal_roles ir ON ir.role_id = iu.role_id WHERE iu.user_id = ? AND iu.is_archived = 0 LIMIT 1");
        $stmt->bind_param('i', $userId);
        $stmt->execute();
        $profile = $stmt->get_result()->fetch_assoc();
        $conn->close();
        if (!$profile) profileResponse(['success' => false, 'error' => 'Your staff account could not be found.'], 404);
        profileResponse(['success' => true, 'csrfToken' => $_SESSION['staff_profile_csrf'], 'profile' => ['surname' => (string)$profile['surname'], 'firstname' => (string)$profile['firstname'], 'middlename' => (string)($profile['middlename'] ?? ''), 'email' => (string)$profile['email'], 'phone' => (string)$profile['phone_num'], 'role' => ucfirst(strtolower((string)$profile['role_name']))]]);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        $conn->close();
        profileResponse(['success' => false, 'error' => 'Unsupported request method.'], 405);
    }
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || !hash_equals($_SESSION['staff_profile_csrf'], (string)($input['csrfToken'] ?? ''))) {
        $conn->close();
        profileResponse(['success' => false, 'error' => 'This form has expired. Reload the page and try again.'], 403);
    }
    $surname = trim((string)($input['surname'] ?? ''));
    $firstname = trim((string)($input['firstname'] ?? ''));
    $middlename = trim((string)($input['middlename'] ?? ''));
    $displayName = trim(implode(' ', array_filter([$firstname, $middlename, $surname], static fn($part) => $part !== '')));
    $email = trim((string)($input['email'] ?? ''));
    $phone = preg_replace('/\D+/', '', (string)($input['phone'] ?? ''));
    $currentPassword = (string)($input['currentPassword'] ?? '');
    $newPassword = (string)($input['newPassword'] ?? '');
    if ($surname === '' || $firstname === '' || mb_strlen($surname) > 255 || mb_strlen($firstname) > 255 || mb_strlen($middlename) > 255
        || $displayName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 255 || !preg_match('/^[0-9]{10,11}$/', $phone)) {
        $conn->close();
        profileResponse(['success' => false, 'error' => 'Enter a valid name, email address, and 10 or 11 digit phone number.'], 400);
    }
    if ($newPassword !== '' && (strlen($newPassword) < 8 || strlen($newPassword) > 72)) {
        $conn->close();
        profileResponse(['success' => false, 'error' => 'A new password must be between 8 and 72 characters.'], 400);
    }
    $duplicate = $conn->prepare('SELECT user_id FROM internal_users WHERE (LOWER(email) = LOWER(?) OR phone_num = ?) AND user_id <> ? AND is_archived = 0 LIMIT 1');
    $duplicate->bind_param('ssi', $email, $phone, $userId);
    $duplicate->execute();
    if ($duplicate->get_result()->fetch_assoc()) {
        $conn->close();
        profileResponse(['success' => false, 'error' => 'That email address or phone number is already in use.'], 409);
    }
    if ($newPassword !== '') {
        $check = $conn->prepare('SELECT password_hash FROM internal_users WHERE user_id = ? AND is_archived = 0 LIMIT 1');
        $check->bind_param('i', $userId);
        $check->execute();
        $account = $check->get_result()->fetch_assoc();
        if (!$account || !password_verify($currentPassword, (string)$account['password_hash'])) {
            $conn->close();
            profileResponse(['success' => false, 'error' => 'Enter your current password to change it.'], 403);
        }
        $hash = password_hash($newPassword, PASSWORD_DEFAULT);
        $update = $conn->prepare('UPDATE internal_users SET surname = ?, firstname = ?, middlename = ?, email = ?, phone_num = ?, password_hash = ? WHERE user_id = ? AND is_archived = 0');
        $update->bind_param('ssssssi', $surname, $firstname, $middlename, $email, $phone, $hash, $userId);
    } else {
        $update = $conn->prepare('UPDATE internal_users SET surname = ?, firstname = ?, middlename = ?, email = ?, phone_num = ? WHERE user_id = ? AND is_archived = 0');
        $update->bind_param('sssssi', $surname, $firstname, $middlename, $email, $phone, $userId);
    }
    $update->execute();
    $conn->close();
    $_SESSION['fullname'] = $displayName;
    $_SESSION['surname'] = $surname;
    $_SESSION['firstname'] = $firstname;
    $_SESSION['middlename'] = $middlename;
    profileResponse(['success' => true, 'profile' => ['surname' => $surname, 'firstname' => $firstname, 'middlename' => $middlename, 'email' => $email, 'phone' => $phone]]);
} catch (mysqli_sql_exception $exception) {
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    profileResponse(['success' => false, 'error' => 'Your profile could not be saved. Please try again.'], 500);
}
