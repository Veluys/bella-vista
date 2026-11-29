<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('staff');
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#17100e">
  <link rel="icon" type="image/png" href="../assets/images/favicon.png">
  <title>Staff | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/site-layout.css?v=4">
  <link rel="stylesheet" href="../manager/manager.css?v=88">
  <link rel="stylesheet" href="staff.css?v=14">
</head>
<body class="manager-page staff-page">
  <header class="manager-header staff-header">
    <a class="manager-brand" href="#staff-tables-view"><img src="../assets/images/bella-vista-logo.png" alt=""><span>Bella Vista Dining</span></a>
    <a class="manager-role manager-profile-link" href="index.php?tab=profile">Staff</a>
    <a class="manager-logout" href="../logout.php">Logout</a>
  </header>

  <nav class="manager-nav staff-nav" role="tablist" aria-label="Staff sections">
    <button class="active" id="staff-tables-tab" type="button" role="tab" aria-controls="staff-tables-view" aria-selected="true" data-staff-tab="tables">Tables</button>
    <button id="staff-orders-tab" type="button" role="tab" aria-controls="staff-orders-view" aria-selected="false" data-staff-tab="orders">Orders</button>
  </nav>

  <main class="manager-main staff-main">
    <section class="manager-section manager-view table-dashboard" id="staff-tables-view" role="tabpanel" aria-labelledby="staff-tables-tab" data-staff-view="tables">
      <h1>Rooms and Tables</h1>
      <p class="section-subtitle">Monitor room availability and manage room and table details.</p>
      <div class="metric-grid" id="staff-table-metrics" aria-live="polite"></div>
      <h2 class="subsection-title">Current room / table status</h2>
      <form class="table-availability-filters" id="staff-table-filters">
        <label class="visually-hidden" for="staff-table-filter-type">Room type</label>
        <select id="staff-table-filter-type" aria-label="Room type"><option value="all">Room type: All</option><option value="Standard Room">Standard Room</option><option value="Family Room">Family Room</option><option value="VIP Function Room">VIP Function Room</option></select>
        <label class="visually-hidden" for="staff-table-filter-status">Status</label>
        <select id="staff-table-filter-status" aria-label="Status"><option value="all">Status: All</option><option>Available</option><option>Reserved</option><option>Occupied</option><option>Clean-up</option></select>
        <label class="visually-hidden" for="staff-table-filter-capacity">Capacity</label>
        <select id="staff-table-filter-capacity" aria-label="Capacity"><option value="all">Capacity: Any</option><option value="2-4">2 to 4 persons</option><option value="5-8">5 to 8 persons</option><option value="9-20">9 to 20 persons</option></select>
        <button class="primary-button table-filter-apply" type="submit">Filter</button>
        <button class="secondary-button table-filter-reset" id="staff-table-filter-reset" type="button">Reset</button>
      </form>
      <div class="table-availability-table-wrap">
        <table class="table-availability-table manager-data-table bvd-data-table staff-current-table">
          <thead><tr><th>Room / table</th><th>Room type</th><th>Capacity</th><th>Current status</th><th>Reservations</th><th>Actions</th></tr></thead>
          <tbody id="staff-availability-grid" aria-live="polite"></tbody>
        </table>
      </div>
    </section>

    <section class="manager-section manager-view orders-section staff-orders-section" id="staff-orders-view" role="tabpanel" aria-labelledby="staff-orders-tab" data-staff-view="orders" hidden>
      <h2>Orders</h2>
      <p class="section-subtitle">Orders for today’s reservations, grouped by pending, preparing, served, and cancelled.</p>
      <div class="metric-grid order-metrics" id="staff-order-metrics" aria-live="polite"></div>
      <div class="orders-heading"><h3>Order Queue</h3><div class="staff-orders-heading-actions"><button class="primary-button staff-order-archives-button" id="staff-order-archives-button" type="button">Order archives</button></div></div>
      <div class="staff-orders-table-wrap">
        <table class="staff-orders-table">
          <thead><tr><th>Order ID</th><th>Customer Name</th><th>Table Code</th><th>Placed Date</th><th>Status</th><th>Details</th><th>Next status</th></tr></thead>
          <tbody id="staff-orders-grid" aria-live="polite"></tbody>
        </table>
      </div>
    </section>

    <section class="manager-section manager-view staff-profile-section" id="staff-profile-view" role="region" aria-labelledby="staff-profile-heading" data-staff-view="profile" hidden>
      <h1 id="staff-profile-heading">My Profile</h1>
      <p class="section-subtitle">Manage your staff account and personal details.</p>
      <section class="staff-profile-card" aria-labelledby="staff-profile-title">
        <header class="staff-profile-card-heading">
          <h2 id="staff-profile-title">Edit staff profile</h2>
          <p id="staff-profile-meta"></p>
        </header>
        <form class="staff-profile-form" id="staff-profile-form">
          <label class="staff-profile-field">Surname<input id="staff-profile-surname" autocomplete="family-name" maxlength="255" required></label>
          <label class="staff-profile-field">First name<input id="staff-profile-firstname" autocomplete="given-name" maxlength="255" required></label>
          <label class="staff-profile-field">Middle name<input id="staff-profile-middlename" autocomplete="additional-name" maxlength="255"></label>
          <label class="staff-profile-field">Email address<input id="staff-profile-email" type="email" maxlength="255" pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" data-validation-message="Enter an email with @ and a domain ending, such as name@example.com." autocomplete="email" placeholder="Enter your email address" title="Enter a valid email address, such as name@example.com." required></label>
          <label class="staff-profile-field">Phone number<input id="staff-profile-phone" type="tel" minlength="10" maxlength="11" pattern="[0-9]{10,11}" data-validation-message="Enter 10 or 11 digits, using numbers only." inputmode="numeric" autocomplete="tel" placeholder="09XXXXXXXXX" title="Enter 10 or 11 digits, using numbers only."></label>
          <label class="staff-profile-field">Role<input id="staff-profile-role" value="Staff" readonly></label>
          <div class="staff-password-section">
            <h3>Change password</h3>
            <label class="staff-profile-field staff-profile-current-password">Current password<span class="staff-password-control"><input id="staff-profile-current-password" type="password" autocomplete="current-password" placeholder="Enter current password"><button type="button" data-staff-password-toggle="staff-profile-current-password" aria-label="Show current password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
            <div class="staff-password-row">
              <label class="staff-profile-field">New password<span class="staff-password-control"><input id="staff-profile-new-password" type="password" autocomplete="new-password" minlength="8" maxlength="72" placeholder="Enter new password" title="Use 8 to 72 characters if changing your password."><button type="button" data-staff-password-toggle="staff-profile-new-password" aria-label="Show new password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
              <label class="staff-profile-field">Confirm new password<span class="staff-password-control"><input id="staff-profile-confirm-password" type="password" autocomplete="new-password" minlength="8" maxlength="72" placeholder="Re-enter new password" title="Re-enter the same password."><button type="button" data-staff-password-toggle="staff-profile-confirm-password" aria-label="Show confirmation password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg></button></span></label>
            </div>
            <p class="staff-password-hint">Leave password fields blank to keep your current password.</p>
          </div>
          <p class="staff-profile-message" id="staff-profile-message" role="status" aria-live="polite"></p>
          <footer class="staff-profile-actions">
            <button class="secondary-button" type="reset">Cancel</button>
            <button class="primary-button" type="submit">Save changes</button>
          </footer>
        </form>
      </section>
    </section>
  </main>

  <dialog class="table-reservations-dialog" id="staff-table-reservations-dialog" aria-labelledby="staff-table-reservations-title">
    <div class="table-reservations-content">
      <header class="table-reservations-heading">
        <div><span class="dialog-kicker">Room / table details</span><h2 id="staff-table-reservations-title">Room reservations</h2><p id="staff-table-reservations-description"></p></div>
        <span class="table-status-pill" id="staff-table-reservations-status"></span>
      </header>
      <h3 class="table-reservations-count" id="staff-table-reservations-count">0 reservations</h3>
      <div class="table-reservations-list-wrap">
        <table class="table-reservations-list"><thead><tr><th>Reserved by</th><th>Guests</th><th>Schedule</th></tr></thead><tbody id="staff-table-reservations-list"></tbody></table>
      </div>
      <footer class="table-reservations-footer"><button class="secondary-button" type="button" id="close-staff-table-reservations">Close</button></footer>
    </div>
  </dialog>

  <dialog class="table-reservation-detail-dialog" id="staff-table-reservation-detail-dialog" aria-labelledby="staff-table-reservation-detail-title">
    <div class="table-reservation-detail-content">
      <header class="table-reservation-detail-heading">
        <div><h2 id="staff-table-reservation-detail-title">Reservation details</h2><p id="staff-table-reservation-customer"></p></div>
        <button class="dialog-x" type="button" id="close-staff-table-reservation-detail" aria-label="Close">×</button>
      </header>
      <dl class="table-reservation-detail-grid">
        <div><dt>Customer ID</dt><dd id="staff-detail-user-id">—</dd></div>
        <div><dt>Table code</dt><dd id="staff-detail-table">—</dd></div>
        <div><dt>Reservation date</dt><dd id="staff-detail-date">—</dd></div>
        <div><dt>Start time</dt><dd id="staff-detail-start">—</dd></div>
        <div><dt>End time</dt><dd id="staff-detail-end">—</dd></div>
        <div><dt>Guests</dt><dd id="staff-detail-guests">—</dd></div>
        <div><dt>Status</dt><dd id="staff-detail-status">—</dd></div>
        <div><dt>Reservation fee charged</dt><dd id="staff-detail-fee">—</dd></div>
        <div><dt>Extra persons</dt><dd id="staff-detail-extra">—</dd></div>
      </dl>
      <footer class="table-reservation-detail-footer"><button class="secondary-button" type="button" id="close-staff-table-reservation-detail-footer">Close</button></footer>
    </div>
  </dialog>

  <dialog class="table-status-dialog" id="staff-table-status-dialog" aria-labelledby="staff-table-status-title">
    <form id="staff-table-status-form" method="dialog" class="table-status-content">
      <header class="table-status-heading"><div><h2 id="staff-table-status-title">Update room / table status</h2><p>Set the current availability for this room or table.</p></div><button class="dialog-x" type="button" id="close-staff-table-status" aria-label="Close">×</button></header>
      <div class="table-status-summary"><div><strong id="staff-table-status-summary-name"></strong><span id="staff-table-status-summary-capacity"></span></div><div><span>Current status</span><strong id="staff-table-status-current"></strong></div></div>
      <fieldset class="table-status-options"><legend>New status</legend>
        <label class="table-status-choice"><input type="radio" name="staff_new_table_status" value="Available" required><span><strong>Available</strong><small>Ready for guests</small></span></label>
        <label class="table-status-choice"><input type="radio" name="staff_new_table_status" value="Occupied" required><span><strong>Occupied</strong><small>Guests are currently seated</small></span></label>
        <label class="table-status-choice"><input type="radio" name="staff_new_table_status" value="Clean-up" required><span><strong>Clean-up</strong><small>Being cleared and prepared</small></span></label>
      </fieldset>
      <p class="table-status-note">This updates current availability only. Scheduled reservations stay unchanged.</p>
      <footer class="table-status-footer"><button class="secondary-button" type="button" id="cancel-staff-table-status">Cancel</button><button class="primary-button" type="submit">Update</button></footer>
    </form>
  </dialog>

  <dialog class="staff-confirm-dialog" id="staff-confirm-dialog" aria-labelledby="staff-confirm-title">
    <form method="dialog" id="staff-confirm-form">
      <span class="dialog-kicker">Please confirm</span>
      <h2 id="staff-confirm-title">Are you sure?</h2>
      <p id="staff-confirm-message">Mark this order as served?</p>
      <div class="staff-confirm-actions">
        <button class="secondary-button" type="button" id="staff-confirm-cancel">Cancel</button>
        <button class="primary-button" type="submit" id="staff-confirm-submit">Yes, mark served</button>
      </div>
    </form>
  </dialog>

  <dialog class="staff-order-detail-dialog" id="staff-order-detail-dialog" aria-labelledby="staff-order-detail-title">
    <div class="staff-order-detail-content">
      <header class="staff-order-detail-heading">
        <h2 id="staff-order-detail-title">Order details</h2>
        <p>Review the full order before updating its status.</p>
      </header>
      <div id="staff-order-detail-card"></div>
    </div>
  </dialog>

  <dialog class="staff-order-archives-dialog" id="staff-order-archives-dialog" aria-labelledby="staff-order-archives-title">
    <div class="staff-order-archives-content">
      <header class="staff-order-archives-heading">
        <h2 id="staff-order-archives-title">Order archives</h2>
        <p>Archived orders stay available for reference.</p>
      </header>
      <div class="staff-order-archives-table-wrap">
        <table class="staff-order-archives-table">
          <thead><tr><th>Order ID</th><th>Customer Name</th><th>Table Code</th><th>Placed Date</th><th>Status</th><th>Action</th></tr></thead>
          <tbody id="staff-order-archives-rows"></tbody>
        </table>
      </div>
      <footer class="staff-order-archives-footer"><span id="staff-order-archives-count">0 archived orders</span><button class="secondary-button" type="button" id="close-staff-order-archives">Close</button></footer>
    </div>
  </dialog>

  <script>window.STAFF_PROFILE_ACCOUNT_ID = <?= json_encode((int)($_SESSION['account_id'] ?? 0)) ?>; window.STAFF_PROFILE_SURNAME = <?= json_encode((string)($_SESSION['surname'] ?? ''), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>; window.STAFF_PROFILE_FIRSTNAME = <?= json_encode((string)($_SESSION['firstname'] ?? ''), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>; window.STAFF_PROFILE_MIDDLENAME = <?= json_encode((string)($_SESSION['middlename'] ?? ''), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;</script>
  <script src="../js/form-validation.js?v=2" defer></script>
  <script src="staff.js?v=10" defer></script>
</body>
</html>
