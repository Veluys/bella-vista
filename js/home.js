(() => {
    const lifecycleEndpoint = new URL(
        "../reservation-lifecycle-refresh.php",
        document.currentScript.src,
    );
    fetch(lifecycleEndpoint, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
    }).catch(() => {});

    const aboutLink = document.querySelector('.navigation a[href="#about"]');
    const aboutSection = document.querySelector("#about");
    let scrollAnimationFrame = 0;
    aboutLink?.addEventListener("click", (event) => {
        event.preventDefault();
        if (!aboutSection) return;

        cancelAnimationFrame(scrollAnimationFrame);
        const startY = window.scrollY;
        const distance = aboutSection.getBoundingClientRect().top;
        const duration = 1000;
        let startTime;

        const animateScroll = (time) => {
            startTime ??= time;
            const progress = Math.min((time - startTime) / duration, 1);
            const eased =
                progress < 0.5
                    ? 4 * progress * progress * progress
                    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
            window.scrollTo(0, startY + distance * eased);
            if (progress < 1) {
                scrollAnimationFrame = requestAnimationFrame(animateScroll);
            } else {
                history.replaceState(null, "", "#about");
            }
        };

        scrollAnimationFrame = requestAnimationFrame(animateScroll);
    });

    const stage = document.querySelector(".food-stage");
    const cardContainer = stage.querySelector(".food-cards");
    const dotContainer = stage.querySelector(".food-dots");
    const homeScriptUrl = document.currentScript?.src || window.location.href;
    const dishPhoto = (id) =>
        new URL(
            `../assets/menu-items/dish-${id}.png?v=hd-20261124`,
            homeScriptUrl,
        ).href;
    const foods = [
        { name: "Crispy Pata", label: "Chef's pick", image: dishPhoto(1) },
        {
            name: "Beef Kare-Kare",
            label: "Filipino classic",
            image: dishPhoto(2),
        },
        { name: "Leche Flan", label: "Best Seller", image: dishPhoto(107) },
        {
            name: "Matcha Latte",
            label: "House favorite",
            image: dishPhoto(118),
        },
    ];
    const cards = [];
    let centerIndex = foods.length ? Math.min(1, foods.length - 1) : 0;
    let autoAdvanceTimer;

    const createCard = (food, index) => {
        const card = document.createElement("article");
        card.className = "food-card";
        card.dataset.food = String(index);
        card.tabIndex = 0;
        card.setAttribute("role", "button");

        const number = document.createElement("span");
        number.className = "card-index";
        const numberValue = document.createElement("span");
        numberValue.className = "card-number";
        numberValue.textContent = String(index + 1).padStart(2, "0");
        const label = document.createElement("span");
        label.className = "card-label";
        label.textContent = food.label;
        number.append(numberValue, label);

        const art = document.createElement("div");
        art.className = "card-art";
        art.setAttribute("aria-hidden", "true");
        if (food.image) {
            const image = document.createElement("img");
            image.className = "food-photo";
            image.src = food.image;
            image.alt = "";
            art.classList.add("has-photo");
            art.append(image);
        }

        const name = document.createElement("div");
        name.className = "food-name";
        name.textContent = food.name;
        card.append(number, art, name);
        card.addEventListener("click", () => {
            if (Number(card.dataset.slot) !== 1) showFood(index);
        });
        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                showFood(index);
            }
        });
        return card;
    };

    const showFood = (index, resetTimer = true) => {
        centerIndex = (index + foods.length) % foods.length;
        renderCards();
        if (resetTimer) startAutoAdvance();
    };

    const renderCards = () => {
        cards.forEach((card, index) => {
            const offset = (index - centerIndex + foods.length) % foods.length;
            const slot =
                offset === 0
                    ? 1
                    : offset === 1
                      ? 2
                      : offset === foods.length - 1
                        ? 0
                        : -1;
            const wasHidden = card.hidden;
            card.hidden = slot < 0;
            if (slot >= 0) {
                card.classList.toggle("is-entering", wasHidden);
                card.dataset.slot = String(slot);
                card.style.setProperty("--slot", String(slot));
                card.setAttribute(
                    "aria-label",
                    slot === 1
                        ? `${foods[index].name}, featured`
                        : `Show ${foods[index].name} in the center`,
                );
                card.setAttribute(
                    "aria-pressed",
                    slot === 1 ? "true" : "false",
                );
            } else {
                card.classList.remove("is-entering");
            }
        });
        dotContainer.replaceChildren(
            ...foods.map((food, index) => {
                const dot = document.createElement("button");
                dot.className = `food-dot${index === centerIndex ? " is-active" : ""}`;
                dot.type = "button";
                dot.setAttribute("aria-label", `Feature ${food.name}`);
                dot.setAttribute(
                    "aria-current",
                    index === centerIndex ? "true" : "false",
                );
                dot.addEventListener("click", () => showFood(index));
                return dot;
            }),
        );
    };

    const startAutoAdvance = () => {
        window.clearInterval(autoAdvanceTimer);
        if (foods.length > 1) {
            autoAdvanceTimer = window.setInterval(
                () => showFood(centerIndex + 1, false),
                5000,
            );
        }
    };

    foods.forEach((food, index) => {
        const card = createCard(food, index);
        cards.push(card);
        cardContainer.append(card);
    });
    renderCards();
    startAutoAdvance();
})();
