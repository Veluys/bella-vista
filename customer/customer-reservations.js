const list = document.querySelector('#reservation-list');
const count = document.querySelector('#reservation-count');
const logout = document.querySelector('#reservations-logout');
const bookAnother = document.querySelector('.book-another-overlay');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function loadReservation() {
  try { return JSON.parse(sessionStorage.getItem('bellaLastReservation') || 'null'); }
  catch { return null; }
}

function renderReservation() {
  const reservation = loadReservation();
  if (!reservation) {
    count.textContent = '0 reservations';
    list.innerHTML = '<div class="reservations-empty">You do not have a reservation yet.</div>';
    return;
  }

  count.textContent = '1 reservation';
  const status = reservation.status || 'Pending';
  const canManage = status.toLowerCase() !== 'cancelled';
  const items = escapeHtml(reservation.preorderText || 'No pre-order');
  const hasPaymentSelection = Number.isFinite(Number(reservation.paymentAmount));
  const paymentOption = reservation.paymentOption === 'downpayment' ? '30% Down Payment' : reservation.paymentOption === 'full' ? 'Full Payment' : '';
  const paymentMethod = ({ gcash: 'GCash / Maya', card: 'Credit / Debit Card', bank: 'Bank Transfer' })[reservation.paymentMethod] || '';
  list.innerHTML = `<article class="account-reservation-card">
    <div class="account-receipt-head">
      <div><span>Reservation Reference Code:</span><strong>${escapeHtml(reservation.reference)}</strong></div>
      <div class="account-receipt-paid"><span>Paid Today:</span><strong>${escapeHtml(hasPaymentSelection ? `₱${Number(reservation.paymentAmount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : reservation.feeLabel || `₱${Number(reservation.fee || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)}</strong></div>
    </div>
    <div class="account-reservation-details">
      <div><span>Date</span><strong>${escapeHtml(reservation.dateLabel || reservation.date)}</strong></div>
      <div><span>Time</span><strong>${escapeHtml(reservation.timeLabel || `${reservation.start} – ${reservation.end}`)}</strong></div>
      <div><span>Table</span><strong>${escapeHtml(reservation.tableLabel || `${reservation.tableType} ${reservation.table}`)}</strong></div>
      <div><span>Guests</span><strong>${Number(reservation.guests) || 0} ${Number(reservation.guests) === 1 ? 'person' : 'persons'}</strong></div>
      ${paymentOption ? `<div><span>Payment Option</span><strong>${escapeHtml(paymentOption)}</strong></div>` : ''}
      ${paymentMethod ? `<div><span>Payment Method</span><strong>${escapeHtml(paymentMethod)}</strong></div>` : ''}
      <div class="account-preorder"><span>Pre-Order</span><strong>${items}</strong></div>
    </div>
    <div class="account-reservation-meta"><span>Cancel at least 24 hours ahead.<br>${canManage ? '3 edits left.' : ''}</span><span class="account-status ${canManage ? '' : 'cancelled'}">Status: ${escapeHtml(status)}</span></div>
    <div class="account-reservation-actions"><button id="edit-reservation" type="button" ${canManage ? '' : 'disabled'}>Edit Reservation</button><button id="cancel-reservation" type="button" ${canManage ? '' : 'disabled'}>Cancel Reservation</button></div>
  </article>`;

  document.querySelector('#edit-reservation')?.addEventListener('click', () => {
    sessionStorage.setItem('bellaEditReservation', '1');
    window.location.assign('../reservation.html');
  });
  document.querySelector('#cancel-reservation')?.addEventListener('click', () => {
    reservation.status = 'Cancelled';
    sessionStorage.setItem('bellaLastReservation', JSON.stringify(reservation));
    renderReservation();
    showToast('Reservation cancelled.');
  });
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

logout?.addEventListener('click', () => {
  sessionStorage.removeItem('bellaAccountName');
  sessionStorage.removeItem('bellaAccountLastName');
  sessionStorage.removeItem('bellaAccountMode');
  window.location.assign('../index.html');
});

bookAnother?.addEventListener('click', () => sessionStorage.removeItem('bellaEditReservation'));

renderReservation();
