<?php
require_once __DIR__ . '/../includes/auth.php';
requireRole('customer');
$firstName = trim((string)($_SESSION['firstname'] ?? ''));
if ($firstName === '') {
    $firstName = explode(' ', trim((string)($_SESSION['fullname'] ?? 'Customer')))[0] ?: 'Customer';
}
if (empty($_SESSION['inquiry_csrf'])) {
  $_SESSION['inquiry_csrf'] = bin2hex(random_bytes(32));
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0a0707">
  <link rel="icon" type="image/png" href="../assets/images/favicon.png">
  <title>Welcome | Bella Vista Dining</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/home.css?v=18">
  <link rel="stylesheet" href="../css/menu-overlay.css?v=3">
  <link rel="stylesheet" href="customer.css?v=8">
  <link rel="stylesheet" href="../css/site-layout.css?v=11">
</head>
<body class="customer-site">
  <main class="site-page">
    <section class="landing home-hero customer-hero" id="home">
      <div class="shade" aria-hidden="true"></div>
      <header class="topbar">
        <nav class="navigation" aria-label="Customer navigation">
          <a class="brand" href="#home" aria-label="Bella Vista Dining home"><img src="../assets/images/bella-vista-logo.png" alt="Bella Vista Dining logo"></a>
          <div class="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#menu">Menu</a>
            <a href="#visit">Visit Us</a>
            <a href="reservations.html">Reservation</a>
            <a href="account.php">My Account</a>
          </div>
          <a class="sign-in customer-logout" href="../logout.php">Log out</a>
        </nav>
      </header>
      <section class="hero-copy customer-hero-copy" aria-label="Welcome to Bella Vista Dining">
        <p class="account-greeting">Welcome, <span id="customer-first-name"><?= h($firstName) ?></span>!</p>
        <h1 class="wordmark"><span class="wordmark-script">Bella Vista</span><span class="wordmark-main">Dining</span></h1>
        <p class="tagline">A Luxurious Taste of Nature.</p>
        <div class="customer-hero-actions">
          <a class="reserve" href="#menu">Explore the Menu</a>
          <a class="reserve reserve-secondary" href="../reservation.html">Reserve Now</a>
        </div>
      </section>
      <section class="food-stage" aria-label="Featured food selections. Click a side card to bring it to the center.">
        <div class="food-cards" aria-live="polite"></div>
        <div class="food-dots" aria-label="Choose a featured dish"></div>
        <span class="food-hint">Select a side card to explore more dishes</span>
      </section>
      <span class="scene-note" aria-hidden="true">Bella Vista · Est. with care</span>
    </section>

    <div class="gold-divider" aria-label="Elegant, exquisite, natural">
      <span>ELEGANT</span><i aria-hidden="true">•</i><span>EXQUISITE</span><i aria-hidden="true">•</i><span>NATURAL</span>
    </div>

    <section class="about-section" id="about" aria-labelledby="about-heading">
      <video class="about-video" autoplay muted loop playsinline preload="auto" poster="../assets/images/home-background-1.png" aria-hidden="true">
        <source src="../assets/images/home-background-2.mp4" type="video/mp4">
      </video>
      <div class="about-copy">
        <h2 class="about-title" id="about-heading">About Us</h2>
        <p>Bella Vista Dining is a premier farm-to-table restaurant offering a cozy, ambient, and modern dining experience. It serves a fusion of local Filipino comfort food and continental specialties, designed for families, couples, and groups seeking a delightful culinary escape.</p>
        <p>Established alongside the Bella Vista estate in 2021, the dining hall initially catered exclusively to in-house guests. Due to overwhelming public demand for its signature dishes and scenic garden views, it expanded into an independent destination restaurant known for its exquisite food, ambient atmosphere, and exceptional customer service.</p>
      </div>
    </section>

    <section class="menu-section" id="menu" aria-labelledby="menu-heading">
      <p class="menu-eyebrow">MADE FOR THE MOMENT</p>
      <h2 id="menu-heading">Explore the Menu</h2>
      <p class="menu-intro">Filipino favorites, comforting classics, and something sweet to finish.</p>
      <div class="menu-categories menu-category-cards">
        <article class="menu-card menu-category-card">
          <img class="menu-category-photo" src="../assets/menu-items/dish-1.png?v=hd-20261124" alt="Crispy Pata, a main course" loading="lazy">
          <div class="menu-card-space" aria-hidden="true"></div>
          <span class="category-number">01 / THE TABLE</span>
          <h3>Main courses &amp; specialties</h3>
          <p>Hearty meals and signature favorites, prepared with flavorful ingredients.</p>
          <button type="button" class="menu-open-link" data-menu-category="main">Explore category <span aria-hidden="true">→</span></button>
        </article>
        <article class="menu-card menu-category-card">
          <img class="menu-category-photo" src="../assets/menu-items/dish-37.png?v=hd-20261124" alt="Bulalo soup, a warm bowl to begin your meal" loading="lazy">
          <div class="menu-card-space" aria-hidden="true"></div>
          <span class="category-number">02 / FIRST BITES</span>
          <h3>Appetizers &amp; soup</h3>
          <p>Light bites and warm, comforting bowls to begin your meal.</p>
          <button type="button" class="menu-open-link" data-menu-category="appetizers">Explore category <span aria-hidden="true">→</span></button>
        </article>
        <article class="menu-card menu-category-card">
          <img class="menu-category-photo" src="../assets/menu-items/dish-107.png?v=hd-20261124" alt="Leche Flan, a Filipino dessert" loading="lazy">
          <div class="menu-card-space" aria-hidden="true"></div>
          <span class="category-number">03 / A SWEET ENDING</span>
          <h3>Desserts &amp; drinks</h3>
          <p>Sweet desserts and refreshing drinks to complete your visit.</p>
          <button type="button" class="menu-open-link" data-menu-category="desserts">Explore category <span aria-hidden="true">→</span></button>
        </article>
      </div>
    </section>

    <section class="visit-section" id="visit" aria-labelledby="visit-heading">
      <div class="visit-panel">
        <div class="visit-info">
          <h2 id="visit-heading">Visit Us</h2>
          <p>Plan your visit with our opening hours and house policies. We look forward to welcoming you to Bella Vista Dining.</p>
          <button class="visit-inquiry-button" id="open-inquiry-dialog" type="button">Send Inquiry</button>
          <div class="hours-row"><strong>TUESDAY–SUNDAY</strong><span>10:00 AM–10:00 PM</span></div>
          <div class="hours-row"><strong>EVERY MONDAY</strong><span>CLOSED</span></div>
        </div>
        <div class="policies">
          <h3>House Policies</h3>
          <div class="policy"><strong>Reservation &amp; Grace Period:</strong> Reserved tables are held for a 15-minute grace period before being released to walk-in guests.</div>
          <div class="policy"><strong>Cancellation Policy:</strong> Reservations may be cancelled at any time. Cancellations less than 24 hours before the reservation start time are not eligible for a refund.</div>
          <div class="policy"><strong>Outside Food Policy:</strong> Outside food and drinks are not allowed in the dining area.</div>
          <div class="policy"><strong>Billing &amp; Payment:</strong> Pay online or at the restaurant by cash or card.</div>
        </div>
      </div>
    </section>

    <dialog class="customer-inquiry-dialog" id="customer-inquiry-dialog" aria-labelledby="customer-inquiry-title">
      <section class="customer-inquiry-form-view" id="customer-inquiry-form-view">
        <header class="customer-inquiry-heading">
          <h2 id="customer-inquiry-title">Send an inquiry</h2>
          <p>Have a question about your visit? Send our team a message.</p>
        </header>
        <form id="customer-inquiry-form" novalidate>
          <input type="hidden" name="csrf_token" value="<?= h($_SESSION['inquiry_csrf']) ?>">
          <label>Full name<input id="customer-inquiry-name" name="name" type="text" maxlength="120" autocomplete="name" placeholder="Enter your full name" required></label>
          <label>Email<input id="customer-inquiry-email" name="email" type="email" maxlength="255" autocomplete="email" placeholder="Enter your email address" required></label>
          <label>Your message<textarea id="customer-inquiry-message" name="message" rows="5" maxlength="2000" placeholder="Tell us how we can help with your visit..." required></textarea></label>
          <p class="customer-inquiry-reply-note">Our team will reply to the email address you provide.</p>
          <p class="customer-inquiry-error" id="customer-inquiry-error" role="alert" hidden></p>
          <footer class="customer-inquiry-actions">
            <button class="customer-inquiry-cancel" type="button" data-close-inquiry>Cancel</button>
            <button class="customer-inquiry-submit" type="submit">Send inquiry</button>
          </footer>
        </form>
      </section>
      <section class="customer-inquiry-success" id="customer-inquiry-success" aria-labelledby="customer-inquiry-success-title" hidden>
        <h2 id="customer-inquiry-success-title">Inquiry sent</h2>
        <p>Thank you for reaching out. Your inquiry has been sent to our restaurant team.</p>
        <p>We’ll reply to the email address you provided.</p>
        <footer class="customer-inquiry-success-actions"><button class="customer-inquiry-submit" type="button" data-close-inquiry>Done</button></footer>
      </section>
    </dialog>

    <footer class="site-footer">
      <a class="footer-brand" href="#home"><img src="../assets/images/bella-vista-logo.png" alt=""><span>Bella Vista Dining</span></a>
      <address><a href="tel:09123456789">0912 345 6789</a><a href="mailto:bellavista@gmail.com">bellavista@gmail.com</a><span>@bella_vista</span></address>
    </footer>
  </main>
  <script src="../js/home.js?v=10" charset="utf-8" defer></script>
  <script src="../js/menu-data.js?v=1" charset="utf-8" defer></script>
  <script src="../js/menu-overlay.js?v=4" charset="utf-8" defer></script>
  <script src="customer-auth.js?v=1" charset="utf-8" defer></script>
  <script src="inquiry.js?v=1" charset="utf-8" defer></script>
</body>
</html>
