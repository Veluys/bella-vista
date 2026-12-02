const resetForm = document.querySelector("#reset-form");
const resetPassword = document.querySelector("#new-password");
const confirmResetPassword = document.querySelector("#confirm-new-password");

document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-password-toggle]");
    if (!toggle) return;
    const input = document.getElementById(toggle.dataset.passwordToggle);
    if (!(input instanceof HTMLInputElement)) return;
    const showPassword = input.type === "password";
    input.type = showPassword ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(showPassword));
    toggle.setAttribute(
        "aria-label",
        showPassword ? "Hide password" : "Show password",
    );
    toggle.title = showPassword ? "Hide password" : "Show password";
});

if (resetForm && resetPassword && confirmResetPassword) {
    confirmResetPassword.addEventListener("input", () =>
        confirmResetPassword.setCustomValidity(""),
    );
    resetForm.addEventListener("submit", (event) => {
        if (resetPassword.value !== confirmResetPassword.value) {
            event.preventDefault();
            confirmResetPassword.setCustomValidity("The passwords do not match.");
            confirmResetPassword.reportValidity();
        }
    });
}

const otpCountdown = document.querySelector("#reset-otp-countdown");
const otpTimeLeft = document.querySelector("#reset-otp-time-left");
if (otpCountdown && otpTimeLeft) {
    const expiresAt = Number(otpCountdown.dataset.expiresAt) * 1000;
    const updateCountdown = () => {
        const remainingSeconds = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
        const minutes = Math.floor(remainingSeconds / 60);
        const seconds = String(remainingSeconds % 60).padStart(2, "0");
        otpTimeLeft.textContent = `${minutes}:${seconds}`;
        if (remainingSeconds === 0) {
            window.location.replace("reset-password.php");
        }
    };
    updateCountdown();
    window.setInterval(updateCountdown, 1000);
}
