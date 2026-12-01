(() => {
    const categoryInfo = {
        main: { id: 1, title: "Main courses" },
        appetizers: { id: 2, title: "Appetizers & soups" },
        desserts: { id: 3, title: "Desserts & drinks" },
    };
    const dialog = document.createElement("dialog");
    dialog.className = "menu-dialog";
    dialog.setAttribute("aria-labelledby", "menu-dialog-title");
    dialog.innerHTML = `
    <div class="menu-dialog-shell">
      <header class="menu-dialog-header">
        <div><p id="menu-dialog-eyebrow">BELLA VISTA DINING · MENU</p><h2 id="menu-dialog-title"></h2><p class="menu-dialog-count" id="menu-dialog-count"></p></div>
        <button class="menu-dialog-close" type="button" aria-label="Close menu">Close</button>
      </header>
      <div class="menu-dialog-scroll" id="menu-dialog-items" aria-live="polite"></div>
    </div>`;
    document.body.append(dialog);

    const title = dialog.querySelector("#menu-dialog-title");
    const count = dialog.querySelector("#menu-dialog-count");
    const list = dialog.querySelector("#menu-dialog-items");
    const closeButton = dialog.querySelector(".menu-dialog-close");
    const overlayScriptUrl = new URL(
        document.currentScript?.src || "js/menu-overlay.js",
        window.location.href,
    );
    const menuEndpoint = new URL(
        "../customer/reservation-menu.php",
        overlayScriptUrl,
    );
    let menuLoadPromise = null;
    const formatPrice = (value) =>
        `\u20B1${Number(value || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    async function getMenu() {
        if (!menuLoadPromise) {
            menuLoadPromise = fetch(menuEndpoint, {
                headers: { Accept: "application/json" },
            })
                .then(async (response) => {
                    const result = await response.json();
                    if (
                        !response.ok ||
                        !result.success ||
                        !Array.isArray(result.items)
                    ) {
                        throw new Error(
                            result.error || "Menu items could not be loaded.",
                        );
                    }
                    return result.items.map((item) => ({
                        id: Number(item.id),
                        categoryId: Number(item.categoryId),
                        category: String(item.category || "Menu"),
                        name: String(item.name || ""),
                        description: String(item.description || ""),
                        price: Number(item.price) || 0,
                        prepMinutes: Number(item.prepMinutes) || 0,
                        isAvailable: Boolean(item.isAvailable),
                        itemImage: String(item.itemImage || ""),
                    }));
                })
                .catch((error) => {
                    menuLoadPromise = null;
                    throw error;
                });
        }
        return menuLoadPromise;
    }

    function showMessage(message, retry = false) {
        list.replaceChildren();
        const notice = document.createElement("p");
        notice.className = "menu-dialog-message";
        notice.textContent = message;
        list.append(notice);
        if (retry) {
            const button = document.createElement("button");
            button.className = "menu-dialog-retry";
            button.type = "button";
            button.textContent = "Try again";
            button.addEventListener("click", () =>
                openCategory(dialog.dataset.category),
            );
            list.append(button);
        }
    }

    function renderItems(items) {
        list.replaceChildren();
        const availableCount = items.filter((item) => item.isAvailable).length;
        count.textContent = `${items.length} ${items.length === 1 ? "dish" : "dishes"} · ${availableCount} available`;
        if (!items.length) {
            showMessage("There are no items in this menu yet.");
            return;
        }
        const grid = document.createElement("div");
        grid.className = "menu-dialog-grid";
        items.forEach((item) => {
            const card = document.createElement("article");
            card.className = "menu-dialog-item";
            const copy = document.createElement("div");
            copy.className = "menu-dialog-item-copy";
            const name = document.createElement("h3");
            name.textContent = item.name;
            const availability = document.createElement("span");
            availability.className = `menu-dialog-availability ${item.isAvailable ? "is-available" : "is-unavailable"}`;
            availability.textContent = item.isAvailable
                ? "Available"
                : "Unavailable";
            const titleRow = document.createElement("div");
            titleRow.className = "menu-dialog-title-row";
            titleRow.append(name, availability);
            const description = document.createElement("p");
            description.textContent = item.description || "";
            const price = document.createElement("strong");
            price.className = "menu-dialog-price";
            price.textContent = formatPrice(item.price);
            copy.append(titleRow, description);
            card.append(copy, price);
            grid.append(card);
        });
        list.append(grid);
    }

    async function openCategory(key) {
        const category = categoryInfo[key];
        if (!category) return;
        dialog.dataset.category = key;
        title.textContent = category.title;
        count.textContent = "";
        list.scrollTop = 0;
        showMessage("Loading the menu...");
        if (!dialog.open) dialog.showModal();
        try {
            const items = await getMenu();
            renderItems(
                items.filter((item) => Number(item.categoryId) === category.id),
            );
            list.scrollTop = 0;
        } catch (_) {
            showMessage(
                "Menu items could not be loaded. Please try again.",
                true,
            );
        }
    }

    document.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-menu-category]");
        if (!trigger) return;
        event.preventDefault();
        openCategory(trigger.dataset.menuCategory);
    });

    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
})();
