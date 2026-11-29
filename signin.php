<?php
require_once __DIR__ . '/includes/auth.php';

$error = (string)($_SESSION['flash_message'] ?? '');
unset($_SESSION['flash_message']);
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $identifier = trim((string)($_POST['email'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    $csrf = (string)($_POST['csrf_token'] ?? '');
    if (!verifyCsrfToken($csrf)) {
        $error = 'This form has expired. Please reload the page and try again.';
    } elseif ($identifier !== '' && $password !== '') {
        $conn = getDB();
        $stmt = $conn->prepare("SELECT ca.acc_id AS account_id, ca.cust_id AS subject_id, ca.password_hash, c.fullname, 'customer' AS role FROM customer_accounts ca JOIN customers c ON c.cust_id = ca.cust_id WHERE (ca.username = ? OR c.email = ?) AND ca.is_archived = 0 LIMIT 1");
        $stmt->bind_param('ss', $identifier, $identifier);
        $stmt->execute();
        $account = $stmt->get_result()->fetch_assoc();

        if (!$account) {
            $stmt = $conn->prepare("SELECT iu.user_id AS account_id, iu.user_id AS subject_id, iu.password_hash, iu.fullname, LOWER(ir.role_name) AS role FROM internal_users iu JOIN internal_roles ir ON ir.role_id = iu.role_id WHERE iu.email = ? AND iu.is_archived = 0 LIMIT 1");
            $stmt->bind_param('s', $identifier);
            $stmt->execute();
            $account = $stmt->get_result()->fetch_assoc();
        }

        $validPassword = false;
        $legacyHash = false;
        if ($account) {
            $storedHash = (string)$account['password_hash'];
            $legacyHash = (bool)preg_match('/^[a-f0-9]{64}$/i', $storedHash)
                && hash_equals(strtolower($storedHash), hash('sha256', $password));
            $validPassword = password_verify($password, $storedHash) || $legacyHash;
            if ($validPassword && $legacyHash) {
                $passwordHash = password_hash($password, PASSWORD_DEFAULT);
                if ($account['role'] === 'customer') {
                    $upgrade = $conn->prepare('UPDATE customer_accounts SET password_hash = ? WHERE acc_id = ? AND is_archived = 0');
                } else {
                    $upgrade = $conn->prepare('UPDATE internal_users SET password_hash = ? WHERE user_id = ? AND is_archived = 0');
                }
                $upgradeId = (int)$account['account_id'];
                $upgrade->bind_param('si', $passwordHash, $upgradeId);
                $upgrade->execute();
            }
        }
        $conn->close();

        if ($validPassword && in_array($account['role'], ['customer', 'staff', 'manager'], true)) {
            session_regenerate_id(true);
            $_SESSION['role'] = $account['role'];
            $_SESSION['user_id'] = (int)$account['subject_id'];
            $_SESSION['account_id'] = (int)$account['account_id'];
            $_SESSION['fullname'] = $account['fullname'];
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
            $destination = ['customer' => 'customer/home.php', 'staff' => 'staff/index.php', 'manager' => 'manager/index.php'];
            redirect($destination[$account['role']]);
        }
    }
    $error = 'The username/email or password is incorrect.';
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0a0707">
  <link rel="icon" type="image/png" href="assets/images/favicon.png">
  <title>Sign In | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/home.css?v=10">
  <link rel="stylesheet" href="css/signin.css?v=3">
  <link rel="stylesheet" href="css/site-layout.css?v=4">
</head>
<body class="public-site">
  <main class="landing auth-page" id="home">
    <div class="shade" aria-hidden="true"></div>

    <header class="topbar">
      <nav class="navigation" aria-label="Main navigation">
        <a class="brand" href="index.html#home" aria-label="Bella Vista Dining home"><img src="assets/images/bella-vista-logo.png" alt="Bella Vista Dining logo"></a>
        <div class="nav-links">
          <a href="index.html#home">Home</a>
          <a href="index.html#about">About</a>
          <a href="index.html#menu">Menu</a>
          <a href="index.html#visit">Visit</a>
          <a href="reservation.html">Reservation</a>
        </div>
        <a class="sign-in" href="signup.php">Sign Up</a>
      </nav>
    </header>

    <section class="hero-copy" aria-label="Bella Vista Dining">
      <h1 class="wordmark"><span class="wordmark-script">Bella Vista</span><span class="wordmark-main">Dining</span></h1>
      <p class="tagline">A Luxurious Taste of Nature.</p>
    </section>

    <section class="auth-panel" aria-labelledby="signin-heading">
      <h2 id="signin-heading">Sign in</h2>
      <form class="auth-form" id="signin-form" method="post">
        <input type="hidden" name="csrf_token" value="<?= h(csrfToken()) ?>">
        <label for="email">Email or username</label>
        <input id="email" name="email" type="text" placeholder="Enter your email or username" autocomplete="username" required>

        <label for="password">Password</label>
        <div class="password-field">
          <input id="password" name="password" type="password" placeholder="Enter your password" autocomplete="current-password" required>
          <button class="password-toggle" id="password-toggle" type="button" aria-label="Show password" aria-pressed="false" title="Show password">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path>
              <circle cx="12" cy="12" r="3"></circle>
              <path class="eye-slash" d="m3 3 18 18"></path>
            </svg>
          </button>
        </div>

        <button class="auth-submit" type="submit">Sign in</button>
        <p class="form-message" id="form-message" aria-live="polite"><?= h($error) ?></p>
      </form>
      <div class="signup-prompt">
        <span>don't have an account?</span>
        <a class="signup-button" href="signup.php">Sign Up</a>
      </div>
      <div class="signup-prompt"><span>To change your password, sign in first.</span></div>
    </section>
  </main>
  <script src="js/signin.js?v=3" charset="utf-8" defer></script>
</body>
</html>
