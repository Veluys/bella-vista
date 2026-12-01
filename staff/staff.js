(() => {
    let tables = [];
    const statuses = ["Pending", "Preparing", "Served", "Cancelled"];
    let orders = [];
    let staffCsrfToken = "";

    const escapeHtml = (value) =>
        String(value).replace(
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
    const metricsNode = document.getElementById("staff-table-metrics");
    const tableGrid = document.getElementById("staff-availability-grid");
    const tableFilters = document.getElementById("staff-table-filters");
    const tableReservationsDialog = document.getElementById(
        "staff-table-reservations-dialog",
    );
    const tableReservationDetailDialog = document.getElementById(
        "staff-table-reservation-detail-dialog",
    );
    const tableStatusDialog = document.getElementById(
        "staff-table-status-dialog",
    );
    const tableReservationsList = document.getElementById(
        "staff-table-reservations-list",
    );
    let activeStaffTableCode = "";
    let activeStaffBooking = null;
    const orderMetricsNode = document.getElementById("staff-order-metrics");
    const ordersGrid = document.getElementById("staff-orders-grid");
    const confirmDialog = document.getElementById("staff-confirm-dialog");
    const confirmMessage = document.getElementById("staff-confirm-message");
    const orderDetailDialog = document.getElementById(
        "staff-order-detail-dialog",
    );
    const orderDetailCard = document.getElementById("staff-order-detail-card");
    const orderArchivesDialog = document.getElementById(
        "staff-order-archives-dialog",
    );
    const orderArchivesRows = document.getElementById(
        "staff-order-archives-rows",
    );
    const profileForm = document.getElementById("staff-profile-form");
    const profileMessage = document.getElementById("staff-profile-message");
    const profileSurnameInput = document.getElementById(
        "staff-profile-surname",
    );
    const profileFirstnameInput = document.getElementById(
        "staff-profile-firstname",
    );
    const profileMiddlenameInput = document.getElementById(
        "staff-profile-middlename",
    );
    const profileMeta = document.getElementById("staff-profile-meta");
    const profileAccountId = Number(window.STAFF_PROFILE_ACCOUNT_ID || 0);
    let profileSnapshot = {
        surname: String(window.STAFF_PROFILE_SURNAME || ""),
        firstname: String(window.STAFF_PROFILE_FIRSTNAME || ""),
        middlename: String(window.STAFF_PROFILE_MIDDLENAME || ""),
        email: "",
        phone: "",
    };
    let profileCsrfToken = "";
    let archivedOrders = [];
    let selectedOrderId = null;
    let selectedOrderAction = "serve";

    function renderTables() {
        const statusCounts = {
            Reserved: tables.filter((table) => table.status === "Reserved")
                .length,
            Occupied: tables.filter((table) => table.status === "Occupied")
                .length,
            Available: tables.filter((table) => table.status === "Available")
                .length,
            "Clean-up": tables.filter((table) => table.status === "Clean-up")
                .length,
        };
        metricsNode.innerHTML = Object.entries(statusCounts)
            .map(
                ([label, count]) =>
                    `<article class="metric-card"><strong>${count}</strong><span>${label}</span></article>`,
            )
            .join("");
        const typeFilter = document.getElementById(
            "staff-table-filter-type",
        ).value;
        const statusFilter = document.getElementById(
            "staff-table-filter-status",
        ).value;
        const capacityFilter = document.getElementById(
            "staff-table-filter-capacity",
        ).value;
        const visibleTables = tables.filter((table) => {
            const matchesType =
                typeFilter === "all" || table.type === typeFilter;
            const matchesStatus =
                statusFilter === "all" || table.status === statusFilter;
            const matchesCapacity =
                capacityFilter === "all" ||
                `${table.min}-${table.max}` === capacityFilter;
            return matchesType && matchesStatus && matchesCapacity;
        });
        tableGrid.innerHTML = visibleTables.length
            ? visibleTables
                  .map((table) => {
                      const statusClass = staffTableStatusClass(table.status);
                      const disabledStatus =
                          allowedStaffTableStatuses(table.status).length === 0;
                      const statusButtonText = "Update status";
                      return `<tr>
        <td><strong class="table-code-label">${escapeHtml(table.code)}</strong></td>
        <td>${escapeHtml(table.type)}</td>
        <td>${table.min}–${table.max} persons</td>
        <td><span class="table-status-pill ${statusClass}">${escapeHtml(table.status)}</span></td>
        <td>${table.bookings.length}</td>
        <td><div class="table-dashboard-actions"><button class="outline-button" type="button" data-staff-view-reservations="${escapeHtml(table.code)}">View reservations <span aria-hidden="true">›</span></button>${disabledStatus ? `<button class="primary-button staff-status-locked" type="button" disabled aria-disabled="true">${statusButtonText}</button>` : `<button class="primary-button" type="button" data-staff-update-status="${escapeHtml(table.code)}">Update status</button>`}</div></td>
      </tr>`;
                  })
                  .join("")
            : '<tr><td class="table-availability-empty" colspan="6">No tables match these filters.</td></tr>';
    }

    function staffTableStatusClass(status) {
        if (status === "Clean-up") return "cleanup";
        return String(status).toLowerCase().replace(/\s+/g, "-");
    }

    function allowedStaffTableStatuses(currentStatus) {
        if (currentStatus === "Available" || currentStatus === "Reserved")
            return ["Occupied"];
        if (currentStatus === "Occupied") return ["Clean-up"];
        if (currentStatus === "Clean-up") return ["Available", "Occupied"];
        return [];
    }

    function displayStaffTime(schedule, index) {
        const value = String(schedule || "").split(/\s*[–-]\s*/)[index] || "";
        const match = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (!match) return value || "—";
        let hour = Number(match[1]) % 12;
        if (match[3].toUpperCase() === "PM") hour += 12;
        return `${String(hour).padStart(2, "0")}:${match[2]}:00`;
    }

    function openStaffTableReservations(code) {
        const table = tables.find((item) => item.code === code);
        if (!table) return;
        activeStaffTableCode = table.code;
        document.getElementById("staff-table-reservations-title").textContent =
            `${table.code} reservations`;
        document.getElementById(
            "staff-table-reservations-description",
        ).textContent =
            `${table.type} good for ${table.min}–${table.max} persons`;
        const statusNode = document.getElementById(
            "staff-table-reservations-status",
        );
        statusNode.className = `table-status-pill ${staffTableStatusClass(table.status)}`;
        statusNode.textContent = table.status;
        document.getElementById("staff-table-reservations-count").textContent =
            `${table.bookings.length} reservation${table.bookings.length === 1 ? "" : "s"} today`;
        tableReservationsList.innerHTML = table.bookings.length
            ? table.bookings
                  .map(
                      (booking, index) =>
                          `<tr class="staff-reservation-row" tabindex="0" role="button" aria-label="View reservation for ${escapeHtml(booking.customer)}" data-staff-booking-index="${index}"><td><strong>${escapeHtml(booking.customer)}</strong></td><td>${booking.guests} ${booking.guests === 1 ? "person" : "persons"}</td><td>${escapeHtml(`${formatStaffTime(booking.start)} – ${formatStaffTime(booking.end)}`)}</td></tr>`,
                  )
                  .join("")
            : '<tr class="table-reservations-empty"><td colspan="3">No reservations for this room or table today.</td></tr>';
        if (!tableReservationsDialog.open) tableReservationsDialog.showModal();
    }

    function openStaffReservationDetails(index) {
        const table = tables.find((item) => item.code === activeStaffTableCode);
        const booking = table?.bookings[Number(index)];
        if (!table || !booking) return;
        activeStaffBooking = { table, booking };
        document.getElementById(
            "staff-table-reservation-customer",
        ).textContent =
            `${booking.customer} · ${table.code} · Reservation information`;
        document.getElementById("staff-detail-user-id").textContent = String(
            booking.customerId,
        );
        document.getElementById("staff-detail-table").textContent = table.code;
        document.getElementById("staff-detail-date").textContent = booking.date;
        document.getElementById("staff-detail-start").textContent =
            formatStaffTime(booking.start);
        document.getElementById("staff-detail-end").textContent =
            formatStaffTime(booking.end);
        document.getElementById("staff-detail-guests").textContent = String(
            booking.guests,
        );
        document.getElementById("staff-detail-status").textContent =
            booking.status;
        document.getElementById("staff-detail-fee").textContent = orderAmount(
            booking.fee,
        );
        document.getElementById("staff-detail-extra").textContent = String(
            booking.extra,
        );
        tableReservationsDialog.close();
        tableReservationDetailDialog.showModal();
    }

    function formatStaffTime(value) {
        const match = String(value || "").match(/^(\d{2}):(\d{2})/);
        if (!match) return String(value || "—");
        const hour = Number(match[1]);
        return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? "PM" : "AM"}`;
    }

    function openStaffTableStatus(code) {
        const table = tables.find((item) => item.code === code);
        const allowedStatuses = table
            ? allowedStaffTableStatuses(table.status)
            : [];
        if (!table || allowedStatuses.length === 0) return;
        activeStaffTableCode = table.code;
        document.getElementById("staff-table-status-summary-name").textContent =
            `${table.code} · ${table.type}`;
        document.getElementById(
            "staff-table-status-summary-capacity",
        ).textContent = `Capacity: ${table.min}–${table.max} persons`;
        document.getElementById("staff-table-status-current").textContent =
            table.status;
        document
            .querySelectorAll(
                '#staff-table-status-form [name="staff_new_table_status"]',
            )
            .forEach((radio) => {
                radio.checked = false;
                radio.disabled = !allowedStatuses.includes(radio.value);
                radio.closest(".table-status-choice").hidden = radio.disabled;
            });
        tableStatusDialog.showModal();
    }

    function orderAmount(amount) {
        return `₱${Number(amount).toLocaleString("en-PH", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    }

    function renderOrders() {
        const counts = Object.fromEntries(
            statuses.map((status) => [
                status,
                orders.filter((order) => order.status === status).length,
            ]),
        );
        orderMetricsNode.innerHTML = statuses
            .map(
                (status) =>
                    `<article class="metric-card"><strong>${counts[status]}</strong><span>${status}</span></article>`,
            )
            .join("");
        ordersGrid.innerHTML = orders.length
            ? orders
                  .map((order) => {
                      const nextStatus =
                          order.status === "Pending"
                              ? "Preparing"
                              : order.status === "Preparing"
                                ? "Served"
                                : "";
                      const nextStatusLabel =
                          nextStatus === "Preparing"
                              ? "Mark as Preparing"
                              : "Mark as Served";
                      return `<tr><td>${escapeHtml(order.orderNumber || order.displayId || "—")}</td><td><strong>${escapeHtml(order.customer)}</strong></td><td>${escapeHtml(order.table)}</td><td>${escapeHtml(order.placedDate || "—")}</td><td><span class="status-pill order-status ${order.status.toLowerCase()}">${escapeHtml(order.status)}</span></td><td><button class="staff-view-order-button" type="button" data-view-order="${escapeHtml(order.id)}">View details</button></td><td>${nextStatus ? `<button class="primary-button staff-next-status-button" type="button" data-advance-order="${escapeHtml(order.id)}">${nextStatusLabel}</button>` : `<button class="primary-button staff-next-status-button is-served" type="button" disabled aria-disabled="true">${escapeHtml(order.status)}</button>`}</td></tr>`;
                  })
                  .join("")
            : '<tr><td class="staff-orders-empty" colspan="7">No orders to display.</td></tr>';
        ordersGrid
            .querySelectorAll("[data-view-order]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    openOrderDetails(button.dataset.viewOrder),
                ),
            );
        ordersGrid
            .querySelectorAll("[data-advance-order]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    advanceOrder(button.dataset.advanceOrder, false),
                ),
            );
    }

    function openOrderDetails(orderId) {
        const order = orders.find((item) => item.id === orderId);
        if (!order) return;
        const nextStatus =
            order.status === "Pending"
                ? "Preparing"
                : order.status === "Preparing"
                  ? "Served"
                  : "";
        const itemRows = order.items
            .map(
                ([name, quantity, unitPrice]) =>
                    `<tr><td>${escapeHtml(name)}</td><td>${quantity}x</td><td>${orderAmount(unitPrice * quantity)}</td></tr>`,
            )
            .join("");
        const advanceLabel =
            nextStatus === "Preparing"
                ? "Mark as Preparing"
                : nextStatus === "Served"
                  ? "Mark as Served"
                  : "";
        const advanceButton = advanceLabel
            ? `<button class="primary-button staff-order-advance" type="button" data-staff-advance-order="${escapeHtml(order.id)}">${advanceLabel}</button>`
            : '<span class="staff-order-served-note">Order served</span>';
        const archiveButton =
            order.status === "Served"
                ? `<button class="secondary-button staff-order-archive-action" type="button" data-staff-archive-order="${escapeHtml(order.id)}">Archive order</button>`
                : "";
        orderDetailCard.innerHTML = `<section class="staff-order-customer-summary"><div><span class="staff-order-summary-label">Customer</span><h3>${escapeHtml(order.customer)}</h3></div><span class="status-pill order-status ${order.status.toLowerCase()}">${escapeHtml(order.status)}</span><strong>${escapeHtml(order.table)}: ${order.guests} persons</strong><span>Order ID: ${escapeHtml(order.orderNumber || order.displayId || "—")} <i aria-hidden="true">·</i> Placed date: ${escapeHtml(order.placedDate || "—")}</span></section><table class="staff-order-items-table"><thead><tr><th>Dish</th><th>Quantity</th><th>Amount</th></tr></thead><tbody>${itemRows}</tbody><tfoot><tr><th colspan="2">Order total</th><td>${orderAmount(order.total)}</td></tr></tfoot></table><footer class="staff-order-detail-actions"><button class="secondary-button" type="button" id="close-staff-order-detail">Close</button><div>${archiveButton}${advanceButton}</div></footer>`;
        if (!orderDetailDialog.open) orderDetailDialog.showModal();
        document
            .getElementById("close-staff-order-detail")
            .addEventListener("click", () => orderDetailDialog.close());
        orderDetailCard
            .querySelector("[data-staff-advance-order]")
            ?.addEventListener("click", () => advanceOrder(order.id));
        orderDetailCard
            .querySelector("[data-staff-archive-order]")
            ?.addEventListener("click", () => archiveOrder(order.id));
    }

    function advanceOrder(orderId, reopenDetails = true) {
        const order = orders.find((item) => item.id === orderId);
        if (!order) return;
        const nextStatus =
            order.status === "Pending"
                ? "Preparing"
                : order.status === "Preparing"
                  ? "Served"
                  : "";
        if (!nextStatus) return;
        if (nextStatus === "Served") {
            selectedOrderId = order.id;
            selectedOrderAction = "serve";
            document.getElementById("staff-confirm-submit").textContent =
                "Yes, mark served";
            confirmMessage.textContent = `Are you sure you want to mark ${order.id} for ${order.customer} as served? The order will move to Served.`;
            if (orderDetailDialog.open) orderDetailDialog.close();
            confirmDialog.showModal();
            return;
        }
        postStaffAction({
            action: "update-order-status",
            orderId: order.id,
            status: nextStatus.toLowerCase(),
        })
            .then(() => loadStaffRecords())
            .then(() => {
                if (reopenDetails) openOrderDetails(order.id);
            })
            .catch((error) => window.alert(error.message));
    }

    function renderOrderArchives() {
        const count = archivedOrders.length;
        document.getElementById("staff-order-archives-count").textContent =
            `${count} archived ${count === 1 ? "order" : "orders"}`;
        orderArchivesRows.innerHTML = count
            ? archivedOrders
                  .map(
                      (order) =>
                          `<tr><td>${escapeHtml(order.orderNumber || order.displayId || "—")}</td><td>${escapeHtml(order.customer)}</td><td>${escapeHtml(order.table)}</td><td>${escapeHtml(order.placedDate || "—")}</td><td><span class="status-pill order-status ${order.status.toLowerCase()}">${escapeHtml(order.status)}</span></td><td><button class="unarchive-button" type="button" data-restore-staff-order="${escapeHtml(order.id)}">Unarchive</button></td></tr>`,
                  )
                  .join("")
            : '<tr class="staff-order-archives-empty"><td colspan="6"><div><h3>No archived orders yet</h3><p>Served orders can be archived from their order details.</p></div></td></tr>';
        orderArchivesRows
            .querySelectorAll("[data-restore-staff-order]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const order = archivedOrders.find(
                        (item) => item.id === button.dataset.restoreStaffOrder,
                    );
                    if (!order) return;
                    archivedOrders = archivedOrders.filter(
                        (item) => item.id !== order.id,
                    );
                    orders.push(order);
                    renderOrders();
                    renderOrderArchives();
                }),
            );
    }

    function archiveOrder(orderId) {
        const order = orders.find((item) => item.id === orderId);
        if (!order || order.status !== "Served") return;
        selectedOrderId = order.id;
        selectedOrderAction = "archive";
        document.getElementById("staff-confirm-submit").textContent =
            "Yes, archive order";
        confirmMessage.textContent = `Archive served order ${order.id} for ${order.customer}? You can restore it from Order archives.`;
        orderDetailDialog.close();
        confirmDialog.showModal();
    }

    function archiveSelectedOrder(order) {
        archivedOrders.push(order);
        orders = orders.filter((item) => item.id !== order.id);
        if (orderArchivesDialog.open) renderOrderArchives();
    }

    async function finishSelectedOrder() {
        const order = orders.find((item) => item.id === selectedOrderId);
        if (!order) return;
        if (selectedOrderAction === "archive" && order.status === "Served") {
            archiveSelectedOrder(order);
        } else if (
            selectedOrderAction === "serve" &&
            order.status === "Preparing"
        ) {
            try {
                await postStaffAction({
                    action: "update-order-status",
                    orderId: order.id,
                    status: "served",
                });
                await loadStaffRecords();
            } catch (error) {
                window.alert(error.message);
                return;
            }
        } else {
            return;
        }
        selectedOrderId = null;
        selectedOrderAction = "serve";
        confirmDialog.close();
        renderOrders();
    }

    function showStaffView(activeView, updateAddress = true) {
        document.querySelectorAll("[data-staff-tab]").forEach((tab) => {
            const active = tab.dataset.staffTab === activeView;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll("[data-staff-view]").forEach((view) => {
            view.hidden = view.dataset.staffView !== activeView;
        });
        if (updateAddress) {
            const nextUrl = new URL(window.location.href);
            nextUrl.searchParams.set("tab", activeView);
            window.history.replaceState(
                null,
                "",
                `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`,
            );
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    document
        .querySelectorAll("[data-staff-tab]")
        .forEach((tab) =>
            tab.addEventListener("click", () =>
                showStaffView(tab.dataset.staffTab),
            ),
        );
    const requestedStaffView = new URLSearchParams(window.location.search).get(
        "tab",
    );
    showStaffView(
        ["tables", "orders", "profile"].includes(requestedStaffView)
            ? requestedStaffView
            : "tables",
        false,
    );

    function fillStaffProfile(profile) {
        profileSurnameInput.value = profile.surname || "";
        profileFirstnameInput.value = profile.firstname || "";
        profileMiddlenameInput.value = profile.middlename || "";
        document.getElementById("staff-profile-email").value = profile.email;
        document.getElementById("staff-profile-phone").value = profile.phone;
        profileMeta.textContent = `STA-${String(profileAccountId || 0).padStart(3, "0")} · Staff · Active`;
    }

    fillStaffProfile(profileSnapshot);
    fetch("profile.php", { headers: { Accept: "application/json" } })
        .then(async (response) => {
            const result = await response.json();
            if (!response.ok || !result.success)
                throw new Error(
                    result.error || "Your profile could not be loaded.",
                );
            profileCsrfToken = result.csrfToken;
            profileSnapshot = result.profile;
            fillStaffProfile(profileSnapshot);
        })
        .catch((error) => {
            profileMessage.textContent = error.message;
            profileMessage.className = "staff-profile-message error";
        });
    profileForm.addEventListener("reset", () => {
        requestAnimationFrame(() => {
            fillStaffProfile(profileSnapshot);
            profileForm
                .querySelectorAll('input[type="password"]')
                .forEach((input) => {
                    input.value = "";
                });
            profileMessage.textContent = "";
        });
    });
    profileForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const email = document
            .getElementById("staff-profile-email")
            .value.trim();
        const phone = document
            .getElementById("staff-profile-phone")
            .value.trim();
        const surname = profileSurnameInput.value.trim();
        const firstname = profileFirstnameInput.value.trim();
        const middlename = profileMiddlenameInput.value.trim();
        const currentPassword = document.getElementById(
            "staff-profile-current-password",
        ).value;
        const newPassword = document.getElementById(
            "staff-profile-new-password",
        ).value;
        const confirmPassword = document.getElementById(
            "staff-profile-confirm-password",
        ).value;
        if ((newPassword || confirmPassword) && !currentPassword) {
            const currentPasswordInput = document.getElementById(
                "staff-profile-current-password",
            );
            currentPasswordInput.setCustomValidity(
                "Enter your current password before choosing a new one.",
            );
            currentPasswordInput.reportValidity();
            profileMessage.textContent =
                "Enter your current password before choosing a new one.";
            profileMessage.className = "staff-profile-message error";
            return;
        }
        if (newPassword && newPassword.length < 8) {
            profileMessage.textContent =
                "A new password must be at least 8 characters.";
            profileMessage.className = "staff-profile-message error";
            return;
        }
        if (newPassword !== confirmPassword) {
            profileMessage.textContent = "The new passwords do not match.";
            profileMessage.className = "staff-profile-message error";
            return;
        }
        const saveButton = profileForm.querySelector('[type="submit"]');
        saveButton.disabled = true;
        try {
            const response = await fetch("profile.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    csrfToken: profileCsrfToken,
                    surname,
                    firstname,
                    middlename,
                    email,
                    phone,
                    currentPassword,
                    newPassword,
                }),
            });
            const result = await response.json();
            if (!response.ok || !result.success)
                throw new Error(
                    result.error || "Your profile could not be saved.",
                );
            profileSnapshot = result.profile;
            fillStaffProfile(profileSnapshot);
            profileForm
                .querySelectorAll('input[type="password"]')
                .forEach((input) => {
                    input.value = "";
                });
            profileMessage.textContent = "Your profile has been updated.";
            profileMessage.className = "staff-profile-message success";
        } catch (error) {
            profileMessage.textContent = error.message;
            profileMessage.className = "staff-profile-message error";
        } finally {
            saveButton.disabled = false;
        }
    });
    document
        .querySelectorAll("[data-staff-password-toggle]")
        .forEach((button) =>
            button.addEventListener("click", () => {
                const input = document.getElementById(
                    button.dataset.staffPasswordToggle,
                );
                if (!input) return;
                const visible = input.type === "password";
                input.type = visible ? "text" : "password";
                button.setAttribute("aria-pressed", String(visible));
                button.setAttribute(
                    "aria-label",
                    visible ? "Hide password" : "Show password",
                );
            }),
        );

    document
        .getElementById("staff-order-archives-button")
        .addEventListener("click", () => {
            renderOrderArchives();
            orderArchivesDialog.showModal();
        });
    document
        .getElementById("close-staff-order-archives")
        .addEventListener("click", () => orderArchivesDialog.close());
    orderArchivesDialog.addEventListener("click", (event) => {
        if (event.target === orderArchivesDialog) orderArchivesDialog.close();
    });
    orderDetailDialog.addEventListener("click", (event) => {
        if (event.target === orderDetailDialog) orderDetailDialog.close();
    });

    document
        .getElementById("staff-confirm-form")
        .addEventListener("submit", (event) => {
            event.preventDefault();
            finishSelectedOrder();
        });
    document
        .getElementById("staff-confirm-cancel")
        .addEventListener("click", () => {
            selectedOrderId = null;
            selectedOrderAction = "serve";
            document.getElementById("staff-confirm-submit").textContent =
                "Yes, mark served";
            confirmDialog.close();
        });
    confirmDialog.addEventListener("click", (event) => {
        if (event.target === confirmDialog) {
            selectedOrderId = null;
            selectedOrderAction = "serve";
            document.getElementById("staff-confirm-submit").textContent =
                "Yes, mark served";
            confirmDialog.close();
        }
    });

    tableFilters.addEventListener("submit", (event) => {
        event.preventDefault();
        renderTables();
    });
    document
        .getElementById("staff-table-filter-reset")
        .addEventListener("click", () => {
            tableFilters.reset();
            renderTables();
        });
    tableGrid.addEventListener("click", (event) => {
        const reservationsButton = event.target.closest(
            "[data-staff-view-reservations]",
        );
        const statusButton = event.target.closest("[data-staff-update-status]");
        if (reservationsButton)
            openStaffTableReservations(
                reservationsButton.dataset.staffViewReservations,
            );
        if (statusButton)
            openStaffTableStatus(statusButton.dataset.staffUpdateStatus);
    });
    tableReservationsList.addEventListener("click", (event) => {
        const bookingRow = event.target.closest("tr[data-staff-booking-index]");
        if (bookingRow)
            openStaffReservationDetails(bookingRow.dataset.staffBookingIndex);
    });
    tableReservationsList.addEventListener("keydown", (event) => {
        const bookingRow = event.target.closest("tr[data-staff-booking-index]");
        if (!bookingRow || !["Enter", " "].includes(event.key)) return;
        event.preventDefault();
        openStaffReservationDetails(bookingRow.dataset.staffBookingIndex);
    });
    document
        .getElementById("close-staff-table-reservations")
        .addEventListener("click", () => tableReservationsDialog.close());
    tableReservationsDialog.addEventListener("click", (event) => {
        if (event.target === tableReservationsDialog)
            tableReservationsDialog.close();
    });
    const closeStaffReservationDetail = () => {
        tableReservationDetailDialog.close();
        if (activeStaffTableCode)
            openStaffTableReservations(activeStaffTableCode);
    };
    document
        .getElementById("close-staff-table-reservation-detail")
        .addEventListener("click", closeStaffReservationDetail);
    document
        .getElementById("close-staff-table-reservation-detail-footer")
        .addEventListener("click", closeStaffReservationDetail);
    tableReservationDetailDialog.addEventListener("click", (event) => {
        if (event.target === tableReservationDetailDialog)
            closeStaffReservationDetail();
    });
    document
        .getElementById("close-staff-table-status")
        .addEventListener("click", () => tableStatusDialog.close());
    document
        .getElementById("cancel-staff-table-status")
        .addEventListener("click", () => tableStatusDialog.close());
    tableStatusDialog.addEventListener("click", (event) => {
        if (event.target === tableStatusDialog) tableStatusDialog.close();
    });
    document
        .getElementById("staff-table-status-form")
        .addEventListener("submit", async (event) => {
            event.preventDefault();
            const table = tables.find(
                (item) => item.code === activeStaffTableCode,
            );
            const selected = document.querySelector(
                '#staff-table-status-form [name="staff_new_table_status"]:checked',
            );
            if (
                !table ||
                !selected ||
                !allowedStaffTableStatuses(table.status).includes(
                    selected.value,
                )
            )
                return;
            try {
                await postStaffAction({
                    action: "update-table-status",
                    tableCode: table.code,
                    status: selected.value.toLowerCase(),
                });
                await loadStaffRecords();
                tableStatusDialog.close();
            } catch (error) {
                window.alert(error.message);
            }
        });

    async function postStaffAction(payload) {
        const response = await fetch("records.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify({ ...payload, csrfToken: staffCsrfToken }),
        });
        const result = await response.json();
        if (!response.ok || !result.success)
            throw new Error(result.error || "The change could not be saved.");
        return result;
    }

    async function loadStaffRecords() {
        const response = await fetch("records.php", {
            headers: { Accept: "application/json" },
            cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok || !result.success)
            throw new Error(
                result.error || "Staff records could not be loaded.",
            );
        staffCsrfToken = result.csrfToken;
        tables = result.tables || [];
        orders = result.orders || [];
        renderTables();
        renderOrders();
    }

    loadStaffRecords().catch((error) => {
        tableGrid.innerHTML = `<tr><td class="table-availability-empty" colspan="6">${escapeHtml(error.message)}</td></tr>`;
        ordersGrid.innerHTML = `<tr><td class="staff-orders-empty" colspan="7">${escapeHtml(error.message)}</td></tr>`;
    });
    window.setInterval(() => {
        if (
            document.visibilityState === "visible" &&
            !document.querySelector("dialog[open]")
        ) {
            loadStaffRecords().catch(() => {});
        }
    }, 60000);
})();
