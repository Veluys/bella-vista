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
  <link rel="stylesheet" href="../manager/manager.css?v=11">
  <link rel="stylesheet" href="../css/site-layout.css?v=4">
  <link rel="stylesheet" href="staff.css?v=5">
</head>
<body class="manager-page staff-page">
  <header class="manager-header staff-header">
    <a class="manager-brand" href="#staff-tables-view"><img src="../assets/images/bella-vista-logo.png" alt=""><span>Bella Vista Dining</span></a>
    <span class="manager-role">Staff</span>
    <form class="logout-form" method="post" action="../logout.php"><input type="hidden" name="csrf_token" value="<?= h(csrfToken()) ?>"><button class="manager-logout" type="submit">Logout</button></form>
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
      <h2 class="subsection-title">Table Availability</h2>
      <div class="availability-grid" id="staff-availability-grid"></div>
    </section>

    <section class="manager-section manager-view orders-section staff-orders-section" id="staff-orders-view" role="tabpanel" aria-labelledby="staff-orders-tab" data-staff-view="orders" hidden>
      <h2>Orders</h2>
      <p class="section-subtitle">Move orders through each step. Confirm before marking one served.</p>
      <div class="metric-grid order-metrics" id="staff-order-metrics" aria-live="polite"></div>
      <div class="orders-heading"><h3>Order Queue</h3><span id="staff-order-count"></span></div>
      <div class="orders-grid staff-orders-grid" id="staff-orders-grid" aria-live="polite"></div>
    </section>
  </main>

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

  <script src="staff.js?v=3" defer></script>
</body>
</html>
