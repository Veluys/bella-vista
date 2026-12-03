<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/reservation-lifecycle.php';
requireRole('customer');

$customerId = (int)($_SESSION['user_id'] ?? 0);
$accountId = (int)($_SESSION['account_id'] ?? 0);
if (empty($_SESSION['customer_account_csrf'])) {
    $_SESSION['customer_account_csrf'] = bin2hex(random_bytes(32));
}

$success = '';
$error = '';
$form = null;
$reservations = [];

try {
    $conn = getDB();
    refreshReservationStatuses($conn);
    $profileQuery = $conn->prepare("SELECT ca.acc_id, ca.cust_id, ca.username, ca.password_hash, c.surname, c.firstname, c.middlename, c.email, c.phone_num FROM customer_accounts ca JOIN customers c ON c.cust_id = ca.cust_id WHERE ca.acc_id = ? AND ca.cust_id = ? AND ca.is_archived = 0 LIMIT 1");
    $profileQuery->bind_param('ii', $accountId, $customerId);
    $profileQuery->execute();
    $profile = $profileQuery->get_result()->fetch_assoc();
    if (!$profile) {
        $conn->close();
        session_destroy();
        redirect('../signin.php');
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $surname = trim((string)($_POST['surname'] ?? ''));
        $firstName = trim((string)($_POST['first_name'] ?? ''));
        $middleName = trim((string)($_POST['middle_name'] ?? ''));
        $email = trim((string)($_POST['email'] ?? ''));
        $phone = trim((string)($_POST['phone'] ?? ''));
        $username = trim((string)($_POST['username'] ?? ''));
        $currentPassword = (string)($_POST['current_password'] ?? '');
        $password = (string)($_POST['password'] ?? '');
        $confirmPassword = (string)($_POST['confirm_password'] ?? '');
        $fullName = trim(implode(' ', array_filter([$firstName, $middleName, $surname], fn($part) => $part !== '')));
        $form = compact('surname', 'firstName', 'middleName', 'email', 'phone', 'username');

        if (!hash_equals($_SESSION['customer_account_csrf'], (string)($_POST['csrf_token'] ?? ''))) {
            $error = 'This form has expired. Please reload the page and try again.';
        } elseif ($surname === '' || $firstName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)
            || !preg_match('/^[0-9]{10,11}$/', $phone) || !preg_match('/^[A-Za-z0-9._-]{3,255}$/', $username)) {
            $error = 'Check your name, email, phone number, and username.';
        } elseif (($password !== '' || $confirmPassword !== '') && (strlen($password) < 8 || strlen($password) > 72)) {
            $error = 'A new password must be between 8 and 72 characters.';
        } elseif (($password !== '' || $confirmPassword !== '') && $password !== $confirmPassword) {
            $error = 'The passwords do not match.';
        } elseif ($password !== '') {
            $storedPassword = (string)$profile['password_hash'];
            $currentPasswordValid = password_verify($currentPassword, $storedPassword)
                || (preg_match('/^[a-f0-9]{64}$/i', $storedPassword)
                    && hash_equals(strtolower($storedPassword), hash('sha256', $currentPassword)));
            if (!$currentPasswordValid) {
                $error = 'Enter your current password to change it.';
            }
        }

        if ($error === '') {
            $emailCheck = $conn->prepare('SELECT cust_id FROM customers WHERE email = ? AND cust_id <> ? LIMIT 1');
            $emailCheck->bind_param('si', $email, $customerId);
            $emailCheck->execute();
            $emailResult = $emailCheck->get_result();
            $emailInUse = $emailResult->num_rows > 0;
            $emailResult->free();

            $usernameCheck = $conn->prepare('SELECT acc_id FROM customer_accounts WHERE username = ? AND acc_id <> ? LIMIT 1');
            $usernameCheck->bind_param('si', $username, $accountId);
            $usernameCheck->execute();
            $usernameResult = $usernameCheck->get_result();
            $usernameInUse = $usernameResult->num_rows > 0;
            $usernameResult->free();

            if ($emailInUse) {
                $error = 'That email is already in use.';
            } elseif ($usernameInUse) {
                $error = 'That username is already in use.';
            } else {
                try {
                    $conn->begin_transaction();
                    $updateCustomer = $conn->prepare('UPDATE customers SET surname = ?, firstname = ?, middlename = ?, email = ?, phone_num = ? WHERE cust_id = ?');
                    $updateCustomer->bind_param('sssssi', $surname, $firstName, $middleName, $email, $phone, $customerId);
                    $updateCustomer->execute();

                    if ($password !== '') {
                        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
                        $updateAccount = $conn->prepare('UPDATE customer_accounts SET username = ?, password_hash = ? WHERE acc_id = ? AND cust_id = ? AND is_archived = 0');
                        $updateAccount->bind_param('ssii', $username, $passwordHash, $accountId, $customerId);
                    } else {
                        $updateAccount = $conn->prepare('UPDATE customer_accounts SET username = ? WHERE acc_id = ? AND cust_id = ? AND is_archived = 0');
                        $updateAccount->bind_param('sii', $username, $accountId, $customerId);
                    }
                    $updateAccount->execute();
                    $conn->commit();
                    $_SESSION['fullname'] = $fullName;
                    $_SESSION['surname'] = $surname;
                    $_SESSION['firstname'] = $firstName;
                    $_SESSION['middlename'] = $middleName;
                    $_SESSION['customer_account_csrf'] = bin2hex(random_bytes(32));
                    $success = 'Your profile has been updated.';
                    $form = null;
                    $profile['surname'] = $surname;
                    $profile['firstname'] = $firstName;
                    $profile['middlename'] = $middleName;
                    $profile['email'] = $email;
                    $profile['phone_num'] = $phone;
                    $profile['username'] = $username;
                } catch (mysqli_sql_exception $exception) {
                    $conn->rollback();
                    error_log('Customer profile update failed: ' . $exception->getMessage());
                    $error = 'Your profile could not be saved. Please check that your email and username are available, then try again.';
                }
            }
        }
    }

    if ($form === null) {
        $form = [
            'surname' => (string)$profile['surname'],
            'firstName' => (string)$profile['firstname'],
            'middleName' => (string)($profile['middlename'] ?? ''),
            'email' => (string)$profile['email'],
            'phone' => (string)$profile['phone_num'],
            'username' => (string)$profile['username'],
        ];
    }

    try {
        $reservationQuery = $conn->prepare("SELECT r.reservation_id, r.table_id, r.reservation_date, r.start_time, r.end_time, r.guests_num, r.status, tt.table_type_name, t.table_code, tt.reservation_fee, COALESCE(rp.charged_fee, 0) AS charged_fee, GREATEST(COALESCE(rp.total_paid, 0) - COALESCE(refunds.refund_amount, 0), 0) AS paid_amount, COALESCE(rp.pay_method, 'cashless') AS pay_method, COALESCE(preorder.items, '') AS preorder_items, COALESCE(refunds.refund_count, 0) AS refund_count, COALESCE(refunds.refund_amount, 0) AS refund_amount FROM reservations r JOIN `tables` t ON t.table_id = r.table_id JOIN table_types tt ON tt.table_type_id = t.table_type_id LEFT JOIN (SELECT reservation_id, SUM(paid_amount) AS total_paid, MAX(charged_fee) AS charged_fee, SUBSTRING_INDEX(GROUP_CONCAT(pay_method ORDER BY pay_datetime DESC, payment_id DESC), ',', 1) AS pay_method FROM reservations_payment GROUP BY reservation_id) rp ON rp.reservation_id = r.reservation_id LEFT JOIN (SELECT reservation_id, GROUP_CONCAT(CONCAT(mi.item_name, ' × ', oi.quantity) ORDER BY mi.item_name SEPARATOR ', ') AS items FROM orders o JOIN order_items oi ON oi.order_id = o.order_id JOIN menu_items mi ON mi.menu_item_id = oi.menu_item_id WHERE o.is_preorder = 1 AND o.status <> 'cancelled' GROUP BY o.reservation_id) preorder ON preorder.reservation_id = r.reservation_id LEFT JOIN (SELECT reservation_id, COUNT(*) AS refund_count, SUM(refund_amount) AS refund_amount FROM reservations_refund GROUP BY reservation_id) refunds ON refunds.reservation_id = r.reservation_id WHERE r.cust_id = ? ORDER BY r.reservation_date DESC, r.start_time DESC, r.reservation_id DESC");
        $reservationQuery->bind_param('i', $customerId);
        $reservationQuery->execute();
        $reservations = $reservationQuery->get_result()->fetch_all(MYSQLI_ASSOC);
    } catch (mysqli_sql_exception $exception) {
        error_log('Customer reservations failed to load: ' . $exception->getMessage());
        $error = $success !== ''
            ? 'Your profile was updated, but your reservations could not be loaded.'
            : 'We could not load your reservations right now. Please try again later.';
    }
    $conn->close();
} catch (mysqli_sql_exception $exception) {
    error_log('Customer account failed to load: ' . $exception->getMessage());
    if (isset($conn) && $conn instanceof mysqli) {
        if ($conn->errno) {
            try { $conn->rollback(); } catch (Throwable $ignored) {}
        }
        $conn->close();
    }
    $error = 'We could not load your account right now. Please try again later.';
    $form ??= isset($profile) ? [
        'surname' => (string)$profile['surname'],
        'firstName' => (string)$profile['firstname'],
        'middleName' => (string)($profile['middlename'] ?? ''),
        'email' => (string)$profile['email'],
        'phone' => (string)$profile['phone_num'],
        'username' => (string)$profile['username'],
    ] : ['surname' => '', 'firstName' => '', 'middleName' => '', 'email' => '', 'phone' => '', 'username' => ''];
}

$reservationTimezone = new DateTimeZone('Asia/Manila');
$reservationNow = new DateTimeImmutable('now', $reservationTimezone);

?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0a0707">
  <link rel="icon" type="image/png" href="../assets/images/favicon.png">
  <title>My Account | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="reservations.css?v=3">
  <link rel="stylesheet" href="account.css?v=4">
  <link rel="stylesheet" href="../css/site-layout.css?v=4">
</head>
<body class="account-page">
  <header class="reservations-header account-header">
    <a class="reservations-brand" href="home.php#home" aria-label="Bella Vista Dining home"><img src="../assets/images/bella-vista-logo.png" alt=""><span>Bella Vista Dining</span></a>
    <nav aria-label="Customer navigation">
      <a href="home.php#home">Home</a><a href="home.php#about">About</a><a href="home.php#menu">Menu</a><a href="home.php#visit">Visit Us</a><a href="reservations.html">Reservation</a><a class="active" href="account.php" aria-current="page">My Account</a><a class="account-logout" href="../logout.php">Logout</a>
    </nav>
  </header>
  <main class="account-main">
    <div class="account-heading"><div><h1>My Account</h1><p>Manage your personal profile, table reservations, and dining history.</p></div></div>
    <?php if ($success !== ''): ?><p class="account-message success" role="status"><?= h($success) ?></p><?php endif; ?>
    <?php if ($error !== ''): ?><p class="account-message error" role="alert"><?= h($error) ?></p><?php endif; ?>

    <section class="account-section profile-section" aria-labelledby="profile-title">
      <h2 id="profile-title">Edit Profile</h2>
      <form method="post" class="profile-form" autocomplete="on">
        <input type="hidden" name="csrf_token" value="<?= h($_SESSION['customer_account_csrf']) ?>">
        <label class="account-field">Surname<input name="surname" value="<?= h((string)$form['surname']) ?>" maxlength="255" autocomplete="family-name" title="Enter your last name." required></label>
        <label class="account-field">First name<input name="first_name" value="<?= h((string)$form['firstName']) ?>" maxlength="255" autocomplete="given-name" title="Enter your first name." required></label>
        <label class="account-field">Middle name<input name="middle_name" value="<?= h((string)$form['middleName']) ?>" maxlength="255" autocomplete="additional-name"></label>
        <label class="account-field">Phone number<input type="tel" name="phone" value="<?= h((string)$form['phone']) ?>" minlength="10" maxlength="11" pattern="[0-9]{10,11}" data-validation-message="Enter 10 or 11 digits, using numbers only." inputmode="numeric" autocomplete="tel" title="Enter 10 or 11 digits, using numbers only." required></label>
        <label class="account-field">Email<input type="email" name="email" value="<?= h((string)$form['email']) ?>" maxlength="255" pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" data-validation-message="Enter an email with @ and a domain ending, such as name@example.com." autocomplete="email" title="Enter a valid email address, such as name@example.com." required></label>
        <label class="account-field">Username<input name="username" value="<?= h((string)$form['username']) ?>" minlength="3" maxlength="255" pattern="[A-Za-z0-9._-]+" data-validation-message="Use letters, numbers, periods, underscores, or hyphens only." autocomplete="username" title="Use at least 3 characters: letters, numbers, periods, underscores, or hyphens." required></label>
        <label class="account-field">Current password<span class="password-control"><input id="account-current-password" type="password" name="current_password" autocomplete="current-password" placeholder="Required to change your password"><button class="password-toggle" type="button" aria-label="Show current password" aria-pressed="false" data-password-toggle="account-current-password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
        <label class="account-field">New password<span class="password-control"><input id="account-password" type="password" name="password" minlength="8" maxlength="72" autocomplete="new-password" placeholder="Enter a new password" title="Use 8 to 72 characters if changing your password."><button class="password-toggle" type="button" aria-label="Show new password" aria-pressed="false" data-password-toggle="account-password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
        <label class="account-field">Confirm new password<span class="password-control"><input id="account-confirm-password" type="password" name="confirm_password" minlength="8" maxlength="72" autocomplete="new-password" placeholder="Confirm your password" title="Re-enter the same password."><button class="password-toggle" type="button" aria-label="Show confirmation password" aria-pressed="false" data-password-toggle="account-confirm-password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
        <div class="profile-actions"><p>To change your password, enter your current password and a new password of at least 8 characters.</p><button type="submit">Save Changes</button></div>
      </form>
    </section>

    <section class="account-section reservations-section" aria-labelledby="reservations-title">
      <div class="account-section-heading"><h2 id="reservations-title">Reservations</h2><span><?= count($reservations) ?> <?= count($reservations) === 1 ? 'reservation' : 'reservations' ?></span></div>
      <?php if ($reservations === []): ?>
        <div class="account-empty">You do not have any reservations yet. <a href="../reservation.html">Book a table</a>.</div>
      <?php else: ?>
        <div class="account-reservation-list">
          <?php foreach ($reservations as $reservation):
              $reference = sprintf('VR-%02d-%s-%d', (int)$reservation['table_id'], date('md', strtotime((string)$reservation['reservation_date'])), (int)$reservation['reservation_id']);
              $status = ucwords(str_replace('-', ' ', (string)$reservation['status']));
              $canCancel = strtolower((string)$reservation['status']) === 'confirmed';
              $tomorrowDate = $reservationNow->setTime(0, 0)->modify('+1 day')->format('Y-m-d');
              $canEdit = strtolower((string)$reservation['status']) === 'confirmed' && (string)$reservation['reservation_date'] !== $tomorrowDate;
              $paid = (float)($reservation['paid_amount'] ?? 0);
              $fee = (float)$reservation['reservation_fee'];
              $vipSurcharge = strtolower((string)$reservation['table_type_name']) === 'vip' ? max(0, (int)$reservation['guests_num'] - 15) * 300 : 0;
              $dateLabel = date('l, F d, Y', strtotime((string)$reservation['reservation_date']));
              $timeLabel = date('g:i A', strtotime((string)$reservation['start_time'])) . ' – ' . date('g:i A', strtotime((string)$reservation['end_time']));
          ?>
          <article class="account-reservation-card">
            <div class="account-receipt-head"><div><span>Reservation Reference Code:</span><strong><?= h($reference) ?></strong></div><div class="account-receipt-paid"><span><?= $paid > 0 ? 'Paid to Date:' : 'Amount Paid:' ?></span><strong>₱<?= number_format($paid, 2) ?></strong></div></div>
            <?php if ((int)$reservation['refund_count'] > 0): ?><p class="account-refund-note">Refund recorded: ₱<?= number_format((float)$reservation['refund_amount'], 2) ?></p><?php endif; ?>
            <div class="account-reservation-details">
              <div><span>Date</span><strong><?= h($dateLabel) ?></strong></div><div><span>Time</span><strong><?= h($timeLabel) ?></strong></div>
              <div><span>Table</span><strong><?= h((string)$reservation['table_type_name'] . ' ' . (string)$reservation['table_code']) ?></strong></div><div><span>Guests</span><strong><?= (int)$reservation['guests_num'] ?> <?= (int)$reservation['guests_num'] === 1 ? 'person' : 'persons' ?></strong></div>
              <div><span>Reservation Fee</span><strong>₱<?= number_format($fee, 2) ?></strong></div><?php if ($vipSurcharge > 0): ?><div><span>VIP Additional Guest Fee</span><strong>₱<?= number_format($vipSurcharge, 2) ?></strong></div><div><span>Total Reservation Bill</span><strong>₱<?= number_format($fee + $vipSurcharge, 2) ?></strong></div><?php endif; ?><div><span>Payment Method</span><strong><?= h(ucfirst((string)($reservation['pay_method'] ?? 'Not recorded'))) ?></strong></div>
              <div class="account-preorder"><span>Pre-Order</span><strong><?= h((string)($reservation['preorder_items'] ?: 'No pre-order recorded')) ?></strong></div>
            </div>
            <div class="account-reservation-meta"><span>Booking details from your reservation history.</span><span class="account-status status-<?= h(strtolower((string)$reservation['status'])) ?>">Status: <?= h($status) ?></span></div>
            <?php if ($canEdit || $canCancel): ?><div class="account-reservation-actions"><?php if ($canEdit): ?><button class="account-reservation-edit" type="button" data-edit-reservation="<?= (int)$reservation['reservation_id'] ?>">Edit Reservation</button><?php endif; ?><?php if ($canCancel): ?><button type="button" data-cancel-reservation="<?= (int)$reservation['reservation_id'] ?>">Cancel Reservation</button><?php endif; ?></div><p class="reservation-action-feedback" data-reservation-feedback="<?= (int)$reservation['reservation_id'] ?>" role="status" aria-live="polite"></p><?php endif; ?>
          </article>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </section>
    <footer class="account-footer"><span>BELLA VISTA DINING</span><a href="../reservation.html">Book another table</a></footer>
  </main>
  <script>window.CUSTOMER_RESERVATION_CSRF = <?= json_encode(csrfToken()) ?>;</script>
  <script src="../js/form-validation.js?v=2" charset="utf-8" defer></script>
  <script src="account.js?v=4" charset="utf-8" defer></script>
</body>
</html>
