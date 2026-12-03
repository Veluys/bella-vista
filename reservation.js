(() => {
    "use strict";
    const lifecycleEndpoint = new URL(
        "reservation-lifecycle-refresh.php",
        document.currentScript.src,
    );
    fetch(lifecycleEndpoint, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
    }).catch(() => {});
    const $ = (selector, root = document) => root.querySelector(selector);
    const panel = $("#step-panel");
    const state = {
        step: 1,
        date: "",
        guests: 0,
        start: "",
        tableId: 0,
        table: null,
        items: new Map(),
        name: "",
        surname: "",
        firstName: "",
        middleName: "",
        email: "",
        phone: "",
        notes: "",
        paymentOption: "",
        policyAccepted: false,
        policyViewed: false,
        categoryId: 0,
        menuQuery: "",
        availabilityFilter: "all",
        priceFilter: "all",
        menuSort: "menu",
    };
    let menuItems = [];
    let menuItemsLoaded = false;
    let menuItemsLoadError = "";
    let shownMonth = startOfMonth(minBookingDate());
    const starts = ["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];
    let availabilityRequest = 0;
    let reservationCsrfToken = "";
    let reservationForOtp = null;
    let otpCountdownTimer = 0;
    let accountMode = sessionStorage.getItem("bellaAccountMode") === "1";
    let accountCustomer = null;
    let editMode =
        accountMode && sessionStorage.getItem("bellaEditReservation") === "1";
    let previousReservation = null;
    if (editMode) {
        try {
            previousReservation = JSON.parse(
                sessionStorage.getItem("bellaLastReservation") || "null",
            );
        } catch (_) {
            previousReservation = null;
        }
        if (previousReservation) {
            state.date = previousReservation.date || "";
            state.guests = Number(previousReservation.guests) || 5;
            state.start = previousReservation.start || "";
            state.tableId = Number(previousReservation.tableId) || 0;
            state.table = null;
            state.items = new Map(
                (previousReservation.items || [])
                    .filter((item) => item.id)
                    .map((item) => [
                        Number(item.id),
                        Number(item.quantity) || 0,
                    ]),
            );
            state.name = previousReservation.name || "";
            state.email = previousReservation.email || "";
            const previousNameParts = splitGuestName(state.name);
            state.surname = previousNameParts.surname;
            state.firstName = previousNameParts.firstName;
            state.middleName = previousNameParts.middleName;
            state.paymentOption = previousReservation.paymentOption || "";
            if (state.date) shownMonth = new Date(`${state.date}T12:00:00`);
        }
    }
    const accountHome = "customer/home.php";
    function syncAccountNavigation() {
        const home = accountMode ? accountHome : "index.html";
        $("#reservation-home-link")?.setAttribute("href", `${home}#home`);
        $("#reservation-about-link")?.setAttribute("href", `${home}#about`);
        $("#reservation-menu-link")?.setAttribute("href", `${home}#menu`);
        $("#reservation-visit-link")?.setAttribute("href", `${home}#visit`);
        const accountLink = $("#reservation-account-link");
        if (accountLink) {
            accountLink.href = accountMode ? accountHome : "signin.php";
            accountLink.textContent = accountMode ? "My account" : "Sign in";
        }
    }
    syncAccountNavigation();

    function minBookingDate() {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + 1);
        return date;
    }
    function maxBookingDate() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        const last = new Date(
            target.getFullYear(),
            target.getMonth() + 1,
            0,
        ).getDate();
        return new Date(
            target.getFullYear(),
            target.getMonth(),
            Math.min(today.getDate(), last),
        );
    }
    function startOfMonth(date) {
        return new Date(date.getFullYear(), date.getMonth(), 1);
    }
    function isoDate(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    }
    function money(amount) {
        return `₱${Number(amount || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    function timeLabel(value) {
        if (!value) return "—";
        const [h, m] = value.split(":").map(Number);
        return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
    }
    function clock12(value) {
        const [hour, minute] = String(value || "")
            .split(":")
            .map(Number);
        return `${String(hour % 12 || 12).padStart(2, "0")}:${String(minute || 0).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
    }
    function normalizedTableType(value) {
        const type = String(value || "").toLowerCase();
        return type.includes("vip")
            ? "VIP"
            : type.includes("family")
              ? "Family"
              : "Standard";
    }
    function reservationTableName(type, code) {
        const kind = normalizedTableType(type);
        const number =
            String(code || "").match(/\d+/)?.[0] || String(code || "");
        return kind === "VIP"
            ? `VIP Function Room ${number}`
            : `${kind} Table ${number}`;
    }
    function splitGuestName(value) {
        const name = String(value || "").trim();
        if (!name) return { surname: "", firstName: "", middleName: "" };
        if (name.includes(",")) {
            const [surname, ...given] = name.split(",");
            const parts = given.join(" ").trim().split(/\s+/).filter(Boolean);
            return {
                surname: surname.trim(),
                firstName: parts[0] || "",
                middleName: parts.slice(1).join(" "),
            };
        }
        const parts = name.split(/\s+/).filter(Boolean);
        return parts.length > 1
            ? {
                  surname: parts.at(-1),
                  firstName: parts[0],
                  middleName: parts.slice(1, -1).join(" "),
              }
            : { surname: "", firstName: parts[0] || "", middleName: "" };
    }
    function joinGuestName(surname, firstName, middleName) {
        const given = [firstName, middleName]
            .map((part) => String(part || "").trim())
            .filter(Boolean)
            .join(" ");
        return [String(surname || "").trim(), given].filter(Boolean).join(", ");
    }
    function tableCapacityLabel(type) {
        const kind = normalizedTableType(type);
        return kind === "VIP"
            ? "15 to 20 persons"
            : kind === "Family"
              ? "5 to 8 persons"
              : "2 to 4 persons";
    }
    function prettyDate(
        value,
        options = {
            weekday: "long",
            month: "long",
            day: "2-digit",
            year: "numeric",
        },
    ) {
        if (!value) return "Choose a date";
        return new Date(`${value}T12:00:00`).toLocaleDateString(
            "en-PH",
            options,
        );
    }
    function safe(value) {
        return String(value ?? "").replace(
            /[&<>"']/g,
            (char) =>
                ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;",
                })[char],
        );
    }
    function showMessage(message, isError = true) {
        const box = $("#service-message");
        box.hidden = !message;
        box.textContent = message || "";
        box.classList.toggle("error", Boolean(message && isError));
    }
    function pickedItems() {
        return [...state.items.entries()]
            .filter(([, quantity]) => quantity > 0)
            .map(([id, quantity]) => {
                const item = menuItems.find((row) => row.id === Number(id));
                return item ? { item, quantity } : null;
            })
            .filter(Boolean);
    }
    async function loadMenuItems() {
        try {
            const response = await fetch("customer/reservation-menu.php", {
                headers: { Accept: "application/json" },
            });
            const result = await response.json();
            if (
                !response.ok ||
                !result.success ||
                !Array.isArray(result.items)
            ) {
                throw new Error(
                    result.error || "Menu items could not be loaded.",
                );
            }
            reservationCsrfToken = String(result.csrfToken || "");
            accountCustomer =
                result.customer && typeof result.customer === "object"
                    ? result.customer
                    : null;
            accountMode = Boolean(accountCustomer);
            if (accountCustomer) {
                state.surname = String(accountCustomer.surname || "");
                state.firstName = String(accountCustomer.firstName || "");
                state.middleName = String(accountCustomer.middleName || "");
                state.name = joinGuestName(
                    state.surname,
                    state.firstName,
                    state.middleName,
                );
                state.email = String(accountCustomer.email || "");
                state.phone = String(accountCustomer.phone || "");
                sessionStorage.setItem("bellaAccountMode", "1");
                sessionStorage.setItem("bellaAccountName", state.name);
                sessionStorage.setItem("bellaAccountLastName", state.surname);
            } else {
                sessionStorage.removeItem("bellaAccountMode");
            }
            syncAccountNavigation();
            menuItems = result.items.map((item) => ({
                id: Number(item.id),
                categoryId: Number(item.categoryId),
                category: String(item.category || "Menu"),
                name: String(item.name || ""),
                itemImage: String(item.itemImage || ""),
                description: String(item.description || ""),
                prepMinutes: Number(item.prepMinutes) || 0,
                price: Number(item.price) || 0,
                isAvailable: Boolean(item.isAvailable),
            }));
            if (editMode) mergePreviousMenuItems();
            if (state.step === 4 && !editMode) renderStep();
        } catch (_) {
            menuItemsLoadError =
                "Menu items could not be loaded. Please try again.";
        }
        menuItemsLoaded = true;
        if (state.step === 3) renderMenuResults();
    }
    async function loadEditReservation() {
        const reservationId = Number(
            sessionStorage.getItem("bellaEditReservationId"),
        );
        if (!reservationId) {
            showMessage("Choose a reservation to edit from your account.");
            return;
        }
        try {
            const response = await fetch(
                `customer/reservation-edit-details.php?reservationId=${encodeURIComponent(reservationId)}`,
                {
                    credentials: "same-origin",
                    cache: "no-store",
                    headers: { Accept: "application/json" },
                },
            );
            const result = await response.json();
            if (!response.ok || !result.success || !result.reservation) {
                throw new Error(
                    result.error ||
                        "This reservation could not be loaded for editing.",
                );
            }
            previousReservation = result.reservation;
            if (menuItemsLoaded) mergePreviousMenuItems();
            state.date = previousReservation.date || "";
            state.guests = Number(previousReservation.guests) || 1;
            state.start = previousReservation.start || "";
            state.tableId = Number(previousReservation.tableId) || 0;
            state.table = null;
            state.items = new Map(
                (previousReservation.items || [])
                    .filter((item) => Number(item.id) > 0)
                    .map((item) => [
                        Number(item.id),
                        Number(item.quantity) || 0,
                    ]),
            );
            state.name = previousReservation.name || "";
            state.surname = previousReservation.surname || "";
            state.firstName = previousReservation.firstName || "";
            state.middleName = previousReservation.middleName || "";
            state.email = previousReservation.email || "";
            state.phone = previousReservation.phone || "";
            state.notes = previousReservation.notes || "";
            state.paymentOption = "full";
            if (state.date) shownMonth = new Date(`${state.date}T12:00:00`);
            showMessage("", false);
            renderStep();
        } catch (error) {
            showMessage(
                error.message ||
                    "This reservation could not be loaded for editing.",
            );
        }
    }
    function mergePreviousMenuItems() {
        for (const savedItem of previousReservation?.items || []) {
            const id = Number(savedItem.id);
            const existing = menuItems.find((row) => row.id === id);
            if (existing) {
                if (Number.isFinite(Number(savedItem.price)))
                    existing.price = Number(savedItem.price);
                continue;
            }
            menuItems.push({
                id,
                categoryId: Number(savedItem.categoryId) || 0,
                category: String(savedItem.category || "Previous preorder"),
                name: String(savedItem.name || "Previously selected dish"),
                description: String(
                    savedItem.description ||
                        "This dish is no longer available for new orders.",
                ),
                prepMinutes: Number(savedItem.prepMinutes) || 0,
                price: Number(savedItem.price) || 0,
                isAvailable: false,
            });
        }
    }
    function subtotal() {
        return pickedItems().reduce(
            (total, row) => total + row.item.price * row.quantity,
            0,
        );
    }
    function paymentBaseAmount() {
        return Number(state.table?.fee || 0);
    }
    function vipGuestSurcharge() {
        const isVip = String(state.table?.type || "").toLowerCase() === "vip";
        return isVip ? Math.max(0, Number(state.guests) - 15) * 300 : 0;
    }
    function paymentAmount(option = state.paymentOption) {
        const reservationFee = paymentBaseAmount();
        const surcharge = vipGuestSurcharge();
        return (
            Math.round((reservationFee * (option === "downpayment" ? 0.3 : 1) + surcharge) * 100) / 100
        );
    }
    function paymentDue() {
        const previouslyPaid = editMode
            ? Number(previousReservation?.paidAmount) || 0
            : 0;
        return Math.max(
            0,
            Math.round((paymentAmount("full") - previouslyPaid) * 100) / 100,
        );
    }
    function updateSummary() {
        $("#summary-date").textContent = prettyDate(state.date);
        $("#summary-time").textContent = state.start
            ? `${timeLabel(state.start)} – ${timeLabel(endTime(state.start))}`
            : "—";
        $("#summary-table").textContent = state.table
            ? `${state.table.code} · ${state.table.type}`
            : "—";
        $("#summary-guests").textContent = state.guests
            ? `${state.guests} guests`
            : "—";
        const lines = pickedItems();
        $("#summary-items").textContent = lines.length
            ? `${lines.length} item type${lines.length === 1 ? "" : "s"}`
            : "—";
        $("#summary-preorder-total").textContent = lines.length
            ? money(subtotal())
            : "—";
        $("#summary-fee").textContent = state.table
            ? money(state.table.fee)
            : "—";
        const standard =
            state.table && state.table.type.toLowerCase() === "standard";
        const paymentOptionLabel = standard
            ? "No payment required"
            : state.paymentOption === "downpayment"
              ? "30% Down Payment"
              : state.paymentOption === "full"
                ? "Full Payment"
                : "Choose payment option";
        $("#summary-payment").textContent = paymentOptionLabel;
        if (state.step === 5 && standard) {
            $("#summary-note").textContent =
                `Standard tables have a ₱1,000 minimum food bill. Current preorder difference: ${money(Math.max(0, 1000 - subtotal()))}.`;
        } else if (state.date) {
            $("#summary-note").textContent = "";
        } else {
            $("#summary-note").textContent =
                "Choose a date, guest count, and table to see your booking details.";
        }
        $("#policy-check").checked = state.policyAccepted;
        $("#policy-check").disabled = !state.policyViewed;
        const ready =
            state.step === 5 &&
            state.date &&
            state.start &&
            state.tableId &&
            state.name.trim() &&
            state.email.trim() &&
            state.phone.trim() &&
            state.policyAccepted;
        $("#reserve-button").disabled =
            !ready || (!editMode && !standard && !state.paymentOption);
    }
    function endTime(start) {
        const [hour] = start.split(":").map(Number);
        return `${String((hour + 2) % 24).padStart(2, "0")}:00`;
    }
    function renderTimeControls() {
        const endDisplay = $("#end-time-display");
        const end = state.start ? endTime(state.start) : "";
        if (endDisplay) endDisplay.value = end ? clock12(end) : "";
    }
    function setStep(step) {
        state.step = step;
        $("#footer-step").textContent = `Step ${step} of 5`;
        updateProgress(step);
        $("#policy-check").checked = state.policyAccepted;
        renderStep();
        updateSummary();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function updateProgress(step) {
        const fill = $("#progress-fill");
        if (fill) fill.style.transform = `translateX(${(step - 1) * 100}%)`;
        document
            .querySelectorAll("#step-label span")
            .forEach((label, index) => {
                const active = index === step - 1;
                label.classList.toggle("active", active);
                if (active) label.setAttribute("aria-current", "step");
                else label.removeAttribute("aria-current");
            });
    }
    function calendarHTML() {
        const year = shownMonth.getFullYear(),
            month = shownMonth.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const days = new Date(year, month + 1, 0).getDate();
        const cells = [];
        for (let i = 0; i < firstDay; i++)
            cells.push('<span class="empty-day"></span>');
        for (let day = 1; day <= days; day++) {
            const date = new Date(year, month, day);
            const key = isoDate(date);
            const invalid =
                date < minBookingDate() ||
                date > maxBookingDate() ||
                date.getDay() === 1;
            const selected = key === state.date;
            cells.push(
                `<button type="button" class="${selected ? "selected" : ""}" data-date="${key}" ${invalid ? "disabled" : ""} aria-pressed="${selected}">${day}</button>`,
            );
        }
        while (cells.length < 35) cells.push('<span class="empty-day"></span>');
        const monthName = shownMonth.toLocaleDateString("en-PH", {
            month: "short",
        });
        const minMonth = startOfMonth(minBookingDate()),
            maxMonth = startOfMonth(maxBookingDate());
        const prevDisabled = shownMonth <= minMonth,
            nextDisabled = shownMonth >= maxMonth;
        return `<div class="calendar-head"><button type="button" data-month="-1" aria-label="Previous month" ${prevDisabled ? "disabled" : ""}>‹</button><div class="calendar-selectors"><select id="calendar-month" aria-label="Month">${Array.from({ length: 12 }, (_, i) => `<option value="${i}" ${i === month ? "selected" : ""}>${new Date(year, i, 1).toLocaleDateString("en-PH", { month: "short" })}</option>`).join("")}</select><select id="calendar-year" aria-label="Year">${[new Date().getFullYear(), new Date().getFullYear() + 1].map((y) => `<option value="${y}" ${y === year ? "selected" : ""}>${y}</option>`).join("")}</select></div><button type="button" data-month="1" aria-label="Next month" ${nextDisabled ? "disabled" : ""}>›</button></div><div class="calendar-week"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div><div class="calendar-days">${cells.join("")}</div>`;
    }
    function stepHeader(title, subtitle) {
        return `<h2 class="panel-title">${title}</h2><p class="panel-subtitle">${subtitle}</p>`;
    }
    function stepActions(backText = "Back", nextText = "Continue") {
        return `<div class="action-row">${state.step > 1 ? `<button type="button" class="step-action" data-back>${backText}</button>` : "<span></span>"}${state.step < 5 ? `<button type="button" class="step-action primary" data-next>${nextText}</button>` : ""}</div><p class="panel-error" id="step-error" role="status"></p>`;
    }
    function renderDateGuest() {
        const selected = state.date ? new Date(`${state.date}T12:00:00`) : null;
        return `${stepHeader("Which day are you dining?", "Pick a date at least one day ahead. Reservations can be made up to one month in advance.")}
      <div class="date-guest-layout"><div><div class="calendar-box" id="calendar">${calendarHTML()}</div><label class="date-row-label" for="date-day">Pick a date</label><div class="date-row"><input class="date-part" id="date-day" aria-label="Day" readonly value="${selected ? String(selected.getDate()).padStart(2, "0") : ""}"><input class="date-part" id="date-month" aria-label="Month" readonly value="${selected ? String(selected.getMonth() + 1).padStart(2, "0") : ""}"><input class="date-part" id="date-year" aria-label="Year" readonly value="${selected ? selected.getFullYear() : ""}"></div></div>
      <div class="guest-column"><h2 class="panel-title">How many guests?</h2><input class="guest-number" id="guest-number" type="number" min="1" max="20" step="1" inputmode="numeric" value="${state.guests || ""}" aria-label="Number of guests" placeholder="Choose guests" title="Enter a whole number from 1 to 20." required><div class="guest-presets">${[2, 5, 15].map((n) => `<button type="button" class="guest-preset ${state.guests === n ? "selected" : ""}" data-guests="${n}">${n} guests</button>`).join("")}</div><p class="guest-hint">Choose a group size or adjust the number above. Table capacity is checked in the next step.</p></div></div>
      <div class="panel-bottom"><p class="panel-error" id="step-error" role="status"></p><button type="button" class="step-action primary" data-next>Continue</button></div>`;
    }
    function renderTimeTable() {
        const end = state.start ? endTime(state.start) : "";
        return `<h2 class="panel-title">Pick a time</h2>
      <div class="reservation-time-picker">
        <label class="reservation-time-row"><span>Start time</span><span class="reservation-time-select-wrap"><select id="start-time" required aria-label="Start time"><option value="" disabled ${state.start ? "" : "selected"}>Choose a start time</option>${starts.map((time) => `<option value="${time}" ${state.start === time ? "selected" : ""}>${clock12(time)}</option>`).join("")}</select><span class="reservation-time-chevron" aria-hidden="true">⌄</span></span></label>
        <label class="reservation-time-row"><span>End time<small>Set automatically, 2 hours after start</small></span><input class="reservation-time-readonly" id="end-time-display" value="${end ? clock12(end) : ""}" placeholder="Choose a start time first" aria-label="End time, automatically set two hours after start" readonly></label>
        <p class="reservation-time-hint">Each reservation lasts 2 hours.</p>
      </div>
      <section class="reservation-table-section"><h2 class="panel-title">Pick a table</h2><div id="table-results"><p class="reservation-table-prompt">Choose a start time to view available tables.</p></div></section>
      <p class="panel-error" id="step-error" role="status"></p>${stepActions("Back", "Continue")}`;
    }
    function renderTableResults(types, message = "") {
        const el = $("#table-results");
        if (!el) return;
        if (message) {
            el.innerHTML = `<p class="reservation-table-prompt">${safe(message)}</p>`;
            return;
        }
        const availableTypes = types.filter(
            (type) => Array.isArray(type.tables) && type.tables.length,
        );
        if (!availableTypes.length) {
            el.innerHTML =
                '<p class="reservation-table-prompt">No tables are available for this time. Try another start time.</p>';
            return;
        }
        el.innerHTML = `<div class="table-type-grid">${availableTypes
            .map((type) => {
                const selected = type.tables.find(
                    (table) => Number(table.id) === Number(state.tableId),
                );
                const selectedCard = Boolean(selected);
                const description =
                    type.description || tableCapacityLabel(type.name);
                return `<article class="table-type-card ${selectedCard ? "selected" : ""}"><div class="table-type-heading"><h3>${safe(type.name)}</h3><b>${Number(type.fee) > 0 ? money(type.fee) : "No fee"}</b></div><p>${safe(description)} · ${safe(tableCapacityLabel(type.name))}</p><label class="table-code-label" for="table-code-${Number(type.id)}">Available table</label><select class="table-code-select" id="table-code-${Number(type.id)}" data-table-type-id="${Number(type.id)}"><option value="">Choose a table</option>${type.tables.map((table) => `<option value="${Number(table.id)}" ${Number(table.id) === Number(selected?.id) ? "selected" : ""}>${safe(reservationTableName(type.name, table.code))}</option>`).join("")}</select></article>`;
            })
            .join("")}</div>`;
        el.querySelectorAll("[data-table-type-id]").forEach((select) =>
            select.addEventListener("change", () => {
                const type = availableTypes.find(
                    (item) =>
                        Number(item.id) === Number(select.dataset.tableTypeId),
                );
                const selected = type?.tables.find(
                    (table) => Number(table.id) === Number(select.value),
                );
                if (!type || !selected) {
                    state.table = null;
                    state.tableId = 0;
                } else {
                    state.table = {
                        id: selected.id,
                        code: selected.code,
                        type: normalizedTableType(type.name),
                        typeId: type.id,
                        capacity: type.capacity,
                        fee: type.fee,
                        description: type.description,
                    };
                    state.tableId = selected.id;
                }
                state.paymentOption =
                    state.table?.type.toLowerCase() === "standard"
                        ? "full"
                        : "";
                renderTableResults(availableTypes);
                updateSummary();
            }),
        );
    }
    async function loadAvailability() {
        const requestId = ++availabilityRequest;
        const preferredTableId = state.tableId;
        state.table = null;
        updateSummary();
        if (!state.date || !state.start) {
            state.tableId = 0;
            return renderTableResults(
                [],
                "Choose a start time to check table availability.",
            );
        }
        renderTableResults([], "Checking table availability...");
        const query = new URLSearchParams({
            date: state.date,
            start: state.start,
            guests: String(state.guests || 1),
        });
        if (editMode) {
            const reservationId = Number(
                previousReservation?.id ||
                    sessionStorage.getItem("bellaEditReservationId"),
            );
            if (reservationId)
                query.set("reservationId", String(reservationId));
        }
        try {
            const response = await fetch(
                `customer/reservation-availability.php?${query.toString()}`,
                { headers: { Accept: "application/json" } },
            );
            const result = await response.json();
            if (requestId !== availabilityRequest) return;
            if (!response.ok || !result.success)
                throw new Error(
                    result.error || "Availability could not be loaded.",
                );
            const loadedTypes = Array.isArray(result.types) ? result.types : [];
            const types = loadedTypes;
            const matchingType = types.find((type) =>
                type.tables.some((table) => table.id === preferredTableId),
            );
            const matchingTable = matchingType?.tables.find(
                (table) => table.id === preferredTableId,
            );
            if (matchingType && matchingTable) {
                state.table = {
                    id: matchingTable.id,
                    code: matchingTable.code,
                    type: matchingType.name,
                    typeId: matchingType.id,
                    capacity: matchingType.capacity,
                    fee: matchingType.fee,
                    description: matchingType.description,
                };
                state.tableId = matchingTable.id;
            } else {
                state.table = null;
                state.tableId = 0;
            }
            renderTableResults(types);
            updateSummary();
        } catch (error) {
            if (requestId !== availabilityRequest) return;
            state.table = null;
            state.tableId = 0;
            renderTableResults(
                [],
                error.message ||
                    "Availability could not be loaded. Please try again.",
            );
            updateSummary();
        }
    }
    function renderPreorder() {
        const categories = [
            ...new Set(menuItems.map((item) => Number(item.categoryId))),
        ].sort((a, b) => a - b);
        const categoryNames = Object.fromEntries(
            menuItems.map((item) => [Number(item.categoryId), item.category]),
        );
        return `${stepHeader("Pick a menu", "Add preorder items now or skip this step. You can place or cancel preorder items until three hours before your reservation.")}
      <div class="preorder-search"><input id="menu-search" type="search" placeholder="Search dishes or ingredients..." aria-label="Search dishes or ingredients"><button type="button" id="menu-search-button">Search</button></div>
      <div class="category-tabs"><button type="button" class="category-tab ${state.categoryId === 0 ? "active" : ""}" data-category="0">All · ${menuItems.length}</button>${categories.map((id) => `<button type="button" class="category-tab ${id === state.categoryId ? "active" : ""}" data-category="${id}">${safe(categoryNames[id] || menuItems.find((item) => Number(item.categoryId) === id)?.category || "Menu")} · ${menuItems.filter((item) => Number(item.categoryId) === id).length}</button>`).join("")}</div>
      <div class="menu-filters"><label>Availability<select id="menu-availability"><option value="all">All items</option><option value="available">Available</option><option value="unavailable">Unavailable</option></select></label><label>Price<select id="menu-price-filter"><option value="all">All prices</option><option value="under-200">Under ₱200</option><option value="200-399">₱200–₱399</option><option value="400-up">₱400 and up</option></select></label><label>Sort by<select id="menu-sort"><option value="menu">Menu order</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select></label></div>
      <div class="menu-result-summary" id="menu-result-summary"></div><div class="menu-list" id="menu-list" aria-live="polite"></div>
      <p class="time-note">Prep time is shown for each dish. The total prep time is not estimated.</p>${stepActions("Back", "Continue")}`;
    }
    function filteredPreorderItems() {
        const query = state.menuQuery.trim().toLocaleLowerCase();
        let shown = menuItems.filter((item) => {
            const matchesCategory =
                state.categoryId === 0 ||
                Number(item.categoryId) === state.categoryId;
            const matchesQuery =
                !query ||
                `${item.name} ${item.description || ""}`
                    .toLocaleLowerCase()
                    .includes(query);
            const available = item.isAvailable !== false;
            const matchesAvailability =
                state.availabilityFilter === "all" ||
                (state.availabilityFilter === "available"
                    ? available
                    : !available);
            const price = Number(item.price) || 0;
            const matchesPrice =
                state.priceFilter === "all" ||
                (state.priceFilter === "under-200" && price < 200) ||
                (state.priceFilter === "200-399" &&
                    price >= 200 &&
                    price < 400) ||
                (state.priceFilter === "400-up" && price >= 400);
            return (
                matchesCategory &&
                matchesQuery &&
                matchesAvailability &&
                matchesPrice
            );
        });
        if (state.menuSort === "price-low")
            shown.sort((a, b) => Number(a.price) - Number(b.price));
        else if (state.menuSort === "price-high")
            shown.sort((a, b) => Number(b.price) - Number(a.price));
        else if (state.menuSort === "name")
            shown.sort((a, b) => a.name.localeCompare(b.name));
        else shown.sort((a, b) => Number(a.id) - Number(b.id));
        return shown;
    }
    function renderMenuResults() {
        const list = $("#menu-list");
        const summary = $("#menu-result-summary");
        if (!list || !summary) return;
        if (!menuItemsLoaded) {
            summary.textContent = "";
            list.innerHTML = '<p class="soft-note">Loading menu items...</p>';
            return;
        }
        if (menuItemsLoadError) {
            summary.textContent = "";
            list.innerHTML = `<p class="soft-note">${safe(menuItemsLoadError)}</p>`;
            return;
        }
        const shown = filteredPreorderItems();
        const available = shown.filter(
            (item) => item.isAvailable !== false,
        ).length;
        summary.textContent = `${shown.length} ${shown.length === 1 ? "dish" : "dishes & drinks"} · ${available} available`;
        const categoryNames = Object.fromEntries(
            menuItems.map((item) => [Number(item.categoryId), item.category]),
        );
        const categoryIds =
            state.categoryId === 0
                ? [
                      ...new Set(shown.map((item) => Number(item.categoryId))),
                  ].sort((a, b) => a - b)
                : [state.categoryId];
        const groups = categoryIds
            .map((id) => {
                const items = shown.filter(
                    (item) => Number(item.categoryId) === id,
                );
                if (!items.length) return "";
                return `<section class="menu-category-group"><header><h3>${safe(categoryNames[id] || "Menu")}</h3><span>${items.length} ${items.length === 1 ? "dish" : "dishes"}</span></header><div class="menu-category-grid">${items
                    .map((item) => {
                        const qty = state.items.get(item.id) || 0;
                        const isAvailable = item.isAvailable !== false;
                        const qtyControls =
                            qty > 0
                                ? `<div class="qty-control"><button type="button" data-change="-1" data-item="${item.id}" aria-label="Remove one ${safe(item.name)}">−</button><span>${qty}</span><button type="button" data-change="1" data-item="${item.id}" aria-label="Add one ${safe(item.name)}" ${isAvailable ? "" : "disabled"}>+</button></div>`
                                : `<button class="menu-add-button" type="button" data-change="1" data-item="${item.id}" ${isAvailable ? "" : "disabled"}>${isAvailable ? "Add +" : "Unavailable"}</button>`;
                        const description = safe(item.description);
                        const hasLongDescription =
                            String(item.description || "").length > 110;
                        const photo = item.itemImage
                            ? `<img class="menu-card-image" src="assets/menu-items/${encodeURIComponent(item.itemImage)}" alt="${safe(item.name)}" loading="lazy">`
                            : "";
                        return `<article class="menu-card">${photo}<div class="menu-card-content"><strong>${safe(item.name)}</strong><p class="menu-description">${description}</p>${hasLongDescription ? '<button type="button" class="menu-see-more" aria-expanded="false">See more</button>' : ""}<span class="menu-prep-time">Prep time · ${Number(item.prepMinutes) || 0} min</span><div class="menu-card-foot"><span class="menu-price">${money(item.price)}</span><span class="menu-availability ${isAvailable ? "is-available" : "is-unavailable"}">${isAvailable ? "Available" : "Unavailable"}</span>${qtyControls}</div></div></article>`;
                    })
                    .join("")}</div></section>`;
            })
            .join("");
        list.innerHTML =
            groups ||
            '<p class="menu-empty">No dishes match those filters.</p>';
        list.querySelectorAll("[data-change]").forEach((button) =>
            button.addEventListener("click", () => {
                const id = Number(button.dataset.item),
                    item = menuItems.find((row) => Number(row.id) === id);
                if (
                    !item ||
                    (item.isAvailable === false &&
                        Number(button.dataset.change) > 0)
                )
                    return;
                const qty = Math.max(
                    0,
                    Math.min(
                        99,
                        (state.items.get(id) || 0) +
                            Number(button.dataset.change),
                    ),
                );
                if (qty) state.items.set(id, qty);
                else state.items.delete(id);
                renderMenuResults();
                updateSummary();
            }),
        );
        list.querySelectorAll(".menu-see-more").forEach((button) =>
            button.addEventListener("click", () => {
                const description = button.previousElementSibling;
                const expanded =
                    button.getAttribute("aria-expanded") === "true";
                button.setAttribute("aria-expanded", String(!expanded));
                button.textContent = expanded ? "See more" : "See less";
                description.classList.toggle("expanded", !expanded);
            }),
        );
    }
    function renderDetails() {
        const name = {
            surname: state.surname,
            firstName: state.firstName,
            middleName: state.middleName,
        };
        const readonly = accountMode ? ' readonly aria-readonly="true"' : "";
        const intro = accountMode
            ? "Your account details are filled in from your profile."
            : "You can reserve as a guest. No account is needed. We use these details for your reservation record.";
        return `${stepHeader("Reservation Information", intro)}
      <div class="field-grid reservation-details-fields"><label class="field reservation-surname-field">Surname<input id="guest-surname" maxlength="255" autocomplete="family-name" value="${safe(name.surname)}" placeholder="Surname" required${readonly}></label><label class="field reservation-first-name-field">First Name<input id="guest-first-name" maxlength="255" autocomplete="given-name" value="${safe(name.firstName)}" placeholder="First Name" required${readonly}></label><label class="field reservation-middle-name-field">Middle Name<input id="guest-middle-name" maxlength="255" autocomplete="additional-name" value="${safe(name.middleName)}" placeholder="Middle Name (optional)"${readonly}></label><label class="field reservation-email-field">Email<input id="guest-email" type="email" maxlength="255" pattern="[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}" data-validation-message="Enter an email with @ and a domain ending, such as name@example.com." autocomplete="email" value="${safe(state.email)}" placeholder="Email" title="Enter a valid email address, such as name@example.com." required${readonly}></label><label class="field reservation-phone-field">Phone number<input id="guest-phone" type="tel" minlength="10" maxlength="11" pattern="[0-9]{10,11}" data-validation-message="Enter 10 or 11 digits, using numbers only." inputmode="numeric" autocomplete="tel" value="${safe(state.phone)}" placeholder="09XXXXXXXXX" title="Enter 10 or 11 digits, using numbers only." required${readonly}></label><label class="field reservation-notes-field">Note<textarea id="guest-notes" maxlength="1000" placeholder="Notes (Allergens, Service, or Birthdays)">${safe(state.notes)}</textarea></label></div>${stepActions("Back", "Continue")}`;
    }
    function renderPayment() {
        const fee = state.table?.fee || 0;
        const surcharge = vipGuestSurcharge();
        const standard =
            state.table && state.table.type.toLowerCase() === "standard";
        const paymentTotal = editMode ? paymentDue() : paymentAmount();
        const previouslyPaid = editMode
            ? Number(previousReservation?.paidAmount) || 0
            : 0;
        const refundEstimate = editMode
            ? Math.max(
                  0,
                  Math.round((previouslyPaid - paymentAmount("full")) * 100) /
                      100,
              )
            : 0;
        const orderLines = pickedItems();
        return `${stepHeader("Reservation Fee", editMode ? "Review the updated bill and any payment difference." : standard ? "Standard tables have no reservation fee, so no payment choice is needed." : "Choose downpayment or full payment.")}
      ${editMode ? `<div class="payment-section-label">Updated Reservation Bill</div><p class="payment-edit-note">Your previous payment is applied to the updated bill.</p>` : standard ? `<div class="payment-section-label">No reservation fee is due</div>` : `<div class="payment-section-label">Payment Option</div><div class="payment-grid payment-option-grid"><label class="payment-choice"><input type="radio" name="payment-option" value="downpayment" ${state.paymentOption === "downpayment" ? "checked" : ""}><span><strong>30% Down Payment</strong></span><b class="payment-choice-amount">${money(paymentAmount("downpayment"))}</b></label><label class="payment-choice"><input type="radio" name="payment-option" value="full" ${state.paymentOption === "full" ? "checked" : ""}><span><strong>Full Payment</strong></span><b class="payment-choice-amount">${money(paymentAmount("full"))}</b></label></div>`}
      <div class="payment-calculation"><div><span>Reservation fee</span><b>${money(fee)}</b></div>${surcharge > 0 ? `<div><span>VIP additional guest fee (${state.guests - 15} × ₱300)</span><b>${money(surcharge)}</b></div>` : ""}${orderLines.length ? orderLines.map(({ item, quantity }) => `<div class="payment-item-line"><span>${safe(item.name)} × ${quantity}</span><b>${money(item.price * quantity)}</b></div>`).join("") : "<div><span>Pre-order</span><b>None</b></div>"}<div><span>Pre-order total (billed separately)</span><b>${money(subtotal())}</b></div>${editMode ? `<div><span>Previously paid</span><b>${money(previouslyPaid)}</b></div>` : ""}<div class="payment-total-row"><span>${editMode ? "Payment due now" : standard ? "Reservation fee due" : state.paymentOption === "downpayment" ? "30% downpayment + VIP fee" : "Full payment amount"}</span><b>${money(paymentTotal)}</b></div>${refundEstimate > 0 ? `<div class="payment-refund-row"><span>Refund if updated</span><b>${money(refundEstimate)}</b></div>` : ""}</div>
      <div class="action-row"><button type="button" class="step-action" data-back>Back</button><span></span></div>`;
    }
    function renderConfirmation(reservation) {
        const homeUrl =
            sessionStorage.getItem("bellaAccountMode") === "1"
                ? "customer/home.php"
                : "index.html";
        const guestName =
            reservation.name ||
            sessionStorage.getItem("bellaAccountName") ||
            "Guest";
        const preorder = reservation.items.length
            ? reservation.items
                  .map(
                      (item) =>
                          `<span>${safe(item.name)} ${item.quantity}x</span>`,
                  )
                  .join(", ")
            : "No pre-order";
        const reference = reservation.reference || "—";
        const isAccountCustomer =
            sessionStorage.getItem("bellaAccountMode") === "1";
        const enteredLastName =
            (reservation.name || "")
                .trim()
                .split(/\s+/)
                .filter(Boolean)
                .at(-1) || "";
        const accountLastName =
            sessionStorage.getItem("bellaAccountLastName") || enteredLastName;
        const thankYou =
            isAccountCustomer && accountLastName
                ? `Thank you for reserving, ${safe(accountLastName)}.`
                : "Thank you for reserving.";
        const standard =
            String(reservation.tableType || "").toLowerCase() === "standard";
        const paymentOptionLabel =
            reservation.paymentOption === "downpayment"
                ? "30% Down Payment"
                : "Full Payment";
        const itemsForSave = reservation.items.length
            ? reservation.items
                  .map((item) => `${item.name} ${item.quantity}x`)
                  .join(", ")
            : "No pre-order";
        panel.innerHTML = `<div class="confirmation-page">
      <section class="confirmation-banner"><span>${editMode ? "RESERVATION UPDATED." : "TABLE CONFIRMED."}</span><h2>${editMode ? "Your reservation has been updated." : thankYou}</h2><p>Keep this reference for proof of reservation.</p></section>
      <section class="confirmation-receipt" aria-label="Reservation details">
        <div class="confirmation-receipt-head"><div><span>Reservation Reference Code:</span><strong>${safe(reference)}</strong></div><div class="confirmation-paid"><span>${standard ? "Reservation Fee:" : editMode ? "Payment Due Now:" : "Paid Today:"}</span><strong>${money(reservation.paymentAmount)}</strong></div></div>
        <div class="confirmation-details">
          <div><span>Date</span><strong>${safe(prettyDate(reservation.date))}</strong></div>
          <div><span>Time</span><strong>${safe(timeLabel(reservation.start))} – ${safe(timeLabel(reservation.end))}</strong></div>
          <div><span>Table</span><strong>${safe(reservation.tableLabel || `${reservation.tableType} ${reservation.table}`)}</strong></div>
          <div><span>Guests</span><strong>${reservation.guests} ${reservation.guests === 1 ? "person" : "persons"}</strong></div>
          ${standard ? "" : `<div><span>Payment Option</span><strong>${safe(paymentOptionLabel)}</strong></div>`}
          ${Number(reservation.refundAmount) > 0 ? `<div><span>Refund Recorded</span><strong>${money(reservation.refundAmount)}</strong></div>` : ""}
          <div class="confirmation-preorder"><span>Pre-Order</span><strong>${preorder}</strong></div>
        </div>
        <p class="confirmation-cancel-note">Cancel at least 24 hours ahead.</p>
        <div class="confirmation-actions"><button class="confirmation-secondary" id="book-another-table" type="button">Book Another Table</button><button class="confirmation-primary" id="save-reservation" type="button">Save</button></div>
        <p class="confirmation-save-message" id="confirmation-save-message" role="status" aria-live="polite" hidden></p>
      </section>
    </div>`;
        $(".reservation-grid").classList.remove("is-otp");
        $(".reservation-grid").classList.add("is-confirmation");
        $(".summary-panel").hidden = true;
        $("#footer-step").textContent =
            "Keep your reservation reference handy.";
        $(".res-footer span:first-child").textContent = "BELLA VISTA DINING";
        showMessage("", false);
        $("#reserve-button").disabled = true;
        updateProgress(5);
        window.scrollTo({ top: 0, behavior: "smooth" });
        $("#book-another-table").addEventListener("click", resetReservation);
        $("#save-reservation").addEventListener("click", async (event) => {
            const button = event.currentTarget;
            const message = $("#confirmation-save-message");
            button.disabled = true;
            button.textContent = "Saving...";
            const receipt = {
                ...reservation,
                tableId: state.table?.id || 0,
                name: guestName,
                email: state.email,
                preorderText: itemsForSave,
                dateLabel: prettyDate(reservation.date),
                timeLabel: `${timeLabel(reservation.start)} – ${timeLabel(reservation.end)}`,
            };
            try {
                await downloadReceiptPng(receipt);
                button.textContent = "Saved";
                message.textContent =
                    "Your reservation receipt has been downloaded.";
                message.hidden = false;
                window.setTimeout(() => {
                    button.disabled = false;
                    button.textContent = "Save";
                }, 900);
            } catch (_) {
                message.textContent =
                    "The receipt could not be saved. Please try again.";
                message.hidden = false;
                button.disabled = false;
                button.textContent = "Save";
            }
        });
    }
    function downloadReceiptPng(receipt) {
        return new Promise((resolve, reject) => {
            const width = 1000;
            const scale = 2;
            const preorderLines = wrapCanvasText(
                receipt.preorderText,
                900,
                "500 12px Arial",
            );
            const height = Math.max(490, 460 + preorderLines.length * 20);
            const canvas = document.createElement("canvas");
            canvas.width = width * scale;
            canvas.height = height * scale;
            const context = canvas.getContext("2d");
            if (!context) return reject(new Error("Canvas is not available."));
            context.scale(scale, scale);
            context.fillStyle = "#fbf7f0";
            context.fillRect(0, 0, width, height);
            context.strokeStyle = "#d5bc82";
            context.lineWidth = 1;
            drawRoundedRect(context, 1, 1, width - 2, height - 2, 15);
            context.stroke();
            context.fillStyle = "#33221d";
            context.font = "italic 25px Georgia";
            context.fillText("Bella Vista Dining", 48, 49);
            context.fillStyle = "#9c7d3d";
            context.font = "600 9px Arial";
            context.letterSpacing = "2px";
            context.fillText("RESERVATION RECEIPT", 48, 70);
            context.letterSpacing = "0px";
            context.fillStyle = "#806f5d";
            context.font = "11px Arial";
            context.fillText("Reservation Reference Code:", 48, 112);
            context.fillStyle = "#33221d";
            context.font = "600 26px Georgia";
            context.fillText(receipt.reference, 48, 145);
            context.textAlign = "right";
            context.fillStyle = "#806f5d";
            context.font = "11px Arial";
            context.fillText(
                String(receipt.tableType || "").toLowerCase() === "standard"
                    ? "Reservation fee:"
                    : "Paid Today:",
                952,
                112,
            );
            context.fillStyle = "#960008";
            context.font = "600 24px Arial";
            context.fillText(money(receipt.paymentAmount), 952, 145);
            context.textAlign = "left";
            context.strokeStyle = "#dfd3c3";
            context.beginPath();
            context.moveTo(48, 166);
            context.lineTo(952, 166);
            context.stroke();
            drawReceiptField(context, "Date", receipt.dateLabel, 48, 198);
            drawReceiptField(context, "Time", receipt.timeLabel, 510, 198);
            drawReceiptField(
                context,
                "Table",
                receipt.tableLabel || `${receipt.tableType} ${receipt.table}`,
                48,
                252,
            );
            drawReceiptField(
                context,
                "Guests",
                `${receipt.guests} ${receipt.guests === 1 ? "person" : "persons"}`,
                510,
                252,
            );
            if (
                String(receipt.tableType || "").toLowerCase() !== "standard"
            ) {
                drawReceiptField(
                    context,
                    "Payment option",
                    receipt.paymentOption === "downpayment"
                        ? "30% Down Payment"
                        : "Full Payment",
                    48,
                    306,
                );
            }
            context.fillStyle = "#806f5d";
            context.font = "11px Arial";
            context.fillText("Pre-Order", 48, 360);
            context.fillStyle = "#33221d";
            context.font = "500 12px Arial";
            preorderLines.forEach((line, index) =>
                context.fillText(line, 48, 382 + index * 20),
            );
            const noteY = height - 68;
            context.strokeStyle = "#dfd3c3";
            context.beginPath();
            context.moveTo(48, noteY - 18);
            context.lineTo(952, noteY - 18);
            context.stroke();
            context.fillStyle = "#806f5d";
            context.font = "11px Arial";
            context.fillText("Cancel at least 24 hours ahead.", 48, noteY + 4);
            context.fillStyle = "#b5a48e";
            context.font = "9px Arial";
            context.fillText("BELLA VISTA DINING", 48, height - 27);
            canvas.toBlob((blob) => {
                if (!blob)
                    return reject(
                        new Error("Could not create the receipt image."),
                    );
                const imageUrl = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = imageUrl;
                link.download = `${receipt.reference}.png`;
                link.hidden = true;
                document.body.append(link);
                link.click();
                link.remove();
                window.setTimeout(() => {
                    URL.revokeObjectURL(imageUrl);
                    resolve();
                }, 250);
            }, "image/png");
        });
    }
    function drawRoundedRect(context, x, y, width, height, radius) {
        context.beginPath();
        context.moveTo(x + radius, y);
        context.lineTo(x + width - radius, y);
        context.quadraticCurveTo(x + width, y, x + width, y + radius);
        context.lineTo(x + width, y + height - radius);
        context.quadraticCurveTo(
            x + width,
            y + height,
            x + width - radius,
            y + height,
        );
        context.lineTo(x + radius, y + height);
        context.quadraticCurveTo(x, y + height, x, y + height - radius);
        context.lineTo(x, y + radius);
        context.quadraticCurveTo(x, y, x + radius, y);
        context.closePath();
    }
    function wrapCanvasText(text, maxWidth, font) {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        context.font = font;
        const words = String(text || "No pre-order").split(/\s+/);
        const lines = [];
        let line = "";
        for (const word of words) {
            const candidate = line ? `${line} ${word}` : word;
            if (context.measureText(candidate).width > maxWidth && line) {
                lines.push(line);
                line = word;
            } else line = candidate;
        }
        if (line) lines.push(line);
        return lines;
    }
    function drawReceiptField(context, label, value, x, y) {
        context.fillStyle = "#806f5d";
        context.font = "11px Arial";
        context.fillText(label, x, y);
        context.fillStyle = "#33221d";
        context.font = "500 12px Arial";
        context.fillText(String(value || ""), x, y + 21);
    }
    function resetReservation() {
        editMode = false;
        previousReservation = null;
        state.step = 1;
        state.date = "";
        state.guests = 0;
        state.start = "";
        state.tableId = 0;
        state.table = null;
        state.items.clear();
        state.name = "";
        state.email = "";
        state.phone = "";
        state.notes = "";
        state.paymentOption = "";
        state.policyAccepted = false;
        state.policyViewed = false;
        state.surname = "";
        state.firstName = "";
        state.middleName = "";
        if (accountCustomer) {
            state.surname = String(accountCustomer.surname || "");
            state.firstName = String(accountCustomer.firstName || "");
            state.middleName = String(accountCustomer.middleName || "");
            state.name = joinGuestName(
                state.surname,
                state.firstName,
                state.middleName,
            );
            state.email = String(accountCustomer.email || "");
            state.phone = String(accountCustomer.phone || "");
        }
        shownMonth = startOfMonth(minBookingDate());
        $(".reservation-grid").classList.remove("is-confirmation");
        $(".summary-panel").hidden = false;
        $("#footer-step").textContent = "Step 1 of 5";
        $("#reserve-button").disabled = true;
        $("#reserve-button").textContent = "Reserve";
        sessionStorage.removeItem("bellaEditReservation");
        sessionStorage.removeItem("bellaEditReservationId");
        updateProgress(1);
        renderStep();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function renderStep() {
        const grid = $(".reservation-grid");
        grid.classList.toggle("time-table-only", state.step === 2);
        $(".summary-panel").hidden = false;
        if (state.step === 1) panel.innerHTML = renderDateGuest();
        if (state.step === 2) panel.innerHTML = renderTimeTable();
        if (state.step === 3) panel.innerHTML = renderPreorder();
        if (state.step === 4) panel.innerHTML = renderDetails();
        if (state.step === 5) panel.innerHTML = renderPayment();
        if (state.step === 3) renderMenuResults();
        bindStep();
        updateSummary();
        if (state.step === 2) {
            if (state.start) loadAvailability();
            else
                renderTableResults(
                    [],
                    "Choose a start time to check table availability.",
                );
        }
    }
    function error(message) {
        const el = $("#step-error");
        if (el) el.textContent = message;
        else showMessage(message);
    }
    function bindStep() {
        $("#calendar")
            ?.querySelectorAll("[data-date]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    state.date = button.dataset.date;
                    state.table = null;
                    state.tableId = 0;
                    renderStep();
                }),
            );
        $("#calendar")
            ?.querySelectorAll("[data-month]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const move = Number(button.dataset.month);
                    shownMonth = new Date(
                        shownMonth.getFullYear(),
                        shownMonth.getMonth() + move,
                        1,
                    );
                    renderStep();
                }),
            );
        $("#calendar-month")?.addEventListener("change", (event) => {
            shownMonth = new Date(
                shownMonth.getFullYear(),
                Number(event.target.value),
                1,
            );
            renderStep();
        });
        $("#calendar-year")?.addEventListener("change", (event) => {
            shownMonth = new Date(
                Number(event.target.value),
                shownMonth.getMonth(),
                1,
            );
            renderStep();
        });
        $("#guest-number")?.addEventListener("input", (event) => {
            const raw = event.target.value;
            if (raw === "") {
                state.guests = 0;
                state.table = null;
                state.tableId = 0;
                panel
                    .querySelectorAll("[data-guests]")
                    .forEach((btn) => btn.classList.remove("selected"));
                updateSummary();
                return;
            }
            const guests = Math.max(1, Math.min(20, Number(raw) || 1));
            state.guests = guests;
            event.target.value = String(guests);
            state.table = null;
            state.tableId = 0;
            panel
                .querySelectorAll("[data-guests]")
                .forEach((btn) =>
                    btn.classList.toggle(
                        "selected",
                        Number(btn.dataset.guests) === guests,
                    ),
                );
            updateSummary();
        });
        panel.querySelectorAll("[data-guests]").forEach((button) =>
            button.addEventListener("click", () => {
                state.guests = Number(button.dataset.guests);
                renderStep();
            }),
        );
        $("#start-time")?.addEventListener("change", (event) => {
            state.start = event.target.value;
            state.table = null;
            state.tableId = 0;
            renderTimeControls();
            loadAvailability();
        });
        panel.querySelectorAll("[data-category]").forEach((button) =>
            button.addEventListener("click", () => {
                state.categoryId = Number(button.dataset.category);
                renderStep();
            }),
        );
        const menuSearch = $("#menu-search");
        if (menuSearch) {
            menuSearch.value = state.menuQuery;
            menuSearch.addEventListener("input", (event) => {
                state.menuQuery = event.target.value;
                renderMenuResults();
            });
            $("#menu-search-button")?.addEventListener("click", () => {
                state.menuQuery = menuSearch.value;
                renderMenuResults();
            });
        }
        const availability = $("#menu-availability");
        if (availability) {
            availability.value = state.availabilityFilter;
            availability.addEventListener("change", (event) => {
                state.availabilityFilter = event.target.value;
                renderMenuResults();
            });
        }
        const priceFilter = $("#menu-price-filter");
        if (priceFilter) {
            priceFilter.value = state.priceFilter;
            priceFilter.addEventListener("change", (event) => {
                state.priceFilter = event.target.value;
                renderMenuResults();
            });
        }
        const menuSort = $("#menu-sort");
        if (menuSort) {
            menuSort.value = state.menuSort;
            menuSort.addEventListener("change", (event) => {
                state.menuSort = event.target.value;
                renderMenuResults();
            });
        }
        ["guest-surname", "guest-first-name", "guest-middle-name"].forEach(
            (id) =>
                $("#" + id)?.addEventListener("input", () => {
                    state.surname = $("#guest-surname").value.trim();
                    state.firstName = $("#guest-first-name").value.trim();
                    state.middleName = $("#guest-middle-name").value.trim();
                    state.name = joinGuestName(
                        state.surname,
                        state.firstName,
                        state.middleName,
                    );
                }),
        );
        [
            ["guest-email", "email"],
            ["guest-phone", "phone"],
            ["guest-notes", "notes"],
        ].forEach(([id, key]) =>
            $("#" + id)?.addEventListener("input", (event) => {
                state[key] = event.target.value;
                updateSummary();
            }),
        );
        panel
            .querySelectorAll('input[name="payment-option"]')
            .forEach((radio) =>
                radio.addEventListener("change", (event) => {
                    state.paymentOption = event.target.value;
                    renderStep();
                }),
            );
        panel
            .querySelector("[data-back]")
            ?.addEventListener("click", () =>
                setStep(Math.max(1, state.step - 1)),
            );
        panel.querySelector("[data-next]")?.addEventListener("click", () => {
            if (state.step === 1) {
                if (!state.date)
                    return error("Choose a date from the calendar.");
                const guestsInput = $("#guest-number");
                if (!guestsInput.reportValidity()) return;
                state.guests = Number(guestsInput.value);
            }
            if (state.step === 2) {
                const startInput = $("#start-time");
                if (!startInput.reportValidity()) return;
                if (!state.start) return error("Choose a start time.");
                if (!state.tableId)
                    return error("Choose an available table to continue.");
            }
            if (state.step === 4) {
                if (!accountMode) {
                    const fields = [
                        $("#guest-surname"),
                        $("#guest-first-name"),
                        $("#guest-email"),
                        $("#guest-phone"),
                    ];
                    for (const field of fields) {
                        if (!field.reportValidity()) return;
                    }
                    state.surname = $("#guest-surname").value.trim();
                    state.firstName = $("#guest-first-name").value.trim();
                    state.middleName = $("#guest-middle-name").value.trim();
                    state.name = joinGuestName(
                        state.surname,
                        state.firstName,
                        state.middleName,
                    );
                    state.email = $("#guest-email").value.trim();
                    state.phone = $("#guest-phone").value.trim();
                }
                state.notes = $("#guest-notes").value.trim();
            }
            setStep(Math.min(5, state.step + 1));
        });
    }
    function renderOtpForm(email, expiresAt) {
        const grid = $(".reservation-grid");
        grid.classList.add("is-otp");
        $(".summary-panel").hidden = true;
        $("#reserve-button").disabled = true;
        $("#footer-step").textContent = "Email verification";
        panel.innerHTML = `<section class="reservation-otp" aria-labelledby="reservation-otp-title"><p class="summary-kicker">EMAIL VERIFICATION</p><h2 id="reservation-otp-title">Check your email</h2><p>Enter the six-digit code sent to <strong>${safe(email)}</strong>. Your reservation will be saved after the code is verified.</p><form id="reservation-otp-form"><label for="reservation-otp-input">Verification code</label><input id="reservation-otp-input" name="otp" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" placeholder="000000" required autofocus><p id="reservation-otp-countdown" class="reservation-otp-countdown" aria-live="polite"></p><p id="reservation-otp-message" class="reservation-otp-message" role="status" aria-live="polite"></p><div class="reservation-otp-actions"><button class="reservation-otp-cancel" id="reservation-otp-cancel" type="button">Cancel</button><button class="reservation-otp-submit" type="submit">Verify and reserve</button></div></form></section>`;
        const countdown = $("#reservation-otp-countdown");
        const expiresAtMs = Number(expiresAt) * 1000;
        const updateCountdown = () => {
            const seconds = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
            countdown.textContent = `Code expires in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
            if (!seconds) {
                clearInterval(otpCountdownTimer);
                fetch("customer/save-reservation.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "X-CSRF-Token": reservationCsrfToken },
                    credentials: "same-origin",
                    body: JSON.stringify({ action: "cancel_otp" }),
                }).finally(() => { window.location.href = "reservation.html"; });
            }
        };
        updateCountdown();
        otpCountdownTimer = window.setInterval(updateCountdown, 1000);
        $("#reservation-otp-cancel").addEventListener("click", async () => {
            clearInterval(otpCountdownTimer);
            try {
                await fetch("customer/save-reservation.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "X-CSRF-Token": reservationCsrfToken },
                    credentials: "same-origin",
                    body: JSON.stringify({ action: "cancel_otp" }),
                });
            } finally {
                reservationForOtp = null;
                grid.classList.remove("is-otp");
                $(".summary-panel").hidden = false;
                $("#reserve-button").disabled = false;
                $("#reserve-button").textContent = "Reserve";
                renderStep();
            }
        });
        $("#reservation-otp-form").addEventListener("submit", verifyReservationOtp);
    }

    async function verifyReservationOtp(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector("button[type='submit']");
        const message = $("#reservation-otp-message");
        const otp = $("#reservation-otp-input").value.trim();
        if (!form.reportValidity()) return;
        button.disabled = true;
        button.textContent = "Verifying...";
        message.textContent = "";
        try {
            const response = await fetch("customer/save-reservation.php", {
                method: "POST",
                headers: { Accept: "application/json", "Content-Type": "application/json", "X-CSRF-Token": reservationCsrfToken },
                credentials: "same-origin",
                body: JSON.stringify({ action: "verify_otp", otp }),
            });
            const result = await response.json();
            if (response.status === 410 || result.expired) {
                window.location.href = "reservation.html";
                return;
            }
            if (!response.ok || !result.success) throw new Error(result.error || "The code could not be verified.");
            clearInterval(otpCountdownTimer);
            completeReservation(result, reservationForOtp);
            reservationForOtp = null;
        } catch (error) {
            message.textContent = error.message || "We could not verify that code. Please try again.";
            button.disabled = false;
            button.textContent = "Verify and reserve";
        }
    }

    function completeReservation(result, reservation) {
        const saved =
            result.reservation ||
            result.data?.reservation ||
            result.data ||
            result;
        const reservationId =
            saved.reservationId ?? saved.reservation_id ?? saved.id;
        const reference =
            saved.reference ??
            saved.referenceCode ??
            saved.reference_code ??
            saved.reservationReference ??
            saved.reservation_reference ??
            (reservationId ? `VR-${reservationId}` : "");
        if (!reference)
            throw new Error(
                "The reservation was submitted, but the server did not return its reference code. Please contact the restaurant before submitting again.",
            );
        const savedItems = Array.isArray(saved.items)
            ? saved.items.map((item) => ({
                  id: Number(item.id ?? item.menu_item_id) || 0,
                  name: String(
                      item.name ??
                          item.item_name ??
                          menuItems.find(
                              (menuItem) => menuItem.id === Number(item.id ?? item.menu_item_id),
                          )?.name ?? "",
                  ),
                  quantity: Number(item.quantity) || 1,
              }))
            : reservation.items;
        renderConfirmation({
            ...reservation,
            reference: String(reference),
            date: saved.date ?? saved.reservationDate ?? saved.reservation_date ?? reservation.date,
            start: saved.start ?? saved.startTime ?? saved.start_time ?? reservation.start,
            end: saved.end ?? saved.endTime ?? saved.end_time ?? reservation.end,
            guests: Number(saved.guests ?? saved.guests_num) || reservation.guests,
            tableId: Number(saved.tableId ?? saved.table_id) || reservation.tableId,
            table: String(saved.table ?? saved.tableCode ?? saved.table_code ?? reservation.table),
            tableType: String(saved.tableType ?? saved.table_type_name ?? reservation.tableType),
            tableLabel: String(saved.tableLabel ?? saved.table_label ?? reservation.tableLabel),
            paymentAmount: saved.paymentAmount == null
                ? Number(saved.paidAmount ?? saved.paid_amount) || reservation.paymentAmount
                : Number(saved.paymentAmount),
            refundAmount: Number(saved.refundAmount ?? saved.refund_amount) || 0,
            items: savedItems,
        });
        sessionStorage.removeItem("bellaLastReservation");
        if (editMode) {
            sessionStorage.removeItem("bellaEditReservation");
            sessionStorage.removeItem("bellaEditReservationId");
        }
        if (result.emailWarning) {
            const failed = [
                result.reservationEmailSent ? "" : "reservation details",
                result.paymentEmailSent ? "" : "payment information",
            ].filter(Boolean).join(" and ");
            showMessage(`Your reservation was saved, but the ${failed || "confirmation"} email could not be sent. Please contact the restaurant.`, true);
        }
    }

    async function submitReservation() {
        const reserveButton = $("#reserve-button");
        if (reserveButton.disabled) return;
        const tableDigits =
            String(state.table.code).match(/\d+/)?.[0] ||
            String(state.table.id);
        const tableLabel =
            state.table.type.toLowerCase() === "vip"
                ? `VIP Function Room ${tableDigits}`
                : `${state.table.type} Table ${state.table.code}`;
        const reservation = {
            date: state.date,
            start: state.start,
            end: endTime(state.start),
            guests: state.guests,
            name: state.name,
            phone: state.phone,
            notes: state.notes,
            tableId: state.table.id,
            table: state.table.code,
            tableType: state.table.type,
            tableLabel,
            fee: state.table.fee,
            paymentOption: state.paymentOption,
            paymentAmount: paymentAmount(),
            items: pickedItems().map((row) => ({
                id: row.item.id,
                name: row.item.name,
                quantity: row.quantity,
            })),
        };
        const payload = {
            date: reservation.date,
            start: reservation.start,
            end: reservation.end,
            tableId: reservation.tableId,
            guests: reservation.guests,
            name: reservation.name,
            surname: state.surname,
            firstname: state.firstName,
            middlename: state.middleName,
            email: state.email,
            phone: reservation.phone,
            notes: reservation.notes,
            payment:
                reservation.paymentOption === "downpayment" ? "down" : "full",
            paymentAmount: reservation.paymentAmount,
            items: reservation.items.map(({ id, quantity }) => ({
                id,
                quantity,
            })),
        };
        if (editMode)
            payload.reservationId = Number(
                previousReservation?.id ||
                    sessionStorage.getItem("bellaEditReservationId"),
            );
        reserveButton.disabled = true;
        reserveButton.textContent = "Submitting...";
        showMessage("");
        try {
            const response = await fetch(
                editMode
                    ? "customer/update-reservation.php"
                    : "customer/save-reservation.php",
                {
                    method: "POST",
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                        "X-CSRF-Token": reservationCsrfToken,
                    },
                    credentials: "same-origin",
                    body: JSON.stringify(payload),
                },
            );
            let result;
            try {
                result = await response.json();
            } catch {
                throw new Error(
                    "The reservation service returned an unreadable response.",
                );
            }
            if (!response.ok || !result.success)
                throw new Error(
                    result.error ||
                        "Your reservation could not be saved. Please try again.",
                );
            if (result.otp_required) {
                reservationForOtp = reservation;
                reserveButton.textContent = "Verify code";
                renderOtpForm(result.email || state.email, result.expires_at);
            } else {
                completeReservation(result, reservation);
            }
        } catch (error) {
            showMessage(
                error.message ||
                    "Your reservation could not be saved. Please try again.",
            );
            reserveButton.disabled = false;
            reserveButton.textContent = "Reserve";
        }
    }
    $("#policy-check").addEventListener("change", (event) => {
        state.policyAccepted = event.target.checked;
        updateSummary();
    });
    $("#policy-link").addEventListener("click", () =>
        $("#policy-dialog").showModal(),
    );
    $("#policy-dialog").addEventListener("close", () => {
        if ($("#policy-dialog").returnValue === "close") {
            state.policyViewed = true;
            $("#policy-check").disabled = false;
        }
    });
    $("#reserve-button").addEventListener("click", submitReservation);

    renderStep();
    void loadMenuItems();
    if (editMode) void loadEditReservation();
})();
