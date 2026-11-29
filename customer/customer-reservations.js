const list = document.querySelector('#reservation-list');
const count = document.querySelector('#reservation-count');
const logout = document.querySelector('#reservations-logout');
const bookAnother = document.querySelector('.book-another-overlay');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function formatDate(value) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: '2-digit', year: 'numeric' });
}

function formatTime(value) {
  const [hours, minutes] = String(value).split(':').map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return value;
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
}

function renderReservation(reservation) {
  const status = reservation.status.replaceAll('-', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  const cancelled = reservation.status.toLowerCase() === 'cancelled';
  const items = reservation.items.length
    ? reservation.items.map(item => `${item.name} ${item.quantity}x`).join(', ')
    : 'No pre-order';
  const tableDigits = String(reservation.table).match(/\d+/)?.[0] || String(reservation.table);
  const tableLabel = reservation.tableType.toLowerCase() === 'vip'
    ? `VIP Function Room ${tableDigits}`
    : `${reservation.tableType} Table ${reservation.table}`;
  return `<article class="account-reservation-card">
    <div class="account-receipt-head">
      <div><span>Reservation Reference Code:</span><strong>${escapeHtml(reservation.reference)}</strong></div>
      <div class="account-receipt-paid"><span>Paid Today:</span><strong>₱${Number(reservation.paidAmount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
    </div>
    <div class="account-reservation-details">
      <div><span>Date</span><strong>${escapeHtml(formatDate(reservation.date))}</strong></div>
      <div><span>Time</span><strong>${escapeHtml(`${formatTime(reservation.start)} – ${formatTime(reservation.end)}`)}</strong></div>
      <div><span>Table</span><strong>${escapeHtml(tableLabel)}</strong></div>
      <div><span>Guests</span><strong>${Number(reservation.guests) || 0} ${Number(reservation.guests) === 1 ? 'person' : 'persons'}</strong></div>
      <div class="account-preorder"><span>Pre-Order</span><strong>${escapeHtml(items)}</strong></div>
    </div>
    <div class="account-reservation-meta"><span>Reservation status</span><span class="account-status ${cancelled ? 'cancelled' : ''}">${escapeHtml(status)}</span></div>
  </article>`;
}

async function loadReservations() {
  list.innerHTML = '<div class="reservations-empty">Loading your reservations…</div>';
  try {
    const response = await fetch('reservations-list.php', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    const result = await response.json();
    if (!response.ok || !result.success || !Array.isArray(result.reservations)) {
      throw new Error(result.error || 'Your reservations could not be loaded.');
    }
    const reservations = result.reservations;
    count.textContent = `${reservations.length} reservation${reservations.length === 1 ? '' : 's'}`;
    list.innerHTML = reservations.length
      ? reservations.map(renderReservation).join('')
      : '<div class="reservations-empty">You do not have a reservation yet.</div>';
  } catch (error) {
    count.textContent = 'Reservations';
    list.innerHTML = `<div class="reservations-empty">${escapeHtml(error.message || 'Your reservations could not be loaded. Please try again.')}</div>`;
  }
}

function showToast(message) {
  let toast = document.querySelector('.reservation-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'reservation-toast';
    toast.setAttribute('role', 'status');
    document.body.append(toast);
  }
  toast.textContent = message;
  window.setTimeout(() => toast?.remove(), 3000);
}

logout?.addEventListener('click', async () => {
  logout.disabled = true;
  try {
    const response = await fetch('../logout.php', { method: 'POST', credentials: 'same-origin' });
    if (!response.ok) throw new Error('Sign out failed. Please try again.');
  } catch (_) {
    logout.disabled = false;
    showToast('Sign out failed. Please try again.');
    return;
  }
  sessionStorage.removeItem('bellaAccountName');
  sessionStorage.removeItem('bellaAccountLastName');
  sessionStorage.removeItem('bellaAccountMode');
  window.location.assign('../index.html');
});

bookAnother?.addEventListener('click', () => sessionStorage.removeItem('bellaEditReservation'));

void loadReservations();
