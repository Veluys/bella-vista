<?php
require_once __DIR__ . '/../includes/auth.php';

if (empty($_SESSION['password_reset_csrf'])) {
    $_SESSION['password_reset_csrf'] = bin2hex(random_bytes(32));
}

$message = '';
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim((string)($_POST['email'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    $confirmPassword = (string)($_POST['confirmPassword'] ?? '');
    $csrfToken = (string)($_POST['csrf_token'] ?? '');

    if (!hash_equals($_SESSION['password_reset_csrf'], $csrfToken)) {
        $error = 'This form has expired. Please reload the page and try again.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8 || strlen($password) > 72) {
        $error = 'Enter a valid email and a password between 8 and 72 characters.';
    } elseif ($password !== $confirmPassword) {
        $error = 'The passwords do not match.';
    } else {
        try {
            $conn = getDB();
            $lookup = $conn->prepare("SELECT ca.acc_id AS account_id, 'customer' AS account_type FROM customer_accounts ca JOIN customers c ON c.cust_id = ca.cust_id WHERE c.email = ? AND ca.is_archived = 0 UNION ALL SELECT iu.user_id AS account_id, 'internal' AS account_type FROM internal_users iu WHERE iu.email = ? AND iu.is_archived = 0 LIMIT 1");
            $lookup->bind_param('ss', $email, $email);
            $lookup->execute();
            $account = $lookup->get_result()->fetch_assoc();

            if ($account) {
                $passwordHash = password_hash($password, PASSWORD_DEFAULT);
                if ($account['account_type'] === 'customer') {
                    $update = $conn->prepare('UPDATE customer_accounts SET password_hash = ? WHERE acc_id = ? AND is_archived = 0');
                } else {
                    $update = $conn->prepare('UPDATE internal_users SET password_hash = ? WHERE user_id = ? AND is_archived = 0');
                }
                $accountId = (int)$account['account_id'];
                $update->bind_param('si', $passwordHash, $accountId);
                $update->execute();
            }
            $conn->close();
            $message = 'If an active account matches that email, its password has been reset. You can now sign in.';
            $_SESSION['password_reset_csrf'] = bin2hex(random_bytes(32));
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
  <title>Reset Password | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/home.css?v=10">
  <link rel="stylesheet" href="../css/signin.css?v=15">
  <link rel="stylesheet" href="reset-password.css?v=8">
  <link rel="stylesheet" href="../css/site-layout.css?v=11">
  <link rel="stylesheet" href="../css/auth-fit.css?v=2">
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
      <h2 id="reset-heading">Reset password</h2>
      <p class="auth-intro">Enter your email and choose a new password.</p>
      <form class="auth-form" id="reset-form" method="post">
        <input type="hidden" name="csrf_token" value="<?= h($_SESSION['password_reset_csrf']) ?>">
        <label for="reset-email">Email</label>
        <input id="reset-email" name="email" type="email" maxlength="255" pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" data-validation-message="Enter an email with @ and a domain ending, such as name@example.com." autocomplete="email" placeholder="Enter your email" title="Enter a valid email address, such as name@example.com." value="<?= h((string)($_POST['email'] ?? '')) ?>" required>
        <label for="new-password">New password</label>
        <div class="password-field"><input id="new-password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="72" title="Use 8 to 72 characters." required><button class="password-toggle" type="button" data-password-toggle="new-password" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button></div>
        <label for="confirm-new-password">Confirm new password</label>
        <div class="password-field"><input id="confirm-new-password" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="72" title="Re-enter the same password." required><button class="password-toggle" type="button" data-password-toggle="confirm-new-password" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button></div>
        <button class="auth-submit" type="submit">Reset password</button>
        <p class="form-message" id="reset-message" aria-live="polite"><?= h($error !== '' ? $error : $message) ?></p>
      </form>
      <div class="signup-prompt"><span>Remembered your password?</span><a class="signup-button" href="../signin.php">Sign In</a></div>
    </section>
  </main>
  <script src="../js/form-validation.js?v=2" charset="utf-8" defer></script>
  <script src="reset-password.js?v=1" charset="utf-8" defer></script>
</body>
</html>
