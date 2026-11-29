(() => {
  let managerCsrfToken = '';
  const orderSteps = ['Pending', 'Preparing', 'Ready', 'Served'];
  let orders = [
    { id: 'ORD-104', status: 'Pending', table: 'S1', customer: 'Melissa Mungcayo', time: '10:15 AM', items: [['Crispy Pata', 1, 280], ['Iced Tea', 2, 90], ['Garlic Rice', 2, 45], ['Caesar Salad', 1, 210], ['Mango Graham Float', 1, 150], ['Sinigang na Hipon', 1, 340]], total: 1250 },
    { id: 'ORD-105', status: 'Pending', table: 'F1', customer: 'Kate Gonzales', time: '10:22 AM', items: [['Beef Kare-Kare', 2, 380], ['Garlic Rice', 5, 45]], total: 985 },
    { id: 'ORD-106', status: 'Pending', table: 'S3', customer: 'JM De Guzman', time: '10:28 AM', items: [['Bulalo', 1, 420], ['Fresh Fruit Shake', 2, 120]], total: 660 },
    { id: 'ORD-107', status: 'Pending', table: 'VIP1', customer: 'Oscar Vargas', time: '10:34 AM', items: [['Sinigang na Hipon', 2, 340], ['Steamed Rice', 4, 40]], total: 840 },
    { id: 'ORD-108', status: 'Preparing', statusHistory: ['Pending'], table: 'S4', customer: 'Margo Mercado', time: '10:05 AM', items: [['Crispy Pata', 1, 280], ['Caesar Salad', 1, 210]], total: 490 },
    { id: 'ORD-109', status: 'Ready', statusHistory: ['Pending', 'Preparing'], table: 'F2', customer: 'Walk-in', time: '10:02 AM', items: [['Beef Kare-Kare', 1, 380], ['Iced Tea', 1, 45]], total: 425 },
    { id: 'ORD-110', status: 'Ready', statusHistory: ['Pending', 'Preparing'], table: 'S2', customer: 'Walk-in', time: '10:08 AM', items: [['Calamares', 2, 220], ['Garlic Rice', 2, 45]], total: 530 },
    { id: 'ORD-111', status: 'Ready', statusHistory: ['Pending', 'Preparing'], table: 'F3', customer: 'Walk-in', time: '10:12 AM', items: [['Chicken Adobo', 2, 260], ['Mango Graham Float', 1, 150]], total: 670 },
    { id: 'ORD-112', status: 'Ready', statusHistory: ['Pending', 'Preparing'], table: 'S3', customer: 'Oliver Marquez', time: '10:18 AM', items: [['Pork Sisig', 1, 290], ['Fresh Fruit Shake', 1, 120]], total: 410 },
    { id: 'ORD-113', status: 'Served', statusHistory: ['Pending', 'Preparing', 'Ready'], table: 'VIP2', customer: 'Walk-in', time: '9:42 AM', items: [['Beef Kare-Kare', 1, 380], ['Steamed Rice', 2, 40]], total: 460 },
    { id: 'ORD-114', status: 'Served', statusHistory: ['Pending', 'Preparing', 'Ready'], table: 'F1', customer: 'Love Morales', time: '9:50 AM', items: [['Halo-Halo Cheesecake', 2, 180], ['Coffee Jelly', 1, 120]], total: 480 }
  ];
  let menuItems = [];
  let menuTypes = [];
  let tableTypes = [];
  let staffAccounts = [
    { id: 'MAN-001', fullname: 'Maria Santos', email: 'maria.santos@example.com', role: 'Manager', status: 'Active' },
    { id: 'MAN-002', fullname: 'Juan Reyes', email: 'juan.reyes@example.com', role: 'Manager', status: 'Inactive' },
    { id: 'STA-001', fullname: 'Ana Cruz', email: 'ana.cruz@example.com', role: 'Staff', status: 'Active' },
    { id: 'STA-002', fullname: 'Paolo Garcia', email: 'paolo.garcia@example.com', role: 'Staff', status: 'Inactive' },
    { id: 'STA-003', fullname: 'Luis Mendoza', email: 'luis.mendoza@example.com', role: 'Staff', status: 'Inactive' },
    { id: 'STA-004', fullname: 'Bea Ramos', email: 'bea.ramos@example.com', role: 'Staff', status: 'Active' }
  ];
  let customers = [
    { id: 'CUST-1042', name: 'Ava Morales', email: 'ava.m@example.com', phone: '+63 •••• 8291', status: 'Active', logs: [{ date: 'Mar 10, 2026', table: 'VIP1', guests: 12 }, { date: 'Feb 24, 2026', table: 'F1', guests: 5 }, { date: 'Feb 02, 2026', table: 'S3', guests: 2 }] },
    { id: 'CUST-1048', name: 'Noah Santos', email: 'noah.s@example.com', phone: '+63 •••• 1187', status: 'Active', logs: [{ date: 'Mar 08, 2026', table: 'S2', guests: 4 }] },
    { id: 'CUST-1051', name: 'Luna Reyes', email: 'luna.r@example.com', phone: '+63 •••• 4420', status: 'Banned', logs: [{ date: 'Mar 05, 2026', table: 'F3', guests: 5 }, { date: 'Feb 27, 2026', table: 'S1', guests: 2 }, { date: 'Feb 19, 2026', table: 'F2', guests: 8 }, { date: 'Feb 12, 2026', table: 'S3', guests: 3 }, { date: 'Feb 01, 2026', table: 'F1', guests: 6 }] },
    { id: 'CUST-1056', name: 'Mia Cruz', email: 'mia.c@example.com', phone: '+63 •••• 7734', status: 'Active', logs: [{ date: 'Mar 04, 2026', table: 'S1', guests: 2 }, { date: 'Feb 18, 2026', table: 'F1', guests: 6 }] },
    { id: 'CUST-1060', name: 'Ethan Tan', email: 'ethan.t@example.com', phone: '+63 •••• 9902', status: 'Active', logs: [] }
  ];
  let inquiries = [
    { id: 'INQ-2041', customerId: 'CUST-1042', customer: 'Ava Morales', message: 'Need a private room for 12 guests on Sat, 6 PM. Can you confirm availability?', date: 'Mar 12, 2026', status: 'New' },
    { id: 'INQ-2045', customerId: 'CUST-1048', customer: 'Noah Santos', message: 'Can I change my reservation from 2 people to 4 people? Please let me know if there is an additional fee.', date: 'Mar 11, 2026', status: 'Pending' },
    { id: 'INQ-2049', customerId: 'CUST-1051', customer: 'Luna Reyes', message: 'I would like to request a birthday cake and a special menu for our group. Can you send options and pricing?', date: 'Mar 10, 2026', status: 'Replied' },
    { id: 'INQ-2052', customerId: 'CUST-1056', customer: 'Mia Cruz', message: 'Do you have a vegetarian menu available for dinner service? Please share the options.', date: 'Mar 09, 2026', status: 'New' },
    { id: 'INQ-2056', customerId: 'CUST-1060', customer: 'Ethan Tan', message: 'I missed the confirmation email for my reservation. Can you resend it or confirm the booking details?', date: 'Mar 08, 2026', status: 'Pending' }
  ];
  let tables = [];
  let editingId = null;
  let editingStaffId = null;
  let editingMenuId = null;
  let activeInquiryId = null;
  let pendingDelete = null;
  let activeOrderFilter = null;
  let selectedOrderId = null;

  const statusClass = (status) => ({
    Available: 'available', Reserved: 'reserved', Occupied: 'occupied', 'Under Maintenance': 'maintenance'
  }[status] || 'available');
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const availability = document.getElementById('availability-grid');
  const rows = document.getElementById('table-management-rows');
  const metrics = document.getElementById('table-metrics');
  const dialog = document.getElementById('table-edit-dialog');
  const form = document.getElementById('table-edit-form');
  const codeInput = document.getElementById('edit-code');
  const typeInput = document.getElementById('edit-type');
  const minInput = document.getElementById('edit-min');
  const maxInput = document.getElementById('edit-max');
  const statusInput = document.getElementById('edit-status');
  const formError = document.getElementById('edit-form-error');
  const staffRows = document.getElementById('staff-rows');
  const staffDialog = document.getElementById('staff-edit-dialog');
  const staffForm = document.getElementById('staff-edit-form');
  const customerRows = document.getElementById('customer-rows');
  const inquiryRows = document.getElementById('inquiry-rows');
  const customerDialog = document.getElementById('customer-detail-dialog');
  const inquiryReplyForm = document.getElementById('inquiry-reply-form');
  const menuRows = document.getElementById('manager-menu-rows');
  const menuDialog = document.getElementById('menu-edit-dialog');
  const menuForm = document.getElementById('menu-edit-form');
  const orderDialog = document.getElementById('order-detail-dialog');
  const orderDetailCard = document.getElementById('order-detail-card');
  const deleteDialog = document.getElementById('delete-confirm-dialog');

  async function recordsRequest(payload) {
    const response = await fetch('records.php', {
      method: payload ? 'POST' : 'GET',
      headers: payload
        ? { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': managerCsrfToken }
        : { Accept: 'application/json' },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.error || 'The records could not be loaded.');
    return result;
  }

  function setTableTypeOptions(selectedId) {
    typeInput.innerHTML = tableTypes.map((type) => `<option value="${type.id}">${escapeHtml(type.name)}</option>`).join('');
    if (selectedId !== undefined) typeInput.value = String(selectedId);
    typeInput.dispatchEvent(new Event('change'));
  }

  function setMenuTypeOptions(selectedId) {
    const select = document.getElementById('menu-category');
    select.innerHTML = menuTypes.map((type) => `<option value="${type.id}">${escapeHtml(type.name)}</option>`).join('');
    if (selectedId !== undefined) select.value = String(selectedId);
  }

  async function loadManagerRecords() {
    try {
      const result = await recordsRequest();
      managerCsrfToken = String(result.csrfToken || '');
      tables = result.tables;
      tableTypes = result.tableTypes;
      menuItems = result.menuItems;
      menuTypes = result.menuTypes;
      setTableTypeOptions(tableTypes[0]?.id);
      setMenuTypeOptions(menuTypes[0]?.id);
      render();
      renderMenu();
    } catch (error) {
      rows.innerHTML = `<tr><td colspan="5">${escapeHtml(error.message)}</td></tr>`;
      menuRows.innerHTML = `<tr><td colspan="8">${escapeHtml(error.message)}</td></tr>`;
      document.getElementById('menu-summary').textContent = '';
    }
  }

  function requestDelete(type, id, label) {
    pendingDelete = { type, id };
    document.getElementById('delete-confirm-title').textContent = 'Delete this item?';
    document.getElementById('delete-confirm-message').textContent = type === 'table' || type === 'menu'
      ? `${label} will be archived and removed from the website.`
      : `${label} will be deleted. This action cannot be undone.`;
    deleteDialog.showModal();
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const { type, id } = pendingDelete;
    if (type === 'table' || type === 'menu') {
      const button = document.getElementById('confirm-delete-button');
      button.disabled = true;
      try {
        await recordsRequest({ action: 'delete', kind: type, id: Number(id) });
        pendingDelete = null;
        deleteDialog.close();
        await loadManagerRecords();
      } catch (error) {
        document.getElementById('delete-confirm-message').textContent = error.message;
      } finally {
        button.disabled = false;
      }
      return;
    }
    pendingDelete = null;
    deleteDialog.close();
    if (type === 'staff') {
      staffAccounts = staffAccounts.filter((staff) => staff.id !== id);
      renderStaff();
    }
  }

  function renderOrderCard(order) {
    const nextStatus = orderSteps[orderSteps.indexOf(order.status) + 1];
    const action = nextStatus ? ({ Preparing: 'Start Preparing', Ready: 'Mark Ready', Served: 'Mark Served' }[nextStatus]) : 'Served';
    const itemRows = order.items.map(([name, quantity, price]) => `<li><span>${escapeHtml(name)} × ${quantity}</span><span>₱${(quantity * price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span></li>`).join('');
    const undoButton = order.statusHistory?.length ? `<button class="small-button order-undo" type="button" data-undo="${escapeHtml(order.id)}">Undo</button>` : '';
    return `<article class="order-card"><header class="order-card-header"><div><h4>${escapeHtml(order.id)}</h4><p>${escapeHtml(order.customer)}</p></div><span class="status-pill order-status ${order.status.toLowerCase()}">${escapeHtml(order.status)}</span></header><div class="order-card-body"><div class="order-card-meta"><span>Table ${escapeHtml(order.table)}</span><span>${escapeHtml(order.placedDate || 'Nov 7, 2026')} · ${escapeHtml(order.time)}</span></div><ul class="order-items">${itemRows}</ul><div class="order-card-total"><span>Order total</span><strong>₱${order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong></div></div><footer class="order-card-footer"><span class="order-card-meta">${order.items.reduce((sum, item) => sum + item[1], 0)} items</span><div class="order-card-actions">${undoButton}<button class="small-button order-action" type="button" data-advance="${escapeHtml(order.id)}" ${nextStatus ? '' : 'disabled'}>${action}</button></div></footer></article>`;
  }

  function refreshOrderDetails() {
    const order = orders.find((item) => item.id === selectedOrderId);
    if (!order) {
      if (orderDialog.open) orderDialog.close();
      return;
    }
    document.getElementById('order-detail-title').textContent = order.id;
    document.getElementById('order-detail-summary').textContent = `${order.customer} · ${order.placedDate || 'Nov 7, 2026'}`;
    orderDetailCard.innerHTML = renderOrderCard(order);
    bindOrderActions(orderDetailCard);
  }

  function bindOrderActions(container) {
    container.querySelectorAll('[data-undo]').forEach((button) => button.addEventListener('click', () => undoOrder(button.dataset.undo)));
    container.querySelectorAll('[data-advance]').forEach((button) => button.addEventListener('click', () => {
      const order = orders.find((item) => item.id === button.dataset.advance);
      if (!order) return;
      const nextIndex = orderSteps.indexOf(order.status) + 1;
      if (nextIndex < orderSteps.length) {
        if (!Array.isArray(order.statusHistory)) order.statusHistory = [];
        order.statusHistory.push(order.status);
        order.status = orderSteps[nextIndex];
        if (order.status === 'Served') {
          orders.splice(orders.indexOf(order), 1);
          orders.push(order);
        }
      }
      renderOrders();
    }));
  }

  function renderOrders() {
    const orderMetrics = document.getElementById('order-metrics');
    const ordersGrid = document.getElementById('orders-grid');
    const counts = Object.fromEntries(orderSteps.map((status) => [status, orders.filter((order) => order.status === status).length]));
    orderMetrics.innerHTML = orderSteps.map((status) => `<button class="metric-card order-filter${activeOrderFilter === status ? ' active' : ''}" type="button" data-order-filter="${status}" aria-pressed="${activeOrderFilter === status}"><strong>${counts[status]}</strong><span>${status}</span></button>`).join('');
    orderMetrics.querySelectorAll('[data-order-filter]').forEach((button) => button.addEventListener('click', () => {
      const status = button.dataset.orderFilter;
      activeOrderFilter = activeOrderFilter === status ? null : status;
      renderOrders();
    }));
    const visibleOrders = activeOrderFilter ? orders.filter((order) => order.status === activeOrderFilter) : orders;
    document.getElementById('order-count-label').textContent = activeOrderFilter ? `${visibleOrders.length} ${activeOrderFilter.toLowerCase()} orders` : `${orders.length} orders`;
    ordersGrid.innerHTML = visibleOrders.length
      ? visibleOrders.map((order) => `<tr class="manager-order-row" data-open-order="${escapeHtml(order.id)}" tabindex="0" aria-label="View details for order ${escapeHtml(order.id)}"><td><button class="manager-order-open" type="button">${escapeHtml(order.id)}</button></td><td>${escapeHtml(order.customer)}</td><td>${escapeHtml(order.table)}</td><td>${escapeHtml(order.placedDate || 'Nov 7, 2026')}</td><td><span class="status-pill order-status ${order.status.toLowerCase()}">${escapeHtml(order.status)}</span></td></tr>`).join('')
      : `<tr><td class="manager-orders-empty" colspan="5">No ${escapeHtml(activeOrderFilter.toLowerCase())} orders right now.</td></tr>`;
    const openOrder = (row) => {
      selectedOrderId = row.dataset.openOrder;
      refreshOrderDetails();
      if (!orderDialog.open) orderDialog.showModal();
    };
    ordersGrid.querySelectorAll('[data-open-order]').forEach((row) => {
      row.addEventListener('click', () => openOrder(row));
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openOrder(row);
        }
      });
    });
    if (orderDialog.open) refreshOrderDetails();
  }

  function undoOrder(orderId) {
    const order = orders.find((item) => item.id === orderId);
    if (!order || !order.statusHistory?.length) return;
    order.status = order.statusHistory.pop();
    delete order.justCompleted;
    delete order.dismissStarted;
    delete order.justMoved;
    if (Number.isInteger(order.previousOrderIndex)) {
      const currentIndex = orders.indexOf(order);
      orders.splice(currentIndex, 1);
      orders.splice(Math.min(order.previousOrderIndex, orders.length), 0, order);
      delete order.previousOrderIndex;
    }
    renderOrders();
  }

  function detailLine(label, value) {
    return '<div class="customer-detail-line"><strong>' + escapeHtml(label) + '</strong><span>' + escapeHtml(value) + '</span></div>';
  }

  function renderCustomers() {
    customerRows.innerHTML = customers.map((customer) => {
      const statusClassName = customer.status.toLowerCase() === 'banned' ? 'banned' : '';
      const banLabel = customer.status === 'Banned' ? 'Unban' : 'Ban';
      return '<tr><td>' + escapeHtml(customer.id) + '</td><td>' + escapeHtml(customer.name) + '</td><td>' + escapeHtml(customer.email) + '</td><td>' + escapeHtml(customer.phone) + '</td><td><div class="customer-log-cell"><span class="customer-log-count">' + customer.logs.length + ' recent</span><button class="mini-pill-button" type="button" data-customer-logs="' + escapeHtml(customer.id) + '">View Logs</button></div></td><td><span class="customer-status ' + statusClassName + '">' + escapeHtml(customer.status) + '</span></td><td><div class="customer-actions"><button class="mini-pill-button" type="button" data-customer-toggle="' + escapeHtml(customer.id) + '">' + banLabel + '</button><button class="mini-pill-button" type="button" data-customer-delete="' + escapeHtml(customer.id) + '">Delete</button></div></td></tr>';
    }).join('');
    inquiryRows.innerHTML = inquiries.map((inquiry) => {
      const statusClassName = inquiry.status.toLowerCase();
      const replyButton = inquiry.status === 'Replied' ? '' : '<button class="mini-pill-button" type="button" data-inquiry-reply="' + escapeHtml(inquiry.id) + '">Reply</button>';
      return '<tr><td>' + escapeHtml(inquiry.id) + '</td><td>' + escapeHtml(inquiry.customer) + '</td><td><div class="inquiry-message">' + escapeHtml(inquiry.message) + '</div></td><td>' + escapeHtml(inquiry.date) + '</td><td><span class="inquiry-status ' + statusClassName + '">' + escapeHtml(inquiry.status) + '</span></td><td><div class="inquiry-actions"><button class="mini-pill-button" type="button" data-inquiry-view="' + escapeHtml(inquiry.id) + '">View</button>' + replyButton + '</div></td></tr>';
    }).join('');

    customerRows.querySelectorAll('[data-customer-logs]').forEach((button) => button.addEventListener('click', () => openCustomerLogs(button.dataset.customerLogs)));
    customerRows.querySelectorAll('[data-customer-toggle]').forEach((button) => button.addEventListener('click', () => {
      const customer = customers.find((item) => item.id === button.dataset.customerToggle);
      if (!customer) return;
      customer.status = customer.status === 'Banned' ? 'Active' : 'Banned';
      renderCustomers();
    }));
    customerRows.querySelectorAll('[data-customer-delete]').forEach((button) => button.addEventListener('click', () => {
      customers = customers.filter((item) => item.id !== button.dataset.customerDelete);
      renderCustomers();
    }));
    inquiryRows.querySelectorAll('[data-inquiry-view]').forEach((button) => button.addEventListener('click', () => openInquiry(button.dataset.inquiryView, false)));
    inquiryRows.querySelectorAll('[data-inquiry-reply]').forEach((button) => button.addEventListener('click', () => openInquiry(button.dataset.inquiryReply, true)));
  }

  function showCustomerDialog(kicker, title, summary, body) {
    document.getElementById('customer-dialog-kicker').textContent = kicker;
    document.getElementById('customer-dialog-title').textContent = title;
    document.getElementById('customer-dialog-summary').textContent = summary;
    document.getElementById('customer-dialog-body').innerHTML = body;
    inquiryReplyForm.hidden = true;
    inquiryReplyForm.reset();
    customerDialog.showModal();
  }

  function openCustomerLogs(id) {
    const customer = customers.find((item) => item.id === id);
    if (!customer) return;
    const logMarkup = customer.logs.length
      ? customer.logs.map((log, index) => detailLine('Reservation ' + (index + 1), log.date + ' · ' + log.table + ' · ' + log.guests + ' guests')).join('')
      : '<p class="empty-customer-logs">No reservation history yet.</p>';
    showCustomerDialog('Customer reservation history', customer.name, customer.id + ' · ' + customer.logs.length + ' reservation logs', logMarkup);
  }

  function openInquiry(id, replyMode) {
    const inquiry = inquiries.find((item) => item.id === id);
    if (!inquiry) return;
    activeInquiryId = id;
    const body = detailLine('Customer', inquiry.customer) + detailLine('Date', inquiry.date) + detailLine('Status', inquiry.status) + detailLine('Message', inquiry.message) + (inquiry.reply ? detailLine('Reply sent', inquiry.reply) : '');
    showCustomerDialog(replyMode ? 'Reply to inquiry' : 'Inquiry details', inquiry.id, inquiry.customer, body);
    if (replyMode) inquiryReplyForm.hidden = false;
  }

  function renderMenu() {
    const availableCount = menuItems.filter((item) => item.isAvailable !== false).length;
    const unavailableCount = menuItems.length - availableCount;
    document.getElementById('menu-summary').textContent = menuItems.length + ' menu items · ' + availableCount + ' available · ' + unavailableCount + ' unavailable';
    menuRows.innerHTML = menuItems.slice().sort((a, b) => Number(a.id) - Number(b.id)).map((item) => {
      const availabilityText = item.isAvailable === false ? 'Unavailable' : 'Available';
      const availabilityClass = item.isAvailable === false ? 'unavailable' : 'available';
      const price = Number(item.price).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return '<tr><td>' + escapeHtml(item.id) + '</td><td>' + escapeHtml(item.name) + '</td><td>' + escapeHtml(item.description) + '</td><td>' + escapeHtml(item.category) + '</td><td>' + Number(item.prepMinutes) + ' min</td><td>₱' + price + '</td><td><span class="menu-availability ' + availabilityClass + '">' + availabilityText + '</span></td><td><div class="menu-action-cell"><button class="small-button edit-button" type="button" data-menu-edit="' + Number(item.id) + '">Edit</button><button class="small-button delete-button" type="button" data-menu-delete="' + Number(item.id) + '">Delete</button></div></td></tr>';
    }).join('');
    menuRows.querySelectorAll('[data-menu-edit]').forEach((button) => button.addEventListener('click', () => openMenuEdit(Number(button.dataset.menuEdit))));
    menuRows.querySelectorAll('[data-menu-delete]').forEach((button) => button.addEventListener('click', () => {
      const item = menuItems.find((entry) => Number(entry.id) === Number(button.dataset.menuDelete));
      if (item) requestDelete('menu', item.id, item.name);
    }));
  }

  function openMenuEdit(id) {
    const item = menuItems.find((row) => Number(row.id) === id);
    if (!item) return;
    editingMenuId = id;
    menuForm.classList.add('editing');
    document.getElementById('menu-dialog-kicker').textContent = 'Edit Menu';
    document.getElementById('menu-dialog-title').textContent = 'Edit Menu';
    document.getElementById('menu-save-button').textContent = 'Save Changes';
    document.getElementById('menu-dialog-summary').textContent = '[' + item.name + ']';
    document.getElementById('menu-name').value = item.name;
    document.getElementById('menu-description').value = item.description;
    setMenuTypeOptions(item.categoryId);
    document.getElementById('menu-prep-time').value = item.prepMinutes;
    document.getElementById('menu-price').value = Number(item.price).toFixed(2);
    document.getElementById('menu-availability').value = item.isAvailable === false ? '0' : '1';
    document.getElementById('menu-form-error').textContent = '';
    menuDialog.showModal();
  }

  function openMenuAdd() {
    editingMenuId = null;
    menuForm.reset();
    menuForm.classList.remove('editing');
    document.getElementById('menu-dialog-kicker').textContent = 'Add Dish';
    document.getElementById('menu-dialog-title').textContent = 'Add Dish';
    document.getElementById('menu-save-button').textContent = 'Save';
    document.getElementById('menu-dialog-summary').textContent = '';
    setMenuTypeOptions(menuTypes[0]?.id);
    document.getElementById('menu-prep-time').value = '15';
    document.getElementById('menu-price').value = '100.00';
    document.getElementById('menu-availability').value = '1';
    document.getElementById('menu-form-error').textContent = '';
    menuDialog.showModal();
  }

  function renderStaff() {
    staffRows.innerHTML = staffAccounts.map((staff) => {
      const statusClassName = staff.status.toLowerCase() === 'active' ? 'active' : 'inactive';
      return '<tr><td>' + escapeHtml(staff.id) + '</td><td>' + escapeHtml(staff.fullname) + '</td><td>' + escapeHtml(staff.email) + '</td><td>' + escapeHtml(staff.role) + '</td><td><span class="staff-status ' + statusClassName + '">' + escapeHtml(staff.status) + '</span></td><td><div class="action-cell staff-action-cell"><button class="small-button edit-button" type="button" data-staff-edit="' + escapeHtml(staff.id) + '">Edit</button><button class="small-button delete-button" type="button" data-staff-delete="' + escapeHtml(staff.id) + '">Delete</button></div></td></tr>';
    }).join('');
    const managerCount = staffAccounts.filter((staff) => staff.role === 'Manager').length;
    const staffCount = staffAccounts.filter((staff) => staff.role === 'Staff').length;
    document.getElementById('staff-summary').textContent = staffAccounts.length + ' accounts · ' + staffCount + ' staff · ' + managerCount + ' managers';

    staffRows.querySelectorAll('[data-staff-edit]').forEach((button) => button.addEventListener('click', () => openStaffEdit(button.dataset.staffEdit)));
    staffRows.querySelectorAll('[data-staff-delete]').forEach((button) => button.addEventListener('click', () => {
      const staff = staffAccounts.find((entry) => entry.id === button.dataset.staffDelete);
      if (staff) requestDelete('staff', staff.id, staff.fullname);
    }));
  }

  function openStaffEdit(id) {
    const staff = staffAccounts.find((account) => account.id === id);
    if (!staff) return;
    editingStaffId = id;
    document.getElementById('staff-dialog-kicker').textContent = 'Edit Account';
    document.getElementById('staff-edit-title').textContent = 'Edit Account';
    document.getElementById('staff-edit-summary').textContent = staff.fullname + ' · ' + staff.id;
    document.getElementById('staff-account-id').value = staff.id;
    document.getElementById('staff-fullname').value = staff.fullname;
    document.getElementById('staff-email').value = staff.email;
    document.getElementById('staff-role').value = staff.role;
    document.getElementById('staff-status').value = staff.status;
    document.getElementById('staff-form-error').textContent = '';
    staffDialog.showModal();
  }

  function openStaffAdd() {
    editingStaffId = null;
    staffForm.reset();
    document.getElementById('staff-dialog-kicker').textContent = 'Add Account';
    document.getElementById('staff-edit-title').textContent = 'Add Account';
    document.getElementById('staff-edit-summary').textContent = 'Enter the staff or manager account details.';
    document.getElementById('staff-account-id').value = 'Assigned when saved';
    document.getElementById('staff-role').value = 'Staff';
    document.getElementById('staff-status').value = 'Active';
    document.getElementById('staff-form-error').textContent = '';
    staffDialog.showModal();
  }

  function render() {
    const counts = {
      Reserved: tables.filter((table) => table.status === 'Reserved').length,
      Occupied: tables.filter((table) => table.status === 'Occupied').length,
      Available: tables.filter((table) => table.status === 'Available').length,
      'Under Maintenance': tables.filter((table) => table.status === 'Under Maintenance').length
    };
    metrics.innerHTML = [
      ['Reserved', counts.Reserved], ['Occupied', counts.Occupied], ['Available', counts.Available], ['Under Maintenance', counts['Under Maintenance']]
    ].map(([label, count]) => `<article class="metric-card"><strong>${count}</strong><span>${label}</span></article>`).join('');

    availability.innerHTML = tables.map((table) => {
      const occupants = table.occupants.length
        ? `<div class="occupant-list">${table.occupants.map((person) => `<div class="occupant-row"><strong>${escapeHtml(person.name)}<br>${person.guests} ${person.guests === 1 ? 'person' : 'persons'}</strong><span>${escapeHtml(person.time)}</span></div>`).join('')}</div>`
        : '<span class="empty-occupant">No current bookings</span>';
      return `<article class="availability-card"><div class="availability-card-top"><h3>${escapeHtml(table.code)}</h3><span class="status-pill ${statusClass(table.status)}">${escapeHtml(table.status)}</span></div><p>${escapeHtml(table.type)} good for ${table.min}-${table.max} persons</p>${occupants}</article>`;
    }).join('');

    rows.innerHTML = tables.map((table) => `<tr><td>${escapeHtml(table.code)}</td><td>${escapeHtml(table.type)}</td><td>${table.min}–${table.max} persons</td><td><span class="status-pill ${statusClass(table.status)}">${escapeHtml(table.status)}</span></td><td><div class="action-cell"><button class="small-button edit-button" type="button" data-edit="${table.id}">Edit</button><button class="small-button delete-button" type="button" data-delete="${table.id}">Delete</button></div></td></tr>`).join('');

    rows.querySelectorAll('[data-edit]').forEach((button) => button.addEventListener('click', () => openEdit(Number(button.dataset.edit))));
    rows.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => {
      const table = tables.find((entry) => entry.id === Number(button.dataset.delete));
      if (table) requestDelete('table', table.id, `Room / table ${table.code}`);
    }));
  }

  function openEdit(id) {
    const table = tables.find((item) => item.id === id);
    if (!table) return;
    editingId = id;
    document.getElementById('edit-dialog-kicker').textContent = 'Edit Room / Table';
    document.getElementById('table-edit-title').textContent = 'Edit Room / Table';
    document.getElementById('table-edit-summary').textContent = `${table.code} · ${table.type}`;
    codeInput.value = table.code;
    setTableTypeOptions(table.typeId);
    minInput.value = table.min;
    maxInput.value = table.max;
    statusInput.value = table.status;
    formError.textContent = '';
    dialog.showModal();
  }

  function openAdd() {
    editingId = null;
    document.getElementById('edit-dialog-kicker').textContent = 'Add Room / Table';
    document.getElementById('table-edit-title').textContent = 'Add Room / Table';
    document.getElementById('table-edit-summary').textContent = 'Enter the new room or table details.';
    form.reset();
    codeInput.value = '';
    setTableTypeOptions(tableTypes[0]?.id);
    statusInput.value = 'Available';
    formError.textContent = '';
    dialog.showModal();
  }

  typeInput.addEventListener('change', () => {
    const type = tableTypes.find((item) => item.id === Number(typeInput.value));
    if (!type) return;
    minInput.value = type.min;
    maxInput.value = type.max;
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const code = codeInput.value.trim();
    const min = Number(minInput.value);
    const max = Number(maxInput.value);
    if (min < 1 || max < min) {
      formError.textContent = 'Enter a valid guest capacity range.';
      return;
    }
    const typeId = Number(typeInput.value);
    if (!typeId || !tableTypes.some((type) => type.id === typeId)) {
      formError.textContent = 'Choose a valid room or table type.';
      return;
    }
    const saveButton = form.querySelector('[type="submit"]');
    saveButton.disabled = true;
    try {
      await recordsRequest({ action: 'save', kind: 'table', id: editingId || 0, code, typeId, min, max, status: statusInput.value });
      dialog.close();
      await loadManagerRecords();
    } catch (error) {
      formError.textContent = error.message;
    } finally {
      saveButton.disabled = false;
    }
  });

  document.getElementById('add-table-button').addEventListener('click', openAdd);
  document.getElementById('close-edit-dialog').addEventListener('click', () => dialog.close());
  document.getElementById('cancel-edit-dialog').addEventListener('click', () => dialog.close());
  document.getElementById('confirm-delete-button').addEventListener('click', confirmDelete);
  document.getElementById('cancel-delete-button').addEventListener('click', () => {
    pendingDelete = null;
    deleteDialog.close();
  });
  deleteDialog.addEventListener('close', () => { pendingDelete = null; });
  deleteDialog.addEventListener('click', (event) => {
    if (event.target === deleteDialog) deleteDialog.close();
  });
  document.getElementById('add-staff-button').addEventListener('click', openStaffAdd);
  document.getElementById('close-staff-dialog').addEventListener('click', () => staffDialog.close());
  document.getElementById('cancel-staff-dialog').addEventListener('click', () => staffDialog.close());
  document.getElementById('close-customer-dialog').addEventListener('click', () => customerDialog.close());
  document.getElementById('customer-dialog-close-button').addEventListener('click', () => customerDialog.close());
  document.getElementById('cancel-inquiry-reply').addEventListener('click', () => customerDialog.close());
  document.getElementById('add-menu-item-button').addEventListener('click', openMenuAdd);
  document.getElementById('close-menu-dialog').addEventListener('click', () => menuDialog.close());
  document.getElementById('cancel-menu-dialog').addEventListener('click', () => menuDialog.close());
  document.getElementById('close-order-dialog').addEventListener('click', () => orderDialog.close());
  menuForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = document.getElementById('menu-name').value.trim();
    const description = document.getElementById('menu-description').value.trim();
    const categoryId = Number(document.getElementById('menu-category').value);
    const category = menuTypes.find((type) => type.id === categoryId)?.name;
    const prepMinutes = Number(document.getElementById('menu-prep-time').value);
    const price = Number(document.getElementById('menu-price').value);
    const isAvailable = document.getElementById('menu-availability').value === '1';
    const formMessage = document.getElementById('menu-form-error');
    if (!Number.isFinite(prepMinutes) || prepMinutes < 1 || !Number.isFinite(price) || price < 0) {
      formMessage.textContent = 'Enter a valid preparation time and price.';
      return;
    }
    if (!category) {
      formMessage.textContent = 'Choose a valid menu category.';
      return;
    }
    const saveButton = document.getElementById('menu-save-button');
    saveButton.disabled = true;
    try {
      await recordsRequest({ action: 'save', kind: 'menu', id: editingMenuId || 0, name, description, categoryId, prepMinutes, price, isAvailable });
      menuDialog.close();
      await loadManagerRecords();
    } catch (error) {
      formMessage.textContent = error.message;
    } finally {
      saveButton.disabled = false;
    }
  });
  inquiryReplyForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const inquiry = inquiries.find((item) => item.id === activeInquiryId);
    if (!inquiry) return;
    inquiry.reply = document.getElementById('inquiry-reply-text').value.trim();
    inquiry.status = 'Replied';
    renderCustomers();
    customerDialog.close();
  });
  staffForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const fullname = document.getElementById('staff-fullname').value.trim();
    const email = document.getElementById('staff-email').value.trim();
    const role = document.getElementById('staff-role').value;
    const status = document.getElementById('staff-status').value;
    const formMessage = document.getElementById('staff-form-error');
    const duplicate = staffAccounts.some((staff) => staff.id !== editingStaffId && staff.email.toLowerCase() === email.toLowerCase());
    if (duplicate) {
      formMessage.textContent = 'That email is already in use.';
      return;
    }
    if (editingStaffId) {
      staffAccounts = staffAccounts.map((staff) => staff.id === editingStaffId ? { ...staff, fullname, email, role, status } : staff);
    } else {
      const prefix = role === 'Manager' ? 'MAN-' : 'STA-';
      let sequence = 1;
      let id = prefix + String(sequence).padStart(3, '0');
      while (staffAccounts.some((staff) => staff.id === id)) {
        sequence += 1;
        id = prefix + String(sequence).padStart(3, '0');
      }
      staffAccounts.push({ id, fullname, email, role, status });
    }
    renderStaff();
    staffDialog.close();
  });
  document.querySelectorAll('[data-manager-tab]').forEach((tab) => tab.addEventListener('click', () => {
    const selectedView = tab.dataset.managerTab;
    document.body.classList.toggle('menu-table-active', selectedView === 'menu');
    document.querySelectorAll('[data-manager-tab]').forEach((item) => {
      const selected = item === tab;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-selected', String(selected));
    });
    document.querySelectorAll('[data-manager-view]').forEach((view) => {
      view.hidden = view.dataset.managerView !== selectedView;
    });
    window.scrollTo(0, 0);
  }));
  renderOrders();
  renderStaff();
  renderCustomers();
  renderMenu();
  render();
  void loadManagerRecords();
})();
