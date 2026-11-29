(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const panel = $('#step-panel');
  const state = {
    step: 1, date: '', guests: 0, start: '', tableId: 0, table: null,
    items: new Map(), name: '', email: '', phone: '', notes: '', payment: 'full', policyAccepted: false,
    categoryId: 0, menuQuery: '', availabilityFilter: 'all', priceFilter: 'all', menuSort: 'menu',
  };
  let menuItems = [];
  let menuItemsLoaded = false;
  let menuItemsLoadError = '';
  let shownMonth = startOfMonth(minBookingDate());
  const starts = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
  let availabilityRequest = 0;
  let reservationCsrfToken = '';
  let accountBooking = false;
  let accountContact = null;
  let accountMode = sessionStorage.getItem('bellaAccountMode') === '1';
  const editMode = accountMode && sessionStorage.getItem('bellaEditReservation') === '1';
  let previousReservation = null;
  if (editMode) {
    try { previousReservation = JSON.parse(sessionStorage.getItem('bellaLastReservation') || 'null'); } catch (_) { previousReservation = null; }
    if (previousReservation) {
      state.date=previousReservation.date||'';state.guests=Number(previousReservation.guests)||5;
      state.start=previousReservation.start||'';state.tableId=Number(previousReservation.tableId)||0;
      state.table=null;
      state.items=new Map((previousReservation.items||[]).filter(item=>item.id).map(item=>[Number(item.id),Number(item.quantity)||0]));
      state.name=previousReservation.name||'';state.email=previousReservation.email||'';
      state.payment=previousReservation.payment==='down'?'down':'full';
      if(state.date)shownMonth=new Date(`${state.date}T12:00:00`);
    }
  }
  const accountHome = 'customer/home.php';
  function syncAccountNavigation() {
    const destinations = accountMode
      ? [`${accountHome}#home`, `${accountHome}#about`, `${accountHome}#menu`, `${accountHome}#visit`]
      : ['index.html', 'index.html#about', 'index.html#menu', 'index.html#visit'];
    ['reservation-home-link','reservation-about-link','reservation-menu-link','reservation-visit-link'].forEach((id,index)=>$('#'+id)?.setAttribute('href',destinations[index]));
    const accountLink=$('#reservation-account-link');
    if(accountLink){accountLink.href=accountMode?'#logout':'signin.php';accountLink.textContent=accountMode?'Logout':'Sign in';}
  }
  syncAccountNavigation();
  $('#reservation-account-link')?.addEventListener('click',async event=>{
    if(!accountMode)return;
    event.preventDefault();
    const accountLink=$('#reservation-account-link');
    try{
      const response=await fetch('logout.php',{method:'POST',credentials:'same-origin'});
      if(!response.ok)throw new Error('Sign out failed. Please try again.');
    }catch(error){showMessage(error.message||'Sign out failed. Please try again.');return;}
    ['bellaAccountName','bellaAccountLastName','bellaAccountMode','bellaEditReservation','bellaLastReservation'].forEach(key=>sessionStorage.removeItem(key));
    window.location.assign('index.html');
  });

  function minBookingDate() {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() + 1); return date;
  }
  function maxBookingDate() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const target = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    return new Date(target.getFullYear(), target.getMonth(), Math.min(today.getDate(), last));
  }
  function startOfMonth(date) { return new Date(date.getFullYear(), date.getMonth(), 1); }
  function isoDate(date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
  function money(amount) { return `₱${Number(amount || 0).toLocaleString('en-PH', {minimumFractionDigits:2,maximumFractionDigits:2})}`; }
  function timeLabel(value) {
    if (!value) return '—';
    const [h,m] = value.split(':').map(Number); const date = new Date(2000,0,1,h,m);
    return date.toLocaleTimeString('en-PH',{hour:'numeric',minute:'2-digit'});
  }
  function prettyDate(value, options = {weekday:'long',month:'long',day:'2-digit',year:'numeric'}) {
    if (!value) return 'Choose a date';
    return new Date(`${value}T12:00:00`).toLocaleDateString('en-PH',options);
  }
  function safe(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
  function showMessage(message, isError = true) {
    const box = $('#service-message'); box.hidden = !message; box.textContent = message || '';
    box.classList.toggle('error', Boolean(message && isError));
  }
  function pickedItems() {
    return [...state.items.entries()].filter(([,quantity]) => quantity > 0).map(([id,quantity]) => {
      const item = menuItems.find(row => row.id === Number(id)); return item ? {item,quantity} : null;
    }).filter(Boolean);
  }
  async function loadMenuItems() {
    try {
      const response = await fetch('customer/reservation-menu.php', {headers:{Accept:'application/json'}});
      const result = await response.json();
      if (!response.ok || !result.success || !Array.isArray(result.items)) {
        throw new Error(result.error || 'Menu items could not be loaded.');
      }
      menuItems = result.items.map(item => ({
        id: Number(item.id),
        categoryId: Number(item.categoryId),
        category: String(item.category || 'Menu'),
        name: String(item.name || ''),
        description: String(item.description || ''),
        prepMinutes: Number(item.prepMinutes) || 0,
        price: Number(item.price) || 0,
        isAvailable: Boolean(item.isAvailable),
      }));
    } catch (_) {
      menuItemsLoadError = 'Menu items could not be loaded. Please try again.';
    }
    menuItemsLoaded = true;
    if (state.step === 3) renderMenuResults();
  }
  function subtotal() { return pickedItems().reduce((total,row) => total + row.item.price * row.quantity, 0); }
  function updateSummary() {
    $('#summary-date').textContent = prettyDate(state.date);
    $('#summary-time').textContent = state.start ? `${timeLabel(state.start)} – ${timeLabel(endTime(state.start))}` : '—';
    $('#summary-table').textContent = state.table ? `${state.table.code} · ${state.table.type}` : '—';
    $('#summary-guests').textContent = state.guests ? `${state.guests} guests` : '—';
    const lines = pickedItems();
    $('#summary-items').textContent = lines.length ? `${lines.length} item type${lines.length===1?'':'s'}` : '—';
    $('#summary-preorder-total').textContent = lines.length ? money(subtotal()) : '—';
    $('#summary-fee').textContent = state.table ? money(state.table.fee) : '—';
    $('#summary-payment').textContent = state.payment === 'down' ? 'Down payment' : 'Full payment';
    const standard = state.table && state.table.type.toLowerCase() === 'standard';
    if (state.step === 5 && standard) {
      $('#summary-note').textContent = `Standard tables have a ₱1,000 minimum food bill. Current preorder difference: ${money(Math.max(0,1000-subtotal()))}. It is part of the food bill, not a reservation fee.`;
    } else if (state.table && state.table.fee > 0) {
      $('#summary-note').textContent = `${money(state.table.fee)} fee is credited to the food bill. Any unused amount is not refunded.`;
    } else if (state.date) {
      $('#summary-note').textContent = 'Table status is based on the saved table list.';
    } else {
      $('#summary-note').textContent = 'Choose a date, guest count, and table to see your booking details.';
    }
    $('#policy-check').checked = state.policyAccepted;
    const ready = state.step === 5 && state.date && state.start && state.tableId && state.name.trim() && state.email.trim() && state.phone.trim() && state.policyAccepted;
    $('#reserve-button').disabled = !ready;
  }
  function endTime(start) {
    const [hour] = start.split(':').map(Number); return `${String((hour+2)%24).padStart(2,'0')}:00`;
  }
  function setStep(step) {
    state.step = step;
    $('#footer-step').textContent = `Step ${step} of 5`;
    updateProgress(step);
    $('#policy-check').checked = state.policyAccepted;
    renderStep(); updateSummary(); window.scrollTo({top:0,behavior:'smooth'});
  }
  function updateProgress(step) {
    const fill = $('#progress-fill');
    if (fill) fill.style.transform = `translateX(${(step - 1) * 100}%)`;
    document.querySelectorAll('#step-label span').forEach((label, index) => {
      const active = index === step - 1;
      label.classList.toggle('active', active);
      if (active) label.setAttribute('aria-current', 'step');
      else label.removeAttribute('aria-current');
    });
  }
  function calendarHTML() {
    const year = shownMonth.getFullYear(), month = shownMonth.getMonth();
    const firstDay = new Date(year,month,1).getDay();
    const days = new Date(year,month+1,0).getDate();
    const cells = [];
    for (let i=0;i<firstDay;i++) cells.push('<span class="empty-day"></span>');
    for (let day=1;day<=days;day++) {
      const date = new Date(year,month,day); const key = isoDate(date);
      const invalid = date < minBookingDate() || date > maxBookingDate() || date.getDay()===1;
      const selected = key===state.date;
      cells.push(`<button type="button" class="${selected?'selected':''}" data-date="${key}" ${invalid?'disabled':''} aria-pressed="${selected}">${day}</button>`);
    }
    while(cells.length<35) cells.push('<span class="empty-day"></span>');
    const monthName = shownMonth.toLocaleDateString('en-PH',{month:'short'});
    const minMonth = startOfMonth(minBookingDate()), maxMonth = startOfMonth(maxBookingDate());
    const prevDisabled = shownMonth <= minMonth, nextDisabled = shownMonth >= maxMonth;
    return `<div class="calendar-head"><button type="button" data-month="-1" aria-label="Previous month" ${prevDisabled?'disabled':''}>‹</button><div class="calendar-selectors"><select id="calendar-month" aria-label="Month">${Array.from({length:12},(_,i)=>`<option value="${i}" ${i===month?'selected':''}>${new Date(year,i,1).toLocaleDateString('en-PH',{month:'short'})}</option>`).join('')}</select><select id="calendar-year" aria-label="Year">${[new Date().getFullYear(),new Date().getFullYear()+1].map(y=>`<option value="${y}" ${y===year?'selected':''}>${y}</option>`).join('')}</select></div><button type="button" data-month="1" aria-label="Next month" ${nextDisabled?'disabled':''}>›</button></div><div class="calendar-week"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div><div class="calendar-days">${cells.join('')}</div>`;
  }
  function stepHeader(title, subtitle) { return `<h2 class="panel-title">${title}</h2><p class="panel-subtitle">${subtitle}</p>`; }
  function stepActions(backText = 'Back', nextText = 'Continue') {
    return `<div class="action-row">${state.step>1?`<button type="button" class="step-action" data-back>${backText}</button>`:'<span></span>'}${state.step<5?`<button type="button" class="step-action primary" data-next>${nextText}</button>`:''}</div><p class="panel-error" id="step-error" role="status"></p>`;
  }
  function renderDateGuest() {
    const selected = state.date ? new Date(`${state.date}T12:00:00`) : null;
    return `${stepHeader('Which day are you dining?','Pick a date at least one day ahead. Reservations can be made up to one month in advance.')}
      <div class="date-guest-layout"><div><div class="calendar-box" id="calendar">${calendarHTML()}</div><label class="date-row-label" for="date-day">Pick a date</label><div class="date-row"><input class="date-part" id="date-day" aria-label="Day" readonly value="${selected?String(selected.getDate()).padStart(2,'0'):''}"><input class="date-part" id="date-month" aria-label="Month" readonly value="${selected?String(selected.getMonth()+1).padStart(2,'0'):''}"><input class="date-part" id="date-year" aria-label="Year" readonly value="${selected?selected.getFullYear():''}"></div></div>
      <div class="guest-column"><h2 class="panel-title">How many guests?</h2><input class="guest-number" id="guest-number" type="number" min="1" max="20" value="${state.guests||''}" aria-label="Number of guests" placeholder="Choose guests"><div class="guest-presets">${[2,5,15].map(n=>`<button type="button" class="guest-preset ${state.guests===n?'selected':''}" data-guests="${n}">${n} guests</button>`).join('')}</div><p class="guest-hint">Choose a group size or adjust the number above. Table capacity is checked in the next step.</p></div></div>
      <div class="panel-bottom"><p class="panel-error" id="step-error" role="status"></p><button type="button" class="step-action primary" data-next>Continue</button></div>`;
  }
  function renderTimeTable() {
    return `${stepHeader('Choose a time and table','Dining reservations are two hours. Choose from the tables listed as available.')}
      <div class="inline-select"><label class="field">Start time<select id="start-time" required><option value="" disabled ${state.start?'':'selected'} hidden>Pick a start time</option>${starts.map(time=>`<option value="${time}" ${state.start===time?'selected':''}>${timeLabel(time)} – ${timeLabel(endTime(time))}</option>`).join('')}</select></label><p class="time-note">Your table is reserved for two hours.</p></div><div id="table-results"></div><div class="panel-error" id="step-error" role="status"></div>${stepActions('Back','Continue')}`;
  }
  function renderTableResults(types, message = '') {
    const el = $('#table-results'); if (!el) return;
    if (message) { el.innerHTML = `<div class="soft-note">${safe(message)}</div>`; return; }
    if (!types.length) { el.innerHTML = '<div class="soft-note">No suitable table types are available for this time. Try another start time.</div>'; return; }
    el.innerHTML = `<div class="table-type-grid">${types.map(type=>{
      const selectedId=state.table?.typeId===type.id?state.tableId:0;
      return `<article class="table-type-card${selectedId?' selected':''}"><div class="table-type-heading"><h3>${safe(type.name)}</h3><b>${money(type.fee)}</b></div><p>${safe(type.description||'Choose a table from this type.')}</p><label class="table-code-label" for="table-code-${type.id}">Table code</label><select id="table-code-${type.id}" class="table-code-select" data-table-type="${type.id}" required><option value="" disabled ${selectedId?'':'selected'} hidden>Select a table code</option>${type.tables.map(table=>`<option value="${safe(table.code)}" ${selectedId===table.id?'selected':''}>${safe(table.code)}</option>`).join('')}</select></article>`;
    }).join('')}</div>`;
    el.querySelectorAll('[data-table-type]').forEach(select=>select.addEventListener('change',()=>{
      const type=types.find(item=>item.id===Number(select.dataset.tableType));
      const selected=type?.tables.find(table=>table.code===select.value);
      if (!type || !selected) { state.table=null;state.tableId=0; }
      else {
        state.table={id:selected.id,code:selected.code,type:type.name,typeId:type.id,capacity:type.capacity,fee:type.fee,description:type.description};
        state.tableId=selected.id;
      }
      renderTableResults(types);updateSummary();
    }));
  }
  async function loadAvailability() {
    const requestId=++availabilityRequest;
    const preferredTableId=state.tableId;
    accountBooking=false;
    state.table=null;updateSummary();
    if (!state.date || !state.start) { state.tableId=0;return renderTableResults([], 'Choose a start time to check table availability.'); }
    renderTableResults([], 'Checking table availability...');
    try {
      const response=await fetch('customer/reservation-availability.php',{
        method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({date:state.date,start:state.start,guests:state.guests||1}),
      });
      const result=await response.json();
      if(requestId!==availabilityRequest)return;
      if(!response.ok||!result.success)throw new Error(result.error||'Availability could not be loaded.');
      reservationCsrfToken=String(result.csrfToken||'');
      accountBooking=Boolean(result.accountBooking);
      accountContact=accountBooking&&result.accountContact?result.accountContact:null;
      accountMode=accountBooking;
      if(accountBooking&&accountContact){
        state.name=accountContact.name;state.email=accountContact.email;state.phone=accountContact.phone;
        sessionStorage.setItem('bellaAccountMode','1');
        sessionStorage.setItem('bellaAccountName',accountContact.name);
        sessionStorage.setItem('bellaAccountLastName',accountContact.name.trim().split(/\s+/).filter(Boolean).at(-1)||'');
      }else if(!accountBooking){
        ['bellaAccountMode','bellaAccountName','bellaAccountLastName'].forEach(key=>sessionStorage.removeItem(key));
      }
      syncAccountNavigation();
      const types=Array.isArray(result.types)?result.types:[];
      const matchingType=types.find(type=>type.tables.some(table=>table.id===preferredTableId));
      const matchingTable=matchingType?.tables.find(table=>table.id===preferredTableId);
      if(matchingType&&matchingTable){
        state.table={id:matchingTable.id,code:matchingTable.code,type:matchingType.name,typeId:matchingType.id,capacity:matchingType.capacity,fee:matchingType.fee,description:matchingType.description};
        state.tableId=matchingTable.id;
      }else{state.table=null;state.tableId=0;}
      renderTableResults(types);updateSummary();
    } catch(error) {
      if(requestId!==availabilityRequest)return;
      state.table=null;state.tableId=0;
      renderTableResults([],error.message||'Availability could not be loaded. Please try again.');
      updateSummary();
    }
  }
  function renderPreorder() {
    const categories=[...new Set(menuItems.map(item=>Number(item.categoryId)))].sort((a,b)=>a-b);
    const categoryNames=Object.fromEntries(menuItems.map(item=>[Number(item.categoryId),item.category]));
    return `${stepHeader('Pick a menu','Add preorder items now or skip this step. You can place or cancel preorder items until three hours before your reservation.')}
      <div class="preorder-search"><input id="menu-search" type="search" placeholder="Search dishes or ingredients..." aria-label="Search dishes or ingredients"><button type="button" id="menu-search-button">Search</button></div>
      <div class="category-tabs"><button type="button" class="category-tab ${state.categoryId===0?'active':''}" data-category="0">All · ${menuItems.length}</button>${categories.map(id=>`<button type="button" class="category-tab ${id===state.categoryId?'active':''}" data-category="${id}">${safe(categoryNames[id]||menuItems.find(item=>Number(item.categoryId)===id)?.category||'Menu')} · ${menuItems.filter(item=>Number(item.categoryId)===id).length}</button>`).join('')}</div>
      <div class="menu-filters"><label>Availability<select id="menu-availability"><option value="all">All items</option><option value="available">Available</option><option value="unavailable">Unavailable</option></select></label><label>Price<select id="menu-price-filter"><option value="all">All prices</option><option value="under-200">Under ₱200</option><option value="200-399">₱200–₱399</option><option value="400-up">₱400 and up</option></select></label><label>Sort by<select id="menu-sort"><option value="menu">Menu order</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select></label></div>
      <div class="menu-result-summary" id="menu-result-summary"></div><div class="menu-list" id="menu-list" aria-live="polite"></div>
      <p class="time-note">Prep time is shown for each dish. The total prep time is not estimated.</p>${stepActions('Back','Continue')}`;
  }
  function filteredPreorderItems() {
    const query=state.menuQuery.trim().toLocaleLowerCase();
    let shown=menuItems.filter(item=>{
      const matchesCategory=state.categoryId===0||Number(item.categoryId)===state.categoryId;
      const matchesQuery=!query||`${item.name} ${item.description||''}`.toLocaleLowerCase().includes(query);
      const available=item.isAvailable!==false;
      const matchesAvailability=state.availabilityFilter==='all'||(state.availabilityFilter==='available'?available:!available);
      const price=Number(item.price)||0;
      const matchesPrice=state.priceFilter==='all'
        ||(state.priceFilter==='under-200'&&price<200)
        ||(state.priceFilter==='200-399'&&price>=200&&price<400)
        ||(state.priceFilter==='400-up'&&price>=400);
      return matchesCategory&&matchesQuery&&matchesAvailability&&matchesPrice;
    });
    if(state.menuSort==='price-low')shown.sort((a,b)=>Number(a.price)-Number(b.price));
    else if(state.menuSort==='price-high')shown.sort((a,b)=>Number(b.price)-Number(a.price));
    else if(state.menuSort==='name')shown.sort((a,b)=>a.name.localeCompare(b.name));
    else shown.sort((a,b)=>Number(a.id)-Number(b.id));
    return shown;
  }
  function renderMenuResults() {
    const list=$('#menu-list');
    const summary=$('#menu-result-summary');
    if(!list||!summary)return;
    if(!menuItemsLoaded){summary.textContent='';list.innerHTML='<p class="soft-note">Loading menu items...</p>';return;}
    if(menuItemsLoadError){summary.textContent='';list.innerHTML=`<p class="soft-note">${safe(menuItemsLoadError)}</p>`;return;}
    const shown=filteredPreorderItems();
    const available=shown.filter(item=>item.isAvailable!==false).length;
    summary.textContent=`${shown.length} ${shown.length===1?'dish':'dishes & drinks'} · ${available} available`;
    const categoryNames=Object.fromEntries(menuItems.map(item=>[Number(item.categoryId),item.category]));
    const categoryIds=state.categoryId===0?[...new Set(shown.map(item=>Number(item.categoryId)))].sort((a,b)=>a-b):[state.categoryId];
    const groups=categoryIds.map(id=>{
      const items=shown.filter(item=>Number(item.categoryId)===id);
      if(!items.length)return '';
      return `<section class="menu-category-group"><header><h3>${safe(categoryNames[id]||'Menu')}</h3><span>${items.length} ${items.length===1?'dish':'dishes'}</span></header><div class="menu-category-grid">${items.map(item=>{
        const qty=state.items.get(item.id)||0;
        const isAvailable=item.isAvailable!==false;
        const qtyControls=qty>0
          ? `<div class="qty-control"><button type="button" data-change="-1" data-item="${item.id}" aria-label="Remove one ${safe(item.name)}">−</button><span>${qty}</span><button type="button" data-change="1" data-item="${item.id}" aria-label="Add one ${safe(item.name)}">+</button></div>`
          : `<button class="menu-add-button" type="button" data-change="1" data-item="${item.id}" ${isAvailable?'':'disabled'}>${isAvailable?'Add +':'Unavailable'}</button>`;
        return `<article class="menu-card"><img class="menu-card-image" src="assets/menu-items/dish-${Number(item.id)}.png" alt="${safe(item.name)}" loading="lazy"><div class="menu-card-content"><strong>${safe(item.name)}</strong><p>${safe(item.description)}</p><span class="menu-prep-time">Prep time · ${Number(item.prepMinutes)||0} min</span><div class="menu-card-foot"><span class="menu-price">${money(item.price)}</span><span class="menu-availability ${isAvailable?'is-available':'is-unavailable'}">${isAvailable?'Available':'Unavailable'}</span>${qtyControls}</div></div></article>`;
      }).join('')}</div></section>`;
    }).join('');
    list.innerHTML=groups||'<p class="menu-empty">No dishes match those filters.</p>';
    list.querySelectorAll('[data-change]').forEach(button=>button.addEventListener('click',()=>{
      const id=Number(button.dataset.item),item=menuItems.find(row=>Number(row.id)===id);
      if(!item||item.isAvailable===false)return;
      const qty=Math.max(0,Math.min(99,(state.items.get(id)||0)+Number(button.dataset.change)));
      if(qty)state.items.set(id,qty);else state.items.delete(id);
      renderMenuResults();updateSummary();
    }));
  }
  function renderDetails() {
    const contactFields=accountBooking
      ? `<div class="field-grid"><label class="field">Full name<input id="guest-name" maxlength="255" autocomplete="name" value="${safe(accountContact?.name||'')}" readonly required></label><label class="field">Email<input id="guest-email" type="email" maxlength="255" autocomplete="email" value="${safe(accountContact?.email||'')}" readonly required></label><label class="field">Phone number<input id="guest-phone" type="tel" maxlength="16" autocomplete="tel" value="${safe(accountContact?.phone||'')}" readonly required></label></div>`
      : `<div class="field-grid"><label class="field">Full name<input id="guest-name" maxlength="255" autocomplete="name" value="${safe(state.name)}" required></label><label class="field">Email<input id="guest-email" type="email" maxlength="255" autocomplete="email" value="${safe(state.email)}" required></label><label class="field">Phone number<input id="guest-phone" type="tel" maxlength="16" autocomplete="tel" value="${safe(state.phone)}" placeholder="09XXXXXXXXX" required></label></div>`;
    const guestNote=accountBooking?'':'<div class="soft-note">Guest bookings can be changed by contacting customer support. Cancellation at least 24 hours ahead may qualify for a refund.</div>';
    return `${stepHeader('Reservation information',accountBooking?'Your saved account contact details will be used for this reservation.':'No account is required. Reserve as a guest with your name, email, and phone number—even if your email is not linked to an account.')}
      ${contactFields}<label class="field full">Notes (optional)<textarea id="guest-notes" maxlength="1000" placeholder="Anything the restaurant should know?">${safe(state.notes)}</textarea></label>
      ${guestNote}${stepActions('Back','Continue')}`;
  }
  function renderPayment() {
    const isStandard=state.table?.type.toLowerCase()==='standard';
    const fee=state.table?.fee||0;
    const minDifference=isStandard?Math.max(0,1000-subtotal()):0;
    return `${stepHeader('Reservation fee','Choose the billing option for your reservation fee.')}
      <div class="payment-grid"><label class="payment-choice ${isStandard?'is-disabled':''}"><input type="radio" name="payment" value="full" ${state.payment==='full'?'checked':''} ${isStandard?'disabled':''}><span><strong>Full payment</strong><small>The entire reservation fee will be deducted</small></span></label><label class="payment-choice ${isStandard?'is-disabled':''}"><input type="radio" name="payment" value="down" ${state.payment==='down'?'checked':''} ${isStandard?'disabled':''}><span><strong>Down payment</strong><small>Thirty percent (30%) of the reservation fee will be deducted</small></span></label></div>
      <div class="payment-calculation"><div><span>Reservation fee</span><b>${money(fee)}</b></div>${isStandard?`<div><span>Standard minimum bill difference</span><b>${money(minDifference)}</b></div>`:`<div><span>Food credit from fee</span><b>${money(fee)}</b></div>`}<div><span>Preorder total</span><b>${money(subtotal())}</b></div></div>
      <div class="soft-note">${isStandard?'Standard table has no reservation fee and a ₱1,000 minimum food bill. Any difference is added to the bill.':`The ${safe(state.table?.type||'table')} fee is credited to your food bill. Unused amounts are not refunded.`} Cancellation at least 24 hours ahead may qualify for a refund.</div><div class="action-row"><button type="button" class="step-action" data-back>Back</button><span></span></div>`;
  }
  function renderConfirmation(reservation) {
    const homeUrl=sessionStorage.getItem('bellaAccountMode')==='1'?'customer/home.php':'index.html';
    const guestName=reservation.name || sessionStorage.getItem('bellaAccountName') || 'Guest';
    const preorder=reservation.items.length
      ? reservation.items.map(item=>`<span>${safe(item.name)} ${item.quantity}x</span>`).join(', ')
      : 'No pre-order';
    const bookingDate=new Date(`${reservation.date}T12:00:00`);
    const dateCode=`${String(bookingDate.getMonth()+1).padStart(2,'0')}${String(bookingDate.getDate()).padStart(2,'0')}`;
    const tableNumber=String(state.table?.id || 1).padStart(2,'0');
    const reference=reservation.reference || `VR-${tableNumber}-${dateCode}-1`;
    const isAccountCustomer=sessionStorage.getItem('bellaAccountMode')==='1';
    const enteredLastName=(reservation.name||'').trim().split(/\s+/).filter(Boolean).at(-1) || '';
    const accountLastName=sessionStorage.getItem('bellaAccountLastName') || enteredLastName;
    const thankYou=isAccountCustomer && accountLastName
      ? `Thank you for reserving, ${safe(accountLastName)}.`
      : 'Thank you for reserving.';
    const itemsForSave=reservation.items.length
      ? reservation.items.map(item=>`${item.name} ${item.quantity}x`).join(', ')
      : 'No pre-order';
    panel.innerHTML=`<div class="confirmation-page">
      <section class="confirmation-banner"><span>${editMode?'RESERVATION UPDATED.':'TABLE CONFIRMED.'}</span><h2>${editMode?'Your reservation has been updated.':thankYou}</h2><p>Keep this reference for proof of reservation.</p></section>
      <section class="confirmation-receipt" aria-label="Reservation details">
        <div class="confirmation-receipt-head"><div><span>Reservation Reference Code:</span><strong>${safe(reference)}</strong></div><div class="confirmation-paid"><span>Paid Today:</span><strong>${money(reservation.chargedFee)}</strong></div></div>
        <div class="confirmation-details">
          <div><span>Date</span><strong>${safe(prettyDate(reservation.date))}</strong></div>
          <div><span>Time</span><strong>${safe(timeLabel(reservation.start))} – ${safe(timeLabel(reservation.end))}</strong></div>
          <div><span>Table</span><strong>${safe(reservation.tableLabel || `${reservation.tableType} ${reservation.table}`)}</strong></div>
          <div><span>Guests</span><strong>${reservation.guests} ${reservation.guests===1?'person':'persons'}</strong></div>
          <div class="confirmation-preorder"><span>Pre-Order</span><strong>${preorder}</strong></div>
        </div>
        <p class="confirmation-cancel-note">Cancel at least 24 hours ahead.</p>
        <div class="confirmation-actions"><button class="confirmation-secondary" id="book-another-table" type="button">Book Another Table</button><button class="confirmation-primary" id="save-reservation" type="button">Save</button></div>
        <p class="confirmation-save-message" id="confirmation-save-message" role="status" aria-live="polite" hidden></p>
      </section>
    </div>`;
    $('.reservation-grid').classList.add('is-confirmation');
    $('.summary-panel').hidden=true;
    $('#footer-step').textContent='Keep your reservation reference handy.';
    $('.res-footer span:first-child').textContent='BELLA VISTA DINING';
    showMessage('',false);
    $('#reserve-button').disabled=true;
    updateProgress(5);
    window.scrollTo({top:0,behavior:'smooth'});
    $('#book-another-table').addEventListener('click', resetReservation);
    $('#save-reservation').addEventListener('click', async event => {
      const button=event.currentTarget;
      const message=$('#confirmation-save-message');
      button.disabled=true;
      button.textContent='Saving...';
      const receipt={
        ...reservation,
        tableId:state.table?.id||0,
        name:guestName,
        email:state.email,
        feeLabel:money(reservation.chargedFee),
        preorderText:itemsForSave,
        dateLabel:prettyDate(reservation.date),
        timeLabel:`${timeLabel(reservation.start)} – ${timeLabel(reservation.end)}`,
      };
      try {
        if(accountMode) {
          sessionStorage.setItem('bellaLastReservation',JSON.stringify(receipt));
          sessionStorage.removeItem('bellaEditReservation');
        }
        await downloadReceiptPng(receipt);
        if(accountMode) {
          button.textContent='Saved';
          window.setTimeout(()=>window.location.assign('customer/reservations.html'),350);
        } else {
          message.textContent=`Your receipt has been sent to ${state.email}.`;
          message.hidden=false;
          button.disabled=false;
          button.textContent='Save';
        }
      } catch (_) {
        message.textContent='The receipt could not be saved. Please try again.';
        message.hidden=false;
        button.disabled=false;
        button.textContent='Save';
      }
    });
  }
  function downloadReceiptPng(receipt) {
    return new Promise((resolve,reject)=>{
      const width=1000;
      const scale=2;
      const preorderLines=wrapCanvasText(receipt.preorderText,900,'500 12px Arial');
      const height=Math.max(440,400+preorderLines.length*20);
      const canvas=document.createElement('canvas');
      canvas.width=width*scale;canvas.height=height*scale;
      const context=canvas.getContext('2d');
      if(!context)return reject(new Error('Canvas is not available.'));
      context.scale(scale,scale);
      context.fillStyle='#fbf7f0';context.fillRect(0,0,width,height);
      context.strokeStyle='#d5bc82';context.lineWidth=1;drawRoundedRect(context,1,1,width-2,height-2,15);context.stroke();
      context.fillStyle='#33221d';context.font='italic 25px Georgia';context.fillText('Bella Vista Dining',48,49);
      context.fillStyle='#9c7d3d';context.font='600 9px Arial';context.letterSpacing='2px';context.fillText('RESERVATION RECEIPT',48,70);
      context.letterSpacing='0px';
      context.fillStyle='#806f5d';context.font='11px Arial';context.fillText('Reservation Reference Code:',48,112);
      context.fillStyle='#33221d';context.font='600 26px Georgia';context.fillText(receipt.reference,48,145);
      context.textAlign='right';context.fillStyle='#806f5d';context.font='11px Arial';context.fillText('Paid Today:',952,112);
      context.fillStyle='#960008';context.font='600 24px Arial';context.fillText(money(receipt.fee),952,145);context.textAlign='left';
      context.strokeStyle='#dfd3c3';context.beginPath();context.moveTo(48,166);context.lineTo(952,166);context.stroke();
      drawReceiptField(context,'Date',receipt.dateLabel,48,198);
      drawReceiptField(context,'Time',receipt.timeLabel,510,198);
      drawReceiptField(context,'Table',receipt.tableLabel||`${receipt.tableType} ${receipt.table}`,48,252);
      drawReceiptField(context,'Guests',`${receipt.guests} ${receipt.guests===1?'person':'persons'}`,510,252);
      context.fillStyle='#806f5d';context.font='11px Arial';context.fillText('Pre-Order',48,306);
      context.fillStyle='#33221d';context.font='500 12px Arial';
      preorderLines.forEach((line,index)=>context.fillText(line,48,328+index*20));
      const noteY=height-68;
      context.strokeStyle='#dfd3c3';context.beginPath();context.moveTo(48,noteY-18);context.lineTo(952,noteY-18);context.stroke();
      context.fillStyle='#806f5d';context.font='11px Arial';context.fillText('Cancel at least 24 hours ahead.',48,noteY+4);
      context.fillStyle='#b5a48e';context.font='9px Arial';context.fillText('BELLA VISTA DINING',48,height-27);
      canvas.toBlob(blob=>{
        if(!blob)return reject(new Error('Could not create the receipt image.'));
        const imageUrl=URL.createObjectURL(blob);
        const link=document.createElement('a');link.href=imageUrl;link.download=`${receipt.reference}.png`;link.hidden=true;
        document.body.append(link);link.click();link.remove();
        window.setTimeout(()=>{URL.revokeObjectURL(imageUrl);resolve();},250);
      },'image/png');
    });
  }
  function drawRoundedRect(context,x,y,width,height,radius) {
    context.beginPath();context.moveTo(x+radius,y);context.lineTo(x+width-radius,y);context.quadraticCurveTo(x+width,y,x+width,y+radius);
    context.lineTo(x+width,y+height-radius);context.quadraticCurveTo(x+width,y+height,x+width-radius,y+height);
    context.lineTo(x+radius,y+height);context.quadraticCurveTo(x,y+height,x,y+height-radius);
    context.lineTo(x,y+radius);context.quadraticCurveTo(x,y,x+radius,y);context.closePath();
  }
  function wrapCanvasText(text,maxWidth,font) {
    const canvas=document.createElement('canvas');const context=canvas.getContext('2d');context.font=font;
    const words=String(text||'No pre-order').split(/\s+/);const lines=[];let line='';
    for(const word of words){const candidate=line?`${line} ${word}`:word;if(context.measureText(candidate).width>maxWidth&&line){lines.push(line);line=word;}else line=candidate;}
    if(line)lines.push(line);return lines;
  }
  function drawReceiptField(context,label,value,x,y) {
    context.fillStyle='#806f5d';context.font='11px Arial';context.fillText(label,x,y);
    context.fillStyle='#33221d';context.font='500 12px Arial';context.fillText(String(value||''),x,y+21);
  }
  function resetReservation() {
    state.step=1;state.date='';state.guests=0;state.start='';state.tableId=0;state.table=null;
    state.items.clear();state.name='';state.email='';state.phone='';state.notes='';state.payment='full';state.policyAccepted=false;
    shownMonth=startOfMonth(minBookingDate());
    $('.reservation-grid').classList.remove('is-confirmation');
    $('.summary-panel').hidden=false;
    $('#footer-step').textContent='Step 1 of 5';
    $('#reserve-button').disabled=true;$('#reserve-button').textContent='Reserve';
    sessionStorage.removeItem('bellaEditReservation');
    updateProgress(1);
    renderStep();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function renderStep() {
    if(state.step===1) panel.innerHTML=renderDateGuest();
    if(state.step===2) panel.innerHTML=renderTimeTable();
    if(state.step===3) panel.innerHTML=renderPreorder();
    if(state.step===4) panel.innerHTML=renderDetails();
    if(state.step===5) panel.innerHTML=renderPayment();
    if(state.step===3) renderMenuResults();
    bindStep(); updateSummary();
    if(state.step===2) {
      if(state.start) loadAvailability();
      else renderTableResults([], 'Choose a start time to check table availability.');
    }
  }
  function error(message) { const el=$('#step-error');if(el)el.textContent=message;else showMessage(message); }
  function bindStep() {
    $('#calendar')?.querySelectorAll('[data-date]').forEach(button=>button.addEventListener('click',()=>{
      state.date=button.dataset.date;state.table=null;state.tableId=0;renderStep();
    }));
    $('#calendar')?.querySelectorAll('[data-month]').forEach(button=>button.addEventListener('click',()=>{
      const move=Number(button.dataset.month);shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+move,1);renderStep();
    }));
    $('#calendar-month')?.addEventListener('change',event=>{shownMonth=new Date(shownMonth.getFullYear(),Number(event.target.value),1);renderStep();});
    $('#calendar-year')?.addEventListener('change',event=>{shownMonth=new Date(Number(event.target.value),shownMonth.getMonth(),1);renderStep();});
    $('#guest-number')?.addEventListener('input',event=>{
      const raw=event.target.value;
      if(raw===''){state.guests=0;state.table=null;state.tableId=0;panel.querySelectorAll('[data-guests]').forEach(btn=>btn.classList.remove('selected'));updateSummary();return;}
      const guests=Math.max(1,Math.min(20,Number(raw)||1));state.guests=guests;event.target.value=String(guests);state.table=null;state.tableId=0;
      panel.querySelectorAll('[data-guests]').forEach(btn=>btn.classList.toggle('selected',Number(btn.dataset.guests)===guests));updateSummary();
    });
    panel.querySelectorAll('[data-guests]').forEach(button=>button.addEventListener('click',()=>{state.guests=Number(button.dataset.guests);renderStep();}));
    $('#start-time')?.addEventListener('change',event=>{state.start=event.target.value;state.table=null;state.tableId=0;loadAvailability();});
    panel.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{state.categoryId=Number(button.dataset.category);renderStep();}));
    const menuSearch=$('#menu-search');
    if(menuSearch){
      menuSearch.value=state.menuQuery;
      menuSearch.addEventListener('input',event=>{state.menuQuery=event.target.value;renderMenuResults();});
      $('#menu-search-button')?.addEventListener('click',()=>{state.menuQuery=menuSearch.value;renderMenuResults();});
    }
    const availability=$('#menu-availability');
    if(availability){availability.value=state.availabilityFilter;availability.addEventListener('change',event=>{state.availabilityFilter=event.target.value;renderMenuResults();});}
    const priceFilter=$('#menu-price-filter');
    if(priceFilter){priceFilter.value=state.priceFilter;priceFilter.addEventListener('change',event=>{state.priceFilter=event.target.value;renderMenuResults();});}
    const menuSort=$('#menu-sort');
    if(menuSort){menuSort.value=state.menuSort;menuSort.addEventListener('change',event=>{state.menuSort=event.target.value;renderMenuResults();});}
    [['guest-name','name'],['guest-email','email'],['guest-phone','phone'],['guest-notes','notes']].forEach(([id,key])=>$('#'+id)?.addEventListener('input',event=>{state[key]=event.target.value;updateSummary();}));
    panel.querySelectorAll('input[name="payment"]').forEach(radio=>radio.addEventListener('change',event=>{state.payment=event.target.value;updateSummary();}));
    panel.querySelector('[data-back]')?.addEventListener('click',()=>setStep(Math.max(1,state.step-1)));
    panel.querySelector('[data-next]')?.addEventListener('click',()=>{
      if(state.step===1){if(!state.date)return error('Choose a date from the calendar.');if(state.guests<1||state.guests>20)return error('Choose between 1 and 20 guests.');}
      if(state.step===2){if(!state.start)return error('Choose a start time.');if(!state.tableId)return error('Choose an available table to continue.');}
      if(state.step===4){state.notes=$('#guest-notes').value.trim();if(!accountBooking){state.name=$('#guest-name').value.trim();state.email=$('#guest-email').value.trim();state.phone=$('#guest-phone').value.trim();if(!state.name||!state.email||!state.phone)return error('Fill in your full name, email, and phone number.');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email))return error('Enter a valid email address.');if(!/^\+?[0-9\s().-]{7,16}$/.test(state.phone)||state.phone.replace(/\D/g,'').length<7||state.phone.replace(/\D/g,'').length>11)return error('Enter a valid phone number.');}}
      setStep(Math.min(5,state.step+1));
    });
  }
  async function submitReservation() {
    if($('#reserve-button').disabled)return;
    const button=$('#reserve-button');
    button.disabled=true;button.textContent='Saving reservation...';
    showMessage('',false);
    const payload={
      date:state.date,start:state.start,guests:state.guests,tableId:state.table.id,
      name:state.name,email:state.email,phone:state.phone,notes:state.notes,payment:state.payment,
      items:pickedItems().map(row=>({id:row.item.id,quantity:row.quantity})),
    };
    try {
      const response=await fetch('customer/save-reservation.php',{
        method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json','X-CSRF-Token':reservationCsrfToken},body:JSON.stringify(payload),
      });
      const result=await response.json();
      if(!response.ok||!result.success)throw new Error(result.error||'The reservation could not be saved. Please try again.');
      const tableDigits=String(result.tableCode).match(/\d+/)?.[0]||String(state.table.id);
      const reservation={
        reservationId:result.reservationId,orderId:result.orderId,reference:result.reference,
        date:state.date,start:state.start,end:endTime(state.start),guests:state.guests,name:result.name||state.name,
        email:result.email||state.email,phone:result.phone||state.phone,notes:state.notes,tableId:state.table.id,table:result.tableCode,
        tableType:result.tableType,tableLabel:result.tableType.toLowerCase()==='vip'?`VIP Function Room ${tableDigits}`:`${result.tableType} Table ${result.tableCode}`,
        fee:result.fee,chargedFee:result.chargedFee,payment:state.payment,preorderTotal:result.preorderTotal,
        items:pickedItems().map(row=>({id:row.item.id,name:row.item.name,quantity:row.quantity})),
      };
      renderConfirmation(reservation);
    } catch(error) {
      showMessage(error.message||'The reservation could not be saved. Please try again.');
      button.disabled=false;button.textContent='Reserve';
    }
  }
  $('#policy-check').addEventListener('change',event=>{state.policyAccepted=event.target.checked;updateSummary();});
  $('#policy-link').addEventListener('click',()=>$('#policy-dialog').showModal());
  $('#reserve-button').addEventListener('click',submitReservation);

  renderStep();
  void loadMenuItems();
})();
