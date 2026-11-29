<?php
require_once __DIR__ . '/../includes/auth.php';

$role = (string)($_SESSION['role'] ?? '');
$userId = (int)($_SESSION['user_id'] ?? 0);
$accountId = (int)($_SESSION['account_id'] ?? 0);
if (!in_array($role, ['customer', 'staff', 'manager'], true) || $userId < 1 || $accountId < 1) {
    redirect('../signin.php');
}

$message = '';
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $currentPassword = (string)($_POST['currentPassword'] ?? '');
    $password = (string)($_POST['password'] ?? '');
    $confirmPassword = (string)($_POST['confirmPassword'] ?? '');
    $csrfToken = (string)($_POST['csrf_token'] ?? '');

    if (!verifyCsrfToken($csrfToken)) {
        $error = 'This form has expired. Please reload the page and try again.';
    } elseif ($currentPassword === '' || strlen($password) < 8 || strlen($password) > 72) {
        $error = 'Enter your current password and a new password between 8 and 72 characters.';
    } elseif ($password !== $confirmPassword) {
        $error = 'The passwords do not match.';
    } else {
        try {
            $conn = getDB();
            if ($role === 'customer') {
                $lookup = $conn->prepare('SELECT password_hash FROM customer_accounts WHERE acc_id = ? AND cust_id = ? AND is_archived = 0 LIMIT 1');
                $lookup->bind_param('ii', $accountId, $userId);
            } else {
                $lookup = $conn->prepare('SELECT password_hash FROM internal_users WHERE user_id = ? AND is_archived = 0 LIMIT 1');
                $lookup->bind_param('i', $userId);
            }
            $lookup->execute();
            $account = $lookup->get_result()->fetch_assoc();

            $storedHash = (string)($account['password_hash'] ?? '');
            $currentPasswordValid = $account && (password_verify($currentPassword, $storedHash)
                || (preg_match('/^[a-f0-9]{64}$/i', $storedHash) && hash_equals(strtolower($storedHash), hash('sha256', $currentPassword))));
            if (!$currentPasswordValid) {
                $error = 'Your current password is incorrect.';
            } else {
                $passwordHash = password_hash($password, PASSWORD_DEFAULT);
                if ($role === 'customer') {
                    $update = $conn->prepare('UPDATE customer_accounts SET password_hash = ? WHERE acc_id = ? AND cust_id = ? AND is_archived = 0');
                    $update->bind_param('sii', $passwordHash, $accountId, $userId);
                } else {
                    $update = $conn->prepare('UPDATE internal_users SET password_hash = ? WHERE user_id = ? AND is_archived = 0');
                    $update->bind_param('si', $passwordHash, $userId);
                }
                $update->execute();
                $message = 'Your password has been updated.';
                $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
            }
            $conn->close();
        } catch (mysqli_sql_exception $exception) {
            if (isset($conn) && $conn instanceof mysqli) {
                $conn->close();
            }
            $error = 'We could not reset the password right now. Please try again.';
        }
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0a0707">
  <link rel="icon" type="image/png" href="../assets/images/favicon.png">
  <title>Change Password | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/home.css?v=10">
  <link rel="stylesheet" href="../css/signin.css?v=3">
  <link rel="stylesheet" href="reset-password.css?v=1">
  <link rel="stylesheet" href="../css/site-layout.css?v=4">
</head>
<body class="public-site reset-password-page">
  <main class="landing auth-page" id="home">
    <div class="shade" aria-hidden="true"></div>
    <header class="topbar">
      <nav class="navigation" aria-label="Main navigation">
        <a class="brand" href="../index.html#home" aria-label="Bella Vista Dining home"><img src="../assets/images/bella-vista-logo.png" alt="Bella Vista Dining logo"></a>
        <div class="nav-links"><a href="../index.html#home">Home</a><a href="../index.html#about">About</a><a href="../index.html#menu">Menu</a><a href="../index.html#visit">Visit</a><a href="../reservation.html">Reservation</a></div>
        <a class="sign-in" href="../signin.php">Sign In</a>
      </nav>
    </header>
    <section class="hero-copy" aria-label="Bella Vista Dining">
      <h1 class="wordmark"><span class="wordmark-script">Bella Vista</span><span class="wordmark-main">Dining</span></h1>
      <p class="tagline">A Luxurious Taste of Nature.</p>
    </section>
    <section class="auth-panel reset-panel" aria-labelledby="reset-heading">
      <h2 id="reset-heading">Change password</h2>
      <p class="auth-intro">Confirm your current password before choosing a new one.</p>
      <form class="auth-form" id="reset-form" method="post">
        <input type="hidden" name="csrf_token" value="<?= h(csrfToken()) ?>">
        <label for="current-password">Current password</label>
        <div class="password-field"><input id="current-password" name="currentPassword" type="password" autocomplete="current-password" required><button class="password-toggle" type="button" data-password-toggle="current-password" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button></div>
        <label for="new-password">New password</label>
        <div class="password-field"><input id="new-password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="72" required><button class="password-toggle" type="button" data-password-toggle="new-password" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button></div>
        <label for="confirm-new-password">Confirm new password</label>
        <div class="password-field"><input id="confirm-new-password" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="72" required><button class="password-toggle" type="button" data-password-toggle="confirm-new-password" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button></div>
        <button class="auth-submit" type="submit">Reset password</button>
        <p class="form-message" id="reset-message" aria-live="polite"><?= h($error !== '' ? $error : $message) ?></p>
      </form>
      <div class="signup-prompt"><span>Remembered your password?</span><a class="signup-button" href="../signin.php">Sign In</a></div>
    </section>
  </main>
  <script src="reset-password.js?v=1" charset="utf-8" defer></script>
</body>
</html>
