const lifecycleEndpoint = new URL(
    "../reservation-lifecycle-refresh.php",
    document.currentScript.src,
);
fetch(lifecycleEndpoint, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
}).catch(() => {});

const signUpForm = document.querySelector("#signup-form");
const passwordInput = document.querySelector("#signup-password");
const confirmPasswordInput = document.querySelector("#confirm-password");
const signUpMessage = document.querySelector("#signup-message");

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

confirmPasswordInput.addEventListener("input", () => {
    confirmPasswordInput.setCustomValidity("");
    signUpMessage.textContent = "";
});

signUpForm.addEventListener("submit", (event) => {
    signUpMessage.textContent = "";
    if (passwordInput.value !== confirmPasswordInput.value) {
        event.preventDefault();
        confirmPasswordInput.setCustomValidity("The passwords do not match.");
        confirmPasswordInput.reportValidity();
        return;
    }
});
