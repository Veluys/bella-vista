(() => {
    const form = document.querySelector("#booking-form");
    const dateInput = document.querySelector("#booking-date");
    const timeInput = document.querySelector("#booking-time");
    const guestInput = document.querySelector("#guest-count");
    const tableInput = document.querySelector("#table-type");
    const feedback = document.querySelector("#booking-feedback");

    if (!form || !dateInput || !feedback) return;

    const asDateValue = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };
    const tomorrow = new Date();
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const today = new Date();
    const followingMonth = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        1,
    );
    const lastValidDay = new Date(
        followingMonth.getFullYear(),
        followingMonth.getMonth() + 1,
        0,
    ).getDate();
    const maxDate = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        Math.min(today.getDate(), lastValidDay),
    );
    maxDate.setHours(0, 0, 0, 0);

    dateInput.min = asDateValue(tomorrow);
    dateInput.max = asDateValue(maxDate);
    const defaultDate = new Date(tomorrow);
    while (defaultDate <= maxDate && defaultDate.getDay() === 1)
        defaultDate.setDate(defaultDate.getDate() + 1);
    if (defaultDate <= maxDate) dateInput.value = asDateValue(defaultDate);

    const tableLimits = {
        standard: { capacity: 4, fee: (guests) => 0, name: "Standard" },
        family: { capacity: 8, fee: (guests) => 500, name: "Family" },
        vip: {
            capacity: 20,
            fee: (guests) => 2500 + Math.max(0, guests - 15) * 300,
            name: "VIP Room",
        },
    };

    const explainEstimate = () => {
        const guests = Number(guestInput.value);
        const table = tableLimits[tableInput.value];
        if (!guests || !table) {
            feedback.textContent = "";
            return;
        }
        if (guests > table.capacity) {
            feedback.textContent = `${table.name} tables seat up to ${table.capacity} guests. Choose a larger table type.`;
            return;
        }
        const fee = table.fee(guests);
        const feeText = fee
            ? `Estimated reservation fee: ₱${fee.toLocaleString("en-PH")}.`
            : "No reservation fee.";
        const extra =
            tableInput.value === "standard"
                ? " Standard bookings have a ₱1,000 minimum food order."
                : " Family and VIP fees are applied to the final food bill.";
        feedback.textContent = `${feeText}${extra}`;
    };

    guestInput.addEventListener("change", explainEstimate);
    tableInput.addEventListener("change", explainEstimate);
    dateInput.addEventListener("change", () => {
        if (!dateInput.value) return;
        const selectedDate = new Date(`${dateInput.value}T12:00:00`);
        feedback.textContent =
            selectedDate.getDay() === 1
                ? "The restaurant is closed on Mondays. Please choose Tuesday through Sunday."
                : "";
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const selectedDate = new Date(`${dateInput.value}T12:00:00`);
        if (selectedDate < tomorrow || selectedDate > maxDate) {
            feedback.textContent =
                "Choose a date from tomorrow through one month ahead.";
            return;
        }
        if (selectedDate.getDay() === 1) {
            feedback.textContent =
                "The restaurant is closed on Mondays. Please choose Tuesday through Sunday.";
            return;
        }
        if (
            !["10:00", "12:00", "14:00", "16:00", "18:00", "20:00"].includes(
                timeInput.value,
            )
        ) {
            feedback.textContent =
                "Choose one of the two-hour dining blocks, from 10:00 AM through 8:00 PM.";
            return;
        }

        const guests = Number(guestInput.value);
        const table = tableLimits[tableInput.value];
        if (!table || !guests) {
            feedback.textContent =
                "Choose the party size and table style to continue.";
            return;
        }
        if (guests > table.capacity) {
            feedback.textContent = `${table.name} tables seat up to ${table.capacity} guests. Choose a larger table type.`;
            return;
        }

        const fee = table.fee(guests);
        const feeText = fee
            ? ` Estimated reservation fee: ₱${fee.toLocaleString("en-PH")}.`
            : " No reservation fee.";
        feedback.textContent = `Your booking details follow the reservation rules.${feeText} Live table availability and confirmation will be connected to the reservation service.`;
    });
})();
