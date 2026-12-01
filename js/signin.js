const passwordInput = document.querySelector("#password");
const passwordToggle = document.querySelector("#password-toggle");

passwordToggle.addEventListener("click", () => {
    const shouldShowPassword = passwordInput.type === "password";
    passwordInput.type = shouldShowPassword ? "text" : "password";
    passwordToggle.setAttribute("aria-pressed", String(shouldShowPassword));
    passwordToggle.setAttribute(
        "aria-label",
        shouldShowPassword ? "Hide password" : "Show password",
    );
    passwordToggle.title = shouldShowPassword
        ? "Hide password"
        : "Show password";
});
