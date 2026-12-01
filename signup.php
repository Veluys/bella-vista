<?php
require_once __DIR__ . '/includes/auth.php';

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $surname = trim((string)($_POST['surname'] ?? ''));
    $firstName = trim((string)($_POST['firstName'] ?? ''));
    $middleName = trim((string)($_POST['middleName'] ?? ''));
    $email = trim((string)($_POST['email'] ?? ''));
    $phone = trim((string)($_POST['phone'] ?? ''));
    $username = trim((string)($_POST['username'] ?? ''));
    $password = (string)($_POST['password'] ?? '');
    $confirmPassword = (string)($_POST['confirmPassword'] ?? '');
    $fullName = trim(implode(' ', array_filter([$firstName, $middleName, $surname], fn($part) => $part !== '')));

    if ($surname === '' || $firstName === '' || $fullName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || !preg_match('/^[0-9]{10,11}$/', $phone) || !preg_match('/^[A-Za-z0-9._-]{3,255}$/', $username)
        || strlen($password) < 8 || strlen($password) > 72 || $password !== $confirmPassword) {
        $error = 'Please check the form fields and make sure the passwords match.';
    } else {
        $conn = getDB();
        try {
            $emailCheck = $conn->prepare('SELECT cust_id FROM customers WHERE email = ? LIMIT 1');
            $emailCheck->bind_param('s', $email);
            $emailCheck->execute();
            if ($emailCheck->get_result()->num_rows > 0) {
                throw new DomainException('email');
            }
            $conn->begin_transaction();
            $customer = $conn->prepare('INSERT INTO customers (surname, firstname, middlename, email, phone_num) VALUES (?, ?, ?, ?, ?)');
            $customer->bind_param('sssss', $surname, $firstName, $middleName, $email, $phone);
            $customer->execute();
            $customerId = $conn->insert_id;

            $passwordHash = password_hash($password, PASSWORD_DEFAULT);
            $account = $conn->prepare('INSERT INTO customer_accounts (cust_id, username, password_hash, creation_datetime) VALUES (?, ?, ?, NOW())');
            $account->bind_param('iss', $customerId, $username, $passwordHash);
            $account->execute();
            $conn->commit();
            $conn->close();
            redirect('signin.php?registered=1');
        } catch (DomainException $exception) {
            $conn->close();
            $error = 'That email is already in use. Please use a different email.';
        } catch (mysqli_sql_exception $exception) {
            $conn->rollback();
            $error = $exception->getCode() === 1062
                ? 'That username is already in use. Please choose another username.'
                : 'We could not create your account. Please try again.';
            $conn->close();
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
  <link rel="icon" type="image/png" href="assets/images/favicon.png">
  <title>Sign Up | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/home.css?v=10">
  <link rel="stylesheet" href="css/signin.css?v=15">
  <link rel="stylesheet" href="css/signup.css?v=3">
  <link rel="stylesheet" href="css/site-layout.css?v=11">
  <link rel="stylesheet" href="css/auth-fit.css?v=2">
</head>
<body class="public-site signup-site">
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
        <a class="sign-in" href="signin.php">Sign In</a>
      </nav>
    </header>

    <section class="hero-copy" aria-label="Bella Vista Dining">
      <h1 class="wordmark"><span class="wordmark-script">Bella Vista</span><span class="wordmark-main">Dining</span></h1>
      <p class="tagline">A Luxurious Taste of Nature.</p>
    </section>

    <section class="auth-panel signup-panel" aria-labelledby="signup-heading">
      <h2 id="signup-heading">Sign up</h2>
      <p class="auth-intro">Create an account for your next dining experience.</p>
      <form class="auth-form" id="signup-form" method="post">
        <div class="signup-field">
          <label for="surname">Surname</label>
          <input id="surname" name="surname" type="text" maxlength="255" autocomplete="family-name" title="Enter your last name." required>
        </div>

        <div class="signup-field">
          <label for="first-name">First name</label>
          <input id="first-name" name="firstName" type="text" maxlength="255" autocomplete="given-name" title="Enter your first name." required>
        </div>

        <div class="signup-field">
          <label for="middle-name">Middle name <span class="optional-label">(optional)</span></label>
          <input id="middle-name" name="middleName" type="text" maxlength="255" autocomplete="additional-name" title="Enter your middle name, if you have one.">
        </div>

        <div class="signup-field">
          <label for="signup-email">Email</label>
          <input id="signup-email" name="email" type="email" maxlength="255" pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" data-validation-message="Enter an email with @ and a domain ending, such as name@example.com." placeholder="Enter your email" autocomplete="email" title="Enter a valid email address, such as name@example.com." required>
        </div>

        <div class="signup-field">
          <label for="phone-number">Phone number</label>
          <input id="phone-number" name="phone" type="tel" minlength="10" maxlength="11" placeholder="09XXXXXXXXX" autocomplete="tel" inputmode="numeric" pattern="[0-9]{10,11}" data-validation-message="Enter 10 or 11 digits, using numbers only." title="Enter 10 or 11 digits, using numbers only." required>
        </div>

        <div class="signup-field">
          <label for="username">Username</label>
          <input id="username" name="username" type="text" placeholder="Choose a username" autocomplete="username" minlength="3" maxlength="255" pattern="[A-Za-z0-9._-]+" data-validation-message="Use letters, numbers, periods, underscores, or hyphens only." title="Use at least 3 characters: letters, numbers, periods, underscores, or hyphens." required>
        </div>

        <div class="signup-field">
          <label for="signup-password">Password</label>
          <div class="password-field">
            <input id="signup-password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="72" title="Use 8 to 72 characters." required>
            <button class="password-toggle" type="button" data-password-toggle="signup-password" aria-controls="signup-password" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button>
          </div>
        </div>

        <div class="signup-field">
          <label for="confirm-password">Confirm password</label>
          <div class="password-field">
            <input id="confirm-password" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="72" title="Re-enter the same password." required>
            <button class="password-toggle" type="button" data-password-toggle="confirm-password" aria-controls="confirm-password" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button>
          </div>
        </div>

        <button class="auth-submit" type="submit">Sign up</button>
        <p class="form-message" id="signup-message" aria-live="polite"><?= h($error) ?></p>
      </form>
      <div class="signup-prompt account-prompt">
        <span>Already have an account?</span>
        <a class="signup-button" href="signin.php">Sign In</a>
      </div>
    </section>
  </main>
  <script src="js/form-validation.js?v=2" charset="utf-8" defer></script>
  <script src="js/signup.js?v=6" charset="utf-8" defer></script>
</body>
</html>
