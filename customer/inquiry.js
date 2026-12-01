(() => {
    "use strict";

    const dialog = document.querySelector("#customer-inquiry-dialog");
    const openButton = document.querySelector("#open-inquiry-dialog");
    const form = document.querySelector("#customer-inquiry-form");
    const formView = document.querySelector("#customer-inquiry-form-view");
    const successView = document.querySelector("#customer-inquiry-success");
    const error = document.querySelector("#customer-inquiry-error");

    if (!dialog || !openButton || !form || !formView || !successView) return;

    const fields = [
        {
            input: document.querySelector("#customer-inquiry-name"),
            message: "Enter your full name.",
        },
        {
            input: document.querySelector("#customer-inquiry-email"),
            message: "Enter your email address.",
        },
        {
            input: document.querySelector("#customer-inquiry-message"),
            message: "Enter your message.",
        },
    ];

    function resetDialog() {
        form.reset();
        fields.forEach(({ input }) => input.setCustomValidity(""));
        error.hidden = true;
        error.textContent = "";
        formView.hidden = false;
        successView.hidden = true;
    }

    openButton.addEventListener("click", () => {
        resetDialog();
        dialog.showModal();
        fields[0].input.focus();
    });

    dialog.querySelectorAll("[data-close-inquiry]").forEach((button) => {
        button.addEventListener("click", () => {
            dialog.close();
            resetDialog();
        });
    });

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
            resetDialog();
        }
    });

    fields.forEach(({ input }) => {
        input.addEventListener("input", () => {
            input.setCustomValidity("");
            error.hidden = true;
        });
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        error.hidden = true;

        for (const { input, message } of fields) {
            input.value = input.value.trim();
            input.setCustomValidity(input.value ? "" : message);
            if (!input.reportValidity()) return;
        }

        if (!document.querySelector("#customer-inquiry-email").validity.valid) {
            document
                .querySelector("#customer-inquiry-email")
                .setCustomValidity("Enter a valid email address.");
            document.querySelector("#customer-inquiry-email").reportValidity();
            return;
        }

        const submitButton = form.querySelector('[type="submit"]');
        submitButton.disabled = true;
        try {
            const response = await fetch("submit-inquiry.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            const result = await response.json();
            if (!response.ok || !result.success)
                throw new Error(
                    result.error ||
                        "Your inquiry could not be sent. Please try again.",
                );
            formView.hidden = true;
            successView.hidden = false;
            successView.querySelector("button").focus();
        } catch (submissionError) {
            error.textContent = submissionError.message;
            error.hidden = false;
        } finally {
            submitButton.disabled = false;
        }
    });
})();
