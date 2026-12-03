const list = document.querySelector("#reservation-list");
const count = document.querySelector("#reservation-count");
const logout = document.querySelector("#reservations-logout");
const bookAnother = document.querySelector(".book-another-overlay");
let reservationCsrfToken = "";

function escapeHtml(value) {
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

function formatReservationDate(value) {
    const date = new Date(`${value}T12:00:00+08:00`);
    if (Number.isNaN(date.getTime())) return value || "—";
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "Asia/Manila",
    }).format(date);
}

function formatReservationTime(value) {
    const [hourText, minute = "00"] = String(value || "")
        .slice(0, 5)
        .split(":");
    const hour = Number(hourText);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) return value || "—";
    return `${hour % 12 || 12}:${minute} ${hour < 12 ? "am" : "pm"}`;
}

function formatStatus(value) {
    return String(value || "Pending")
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function renderReservation(reservation) {
    const items =
        Array.isArray(reservation.items) && reservation.items.length
            ? reservation.items
                  .map((item) => `${item.name} × ${Number(item.quantity) || 1}`)
                  .join(", ")
            : "No pre-order";
    const status = formatStatus(reservation.status);
    const statusClass = String(reservation.status || "pending")
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-");
    const table = [reservation.tableType, reservation.table]
        .filter(Boolean)
        .join(" ");
    const paidAmount = Number(reservation.paidAmount) || 0;
    const refundCount = Number(reservation.refundCount) || 0;
    const refundAmount = Number(reservation.refundAmount) || 0;
    const refundNotice =
        refundCount > 0
            ? `<p class="account-refund-note">Refund recorded: ₱${refundAmount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>`
            : "";
    const reservationActions = [
        reservation.canEdit
            ? `<button class="account-reservation-edit" type="button" data-edit-reservation="${Number(reservation.id)}">Edit Reservation</button>`
            : "",
        reservation.canCancel
            ? `<button type="button" data-cancel-reservation="${Number(reservation.id)}">Cancel Reservation</button>`
            : "",
    ].filter(Boolean);
    const cancelAction = reservationActions.length
        ? `<div class="account-reservation-actions">${reservationActions.join("")}</div><p class="reservation-action-feedback" data-reservation-feedback="${Number(reservation.id)}" role="status" aria-live="polite"></p>`
        : "";

    return `<article class="account-reservation-card">
    <div class="account-receipt-head">
      <div><span>Reservation Reference Code:</span><strong>${escapeHtml(reservation.reference || `VR-${reservation.id}`)}</strong></div>
      <div class="account-receipt-paid"><span>Paid to Date:</span><strong>₱${paidAmount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
    </div>
    ${refundNotice}
    <div class="account-reservation-details">
      <div><span>Date</span><strong>${escapeHtml(formatReservationDate(reservation.date))}</strong></div>
      <div><span>Time</span><strong>${escapeHtml(`${formatReservationTime(reservation.start)} – ${formatReservationTime(reservation.end)}`)}</strong></div>
      <div><span>Table</span><strong>${escapeHtml(table || "—")}</strong></div>
      <div><span>Guests</span><strong>${Number(reservation.guests) || 0} ${Number(reservation.guests) === 1 ? "person" : "persons"}</strong></div>
      <div class="account-preorder"><span>Pre-Order</span><strong>${escapeHtml(items)}</strong></div>
    </div>
    <div class="account-reservation-meta"><span>Reservation #${escapeHtml(reservation.id)}</span><span class="account-status status-${escapeHtml(statusClass)}">Status: ${escapeHtml(status)}</span></div>
    ${cancelAction}
  </article>`;
}

async function loadReservations(showLoading = true) {
    if (!list || !count) return;
    if (showLoading) {
        count.textContent = "Loading…";
        list.innerHTML =
            '<div class="reservations-empty">Loading your reservations…</div>';
    }

    try {
        const response = await fetch("reservations-list.php", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            headers: { Accept: "application/json" },
        });
        const result = await response.json();
        if (
            !response.ok ||
            !result.success ||
            !Array.isArray(result.reservations)
        ) {
            throw new Error(
                result.error ||
                    "Your reservations could not be loaded. Please try again.",
            );
        }

        const reservations = result.reservations;
        reservationCsrfToken = String(result.csrfToken || "");
        count.textContent = `${reservations.length} ${reservations.length === 1 ? "reservation" : "reservations"}`;
        list.innerHTML = reservations.length
            ? reservations.map(renderReservation).join("")
            : '<div class="reservations-empty">You do not have any reservations yet. <a href="../reservation.html">Book a table</a>.</div>';
    } catch (error) {
        count.textContent = "Reservations unavailable";
        list.innerHTML = `<div class="reservations-empty" role="alert">${escapeHtml(error.message || "Your reservations could not be loaded. Please try again.")}</div>`;
    }
}

list?.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-reservation]");
    if (editButton) {
        sessionStorage.setItem("bellaAccountMode", "1");
        sessionStorage.setItem("bellaEditReservation", "1");
        sessionStorage.setItem(
            "bellaEditReservationId",
            String(Number(editButton.dataset.editReservation)),
        );
        sessionStorage.removeItem("bellaLastReservation");
        window.location.assign("../reservation.html");
        return;
    }
    const button = event.target.closest("[data-cancel-reservation]");
    if (!button) return;
    const reservationId = Number(button.dataset.cancelReservation);
    if (
        !reservationId ||
        !window.confirm(
            "Cancel this reservation? Cancellations less than 24 hours before the start time are not eligible for a refund.",
        )
    )
        return;

    button.disabled = true;
    const feedback = list.querySelector(
        `[data-reservation-feedback="${reservationId}"]`,
    );
    if (feedback) feedback.textContent = "Cancelling reservation…";
    try {
        const response = await fetch("cancel-reservation.php", {
            method: "POST",
            credentials: "same-origin",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                "X-CSRF-Token": reservationCsrfToken,
            },
            body: JSON.stringify({ reservationId }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
            throw new Error(
                result.error ||
                    "This reservation could not be cancelled. Please try again.",
            );
        }
        if (result.emailWarning)
            window.alert("The reservation was cancelled, but the confirmation email could not be sent. Please contact the restaurant.");
        await loadReservations(false);
    } catch (error) {
        if (feedback)
            feedback.textContent =
                error.message ||
                "This reservation could not be cancelled. Please try again.";
        button.disabled = false;
    }
});

logout?.addEventListener("click", () => {
    sessionStorage.removeItem("bellaAccountName");
    sessionStorage.removeItem("bellaAccountLastName");
    sessionStorage.removeItem("bellaAccountMode");
    sessionStorage.removeItem("bellaLastReservation");
    window.location.assign("../logout.php");
});

bookAnother?.addEventListener("click", () =>
    sessionStorage.removeItem("bellaEditReservation"),
);

loadReservations();
window.setInterval(() => {
    if (document.visibilityState === "visible") loadReservations(false);
}, 60000);
