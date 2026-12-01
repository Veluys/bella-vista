(() => {
    "use strict";

    const passwordPairs = [
        ["signup-password", "confirm-password"],
        ["new-password", "confirm-new-password"],
        ["account-password", "account-confirm-password"],
        ["profile-password", "profile-confirm-password"],
        ["staff-profile-new-password", "staff-profile-confirm-password"],
    ];

    function cleanNumericInput(input) {
        if (input.type === "tel" || input.dataset.digitsOnly === "true") {
            const limit =
                Number(input.maxLength) > 0 ? Number(input.maxLength) : 11;
            input.value = input.value.replace(/\D/g, "").slice(0, limit);
            return;
        }
        if (input.type !== "number") return;

        const allowsDecimal =
            input.step && input.step !== "1" && input.step !== "any";
        let value = input.value.replace(/[^\d.]/g, "");
        if (allowsDecimal) {
            const point = value.indexOf(".");
            if (point >= 0)
                value = `${value.slice(0, point + 1)}${value.slice(point + 1).replace(/\./g, "")}`;
        } else {
            value = value.replace(/\./g, "");
        }
        input.value = value;
    }

    function syncPasswordPair(passwordId, confirmId) {
        const password = document.getElementById(passwordId);
        const confirm = document.getElementById(confirmId);
        if (!password || !confirm) return;
        confirm.setCustomValidity("");
        if (
            (password.value || confirm.value) &&
            password.value !== confirm.value
        ) {
            confirm.setCustomValidity("The passwords do not match.");
        }
    }

    function validationMessage(input) {
        const validity = input.validity;
        if (validity.customError) return input.validationMessage;
        if (validity.valueMissing) return "Please complete this field.";
        if (
            (validity.typeMismatch || validity.patternMismatch) &&
            input.type === "email"
        )
            return "Enter a valid email address, such as name@example.com.";
        if (validity.tooShort)
            return `Enter at least ${input.minLength} characters.`;
        if (validity.tooLong)
            return `Use no more than ${input.maxLength} characters.`;
        if (validity.patternMismatch)
            return (
                input.dataset.validationMessage ||
                input.title ||
                "Enter a value in the required format."
            );
        if (validity.rangeUnderflow)
            return `Enter a value of at least ${input.min}.`;
        if (validity.rangeOverflow)
            return `Enter a value no greater than ${input.max}.`;
        if (validity.stepMismatch) return "Enter a valid number.";
        return "";
    }

    document.addEventListener("beforeinput", (event) => {
        const input = event.target;
        if (
            !(input instanceof HTMLInputElement) ||
            !["tel", "number"].includes(input.type) ||
            !event.data
        )
            return;
        const allowsDecimal =
            input.type === "number" &&
            input.step &&
            input.step !== "1" &&
            input.step !== "any";
        const allowed = allowsDecimal ? /^[0-9.]+$/ : /^[0-9]+$/;
        if (!allowed.test(event.data)) event.preventDefault();
    });

    document.addEventListener("input", (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement)) return;
        cleanNumericInput(input);
        input.setCustomValidity("");
        passwordPairs.forEach(([passwordId, confirmId]) => {
            if (input.id === passwordId || input.id === confirmId)
                syncPasswordPair(passwordId, confirmId);
        });
    });

    document.addEventListener(
        "invalid",
        (event) => {
            const input = event.target;
            if (
                !(
                    input instanceof HTMLInputElement ||
                    input instanceof HTMLTextAreaElement ||
                    input instanceof HTMLSelectElement
                )
            )
                return;
            if (input.validity.customError) return;
            const message = validationMessage(input);
            if (message) input.setCustomValidity(message);
        },
        true,
    );

    document.addEventListener(
        "submit",
        (event) => {
            const form = event.target;
            if (!(form instanceof HTMLFormElement)) return;
            let mismatchedConfirm = null;
            passwordPairs.forEach(([passwordId, confirmId]) => {
                if (!form.contains(document.getElementById(passwordId))) return;
                syncPasswordPair(passwordId, confirmId);
                const confirm = document.getElementById(confirmId);
                if (!mismatchedConfirm && confirm?.validity.customError)
                    mismatchedConfirm = confirm;
            });
            if (mismatchedConfirm) {
                event.preventDefault();
                mismatchedConfirm.reportValidity();
            }
        },
        true,
    );
})();
