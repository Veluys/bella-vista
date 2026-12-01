<?php
require_once __DIR__ . '/includes/auth.php';

$error = isset($_GET['registered']) ? 'Your account was created. Please sign in.' : '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $identifier = trim((string)($_POST['email'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    if ($identifier !== '' && $password !== '') {
        $conn = getDB();
        $stmt = $conn->prepare("SELECT ca.acc_id AS account_id, ca.cust_id AS subject_id, ca.password_hash, c.surname, c.firstname, c.middlename, TRIM(CONCAT_WS(' ', NULLIF(TRIM(c.firstname), ''), NULLIF(TRIM(c.middlename), ''), NULLIF(TRIM(c.surname), ''))) AS fullname, 'customer' AS role FROM customer_accounts ca JOIN customers c ON c.cust_id = ca.cust_id WHERE (BINARY ca.username = BINARY ? OR c.email = ?) AND ca.is_archived = 0 LIMIT 1");
        $stmt->bind_param('ss', $identifier, $identifier);
        $stmt->execute();
        $account = $stmt->get_result()->fetch_assoc();

        if (!$account) {
            $stmt = $conn->prepare("SELECT iu.user_id AS account_id, iu.user_id AS subject_id, iu.password_hash, iu.surname, iu.firstname, iu.middlename, TRIM(CONCAT_WS(' ', NULLIF(TRIM(iu.firstname), ''), NULLIF(TRIM(iu.middlename), ''), NULLIF(TRIM(iu.surname), ''))) AS fullname, LOWER(ir.role_name) AS role FROM internal_users iu JOIN internal_roles ir ON ir.role_id = iu.role_id WHERE iu.email = ? AND iu.is_archived = 0 LIMIT 1");
            $stmt->bind_param('s', $identifier);
            $stmt->execute();
            $account = $stmt->get_result()->fetch_assoc();
        }

        $conn->close();
        $validPassword = false;
        if ($account) {
            $storedHash = (string)$account['password_hash'];
            $validPassword = password_verify($password, $storedHash)
                || (preg_match('/^[a-f0-9]{64}$/i', $storedHash) && hash_equals(strtolower($storedHash), hash('sha256', $password)));
        }

        if ($validPassword && in_array($account['role'], ['customer', 'staff', 'manager'], true)) {
            session_regenerate_id(true);
            $_SESSION['role'] = $account['role'];
            $_SESSION['user_id'] = (int)$account['subject_id'];
            $_SESSION['account_id'] = (int)$account['account_id'];
            $_SESSION['fullname'] = $account['fullname'];
            $_SESSION['surname'] = (string)$account['surname'];
            $_SESSION['firstname'] = (string)$account['firstname'];
            $_SESSION['middlename'] = (string)($account['middlename'] ?? '');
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
  <link rel="stylesheet" href="css/signin.css?v=15">
  <link rel="stylesheet" href="css/site-layout.css?v=11">
  <link rel="stylesheet" href="css/auth-fit.css?v=2">
</head>
<body class="public-site signin-site">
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

    <section class="auth-panel signin-panel" aria-labelledby="signin-heading">
      <h2 id="signin-heading">Sign in</h2>
      <p class="auth-intro">Sign in to manage your reservations.</p>
      <form class="auth-form" id="signin-form" method="post">
        <label for="email">Email or username</label>
        <input id="email" name="email" type="text" pattern="[A-Za-z0-9._-]{3,255}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" data-validation-message="Enter a valid username or email address." placeholder="Enter your email or username" autocomplete="username" title="Enter a username or a valid email address, such as name@example.com." required>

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
      <div class="signin-actions">
        <div class="signup-prompt forgot-prompt">
          <span>Forgot your password?</span>
          <a class="signup-button" href="customer/reset-password.php">Reset password</a>
        </div>
        <div class="signup-prompt account-prompt">
          <span>Don't have an account?</span>
          <a class="signup-button" href="signup.php">Sign up</a>
        </div>
      </div>
    </section>
  </main>
  <script src="js/form-validation.js?v=2" charset="utf-8" defer></script>
  <script src="js/signin.js?v=4" charset="utf-8" defer></script>
</body>
</html>
