<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('manager');
$managerAccountId = (int)($_SESSION['account_id'] ?? 0);
$managerName = (string)($_SESSION['fullname'] ?? 'Manager');
$managerSurname = (string)($_SESSION['surname'] ?? '');
$managerFirstname = (string)($_SESSION['firstname'] ?? '');
$managerMiddlename = (string)($_SESSION['middlename'] ?? '');
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0807">
  <link rel="icon" type="image/png" href="../assets/images/favicon.png">
  <title>My Profile | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/site-layout.css?v=4">
  <link rel="stylesheet" href="manager.css?v=55">
  <link rel="stylesheet" href="profile.css?v=3">
</head>
<body class="manager-page manager-profile-page">
  <header class="manager-header">
    <a class="manager-brand" href="index.php"><img src="../assets/images/bella-vista-logo.png" alt=""><span>Bella Vista Dining</span></a>
    <a class="manager-role manager-profile-link current" href="profile.php" aria-current="page">Manager</a>
    <a class="manager-logout" href="../logout.php">Logout</a>
  </header>
  <nav class="manager-nav profile-manager-nav" aria-label="Manager sections">
    <a href="index.php?tab=table">Table</a>
    <a href="index.php?tab=orders">Orders</a>
    <a href="index.php?tab=reservations">Reservations</a>
    <a href="index.php?tab=menu">Menu</a>
    <a href="index.php?tab=staffs">Staffs</a>
    <a href="index.php?tab=customers">Customers &amp; Inquiries</a>
    <a href="index.php?tab=reports">Reports</a>
  </nav>

  <main class="manager-main manager-profile-main">
    <div class="manager-profile-heading">
      <h1>My Profile</h1>
      <p>Manage your manager account and personal details.</p>
    </div>
    <section class="manager-profile-card" aria-labelledby="profile-edit-title">
      <div class="manager-profile-card-heading">
        <h2 id="profile-edit-title">Edit Profile</h2>
        <p id="manager-profile-meta">Loading account details…</p>
      </div>
      <p class="manager-profile-message" id="manager-profile-message" role="status" aria-live="polite"></p>
      <form id="manager-profile-form" class="manager-profile-form">
        <label class="manager-profile-field">Surname<input id="profile-surname" autocomplete="family-name" maxlength="255" required></label>
        <label class="manager-profile-field">First name<input id="profile-first-name" autocomplete="given-name" maxlength="255" required></label>
        <label class="manager-profile-field">Middle name<input id="profile-middle-name" autocomplete="additional-name" maxlength="255"></label>
        <label class="manager-profile-field">Phone number<input id="profile-phone" type="tel" autocomplete="tel" minlength="10" maxlength="11" pattern="[0-9]{10,11}" data-validation-message="Enter 10 or 11 digits, using numbers only." title="Enter 10 or 11 digits, using numbers only." inputmode="numeric"></label>
        <label class="manager-profile-field">Email<input id="profile-email" type="email" autocomplete="email" maxlength="255" pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" data-validation-message="Enter an email with @ and a domain ending, such as name@example.com." title="Enter a valid email address, such as name@example.com." required></label>
        <label class="manager-profile-field manager-profile-current-password">Current password<span class="manager-password-control"><input id="profile-current-password" type="password" autocomplete="current-password" placeholder="Required to change your password"><button type="button" data-password-toggle="profile-current-password" aria-label="Show current password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
        <label class="manager-profile-field">New password<span class="manager-password-control"><input id="profile-password" type="password" autocomplete="new-password" minlength="8" maxlength="72" placeholder="Enter a new password" title="Use 8 to 72 characters if changing your password."><button type="button" data-password-toggle="profile-password" aria-label="Show new password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
        <label class="manager-profile-field">Confirm password<span class="manager-password-control"><input id="profile-confirm-password" type="password" autocomplete="new-password" minlength="8" maxlength="72" placeholder="Confirm your new password" title="Re-enter the same password."><button type="button" data-password-toggle="profile-confirm-password" aria-label="Show confirmation password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
        <footer class="manager-profile-actions">
          <a class="secondary-button" href="index.php">Cancel</a>
          <button class="primary-button" type="submit" id="manager-profile-save">Save Changes</button>
        </footer>
      </form>
    </section>
  </main>
  <script>window.MANAGER_PROFILE_ACCOUNT_ID = <?= json_encode($managerAccountId) ?>; window.MANAGER_PROFILE_NAME = <?= json_encode($managerName, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>; window.MANAGER_PROFILE_SURNAME = <?= json_encode($managerSurname, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>; window.MANAGER_PROFILE_FIRSTNAME = <?= json_encode($managerFirstname, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>; window.MANAGER_PROFILE_MIDDLENAME = <?= json_encode($managerMiddlename, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;</script>
  <script src="../js/form-validation.js?v=2" charset="utf-8" defer></script>
  <script src="profile.js?v=3" charset="utf-8" defer></script>
</body>
</html>
