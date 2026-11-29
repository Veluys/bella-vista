<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('manager');
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0807">
  <link rel="icon" type="image/png" href="../assets/images/favicon.png">
  <title>Manager | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="manager.css?v=12">
  <link rel="stylesheet" href="../css/site-layout.css?v=4">
</head>
<body class="manager-page">
  <header class="manager-header">
    <a class="manager-brand" href="#tables-home"><img src="../assets/images/bella-vista-logo.png" alt=""><span>Bella Vista Dining</span></a>
    <span class="manager-role">Manager</span>
    <form class="logout-form" method="post" action="../logout.php"><input type="hidden" name="csrf_token" value="<?= h(csrfToken()) ?>"><button class="manager-logout" type="submit">Logout</button></form>
  </header>
  <nav class="manager-nav" role="tablist" aria-label="Manager sections">
    <button class="active" id="table-tab" type="button" role="tab" aria-controls="table-view" aria-selected="true" data-manager-tab="table">Table</button>
    <button id="orders-tab" type="button" role="tab" aria-controls="orders-view" aria-selected="false" data-manager-tab="orders">Orders</button>
    <button id="reservations-tab" type="button" role="tab" aria-controls="reservations-view" aria-selected="false" data-manager-tab="reservations">Reservations</button>
    <button id="menu-tab" type="button" role="tab" aria-controls="menu-view" aria-selected="false" data-manager-tab="menu">Menu</button>
    <button id="staffs-tab" type="button" role="tab" aria-controls="staffs-view" aria-selected="false" data-manager-tab="staffs">Staffs</button>
    <button id="customers-tab" type="button" role="tab" aria-controls="customers-view" aria-selected="false" data-manager-tab="customers">Customers &amp; Inquiries</button>
    <button id="reports-tab" type="button" role="tab" aria-controls="reports-view" aria-selected="false" data-manager-tab="reports">Reports</button>
  </nav>

  <main class="manager-main">
    <div class="manager-view" id="table-view" role="tabpanel" aria-labelledby="table-tab" data-manager-view="table">
    <section class="manager-section table-dashboard" id="tables-home" aria-labelledby="tables-title">
      <h1 class="manager-page-title" id="tables-title">Rooms and Tables</h1>
      <p class="section-subtitle">Monitor room availability and manage room and table details.</p>
      <div class="metric-grid" id="table-metrics" aria-live="polite"></div>
      <h2 class="subsection-title">Table Availability</h2>
      <div class="availability-grid" id="availability-grid"></div>
    </section>

    <section class="manager-section management-section" id="table-management" aria-labelledby="table-management-title">
      <div class="section-heading-row"><div><h2 id="table-management-title">Rooms and Tables Management</h2><p class="section-subtitle">Update room types, capacities, and availability status.</p></div></div>
      <div class="management-table-wrap">
        <table class="management-table manager-data-table bvd-data-table">
          <thead><tr><th>Room / Table Code</th><th>Type</th><th>Capacity</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody id="table-management-rows"></tbody>
        </table>
      </div>
      <button class="primary-button add-table-button" id="add-table-button" type="button">Add Room / Table</button>
    </section>
    </div>

    <section class="manager-section orders-section manager-view" id="orders-view" role="tabpanel" aria-labelledby="orders-tab" data-manager-view="orders" hidden>
      <h2 class="manager-page-title" id="orders-title">Orders</h2>
      <p class="section-subtitle">Follow each order from the kitchen queue through serving.</p>
      <div class="metric-grid order-metrics" id="order-metrics" aria-live="polite"></div>
      <div class="orders-heading"><h3>Order Queue</h3><span id="order-count-label"></span></div>
      <div class="manager-orders-table-wrap">
        <table id="manager-orders-table" class="manager-orders-table manager-data-table bvd-data-table">
          <thead><tr><th>Order No.</th><th>Customer Name</th><th>Table Code</th><th>Placed Date</th><th>Status</th></tr></thead>
          <tbody id="orders-grid" aria-live="polite"></tbody>
        </table>
      </div>
    </section>

    <section class="manager-section reservations-section manager-view" id="reservations-view" role="tabpanel" aria-labelledby="reservations-tab" data-manager-view="reservations" hidden>
      <h2 class="manager-page-title" id="reservations-title">Reservations</h2>
      <p class="section-subtitle">View reservation schedules, guest counts, and booking details.</p>
      <div class="reservations-table-wrap">
        <table class="reservations-table manager-data-table bvd-data-table">
          <thead><tr><th>User ID</th><th>Table Code</th><th>Reservation Date</th><th>Start Time</th><th>End Time</th><th>Guests</th><th>Status</th><th>Reservation Fee Charged</th><th>Extra Persons</th></tr></thead>
          <tbody>
            <tr><td>3</td><td>S1</td><td>2026-11-03</td><td>10:00:00</td><td>12:00:00</td><td>2</td><td><span class="reservation-status confirmed">Confirmed</span></td><td>0.00</td><td>0</td></tr>
            <tr><td>4</td><td>S2</td><td>2026-11-03</td><td>12:00:00</td><td>14:00:00</td><td>4</td><td><span class="reservation-status pending">Pending</span></td><td>0.00</td><td>0</td></tr>
            <tr><td>5</td><td>S3</td><td>2026-11-04</td><td>14:00:00</td><td>16:00:00</td><td>2</td><td><span class="reservation-status completed">Completed</span></td><td>0.00</td><td>0</td></tr>
            <tr><td>3</td><td>F1</td><td>2026-11-04</td><td>10:00:00</td><td>12:00:00</td><td>6</td><td><span class="reservation-status confirmed">Confirmed</span></td><td>500.00</td><td>0</td></tr>
            <tr><td>4</td><td>F2</td><td>2026-11-05</td><td>12:00:00</td><td>14:00:00</td><td>8</td><td><span class="reservation-status cancelled">Cancelled</span></td><td>500.00</td><td>0</td></tr>
            <tr><td>5</td><td>F3</td><td>2026-11-05</td><td>16:00:00</td><td>18:00:00</td><td>5</td><td><span class="reservation-status no-show">No-Show</span></td><td>500.00</td><td>0</td></tr>
            <tr><td>3</td><td>VIP1</td><td>2026-11-06</td><td>10:00:00</td><td>12:00:00</td><td>18</td><td><span class="reservation-status confirmed">Confirmed</span></td><td>3400.00</td><td>3</td></tr>
            <tr><td>4</td><td>VIP2</td><td>2026-11-06</td><td>14:00:00</td><td>16:00:00</td><td>15</td><td><span class="reservation-status pending">Pending</span></td><td>2500.00</td><td>0</td></tr>
            <tr><td>5</td><td>VIP1</td><td>2026-11-07</td><td>18:00:00</td><td>20:00:00</td><td>20</td><td><span class="reservation-status completed">Completed</span></td><td>4000.00</td><td>5</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="manager-section menu-section manager-view" id="menu-view" role="tabpanel" aria-labelledby="menu-tab" data-manager-view="menu" hidden>
      <div class="menu-page-heading">
        <div><h2 class="manager-page-title" id="menu-title">Dishes</h2><p class="section-subtitle" id="menu-summary"></p></div>
        <button class="primary-button menu-add-button" id="add-menu-item-button" type="button">＋ Add Dish</button>
      </div>
      <div class="manager-menu-table-wrap">
        <table class="manager-menu-table manager-data-table bvd-data-table">
          <thead><tr><th>ID</th><th>Dish</th><th>Description</th><th>Category</th><th>Prep Time</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead>
          <tbody id="manager-menu-rows"></tbody>
        </table>
      </div>
    </section>

    <section class="manager-section staffs-section manager-view" id="staffs-view" role="tabpanel" aria-labelledby="staffs-tab" data-manager-view="staffs" hidden>
      <h2 class="manager-page-title" id="staffs-title">Staffs and Managers</h2>
      <p class="section-subtitle">Manage staff and manager accounts, roles, and access.</p>
      <div class="staff-table-wrap">
        <table class="staff-table manager-data-table bvd-data-table">
          <thead><tr><th>Account ID</th><th>Full Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody><tr class="staff-add-row"><td colspan="6"><button class="staff-add-button" id="add-staff-button" type="button"><span aria-hidden="true">＋</span> Add Account</button></td></tr></tbody>
          <tbody id="staff-rows"></tbody>
        </table>
      </div>
      <p class="staff-summary" id="staff-summary"></p>
    </section>

    <div class="manager-view customers-view manager-section" id="customers-view" role="tabpanel" aria-labelledby="customers-tab" data-manager-view="customers" hidden>
      <section class="customers-section" aria-labelledby="customers-title">
        <h2 class="manager-page-title" id="customers-title">Customers</h2>
        <p class="section-subtitle">Manage customer records, reservation history, and inquiries.</p>
        <div class="customer-table-wrap">
          <table class="customer-table manager-data-table bvd-data-table">
            <thead><tr><th>Account ID</th><th>Name</th><th>Email</th><th>Phone Number</th><th>Reservation Logs</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody id="customer-rows"></tbody>
          </table>
        </div>
      </section>
      <section class="inquiries-section" aria-labelledby="inquiries-title">
        <h2 id="inquiries-title">Inquiries</h2>
        <div class="inquiry-table-wrap">
          <table class="inquiry-table manager-data-table bvd-data-table">
            <thead><tr><th>Inquiry ID</th><th>Customer</th><th>Subject / Message</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody id="inquiry-rows"></tbody>
          </table>
        </div>
      </section>
    </div>

    <section class="manager-section manager-view reports-section" id="reports-view" role="tabpanel" aria-labelledby="reports-tab" data-manager-view="reports" hidden>
      <div class="reports-heading-row">
        <div><h2 class="manager-page-title" id="reports-title">Bella Vista Dining Reports</h2><p class="section-subtitle">Food sales, reservations, and restaurant performance.</p></div>
        <span class="report-date-range" aria-label="Report date range: November 1 to 7, 2026"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="5" width="14" height="12" rx="2"></rect><path d="M6 3v4M14 3v4M3 9h14"></path></svg>Nov 1–7, 2026</span>
      </div>

      <div class="report-summary-grid" aria-label="Report summary">
        <article class="report-summary-card"><span>Food sales</span><strong>₱ 25,150.00</strong><small>Nov 1–7, 2026</small></article>
        <article class="report-summary-card"><span>Daily avg</span><strong>₱ 3,592.86</strong><small>Nov 1–7, 2026</small></article>
        <article class="report-summary-card"><span>Fees charged</span><strong>₱ 11,400.00</strong><small>Nov 1–7, 2026</small></article>
        <article class="report-summary-card"><span>Dishes sold</span><strong>124</strong><small>Nov 1–7, 2026</small></article>
      </div>

      <div class="reports-grid">
        <article class="report-panel daily-sales-panel">
          <header class="report-panel-heading"><div><h3>Daily sales</h3><p>Nov 1–7, 2026</p></div><span class="report-tag">7-day trend</span></header>
          <div class="sales-chart" role="img" aria-label="Daily food sales: Nov 1, 2,500 pesos; Nov 2, 2,800; Nov 3, 3,100; Nov 4, 3,600; Nov 5, 4,200; Nov 6, 5,000; Nov 7, 3,950.">
            <div class="sales-bar-column"><strong>₱ 2,500</strong><span class="sales-bar" style="--bar-height:50%"><span class="sales-tooltip" aria-hidden="true"><b>Nov 1, 2026</b><strong>Food sales: ₱ 2,500.00</strong><small>9.9% of weekly sales</small></span></span><small>Nov 1</small></div>
            <div class="sales-bar-column"><strong>₱ 2,800</strong><span class="sales-bar" style="--bar-height:56%"><span class="sales-tooltip" aria-hidden="true"><b>Nov 2, 2026</b><strong>Food sales: ₱ 2,800.00</strong><small>11.1% of weekly sales</small></span></span><small>Nov 2</small></div>
            <div class="sales-bar-column"><strong>₱ 3,100</strong><span class="sales-bar" style="--bar-height:62%"><span class="sales-tooltip" aria-hidden="true"><b>Nov 3, 2026</b><strong>Food sales: ₱ 3,100.00</strong><small>12.3% of weekly sales</small></span></span><small>Nov 3</small></div>
            <div class="sales-bar-column"><strong>₱ 3,600</strong><span class="sales-bar" style="--bar-height:72%"><span class="sales-tooltip" aria-hidden="true"><b>Nov 4, 2026</b><strong>Food sales: ₱ 3,600.00</strong><small>14.3% of weekly sales</small></span></span><small>Nov 4</small></div>
            <div class="sales-bar-column"><strong>₱ 4,200</strong><span class="sales-bar" style="--bar-height:84%"><span class="sales-tooltip" aria-hidden="true"><b>Nov 5, 2026</b><strong>Food sales: ₱ 4,200.00</strong><small>16.7% of weekly sales</small></span></span><small>Nov 5</small></div>
            <div class="sales-bar-column"><strong>₱ 5,000</strong><span class="sales-bar" style="--bar-height:100%"><span class="sales-tooltip" aria-hidden="true"><b>Nov 6, 2026</b><strong>Food sales: ₱ 5,000.00</strong><small>19.9% of weekly sales</small></span></span><small>Nov 6</small></div>
            <div class="sales-bar-column"><strong>₱ 3,950</strong><span class="sales-bar" style="--bar-height:79%"><span class="sales-tooltip" aria-hidden="true"><b>Nov 7, 2026</b><strong>Food sales: ₱ 3,950.00</strong><small>15.7% of weekly sales</small></span></span><small>Nov 7</small></div>
          </div>
        </article>

        <article class="report-panel sales-trend-panel">
          <header class="report-panel-heading"><h3>Sales trend</h3><small>Nov 1–7</small></header>
          <div class="trend-totals"><div><b>Food</b><strong>₱ 25,150.00</strong><small>Food sales only</small></div><div><b>Fees charged</b><strong>₱ 11,400.00</strong><small>Excluded from sales</small></div></div>
          <dl class="trend-list"><div><dt>Nov 1–2</dt><dd>₱ 5,300.00</dd></div><div><dt>Nov 3–4</dt><dd>₱ 6,700.00</dd></div><div><dt>Nov 5–6</dt><dd>₱ 9,200.00</dd></div><div><dt>Nov 7</dt><dd>₱ 3,950.00</dd></div></dl>
        </article>

        <article class="report-panel reservation-metrics-panel">
          <header class="report-panel-heading"><div><h3>Reservations</h3><p>Nov 1–7, 2026</p></div><span class="report-tag">9 records</span></header>
          <div class="reservation-metric-grid"><div><small>Confirmed</small><strong>3</strong></div><div><small>Pending</small><strong>2</strong></div><div><small>Completed</small><strong>2</strong></div><div><small>Cancelled</small><strong>1</strong></div><div><small>No-Show</small><strong>1</strong></div><div><small>Total guests</small><strong>80</strong></div><div><small>Fee charged</small><strong>11,400</strong></div><div><small>Avg fee</small><strong>1,266.67</strong></div></div>
        </article>

        <article class="report-panel reservation-status-panel">
          <header class="report-panel-heading"><h3>Reservation status</h3><small>Nov 1–7, 2026</small></header>
          <dl class="report-stat-list"><div><dt>Confirmed</dt><dd>3</dd></div><div><dt>Pending</dt><dd>2</dd></div><div><dt>Completed</dt><dd>2</dd></div><div><dt>Cancelled</dt><dd>1</dd></div><div><dt>No-Show</dt><dd>1</dd></div><div><dt>Fee charged</dt><dd>₱ 11,400.00</dd></div><div><dt>Avg fee</dt><dd>₱ 1,266.67</dd></div><div><dt>Total guests</dt><dd>80</dd></div></dl>
        </article>

        <article class="report-panel category-sales-panel">
          <header class="report-panel-heading"><div><h3>Food sales by category</h3><p>Nov 1–7, 2026</p></div><span class="report-tag">3 categories</span></header>
          <div class="category-bars"><div><span>Main Course</span><i><b style="--category-width:100%"></b></i><strong>10,040</strong></div><div><span>Appetizer</span><i><b style="--category-width:71%"></b></i><strong>7,110</strong></div><div><span>Dessert &amp; Drinks</span><i><b style="--category-width:80%"></b></i><strong>8,000</strong></div></div>
          <dl class="report-stat-list category-summary"><div><dt>Total dishes</dt><dd>124</dd></div><div><dt>Avg dish price</dt><dd>₱ 202.82</dd></div><div><dt>Top category</dt><dd>Category 1</dd></div></dl>
        </article>

        <article class="report-panel top-dishes-panel">
          <header class="report-panel-heading"><h3>Top dishes by revenue</h3><small>Nov 1–7</small></header>
          <ol class="top-dish-list"><li><div><strong>Beef Kare-Kare</strong><b>₱ 3,800.00</b></div><small>Category 1 <span>10 sold</span></small></li><li><div><strong>Fresh Fruit Shakes</strong><b>₱ 3,600.00</b></div><small>Category 3 <span>20 sold</span></small></li><li><div><strong>Crispy Pata</strong><b>₱ 3,360.00</b></div><small>Category 1 <span>12 sold</span></small></li><li><div><strong>Grilled Salmon</strong><b>₱ 2,880.00</b></div><small>Category 1 <span>9 sold</span></small></li><li><div><strong>Mushroom Soup</strong><b>₱ 2,750.00</b></div><small>Category 2 <span>11 sold</span></small></li></ol>
        </article>

        <article class="report-panel related-metrics-panel">
          <header class="report-panel-heading"><h3>Related restaurant metrics</h3><small>Nov 1–7</small></header>
          <div class="related-metric-grid"><div><small>Avg dish price</small><strong>202.82</strong></div><div><small>Avg guests / day</small><strong>11.4</strong></div><div><small>Completion rate</small><strong>22.2%</strong></div><div><small>Peak day</small><strong>Nov 6</strong></div></div>
          <dl class="report-stat-list related-summary"><div><dt>Completed reservations</dt><dd>2 of 9</dd></div><div><dt>Best-selling category</dt><dd>Category 1</dd></div><div><dt>Top dish by revenue</dt><dd>Beef Kare-Kare</dd></div></dl>
        </article>
      </div>
    </section>

    <footer class="manager-footer"><span>BELLA VISTA DINING</span><span>Manager dashboard</span></footer>
  </main>

  <dialog class="table-edit-dialog" id="table-edit-dialog" aria-labelledby="table-edit-title">
    <form id="table-edit-form" method="dialog">
      <header class="edit-dialog-heading"><div><span class="dialog-kicker" id="edit-dialog-kicker">Edit Room / Table</span><h2 id="table-edit-title">Edit Room / Table</h2><p id="table-edit-summary"></p></div><button class="dialog-x" type="button" id="close-edit-dialog" aria-label="Close">×</button></header>
      <label class="form-field">Room / Table Code<input id="edit-code" name="code" maxlength="30" required></label>
      <label class="form-field">Type<select id="edit-type" name="type"><option value="Standard Room">Standard Room</option><option value="Family Room">Family Room</option><option value="VIP Function Room">VIP Function Room</option></select></label>
      <div class="capacity-fields"><label class="form-field">Min. guests<input id="edit-min" name="min" type="number" min="1" max="20" required></label><label class="form-field">Max. guests<input id="edit-max" name="max" type="number" min="1" max="20" required></label></div>
      <label class="form-field">Status<select id="edit-status" name="status"><option>Available</option><option>Reserved</option><option>Occupied</option><option>Under Maintenance</option></select></label>
      <p class="form-error" id="edit-form-error" role="status"></p>
      <footer class="edit-dialog-actions"><button class="primary-button" type="submit">Save Changes</button><button class="secondary-button" type="button" id="cancel-edit-dialog">Cancel</button></footer>
    </form>
  </dialog>
  <dialog class="table-edit-dialog delete-confirm-dialog" id="delete-confirm-dialog" aria-labelledby="delete-confirm-title" aria-describedby="delete-confirm-message">
    <div class="delete-confirm-content">
      <span class="dialog-kicker">Please confirm</span>
      <h2 id="delete-confirm-title">Delete this item?</h2>
      <p id="delete-confirm-message">This item will be removed from this list. You cannot restore it from this page.</p>
      <footer class="edit-dialog-actions">
        <button class="delete-confirm-action" id="confirm-delete-button" type="button">Delete</button>
        <button class="secondary-button" id="cancel-delete-button" type="button">Cancel</button>
      </footer>
    </div>
  </dialog>
  <dialog class="table-edit-dialog account-edit-dialog" id="staff-edit-dialog" aria-labelledby="staff-edit-title">
    <form id="staff-edit-form" method="dialog">
      <header class="edit-dialog-heading"><div><span class="dialog-kicker" id="staff-dialog-kicker">Edit Account</span><h2 id="staff-edit-title">Edit Account</h2><p id="staff-edit-summary"></p></div><button class="dialog-x" type="button" id="close-staff-dialog" aria-label="Close">×</button></header>
      <label class="form-field"><span class="account-field-label"><span>Account ID</span><small>Read only</small></span><input id="staff-account-id" name="account_id" readonly></label>
      <label class="form-field">Full Name<input id="staff-fullname" name="fullname" maxlength="255" required></label>
      <label class="form-field">Email<input id="staff-email" name="email" type="email" maxlength="255" required></label>
      <label class="form-field">Role<select id="staff-role" name="role"><option>Staff</option><option>Manager</option></select></label>
      <label class="form-field">Status<select id="staff-status" name="status"><option>Active</option><option>Inactive</option></select></label>
      <p class="form-error" id="staff-form-error" role="status"></p>
      <footer class="edit-dialog-actions"><button class="primary-button" type="submit">Save Changes</button><button class="secondary-button" type="button" id="cancel-staff-dialog">Cancel</button></footer>
    </form>
  </dialog>
  <dialog class="table-edit-dialog customer-detail-dialog" id="customer-detail-dialog" aria-labelledby="customer-dialog-title">
    <div class="customer-dialog-content">
      <header class="edit-dialog-heading"><div><span class="dialog-kicker" id="customer-dialog-kicker">Customer details</span><h2 id="customer-dialog-title">Details</h2><p id="customer-dialog-summary"></p></div><button class="dialog-x" type="button" id="close-customer-dialog" aria-label="Close">×</button></header>
      <div id="customer-dialog-body" class="customer-dialog-body"></div>
      <form id="inquiry-reply-form" hidden>
        <label class="form-field">Your reply<textarea id="inquiry-reply-text" rows="5" required placeholder="Write a reply to this inquiry..."></textarea></label>
        <footer class="edit-dialog-actions"><button class="primary-button" type="submit">Send Reply</button><button class="secondary-button" type="button" id="cancel-inquiry-reply">Cancel</button></footer>
      </form>
      <button class="secondary-button customer-dialog-close" type="button" id="customer-dialog-close-button">Close</button>
    </div>
  </dialog>
  <dialog class="table-edit-dialog menu-edit-dialog" id="menu-edit-dialog" aria-labelledby="menu-dialog-title">
    <form id="menu-edit-form" method="dialog">
      <header class="edit-dialog-heading"><div><span class="dialog-kicker" id="menu-dialog-kicker">Edit Menu</span><h2 id="menu-dialog-title">Edit Menu</h2><p id="menu-dialog-summary"></p></div><button class="dialog-x" type="button" id="close-menu-dialog" aria-label="Close">×</button></header>
      <label class="form-field menu-name-field" id="menu-name-field">Dish<input id="menu-name" name="name" maxlength="255" required></label>
      <label class="form-field">Description<textarea id="menu-description" name="description" rows="3" maxlength="1000" required></textarea></label>
      <label class="form-field">Category<select id="menu-category" name="category" required><option value="1">Main Courses/Specialties</option><option value="2">Appetizers &amp; Soups</option><option value="3">Desserts &amp; Drinks</option></select></label>
      <div class="capacity-fields"><label class="form-field">Prep. Time (min)<input id="menu-prep-time" name="prep_time" type="number" min="1" max="999" required></label><label class="form-field">Price (₱)<input id="menu-price" name="price" type="number" min="0" step="0.01" required></label></div>
      <label class="form-field">Status<select id="menu-availability" name="availability"><option value="1">Available</option><option value="0">Unavailable</option></select></label>
      <p class="form-error" id="menu-form-error" role="status"></p>
      <footer class="edit-dialog-actions"><button class="primary-button" id="menu-save-button" type="submit">Save Changes</button><button class="secondary-button" type="button" id="cancel-menu-dialog">Cancel</button></footer>
    </form>
  </dialog>
  <dialog class="table-edit-dialog order-detail-dialog" id="order-detail-dialog" aria-labelledby="order-detail-title">
    <div class="order-detail-content">
      <header class="edit-dialog-heading"><div><span class="dialog-kicker">Order details</span><h2 id="order-detail-title">Order</h2><p id="order-detail-summary"></p></div><button class="dialog-x" type="button" id="close-order-dialog" aria-label="Close">×</button></header>
      <div id="order-detail-card"></div>
    </div>
  </dialog>
  <script src="manager.js?v=8" charset="utf-8" defer></script>
</body>
</html>
