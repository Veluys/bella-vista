const profileForm = document.querySelector(".profile-form");
const currentPassword = document.getElementById("account-current-password");
const newPassword = document.getElementById("account-password");
const confirmPassword = document.getElementById("account-confirm-password");

for (const input of [currentPassword, newPassword, confirmPassword]) {
    input?.addEventListener("input", () => input.setCustomValidity(""));
}

profileForm?.addEventListener("submit", (event) => {
    for (const input of [currentPassword, newPassword, confirmPassword])
        input?.setCustomValidity("");

    if (!newPassword?.value && !confirmPassword?.value) return;
    if (!currentPassword?.value) {
        currentPassword?.setCustomValidity(
            "Enter your current password to change it.",
        );
        currentPassword?.reportValidity();
        event.preventDefault();
        return;
    }
    if (newPassword.value.length < 8) {
        newPassword.setCustomValidity(
            "A new password must be at least 8 characters.",
        );
        newPassword.reportValidity();
        event.preventDefault();
        return;
    }
    if (newPassword.value !== confirmPassword?.value) {
        confirmPassword?.setCustomValidity("The passwords do not match.");
        confirmPassword?.reportValidity();
        event.preventDefault();
    }
});

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.passwordToggle);
        if (!input) return;
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.setAttribute("aria-pressed", String(show));
        const label =
            input.name === "current_password"
                ? "current password"
                : input.name === "password"
                  ? "new password"
                  : "confirmation password";
        button.setAttribute("aria-label", `${show ? "Hide" : "Show"} ${label}`);
    });
});

const reservationList = document.querySelector(".account-reservation-list");
reservationList?.addEventListener("click", async (event) => {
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
    const feedback = reservationList.querySelector(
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
                "X-CSRF-Token": String(window.CUSTOMER_RESERVATION_CSRF || ""),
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
        window.location.reload();
    } catch (error) {
        if (feedback)
            feedback.textContent =
                error.message ||
                "This reservation could not be cancelled. Please try again.";
        button.disabled = false;
    }
});
