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
  <link rel="stylesheet" href="../css/site-layout.css?v=4">
  <link rel="stylesheet" href="manager.css?v=88">
</head>
<body class="manager-page">
  <header class="manager-header">
    <a class="manager-brand" href="#tables-home"><img src="../assets/images/bella-vista-logo.png" alt=""><span>Bella Vista Dining</span></a>
    <a class="manager-role manager-profile-link" href="profile.php" aria-label="Open manager profile">Manager</a>
    <a class="manager-logout" href="../logout.php">Logout</a>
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
      <h2 class="subsection-title">Current room / table status</h2>
      <form class="table-availability-filters" id="table-availability-filters">
        <label class="visually-hidden" for="table-filter-type">Room type</label>
        <select id="table-filter-type" aria-label="Room type"><option value="all">Room type: All</option></select>
        <label class="visually-hidden" for="table-filter-status">Status</label>
        <select id="table-filter-status" aria-label="Status"><option value="all">Status: All</option><option value="Available">Available</option><option value="Reserved">Reserved</option><option value="Occupied">Occupied</option><option value="Clean-up">Clean-up</option></select>
        <label class="visually-hidden" for="table-filter-capacity">Capacity</label>
        <select id="table-filter-capacity" aria-label="Capacity"><option value="all">Capacity: Any</option><option value="2-4">2 to 4 persons</option><option value="5-8">5 to 8 persons</option><option value="9-20">9 to 20 persons</option></select>
        <button class="primary-button table-filter-apply" type="submit">Filter</button>
        <button class="secondary-button table-filter-reset" id="table-filter-reset" type="button">Reset</button>
      </form>
      <div class="table-availability-table-wrap">
        <table class="table-availability-table manager-data-table bvd-data-table">
          <thead><tr><th>Room / table</th><th>Room type</th><th>Capacity</th><th>Current status</th><th>Reservations</th><th>Actions</th></tr></thead>
          <tbody id="availability-grid"></tbody>
        </table>
      </div>
    </section>

    <section class="manager-section management-section" id="table-management" aria-labelledby="table-management-title">
      <div class="section-heading-row table-management-heading"><div><h2 id="table-management-title">Rooms and Tables Management</h2><p class="section-subtitle">Update room types, capacities, and availability status.</p></div><button class="primary-button table-archives-button" type="button" data-open-archives="tables">Room / Table archives</button></div>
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
      <div class="orders-heading"><h3>Order Queue</h3><div class="orders-heading-actions"><span id="order-count-label"></span><button class="primary-button order-archives-button" id="order-archives-button" type="button">Order archives</button></div></div>
      <div class="manager-orders-table-wrap">
        <table id="manager-orders-table" class="manager-orders-table manager-data-table bvd-data-table">
          <thead><tr><th>Order ID</th><th>Customer Name</th><th>Table Code</th><th>Placed Date</th><th>Status</th><th>Details</th><th>Next status</th></tr></thead>
          <tbody id="orders-grid" aria-live="polite"></tbody>
        </table>
      </div>
    </section>

    <section class="manager-section reservations-section manager-view" id="reservations-view" role="tabpanel" aria-labelledby="reservations-tab" data-manager-view="reservations" hidden>
      <h2 class="manager-page-title" id="reservations-title">Reservations</h2>
      <p class="section-subtitle">View reservation schedules, guest counts, and booking details.</p>
      <div class="reservation-table-heading">
        <span></span>
        <button class="primary-button reservation-archives-button" id="reservation-archives-button" type="button">Reservation archives</button>
      </div>
      <form class="reservation-filters" id="reservation-filters">
        <label class="reservation-date-field" for="reservation-date-from"><span>From</span><input id="reservation-date-from" name="date-from" type="date" aria-label="Start date"></label>
        <label class="reservation-date-field" for="reservation-date-to"><span>To</span><input id="reservation-date-to" name="date-to" type="date" aria-label="End date"></label>
        <label class="sr-only" for="reservation-table-filter">Table</label>
        <select id="reservation-table-filter" name="table">
          <option value="all">Table: All</option>
          <option>S1</option><option>S2</option><option>S3</option>
          <option>F1</option><option>F2</option><option>F3</option>
          <option>VIP1</option><option>VIP2</option>
        </select>
        <label class="sr-only" for="reservation-status-filter">Status</label>
        <select id="reservation-status-filter" name="status">
          <option value="all">Status: All</option>
          <option>Confirmed</option><option>Pending</option><option>Completed</option>
          <option>Cancelled</option><option>Rejected</option><option>No-Show</option>
        </select>
        <button class="primary-button" id="archives-filter-button" type="submit">Filter</button>
        <button class="secondary-button" id="reservation-filter-reset" type="reset">Reset</button>
      </form>
      <div class="reservations-table-wrap">
        <table class="reservations-table manager-data-table bvd-data-table">
          <thead><tr><th>User ID</th><th>Table Code</th><th>Reservation Date</th><th>Start Time</th><th>End Time</th><th>Guests</th><th>Status</th><th>Reservation Fee Charged</th><th>Extra Persons</th><th>Actions</th></tr></thead>
          <tbody>
            <tr><td>3</td><td>S1</td><td>2026-11-03</td><td>10:00:00</td><td>12:00:00</td><td>2</td><td><span class="reservation-status confirmed">Confirmed</span></td><td>0.00</td><td>0</td><td><div class="reservation-row-actions"></div></td></tr>
            <tr><td>4</td><td>S2</td><td>2026-11-03</td><td>12:00:00</td><td>14:00:00</td><td>4</td><td><span class="reservation-status pending">Pending</span></td><td>0.00</td><td>0</td><td><div class="reservation-row-actions"></div></td></tr>
            <tr><td>5</td><td>S3</td><td>2026-11-04</td><td>14:00:00</td><td>16:00:00</td><td>2</td><td><span class="reservation-status completed">Completed</span></td><td>0.00</td><td>0</td><td><div class="reservation-row-actions"></div></td></tr>
            <tr><td>3</td><td>F1</td><td>2026-11-04</td><td>10:00:00</td><td>12:00:00</td><td>6</td><td><span class="reservation-status confirmed">Confirmed</span></td><td>500.00</td><td>0</td><td><div class="reservation-row-actions"></div></td></tr>
            <tr><td>4</td><td>F2</td><td>2026-11-05</td><td>12:00:00</td><td>14:00:00</td><td>8</td><td><span class="reservation-status cancelled">Cancelled</span></td><td>500.00</td><td>0</td><td><div class="reservation-row-actions"></div></td></tr>
            <tr><td>5</td><td>F3</td><td>2026-11-05</td><td>16:00:00</td><td>18:00:00</td><td>5</td><td><span class="reservation-status no-show">No-Show</span></td><td>500.00</td><td>0</td><td><div class="reservation-row-actions"></div></td></tr>
            <tr><td>3</td><td>VIP1</td><td>2026-11-06</td><td>10:00:00</td><td>12:00:00</td><td>18</td><td><span class="reservation-status confirmed">Confirmed</span></td><td>3400.00</td><td>3</td><td><div class="reservation-row-actions"></div></td></tr>
            <tr><td>4</td><td>VIP2</td><td>2026-11-06</td><td>14:00:00</td><td>16:00:00</td><td>15</td><td><span class="reservation-status pending">Pending</span></td><td>2500.00</td><td>0</td><td><div class="reservation-row-actions"></div></td></tr>
            <tr><td>5</td><td>VIP1</td><td>2026-11-07</td><td>18:00:00</td><td>20:00:00</td><td>20</td><td><span class="reservation-status completed">Completed</span></td><td>4000.00</td><td>5</td><td><div class="reservation-row-actions"></div></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="manager-section menu-section manager-view" id="menu-view" role="tabpanel" aria-labelledby="menu-tab" data-manager-view="menu" hidden>
      <div class="menu-page-heading">
        <div><h2 class="manager-page-title" id="menu-title">Dishes</h2><p class="section-subtitle" id="menu-summary"></p></div>
        <div class="manager-heading-actions"><button class="primary-button menu-add-button" id="add-menu-item-button" type="button">＋ Add Dish</button><button class="secondary-button archive-open-button" type="button" data-open-archives="menu">Archive</button></div>
      </div>
      <form class="menu-filters" id="menu-filters">
        <label class="sr-only" for="menu-search">Search dishes</label>
        <input id="menu-search" name="search" type="search" placeholder="Search dish name or ID...">
        <label class="sr-only" for="menu-availability-filter">Availability</label>
        <select id="menu-availability-filter" name="availability">
          <option value="all">Availability: All</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </select>
        <button class="primary-button" type="submit">Filter</button>
        <button class="secondary-button" id="menu-filter-reset" type="reset">Clear filters</button>
      </form>
      <nav class="menu-category-filters" id="menu-category-filters" aria-label="Filter dishes by category"></nav>
      <div class="manager-menu-table-wrap">
        <table class="manager-menu-table manager-data-table bvd-data-table">
          <thead><tr><th>ID</th><th>Dish</th><th>Description</th><th>Category</th><th>Prep Time</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead>
          <tbody id="manager-menu-rows"></tbody>
        </table>
      </div>
      <p class="menu-results-summary" id="menu-results-summary" aria-live="polite"></p>
      <nav class="manager-menu-pagination" id="manager-menu-pagination" aria-label="Menu pages" hidden></nav>
    </section>

    <section class="manager-section staffs-section manager-view" id="staffs-view" role="tabpanel" aria-labelledby="staffs-tab" data-manager-view="staffs" hidden>
      <div class="staff-page-heading">
        <div><h2 class="manager-page-title" id="staffs-title">Staffs and Managers</h2><p class="section-subtitle">Manage staff and manager accounts, roles, and access.</p></div>
        <div class="manager-heading-actions staff-heading-actions">
          <button class="primary-button staff-add-top-button" id="add-staff-button" type="button"><span aria-hidden="true">＋</span> Add Account</button>
          <button class="primary-button archive-open-button staff-archives-button" type="button" data-open-archives="staff">Archives</button>
        </div>
      </div>
      <div class="staff-table-wrap">
        <table class="staff-table manager-data-table bvd-data-table">
          <thead><tr><th>Account ID</th><th>Full Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody id="staff-rows"></tbody>
        </table>
      </div>
      <p class="staff-summary" id="staff-summary"></p>
    </section>

    <div class="manager-view customers-view manager-section" id="customers-view" role="tabpanel" aria-labelledby="customers-tab" data-manager-view="customers" hidden>
      <section class="customers-section" aria-labelledby="customers-title">
        <div class="staff-page-heading"><div><h2 class="manager-page-title" id="customers-title">Customers</h2><p class="section-subtitle">Manage customer records, reservation history, and inquiries.</p></div></div>
        <div class="directory-filters customer-filters">
          <label class="sr-only" for="customer-search">Search customers</label>
          <input id="customer-search" type="search" placeholder="Search customers by name, account ID, or email">
          <button class="primary-button archive-open-button customer-archives-button" type="button" data-open-archives="customers">Archives</button>
          <label class="sr-only" for="customer-status-filter">Customer status</label>
          <select id="customer-status-filter"><option value="all">All statuses</option><option value="Active">Active</option><option value="Banned">Banned</option></select>
        </div>
        <div class="customer-table-wrap">
          <table class="customer-table manager-data-table bvd-data-table">
            <thead><tr><th>Account ID</th><th>Name</th><th>Email</th><th>Phone Number</th><th>Reservation Logs</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody id="customer-rows"></tbody>
          </table>
        </div>
      </section>
      <section class="inquiries-section" aria-labelledby="inquiries-title">
        <h2 id="inquiries-title">Inquiries</h2>
        <div class="directory-filters inquiry-filters">
          <label class="sr-only" for="inquiry-search">Search inquiries</label>
          <input id="inquiry-search" type="search" placeholder="Search inquiry ID, customer, or message">
          <button class="primary-button archive-open-button inquiry-archives-button" type="button" id="inquiry-archives-button">Archives</button>
          <label class="sr-only" for="inquiry-status-filter">Inquiry status</label>
          <select id="inquiry-status-filter"><option value="all">All inquiries</option><option value="New">New</option><option value="Pending">Pending</option><option value="Replied">Replied</option></select>
        </div>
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
      <div class="capacity-fields"><label class="form-field">Min. guests<input id="edit-min" name="min" type="number" min="1" max="20" step="1" inputmode="numeric" title="Enter a whole number from 1 to 20." required></label><label class="form-field">Max. guests<input id="edit-max" name="max" type="number" min="1" max="20" step="1" inputmode="numeric" title="Enter a whole number from 1 to 20." required></label></div>
      <label class="form-field">Status<select id="edit-status" name="status"><option>Available</option><option>Reserved</option><option>Occupied</option><option>Clean-up</option></select></label>
      <p class="form-error" id="edit-form-error" role="status"></p>
      <footer class="edit-dialog-actions"><button class="primary-button" type="submit">Save Changes</button><button class="secondary-button" type="button" id="cancel-edit-dialog">Cancel</button></footer>
    </form>
  </dialog>
  <dialog class="reservation-archives-dialog" id="reservation-archives-dialog" aria-labelledby="reservation-archives-title">
    <div class="reservation-archives-content">
      <header class="reservation-archives-heading">
        <h2 id="reservation-archives-title">Reservation archives</h2>
        <p>Archived reservations stay available for reference.</p>
      </header>
      <div class="reservation-archives-filters">
        <label class="sr-only" for="reservation-archives-search">Search archived reservations</label>
        <input id="reservation-archives-search" type="search" placeholder="Search user ID or table code...">
        <label class="sr-only" for="reservation-archives-status">Reservation status</label>
        <select id="reservation-archives-status"><option value="all">All statuses</option><option>Confirmed</option><option>Pending</option><option>Completed</option><option>Cancelled</option><option>Rejected</option><option>No-Show</option></select>
      </div>
      <div class="reservation-archives-table-wrap">
        <table class="reservation-archives-table">
          <thead><tr><th>User ID</th><th>Table</th><th>Reservation date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody id="reservation-archives-rows"></tbody>
        </table>
      </div>
      <footer class="reservation-archives-footer"><span id="reservation-archives-count">0 archived reservations</span><button class="secondary-button" id="close-reservation-archives" type="button">Close</button></footer>
    </div>
  </dialog>
  <dialog class="table-reservation-detail-dialog" id="table-reservation-detail-dialog" aria-labelledby="table-reservation-detail-title">
    <div class="table-reservation-detail-content">
      <header class="table-reservation-detail-heading">
        <div><h2 id="table-reservation-detail-title">Reservation details</h2><p id="table-reservation-detail-customer"></p></div>
        <button class="dialog-x" type="button" id="close-table-reservation-detail" aria-label="Close">×</button>
      </header>
      <dl class="table-reservation-detail-grid">
        <div><dt>User ID</dt><dd id="detail-reservation-user-id">—</dd></div>
        <div><dt>Table</dt><dd id="detail-reservation-table">—</dd></div>
        <div><dt>Date</dt><dd id="detail-reservation-date">—</dd></div>
        <div><dt>Time</dt><dd id="detail-reservation-time">—</dd></div>
        <div><dt>Guests</dt><dd id="detail-reservation-guests">—</dd></div>
        <div><dt>Status</dt><dd id="detail-reservation-status">—</dd></div>
        <div><dt>Reservation fee</dt><dd id="detail-reservation-fee">—</dd></div>
        <div><dt>Extra persons</dt><dd id="detail-reservation-extra">—</dd></div>
      </dl>
      <footer class="table-reservation-detail-footer table-reservation-actions"><button class="secondary-button" type="button" id="close-table-reservation-detail-footer">Close</button><span class="table-reservation-action-spacer"></span><button class="secondary-button" type="button" id="edit-table-reservation">Edit</button><button class="outline-button" type="button" id="reject-table-reservation">Reject</button><button class="secondary-button" type="button" id="cancel-accepted-reservation">Cancel reservation</button><button class="secondary-button" type="button" id="archive-table-reservation">Archive</button><button class="primary-button" type="button" id="mark-reservation-complete">Mark as completed</button><button class="primary-button" type="button" id="approve-table-reservation">Approve reservation</button></footer>
    </div>
  </dialog>
  <dialog class="table-reservations-dialog" id="table-reservations-dialog" aria-labelledby="table-reservations-title">
    <div class="table-reservations-content">
      <header class="table-reservations-heading">
        <div><span class="dialog-kicker">Room / table details</span><h2 id="table-reservations-title">Room reservations</h2><p id="table-reservations-description"></p></div>
        <span class="table-status-pill" id="table-reservations-status"></span>
      </header>
      <h3 class="table-reservations-count" id="table-reservations-count">0 reservations</h3>
      <div class="table-reservations-list-wrap">
        <table class="table-reservations-list"><thead><tr><th>Reserved by</th><th>Guests</th><th>Schedule</th></tr></thead><tbody id="table-reservations-list"></tbody></table>
      </div>
      <footer class="table-reservations-footer"><button class="secondary-button" type="button" id="close-table-reservations">Close</button></footer>
    </div>
  </dialog>
  <dialog class="table-status-dialog" id="table-status-dialog" aria-labelledby="table-status-title">
    <form id="table-status-form" method="dialog" class="table-status-content">
      <header class="table-status-heading"><div><h2 id="table-status-title">Update room / table status</h2><p>Set the current availability for this room or table.</p></div><button class="dialog-x" type="button" id="close-table-status" aria-label="Close">×</button></header>
      <div class="table-status-summary"><div><strong id="table-status-summary-name"></strong><span id="table-status-summary-capacity"></span></div><div><span>Current status</span><strong id="table-status-current"></strong></div></div>
      <fieldset class="table-status-options"><legend>New status</legend>
        <label class="table-status-choice"><input type="radio" name="new_table_status" value="Available" required><span><strong>Available</strong><small>Ready for guests</small></span></label>
        <label class="table-status-choice"><input type="radio" name="new_table_status" value="Reserved"><span><strong>Reserved</strong><small>Held for an upcoming arrival</small></span></label>
        <label class="table-status-choice"><input type="radio" name="new_table_status" value="Occupied"><span><strong>Occupied</strong><small>Guests are currently seated</small></span></label>
        <label class="table-status-choice"><input type="radio" name="new_table_status" value="Clean-up"><span><strong>Clean-up</strong><small>Being cleared and prepared</small></span></label>
      </fieldset>
      <p class="table-status-note">This updates current availability only. Scheduled reservations stay unchanged.</p>
      <footer class="table-status-footer"><button class="secondary-button" type="button" id="cancel-table-status">Cancel</button><button class="primary-button" type="submit">Save status</button></footer>
    </form>
  </dialog>
  <dialog class="table-reservation-edit-dialog" id="table-reservation-edit-dialog" aria-labelledby="table-reservation-edit-title">
    <form id="table-reservation-edit-form" class="table-reservation-edit-content" method="dialog">
      <header class="table-reservation-edit-heading"><div><h2 id="table-reservation-edit-title">Edit reservation</h2><p id="table-reservation-edit-customer"></p></div><button class="dialog-x" type="button" id="close-table-reservation-edit" aria-label="Close">×</button></header>
      <input id="edit-reservation-fee" type="hidden">
      <div class="table-reservation-edit-body">
        <div class="table-reservation-edit-main">
          <section class="reservation-edit-section">
            <h3>Contact details</h3>
            <div class="reservation-edit-fields">
              <label>Full name<input id="edit-reservation-name" type="text" autocomplete="name" placeholder="Enter full name"></label>
              <label>Email address<input id="edit-reservation-email" type="email" autocomplete="email" placeholder="Enter email address"></label>
              <label>Contact number<input id="edit-reservation-phone" type="tel" autocomplete="tel" placeholder="Enter contact number"></label>
              <label>Reservation status<select id="edit-reservation-status"><option>Pending</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option><option>Rejected</option><option>No-Show</option></select></label>
            </div>
          </section>
          <section class="reservation-edit-section">
            <h3>Reservation details</h3>
            <div class="reservation-edit-fields">
              <label>Date<input id="edit-reservation-date" type="date"></label>
              <label>Room / table<select id="edit-reservation-table"></select></label>
              <label>Start time<input id="edit-reservation-start" type="time" step="60"></label>
              <label>End time<input id="edit-reservation-end" type="time" step="60"></label>
              <label>Guests<input id="edit-reservation-guests" type="number" min="1"></label>
              <label>Extra persons<input id="edit-reservation-extra" type="number" min="0"></label>
              <label class="reservation-edit-wide">Special requests<textarea id="edit-reservation-requests" rows="2" placeholder="Add dietary needs or other requests..."></textarea></label>
            </div>
          </section>
        </div>
        <aside class="reservation-edit-preorder">
          <div class="reservation-edit-preorder-heading"><h3>Pre-order</h3><div class="reservation-edit-add-row"><select id="edit-reservation-preorder-select" aria-label="Choose a dish to add"><option value="">Choose dish</option></select><button class="primary-button" id="add-reservation-preorder" type="button" aria-label="Add dish">+</button></div></div>
          <ul id="edit-reservation-preorder-list" class="reservation-edit-preorder-list"></ul>
          <div class="reservation-edit-paid"><span>Paid today · read only</span><strong id="edit-reservation-paid">₱0.00</strong></div>
          <p class="reservation-edit-payment-note">Payment history stays unchanged when editing reservation details.</p>
        </aside>
      </div>
      <p class="table-reservation-edit-error" id="table-reservation-edit-error" role="alert"></p>
      <footer class="table-reservation-edit-footer"><button class="secondary-button" type="button" id="cancel-table-reservation-edit">Back to details</button><button class="primary-button" type="submit">Save changes</button></footer>
    </form>
  </dialog>
  <dialog class="reservation-cancel-dialog" id="reservation-cancel-dialog" aria-labelledby="reservation-cancel-title">
    <div class="reservation-cancel-content">
      <h2 id="reservation-cancel-title">Cancel reservation?</h2>
      <p id="reservation-cancel-message">Confirm that you want to cancel this reservation.</p>
      <div class="reservation-cancel-summary"><strong id="reservation-cancel-summary-title"></strong><span id="reservation-cancel-summary-details"></span></div>
      <p class="reservation-cancel-note" id="reservation-cancel-note">The reservation status will change to Cancelled.</p>
      <footer><button class="secondary-button" id="keep-reservation" type="button">Keep reservation</button><button class="primary-button" id="confirm-cancel-reservation" type="button">Cancel reservation</button></footer>
    </div>
  </dialog>
  <dialog class="table-edit-dialog delete-confirm-dialog" id="delete-confirm-dialog" aria-labelledby="delete-confirm-title" aria-describedby="delete-confirm-message">
    <div class="delete-confirm-content">
      <span class="dialog-kicker">Please confirm</span>
      <h2 id="delete-confirm-title">Archive this item?</h2>
      <p id="delete-confirm-message">This item will be moved to Archives and hidden from the active list. You can restore it later.</p>
      <footer class="edit-dialog-actions">
        <button class="delete-confirm-action" id="confirm-delete-button" type="button">Archive</button>
        <button class="secondary-button" id="cancel-delete-button" type="button">Cancel</button>
      </footer>
    </div>
  </dialog>
  <dialog class="archives-dialog" id="archives-dialog" aria-labelledby="archives-title">
    <div class="archives-dialog-content">
      <header class="archives-dialog-heading"><h2 id="archives-title">Archived dishes</h2><p id="archives-description">Review archived dishes and restore them to the menu when needed.</p></header>
      <form class="archives-filters" id="archives-filter-form">
        <label class="sr-only" for="archives-search">Search archived records</label>
        <input id="archives-search" type="search" placeholder="Search archived dishes...">
        <label class="sr-only" for="archives-filter-select">Filter archived records</label>
        <select id="archives-filter-select"></select>
        <button class="primary-button" type="submit">Filter</button>
      </form>
      <p class="archives-count" id="archives-count" aria-live="polite"></p>
      <div class="archives-table-wrap"><table class="archives-table"><thead id="archives-table-head"></thead><tbody id="archives-table-rows"></tbody></table></div>
      <p class="archives-empty" id="archives-empty" hidden>There are no archived records in this section.</p>
      <footer class="archives-dialog-footer"><span id="tables-archives-count" hidden></span><button class="secondary-button" type="button" id="back-from-archives">Back</button></footer>
    </div>
  </dialog>
  <dialog class="inquiry-archives-dialog" id="inquiry-archives-dialog" aria-labelledby="inquiry-archives-title">
    <div class="inquiry-archives-content">
      <header class="inquiry-archives-heading">
        <h2 id="inquiry-archives-title">Archived inquiries</h2>
        <p>Review archived conversations and restore them when needed.</p>
      </header>
      <div class="inquiry-archives-table-wrap">
        <table class="inquiry-archives-table">
          <thead><tr><th>Inquiry ID</th><th>Customer</th><th>Date</th><th>Action</th></tr></thead>
          <tbody id="inquiry-archives-rows"></tbody>
        </table>
      </div>
      <footer class="inquiry-archives-footer">
        <p id="inquiry-archives-count">0 archived inquiries</p>
        <button class="secondary-button" type="button" id="close-inquiry-archives">Close</button>
      </footer>
    </div>
  </dialog>
  <dialog class="table-edit-dialog account-edit-dialog" id="staff-edit-dialog" aria-labelledby="staff-edit-title">
    <form id="staff-edit-form" method="dialog">
      <header class="edit-dialog-heading"><div><span class="dialog-kicker" id="staff-dialog-kicker">Edit Account</span><h2 id="staff-edit-title">Edit Account</h2><p id="staff-edit-summary"></p></div><button class="dialog-x" type="button" id="close-staff-dialog" aria-label="Close">×</button></header>
      <div class="account-edit-fields">
        <p class="account-id-note" id="staff-id-note" hidden>Account ID is generated automatically.</p>
        <label class="form-field" id="staff-account-id-field"><span class="account-field-label"><span>Account ID</span><small>Read only</small></span><input id="staff-account-id" name="account_id" readonly></label>
        <label class="form-field">Full Name<input id="staff-fullname" name="fullname" maxlength="255" placeholder="Enter full name" title="Enter Last Name, First Name, Middle Initial." required><small class="field-hint">Enter Last Name, First Name, Middle Initial.</small></label>
        <label class="form-field">Email<input id="staff-email" name="email" type="email" maxlength="255" pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}" data-validation-message="Enter an email with @ and a domain ending, such as name@example.com." title="Enter a valid email address, such as name@example.com." required></label>
        <label class="form-field">Role<select id="staff-role" name="role" required><option value="">Select role</option><option value="Staff">Staff</option><option value="Manager">Manager</option></select></label>
        <label class="form-field">Status<select id="staff-status" name="status" required><option>Active</option><option>Inactive</option></select></label>
        <label class="form-field account-create-only" id="staff-password-field">Password<div class="account-password-input"><input id="staff-password" name="password" type="password" minlength="8" maxlength="72" autocomplete="new-password" pattern="(?=.*[0-9]).{8,72}" title="Use at least 8 characters, including a number."><button class="account-password-toggle" id="staff-password-toggle" type="button" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button></div></label>
        <label class="form-field account-create-only" id="staff-confirm-password-field">Confirm Password<div class="account-password-input"><input id="staff-confirm-password" name="confirm_password" type="password" minlength="8" maxlength="72" autocomplete="new-password" title="Enter the same password again."><button class="account-password-toggle" id="staff-confirm-password-toggle" type="button" aria-label="Show password" aria-pressed="false" title="Show password"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle><path class="eye-slash" d="m3 3 18 18"></path></svg></button></div></label>
        <p class="account-password-hint account-create-only" id="staff-password-hint">Use at least 8 characters, including a number.</p>
        <label class="form-field">Phone Number<input id="staff-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="11" pattern="[0-9]{10,11}" placeholder="09XXXXXXXXX" title="Enter 10 or 11 digits without spaces." required></label>
      </div>
      <p class="form-error" id="staff-form-error" role="status"></p>
      <footer class="edit-dialog-actions"><button class="primary-button" id="staff-save-button" type="submit">Save Changes</button><button class="secondary-button" type="button" id="cancel-staff-dialog">Cancel</button></footer>
      <p class="account-archive-note" id="staff-archive-note" hidden>An account can be archived from the accounts list.</p>
    </form>
  </dialog>
  <dialog class="table-edit-dialog customer-detail-dialog" id="customer-detail-dialog" aria-labelledby="customer-dialog-title">
    <div class="customer-dialog-content">
      <header class="customer-dialog-heading"><h2 id="customer-dialog-title">Details</h2><p id="customer-dialog-summary"></p></header>
      <nav class="customer-dialog-tabs" id="inquiry-dialog-tabs" aria-label="Inquiry details" hidden>
        <button type="button" class="active" data-inquiry-tab="view" aria-pressed="true">View</button>
        <button type="button" data-inquiry-tab="reply" aria-pressed="false">Reply</button>
      </nav>
      <div id="customer-dialog-body" class="customer-dialog-body"></div>
      <form id="inquiry-reply-form" hidden>
        <label class="form-field">Your reply<textarea id="inquiry-reply-text" rows="4" required placeholder="Write a reply to this inquiry..."></textarea></label>
        <p class="form-error" id="customer-dialog-error" role="alert"></p>
      </form>
      <footer class="customer-dialog-footer">
        <button class="secondary-button" type="button" id="customer-dialog-back">Back</button>
        <button class="primary-button" type="button" id="customer-dialog-reply-action" hidden>Reply to customer</button>
        <button class="primary-button" type="submit" form="inquiry-reply-form" id="customer-dialog-send-reply" hidden>Send reply</button>
      </footer>
    </div>
  </dialog>
  <dialog class="table-edit-dialog menu-edit-dialog" id="menu-edit-dialog" aria-labelledby="menu-dialog-title">
    <form id="menu-edit-form" method="dialog">
      <header class="edit-dialog-heading"><div><span class="dialog-kicker" id="menu-dialog-kicker">Edit Menu</span><h2 id="menu-dialog-title">Edit dish</h2><p id="menu-dialog-summary">Update dish details and its pre-order photo.</p></div></header>
      <fieldset class="menu-photo-field">
        <legend>Dish photo</legend>
        <div class="menu-photo-editor">
          <div class="menu-photo-preview" id="menu-photo-preview">
            <img id="menu-photo-preview-image" alt="Dish photo preview" hidden>
            <span id="menu-photo-placeholder">No photo yet</span>
          </div>
          <div class="menu-photo-controls">
            <input id="menu-photo-input" class="menu-photo-input" type="file" accept="image/*" aria-label="Choose a dish photo">
            <button class="secondary-button" id="menu-photo-choose" type="button">Add photo</button>
            <button class="menu-photo-remove" id="menu-photo-remove" type="button" hidden>Remove photo</button>
            <p>Shown with the dish in pre-order.</p>
          </div>
        </div>
      </fieldset>
      <label class="form-field menu-name-field" id="menu-name-field">Dish<input id="menu-name" name="name" maxlength="255" required></label>
      <label class="form-field">Description<textarea id="menu-description" name="description" rows="3" maxlength="1000" required></textarea></label>
      <label class="form-field">Category<select id="menu-category" name="category" required><option value="1">Main Courses/Specialties</option><option value="2">Appetizers &amp; Soups</option><option value="3">Desserts &amp; Drinks</option></select></label>
      <div class="capacity-fields"><label class="form-field">Prep. Time<div class="menu-input-affix"><input id="menu-prep-time" name="prep_time" type="number" min="1" max="999" step="1" inputmode="numeric" title="Enter a whole number of minutes from 1 to 999." required><span>mins</span></div></label><label class="form-field">Price<div class="menu-input-affix menu-price-affix"><span aria-hidden="true">₱</span><input id="menu-price" name="price" type="number" min="0" step="0.01" inputmode="decimal" title="Enter a price of zero or more." required></div></label></div>
      <label class="form-field">Status<select id="menu-availability" name="availability"><option value="1">Available</option><option value="0">Unavailable</option></select></label>
      <p class="form-error" id="menu-form-error" role="status"></p>
      <footer class="edit-dialog-actions"><button class="secondary-button" type="button" id="cancel-menu-dialog">Cancel</button><button class="primary-button" id="menu-save-button" type="submit">Save changes</button></footer>
    </form>
  </dialog>
  <dialog class="table-edit-dialog order-detail-dialog" id="order-detail-dialog" aria-labelledby="order-detail-title">
    <div class="order-detail-content">
      <header class="order-popup-heading"><h2 id="order-detail-title">Order details</h2><p id="order-detail-summary">Review the full order before updating its status.</p></header>
      <div id="order-detail-card"></div>
    </div>
  </dialog>
  <dialog class="order-archives-dialog" id="order-archives-dialog" aria-labelledby="order-archives-title">
    <div class="order-archives-content">
      <header class="order-archives-heading">
        <h2 id="order-archives-title">Order archives</h2>
        <p>Archived orders stay available for reference.</p>
      </header>
      <div class="order-archives-table-wrap">
        <table class="order-archives-table">
          <thead><tr><th>Order ID</th><th>Customer Name</th><th>Table Code</th><th>Placed Date</th><th>Status</th><th>Action</th></tr></thead>
          <tbody id="order-archives-rows"></tbody>
        </table>
      </div>
      <footer class="order-archives-footer"><span id="order-archives-count">0 archived orders</span><button class="secondary-button" type="button" id="close-order-archives">Close</button></footer>
    </div>
  </dialog>
  <script>window.MANAGER_CURRENT_ACCOUNT_ID = <?= json_encode((int)($_SESSION['account_id'] ?? 0)) ?>;</script>
  <script src="manager-mock-data.js?v=1" charset="utf-8" defer></script>
  <script src="../js/form-validation.js?v=2" charset="utf-8" defer></script>
  <script src="manager.js?v=58" charset="utf-8" defer></script>
</body>
</html>
