(() => {
  const tables = [
    { code: 'S1', type: 'Standard Room', min: 2, max: 4, status: 'Reserved', bookings: [['Melissa Mungcayo', 3, '12:00 PM - 2:00 PM'], ['Julija J.', 2, '8:00 PM - 10:00 PM']] },
    { code: 'S2', type: 'Standard Room', min: 2, max: 4, status: 'Under Maintenance', bookings: [] },
    { code: 'S3', type: 'Standard Room', min: 2, max: 4, status: 'Occupied', bookings: [['JM De Guzman', 2, '10:00 AM - 12:00 PM'], ['Oliver Marquez', 3, '12:00 PM - 2:00 PM']] },
    { code: 'S4', type: 'Standard Room', min: 2, max: 4, status: 'Occupied', bookings: [['Margo Mercado', 2, '10:00 AM - 12:00 PM'], ['Ashley Co', 3, '2:00 PM - 4:00 PM'], ['Antonio Luna', 4, '6:00 PM - 10:00 PM']] },
    { code: 'F1', type: 'Family Room', min: 5, max: 8, status: 'Reserved', bookings: [['Kate Gonzales', 5, '10:00 AM - 1:00 PM'], ['Love Morales', 6, '8:00 PM - 10:00 PM']] },
    { code: 'F2', type: 'Family Room', min: 5, max: 8, status: 'Available', bookings: [] },
    { code: 'F3', type: 'Family Room', min: 5, max: 8, status: 'Available', bookings: [] },
    { code: 'VIP 1', type: 'VIP Function Room', min: 9, max: 20, status: 'Reserved', bookings: [['Oscar Vargas', 15, '3:00 PM - 6:00 PM'], ['Ma. Faith Fudo', 10, '8:00 PM - 10:00 PM']] },
    { code: 'VIP 2', type: 'VIP Function Room', min: 9, max: 20, status: 'Available', bookings: [] }
  ];
  const statuses = ['Pending', 'Preparing', 'Ready', 'Served'];
  const orders = [
    { id: 'ORD-104', status: 'Pending', table: 'S1', customer: 'Melissa Mungcayo', guests: 3, time: '10:15 AM', items: [['Crispy Pata', 1, 280], ['Iced Tea', 2, 90], ['Garlic Rice', 2, 45], ['Caesar Salad', 1, 210], ['Mango Graham Float', 1, 150], ['Sinigang na Hipon', 1, 340]], total: 1250 },
    { id: 'ORD-105', status: 'Pending', table: 'F1', customer: 'Kate Gonzales', guests: 5, time: '10:22 AM', items: [['Beef Kare-Kare', 2, 380], ['Garlic Rice', 5, 45]], total: 985 },
    { id: 'ORD-106', status: 'Pending', table: 'S3', customer: 'JM De Guzman', guests: 2, time: '10:28 AM', items: [['Bulalo', 1, 420], ['Fresh Fruit Shake', 2, 120]], total: 660 },
    { id: 'ORD-107', status: 'Pending', table: 'VIP1', customer: 'Oscar Vargas', guests: 15, time: '10:34 AM', items: [['Sinigang na Hipon', 2, 340], ['Steamed Rice', 4, 40]], total: 840 },
    { id: 'ORD-108', status: 'Preparing', table: 'S4', customer: 'Margo Mercado', guests: 2, time: '10:05 AM', items: [['Crispy Pata', 1, 280], ['Caesar Salad', 1, 210]], total: 490 },
    { id: 'ORD-109', status: 'Ready', table: 'F2', customer: 'Walk-in', guests: 2, time: '10:02 AM', items: [['Beef Kare-Kare', 1, 380], ['Iced Tea', 1, 45]], total: 425 },
    { id: 'ORD-110', status: 'Ready', table: 'S2', customer: 'Walk-in', guests: 2, time: '10:08 AM', items: [['Calamares', 2, 220], ['Garlic Rice', 2, 45]], total: 530 },
    { id: 'ORD-111', status: 'Ready', table: 'F3', customer: 'Walk-in', guests: 4, time: '10:12 AM', items: [['Chicken Adobo', 2, 260], ['Mango Graham Float', 1, 150]], total: 670 },
    { id: 'ORD-112', status: 'Ready', table: 'S3', customer: 'Oliver Marquez', guests: 3, time: '10:18 AM', items: [['Pork Sisig', 1, 290], ['Fresh Fruit Shake', 1, 120]], total: 410 },
    { id: 'ORD-113', status: 'Served', table: 'VIP2', customer: 'Walk-in', guests: 5, time: '9:42 AM', items: [['Beef Kare-Kare', 1, 380], ['Steamed Rice', 2, 40]], total: 460 },
    { id: 'ORD-114', status: 'Served', table: 'F1', customer: 'Love Morales', guests: 6, time: '9:50 AM', items: [['Halo-Halo Cheesecake', 2, 180], ['Coffee Jelly', 1, 120]], total: 480 }
  ];

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const peso = (amount) => `₱${Number(amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`;
  const metricsNode = document.getElementById('staff-table-metrics');
  const tableGrid = document.getElementById('staff-availability-grid');
  const orderMetricsNode = document.getElementById('staff-order-metrics');
  const ordersGrid = document.getElementById('staff-orders-grid');
  const countNode = document.getElementById('staff-order-count');
  const confirmDialog = document.getElementById('staff-confirm-dialog');
  const confirmMessage = document.getElementById('staff-confirm-message');
  let selectedOrderId = null;

  function renderTables() {
    const statusCounts = {
      Reserved: tables.filter((table) => table.status === 'Reserved').length,
      Occupied: tables.filter((table) => table.status === 'Occupied').length,
      Available: tables.filter((table) => table.status === 'Available').length,
      'Under Maintenance': tables.filter((table) => table.status === 'Under Maintenance').length
    };
    metricsNode.innerHTML = Object.entries(statusCounts).map(([label, count]) => `<article class="metric-card"><strong>${count}</strong><span>${label}</span></article>`).join('');
    tableGrid.innerHTML = tables.map((table) => {
      const statusClass = table.status === 'Under Maintenance' ? 'maintenance' : table.status.toLowerCase();
      const occupants = table.bookings.length
        ? `<div class="occupant-list">${table.bookings.map(([name, guests, time]) => `<div class="occupant-row"><strong>${escapeHtml(name)}<br>${guests} persons</strong><span>${escapeHtml(time)}</span></div>`).join('')}</div>`
        : '<span class="empty-occupant">No current bookings</span>';
      return `<article class="availability-card"><div class="availability-card-top"><h3>${escapeHtml(table.code)}</h3><span class="status-pill ${statusClass}">${escapeHtml(table.status)}</span></div><p>${escapeHtml(table.type)} good for ${table.min}–${table.max} persons</p>${occupants}</article>`;
    }).join('');
  }

  function renderOrders() {
    const counts = Object.fromEntries(statuses.map((status) => [status, orders.filter((order) => order.status === status).length]));
    orderMetricsNode.innerHTML = statuses.map((status) => `<article class="metric-card"><strong>${counts[status]}</strong><span>${status}</span></article>`).join('');
    countNode.textContent = `${orders.length} orders`;
    ordersGrid.innerHTML = statuses.map((status) => {
      const laneOrders = orders.filter((order) => order.status === status);
      const cards = laneOrders.map((order) => {
        const nextStatus = statuses[statuses.indexOf(status) + 1];
        const items = order.items.map(([name, quantity, unitPrice]) => `<li><span>${escapeHtml(name)} × ${quantity}</span><span>${peso(unitPrice * quantity)}</span></li>`).join('');
        const served = status === 'Served';
        const button = served
          ? '<span class="order-completed-note">Order served</span>'
          : `<button class="small-button order-action" type="button" data-advance="${escapeHtml(order.id)}">${nextStatus === 'Preparing' ? 'Start preparing' : nextStatus === 'Ready' ? 'Mark ready' : 'Mark served'}</button>`;
        const itemCount = order.items.reduce((sum, item) => sum + item[1], 0);
        return `<article class="order-card${order.justCompleted ? ' just-completed' : ''}" data-order-card="${escapeHtml(order.id)}"><header class="order-card-header"><div><span class="order-ticket">Order ${escapeHtml(order.id)}</span><h4>${escapeHtml(order.customer)}</h4><p>Table ${escapeHtml(order.table)} · ${order.guests} guests</p></div><span class="status-pill order-status ${status.toLowerCase()}">${status}</span></header><div class="order-card-body"><div class="order-card-meta"><span>Placed at</span><strong>${escapeHtml(order.time)}</strong></div><div class="staff-order-items-heading"><strong>Items</strong><span>${itemCount} total</span></div><ul class="order-items">${items}</ul><div class="order-card-total"><span>Order total</span><strong>${peso(order.total)}</strong></div></div><footer class="order-card-footer"><span class="order-card-meta">${served ? 'Finished' : `Next: ${escapeHtml(nextStatus)}`}</span><div class="order-card-actions">${button}</div></footer></article>`;
      }).join('');
      return `<section class="staff-order-lane" aria-label="${status} orders">${cards}</section>`;
    }).join('');

    ordersGrid.querySelectorAll('[data-advance]').forEach((button) => button.addEventListener('click', () => {
      const order = orders.find((item) => item.id === button.dataset.advance);
      if (!order) return;
      const nextStatus = statuses[statuses.indexOf(order.status) + 1];
      if (nextStatus === 'Served') {
        selectedOrderId = order.id;
        confirmMessage.textContent = `Are you sure you want to mark ${order.id} for ${order.customer} as served? The order will move to Completed.`;
        confirmDialog.showModal();
        return;
      }
      order.status = nextStatus;
      renderOrders();
    }));
  }

  function finishSelectedOrder() {
    const order = orders.find((item) => item.id === selectedOrderId);
    if (!order || order.status !== 'Ready') return;
    order.status = 'Served';
    order.justCompleted = true;
    selectedOrderId = null;
    confirmDialog.close();
    renderOrders();
  }

  document.querySelectorAll('[data-staff-tab]').forEach((tab) => tab.addEventListener('click', () => {
    const activeView = tab.dataset.staffTab;
    document.querySelectorAll('[data-staff-tab]').forEach((item) => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-staff-view]').forEach((view) => { view.hidden = view.dataset.staffView !== activeView; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));

  document.getElementById('staff-confirm-form').addEventListener('submit', (event) => {
    event.preventDefault();
    finishSelectedOrder();
  });
  document.getElementById('staff-confirm-cancel').addEventListener('click', () => {
    selectedOrderId = null;
    confirmDialog.close();
  });
  confirmDialog.addEventListener('click', (event) => {
    if (event.target === confirmDialog) {
      selectedOrderId = null;
      confirmDialog.close();
    }
  });

  renderTables();
  renderOrders();
})();
