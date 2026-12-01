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
