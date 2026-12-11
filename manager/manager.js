(() => {
    const orderSteps = ["Pending", "Preparing", "Ready", "Served"];
    let orders = [
        {
            id: "ORD-104",
            status: "Pending",
            table: "S1",
            customer: "Melissa Mungcayo",
            time: "10:15 AM",
            items: [
                ["Crispy Pata", 1, 280],
                ["Iced Tea", 2, 90],
                ["Garlic Rice", 2, 45],
                ["Caesar Salad", 1, 210],
                ["Mango Graham Float", 1, 150],
                ["Sinigang na Hipon", 1, 340],
            ],
            total: 1250,
        },
        {
            id: "ORD-105",
            status: "Pending",
            table: "F1",
            customer: "Kate Gonzales",
            time: "10:22 AM",
            items: [
                ["Beef Kare-Kare", 2, 380],
                ["Garlic Rice", 5, 45],
            ],
            total: 985,
        },
        {
            id: "ORD-106",
            status: "Pending",
            table: "S3",
            customer: "JM De Guzman",
            time: "10:28 AM",
            items: [
                ["Bulalo", 1, 420],
                ["Fresh Fruit Shake", 2, 120],
            ],
            total: 660,
        },
        {
            id: "ORD-107",
            status: "Pending",
            table: "VIP1",
            customer: "Oscar Vargas",
            time: "10:34 AM",
            items: [
                ["Sinigang na Hipon", 2, 340],
                ["Steamed Rice", 4, 40],
            ],
            total: 840,
        },
        {
            id: "ORD-108",
            status: "Preparing",
            statusHistory: ["Pending"],
            table: "S4",
            customer: "Margo Mercado",
            time: "10:05 AM",
            items: [
                ["Crispy Pata", 1, 280],
                ["Caesar Salad", 1, 210],
            ],
            total: 490,
        },
        {
            id: "ORD-109",
            status: "Ready",
            statusHistory: ["Pending", "Preparing"],
            table: "F2",
            customer: "Walk-in",
            time: "10:02 AM",
            items: [
                ["Beef Kare-Kare", 1, 380],
                ["Iced Tea", 1, 45],
            ],
            total: 425,
        },
        {
            id: "ORD-110",
            status: "Ready",
            statusHistory: ["Pending", "Preparing"],
            table: "S2",
            customer: "Walk-in",
            time: "10:08 AM",
            items: [
                ["Calamares", 2, 220],
                ["Garlic Rice", 2, 45],
            ],
            total: 530,
        },
        {
            id: "ORD-111",
            status: "Ready",
            statusHistory: ["Pending", "Preparing"],
            table: "F3",
            customer: "Walk-in",
            time: "10:12 AM",
            items: [
                ["Chicken Adobo", 2, 260],
                ["Mango Graham Float", 1, 150],
            ],
            total: 670,
        },
        {
            id: "ORD-112",
            status: "Ready",
            statusHistory: ["Pending", "Preparing"],
            table: "S3",
            customer: "Oliver Marquez",
            time: "10:18 AM",
            items: [
                ["Pork Sisig", 1, 290],
                ["Fresh Fruit Shake", 1, 120],
            ],
            total: 410,
        },
        {
            id: "ORD-113",
            status: "Served",
            statusHistory: ["Pending", "Preparing", "Ready"],
            table: "VIP2",
            customer: "Walk-in",
            time: "9:42 AM",
            items: [
                ["Beef Kare-Kare", 1, 380],
                ["Steamed Rice", 2, 40],
            ],
            total: 460,
        },
        {
            id: "ORD-114",
            status: "Served",
            statusHistory: ["Pending", "Preparing", "Ready"],
            table: "F1",
            customer: "Love Morales",
            time: "9:50 AM",
            items: [
                ["Halo-Halo Cheesecake", 2, 180],
                ["Coffee Jelly", 1, 120],
            ],
            total: 480,
        },
    ];
    const mockRecords = window.MANAGER_MOCK_RECORDS || {
        tables: [],
        tableTypes: [],
        menuItems: [],
        menuTypes: [],
        staffAccounts: [],
    };
    let menuItems = mockRecords.menuItems.map((item) => ({ ...item }));
    const menuPhotoOverrides = new Map();
    let menuTypes = mockRecords.menuTypes.map((item) => ({ ...item }));
    let menuPage = 1;
    const menuPageSize = 5;
    let activeMenuCategory = "all";
    let activeMenuSearch = "";
    let activeMenuAvailability = "all";
    let tableTypes = [];
    let staffAccounts = mockRecords.staffAccounts.map((item) => ({
        ...item,
        phone: item.phone || "—",
    }));
    let usingMockMenu = true;
    let usingMockTables = true;
    let usingMockStaff = true;
    let customers = [];
    let customerSearch = "";
    let customerStatusFilter = "all";
    let inquirySearch = "";
    let inquiryStatusFilter = "all";
    let archivedCustomerAccounts = [];
    let archivedInquiries = [];
    let inquiries = [];
    let tables = [];
    let editingId = null;
    let editingStaffId = null;
    let editingMenuId = null;
    let editingMenuOriginalName = "";
    let activeMenuPhotoPreview = "";
    let menuPhotoChanged = false;
    let activeInquiryId = null;
    let pendingDelete = null;
    let archivedOrders = [];
    const frontendArchivedRecords = { menu: [], staff: [], tables: [] };
    const frontendRestoredIds = {
        menu: new Set(),
        staff: new Set(),
        tables: new Set(),
    };
    let archivedReservations = [];
    let activeOrderFilter = null;
    let activeTableFilters = { type: "all", status: "all", capacity: "all" };
    let selectedOrderId = null;
    let activeArchiveKind = "menu";
    let reservationCustomerNames = new Map();
    let reservationCustomerProfiles = new Map();
    let reservationEditDraftItems = [];
    let reservationPreorderEditable = true;
    let reservationEditDateWindow = { min: "", max: "" };
    let reservationConfirmationReturnToDetails = true;
    let reservationArchiveReturnToDetails = false;
    let renderedTableReservations = [];
    let activeTableReservation = null;
    let reservationConfirmationAction = "cancel";
    let activeStatusTableId = null;

    const normalizeTableStatus = (status) => {
        const normalized = String(status || "")
            .trim()
            .toLowerCase()
            .replace(/[\s_]+/g, "-");
        return (
            {
                available: "Available",
                reserved: "Reserved",
                occupied: "Occupied",
                "clean-up": "Clean-up",
                cleanup: "Clean-up",
            }[normalized] ||
            (normalized
                ? normalized.replace(/\b\w/g, (letter) => letter.toUpperCase())
                : "Unknown")
        );
    };
    const statusClass = (status) =>
        ({
            Available: "available",
            Reserved: "reserved",
            Occupied: "occupied",
            "Clean-up": "cleanup",
        })[normalizeTableStatus(status)] || "unknown";
    const reservationStatusClass = (status) =>
        ({
            Pending: "pending",
            Confirmed: "available",
            Completed: "completed",
            Cancelled: "cancelled",
            Rejected: "rejected",
            "No-Show": "cancelled",
        })[status] || "pending";
    const escapeHtml = (value) =>
        String(value).replace(
            /[&<>"']/g,
            (char) =>
                ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;",
                })[char],
        );
    const writeReservationRowStatus = (row, status) => {
        if (!row?.cells[4]) return;
        const className =
            {
                Pending: "pending",
                Confirmed: "confirmed",
                Completed: "completed",
                Cancelled: "cancelled",
                Rejected: "rejected",
                "No-Show": "no-show",
            }[status] || "pending";
        row.cells[4].innerHTML = `<span class="reservation-status ${className}">${escapeHtml(status)}</span>`;
    };
    const availability = document.getElementById("availability-grid");
    const tableFilterForm = document.getElementById(
        "table-availability-filters",
    );
    const tableFilterType = document.getElementById("table-filter-type");
    const tableFilterStatus = document.getElementById("table-filter-status");
    const tableFilterCapacity = document.getElementById(
        "table-filter-capacity",
    );
    const reservationFilterForm = document.getElementById(
        "reservation-filters",
    );
    const rows = document.getElementById("table-management-rows");
    const metrics = document.getElementById("table-metrics");
    const dialog = document.getElementById("table-edit-dialog");
    const form = document.getElementById("table-edit-form");
    const codeInput = document.getElementById("edit-code");
    const typeInput = document.getElementById("edit-type");
    const minInput = document.getElementById("edit-min");
    const maxInput = document.getElementById("edit-max");
    const statusInput = document.getElementById("edit-status");
    const formError = document.getElementById("edit-form-error");
    const staffRows = document.getElementById("staff-rows");
    const staffDialog = document.getElementById("staff-edit-dialog");
    const staffForm = document.getElementById("staff-edit-form");
    const customerRows = document.getElementById("customer-rows");
    const inquiryRows = document.getElementById("inquiry-rows");
    const customerDialog = document.getElementById("customer-detail-dialog");
    const inquiryReplyForm = document.getElementById("inquiry-reply-form");
    const inquiryDialogTabs = document.getElementById("inquiry-dialog-tabs");
    const customerDialogBody = document.getElementById("customer-dialog-body");
    const customerDialogBack = document.getElementById("customer-dialog-back");
    const customerDialogReplyAction = document.getElementById(
        "customer-dialog-reply-action",
    );
    const customerDialogSendReply = document.getElementById(
        "customer-dialog-send-reply",
    );
    const menuRows = document.getElementById("manager-menu-rows");
    const menuPagination = document.getElementById("manager-menu-pagination");
    const menuFilterForm = document.getElementById("menu-filters");
    const menuCategoryFilters = document.getElementById(
        "menu-category-filters",
    );
    const menuDialog = document.getElementById("menu-edit-dialog");
    const menuForm = document.getElementById("menu-edit-form");
    const menuPhotoInput = document.getElementById("menu-photo-input");
    const menuPhotoPreviewImage = document.getElementById(
        "menu-photo-preview-image",
    );
    const menuPhotoPlaceholder = document.getElementById(
        "menu-photo-placeholder",
    );
    const menuPhotoChooseButton = document.getElementById("menu-photo-choose");
    const menuPhotoRemoveButton = document.getElementById("menu-photo-remove");
    const orderDialog = document.getElementById("order-detail-dialog");
    const orderDetailCard = document.getElementById("order-detail-card");
    const orderArchivesDialog = document.getElementById(
        "order-archives-dialog",
    );
    const orderArchivesRows = document.getElementById("order-archives-rows");
    const reservationArchivesDialog = document.getElementById(
        "reservation-archives-dialog",
    );
    const reservationArchivesRows = document.getElementById(
        "reservation-archives-rows",
    );
    const inquiryArchivesDialog = document.getElementById(
        "inquiry-archives-dialog",
    );
    const inquiryArchivesRows = document.getElementById(
        "inquiry-archives-rows",
    );
    const reservationRows = document.querySelector(".reservations-table tbody");
    const tableReservationDetailDialog = document.getElementById(
        "table-reservation-detail-dialog",
    );
    const tableReservationsDialog = document.getElementById(
        "table-reservations-dialog",
    );
    const tableStatusDialog = document.getElementById("table-status-dialog");
    const tableReservationEditDialog = document.getElementById(
        "table-reservation-edit-dialog",
    );
    const tableReservationEditForm = document.getElementById(
        "table-reservation-edit-form",
    );
    const reservationCancelDialog = document.getElementById(
        "reservation-cancel-dialog",
    );
    const deleteDialog = document.getElementById("delete-confirm-dialog");
    const reportWeekInput = document.getElementById("report-week");
    let menuTypeSalesResizeObserver = null;

    function sundayWeekStart(value = new Date()) {
        const date =
            typeof value === "string"
                ? new Date(
                      ...value
                          .split("-")
                          .map((part, index) =>
                              index === 1 ? Number(part) - 1 : Number(part),
                          ),
                  )
                : new Date(
                      value.getFullYear(),
                      value.getMonth(),
                      value.getDate(),
                  );
        date.setDate(date.getDate() - date.getDay());
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    }

    function formatReportDate(value) {
        const [year, month, day] = value.split("-").map(Number);
        return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
            undefined,
            { month: "short", day: "numeric", timeZone: "UTC" },
        );
    }

    function formatReportMoney(value) {
        return `₱ ${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    function renderDailySalesChart(dailySales) {
        const chart = document.getElementById("sales-line-chart");
        if (!chart) return;
        const values = Array.isArray(dailySales) ? dailySales : [];
        if (values.length === 0) {
            chart.textContent =
                "No daily sales data is available for this week.";
            return;
        }

        const width = 960;
        const height = 380;
        const left = 88;
        const right = 28;
        const top = 54;
        const bottom = 310;
        const amounts = values.map((entry) => Number(entry.amount) || 0);
        const dataMin = Math.min(0, ...amounts);
        const dataMax = Math.max(0, ...amounts);
        const span = Math.max(dataMax - dataMin, 1);
        const min = dataMin - span * 0.08;
        const max = dataMax + span * 0.18;
        const xAt = (index) =>
            left +
            ((width - left - right) * index) / Math.max(values.length - 1, 1);
        const yAt = (amount) =>
            bottom - ((amount - min) / (max - min)) * (bottom - top);
        const polyline = values
            .map((entry, index) => `${xAt(index)},${yAt(amounts[index])}`)
            .join(" ");
        const grid = Array.from({ length: 5 }, (_, index) => {
            const y = top + ((bottom - top) * index) / 4;
            return `<line class="sales-line-grid" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}"/>`;
        }).join("");
        const points = values
            .map((entry, index) => {
                const x = xAt(index);
                const y = yAt(amounts[index]);
                const date = formatReportDate(entry.date);
                const exactValue = formatReportMoney(amounts[index]);
                const labelY = Math.max(y - 14, 22);
                const labelWidth = Math.max(exactValue.length * 9 + 14, 58);
                return `<g><title>${escapeHtml(date)}: ${escapeHtml(exactValue)}</title><circle class="sales-line-point" cx="${x}" cy="${y}" r="6"/><rect class="sales-line-value-bg" x="${x - labelWidth / 2}" y="${labelY - 19}" width="${labelWidth}" height="25" rx="6"/><text class="sales-line-value" x="${x}" y="${labelY}" text-anchor="middle">${escapeHtml(exactValue)}</text><text class="sales-line-axis" x="${x}" y="350" text-anchor="middle">${escapeHtml(date)}</text></g>`;
            })
            .join("");

        chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${grid}<line class="sales-line-grid" x1="${left}" y1="${bottom}" x2="${width - right}" y2="${bottom}"/><polyline class="sales-line-path" points="${polyline}"/>${points}</svg>`;
        chart.setAttribute(
            "aria-label",
            `Daily net sales from ${formatReportDate(values[0].date)} to ${formatReportDate(values[values.length - 1].date)}: ${values.map((entry, index) => `${formatReportDate(entry.date)} ${formatReportMoney(amounts[index])}`).join("; ")}.`,
        );
    }

    function renderReservationStatusChart(statusBreakdown) {
        const rowsContainer = document.getElementById(
            "reservation-status-rows",
        );
        const legendContainer = document.getElementById(
            "reservation-status-legend",
        );
        const chart = document.getElementById("reservation-status-chart");
        if (!rowsContainer || !legendContainer || !chart) return;

        const statuses = Array.isArray(statusBreakdown) ? statusBreakdown : [];
        const colors = [
            "#7b211d",
            "#bd7750",
            "#5e806e",
            "#d1a953",
            "#796b93",
            "#4e8191",
            "#ad6c8a",
            "#819340",
        ];
        const colorForType = (typeId) =>
            colors[
                (((Number(typeId) - 1) % colors.length) + colors.length) %
                    colors.length
            ];
        const maxTotal = Math.max(
            1,
            ...statuses.map((status) => Number(status.total) || 0),
        );
        const typesById = new Map();
        statuses.forEach((status) =>
            (status.tableTypes || []).forEach((type) =>
                typesById.set(Number(type.id), type.name),
            ),
        );

        rowsContainer.innerHTML = statuses
            .map((status) => {
                const total = Number(status.total) || 0;
                const barShare = (total / maxTotal) * 100;
                const segments = (status.tableTypes || [])
                    .map((type) => {
                        const count = Number(type.count) || 0;
                        if (count <= 0 || total <= 0) return "";
                        const color = colorForType(type.id);
                        return `<span class="reservation-status-segment" style="--segment-share:${(count / total) * 100}%;--segment-color:${color}" title="${escapeHtml(status.label)} · ${escapeHtml(type.name)}: ${count}"></span>`;
                    })
                    .join("");
                return `<div class="reservation-status-row"><span class="reservation-status-name">${escapeHtml(status.label)}</span><div class="reservation-status-line"><div class="reservation-status-track" style="--bar-share:${barShare}%">${segments}</div><strong class="reservation-status-total">${total.toLocaleString()}</strong></div></div>`;
            })
            .join("");

        const legend = [...typesById.entries()].sort(
            (left, right) => left[0] - right[0],
        );
        legendContainer.innerHTML = legend.length
            ? legend
                  .map(
                      ([id, name]) =>
                          `<span class="reservation-status-legend-item"><i style="--segment-color:${colorForType(id)}"></i>${escapeHtml(name)}</span>`,
                  )
                  .join("")
            : '<span class="reservation-status-empty">No reservations for this week.</span>';
        chart.setAttribute(
            "aria-label",
            `Reservations by status and table type: ${statuses.map((status) => `${status.label} ${status.total}; ${(status.tableTypes || []).map((type) => `${type.name} ${type.count}`).join(", ")}`).join("; ")}.`,
        );
    }

    function renderSalesSourceChart(report) {
        const pie = document.getElementById("sales-source-pie");
        const legend = document.getElementById("sales-source-legend");
        const totals = document.getElementById("sales-source-totals");
        const note = document.getElementById("sales-source-note");
        if (!pie || !legend || !totals || !note) return;

        const netSources = [
            {
                label: "Reservations",
                amount: Number(report.reservationSales) || 0,
                gross: Number(report.reservationPayments) || 0,
                color: "#d1a953",
            },
            {
                label: "Orders",
                amount: Number(report.orderSales) || 0,
                gross: Number(report.orderSales) || 0,
                color: "#7b211d",
            },
        ];
        const useGross =
            netSources.some((source) => source.amount < 0) ||
            netSources.reduce((sum, source) => sum + source.amount, 0) <= 0;
        const pieAmounts = netSources.map((source) =>
            useGross ? source.gross : source.amount,
        );
        const pieTotal = pieAmounts.reduce((sum, amount) => sum + amount, 0);
        const shares = pieAmounts.map((amount) =>
            pieTotal > 0 ? amount / pieTotal : 0,
        );
        const cx = 160;
        const cy = 110;
        const radius = 94;
        let angle = -90;
        const sectors = netSources
            .map((source, index) => {
                const share = shares[index];
                if (share <= 0) return "";
                let shape;
                if (share >= 0.999999) {
                    shape = `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${source.color}"/>`;
                } else {
                    const endAngle = angle + share * 360;
                    const startRadians = (angle * Math.PI) / 180;
                    const endRadians = (endAngle * Math.PI) / 180;
                    const x1 = cx + radius * Math.cos(startRadians);
                    const y1 = cy + radius * Math.sin(startRadians);
                    const x2 = cx + radius * Math.cos(endRadians);
                    const y2 = cy + radius * Math.sin(endRadians);
                    const largeArc = share > 0.5 ? 1 : 0;
                    shape = `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${source.color}"/>`;
                    angle = endAngle;
                }
                const label = `${(share * 100).toFixed(1)}%`;
                const labelAngle =
                    ((angle - (share >= 0.999999 ? 180 : (share * 360) / 2)) *
                        Math.PI) /
                    180;
                const labelX = cx + radius * 0.58 * Math.cos(labelAngle);
                const labelY = cy + radius * 0.58 * Math.sin(labelAngle) + 5;
                const labelClass =
                    index === 0
                        ? "sales-source-percent-reservations"
                        : "sales-source-percent-orders";
                const percentLabel =
                    share >= 0.08
                        ? `<text class="sales-source-percent ${labelClass}" x="${labelX}" y="${labelY}" text-anchor="middle">${label}</text>`
                        : "";
                return `${shape}${percentLabel}`;
            })
            .join("");

        pie.innerHTML = `<svg viewBox="0 0 320 220" aria-hidden="true">${pieTotal > 0 ? sectors : `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="#efe5d6"/>`}</svg>`;
        pie.setAttribute(
            "aria-label",
            `Sales distribution: Reservations ${(shares[0] * 100).toFixed(1)} percent, Orders ${(shares[1] * 100).toFixed(1)} percent${useGross ? ", based on gross payments before refunds" : ", based on net sales"}.`,
        );
        legend.innerHTML = netSources
            .map(
                (source, index) =>
                    `<span class="sales-source-legend-item"><i style="--source-color:${source.color}"></i><span>${source.label}</span><strong>${(shares[index] * 100).toFixed(1)}%</strong></span>`,
            )
            .join("");
        totals.innerHTML = netSources
            .map(
                (source) =>
                    `<div class="sales-source-total"><span>${source.label}</span><strong>${formatReportMoney(source.amount)}</strong></div>`,
            )
            .join("");
        note.textContent = useGross
            ? "Pie shares use gross payments; totals below include refunds."
            : "Pie shares and totals are net of refunds.";
    }

    function renderMenuTypeSalesChart(salesByMenuType) {
        const chart = document.getElementById("menu-type-sales-chart");
        const countTag = document.getElementById("menu-type-sales-count");
        if (!chart) return;
        const types = Array.isArray(salesByMenuType) ? salesByMenuType : [];
        if (menuTypeSalesResizeObserver) {
            menuTypeSalesResizeObserver.disconnect();
            menuTypeSalesResizeObserver = null;
        }
        if (countTag)
            countTag.textContent = `${types.length} menu type${types.length === 1 ? "" : "s"}`;
        if (types.length === 0) {
            chart.textContent = "No menu types are available.";
            return;
        }

        const maxSales = Math.max(
            ...types.map((type) => Number(type.totalSales) || 0),
            0,
        );
        const rows = types
            .map((type) => {
                const sales = Number(type.totalSales) || 0;
                const share = maxSales > 0 ? sales / maxSales : 0;
                return `<div class="menu-type-sales-row" data-share="${share}"><span class="menu-type-sales-name">${escapeHtml(type.name)}</span><div class="menu-type-sales-measure"><span class="menu-type-sales-track"><span class="menu-type-sales-fill"></span></span><strong class="menu-type-sales-value">${escapeHtml(formatReportMoney(sales))}</strong></div></div>`;
            })
            .join("");
        chart.innerHTML = `<div class="menu-type-sales-rows">${rows}</div>`;
        const positionBarsAndValues = () => {
            chart.querySelectorAll(".menu-type-sales-row").forEach((row) => {
                const measure = row.querySelector(".menu-type-sales-measure");
                const track = row.querySelector(".menu-type-sales-track");
                const fill = row.querySelector(".menu-type-sales-fill");
                const value = row.querySelector(".menu-type-sales-value");
                const availableWidth = Math.max(
                    0,
                    measure.clientWidth - value.offsetWidth - 10,
                );
                const barWidth =
                    availableWidth * (Number(row.dataset.share) || 0);
                track.style.width = `${availableWidth}px`;
                fill.style.width = `${barWidth}px`;
                value.style.left = `${Math.max(0, Math.min(barWidth + 8, measure.clientWidth - value.offsetWidth))}px`;
            });
        };
        if (typeof ResizeObserver !== "undefined") {
            menuTypeSalesResizeObserver = new ResizeObserver(
                positionBarsAndValues,
            );
            menuTypeSalesResizeObserver.observe(chart);
        }
        requestAnimationFrame(positionBarsAndValues);
        chart.setAttribute(
            "aria-label",
            `Food sales by menu type: ${types.map((type) => `${type.name} ${formatReportMoney(type.totalSales)}`).join("; ")}.`,
        );
    }

    function renderTopDishes(dishes) {
        const list = document.getElementById("top-dish-list");
        if (!list) return;
        const topDishes = Array.isArray(dishes) ? dishes : [];
        list.innerHTML = topDishes.length
            ? topDishes
                  .map(
                      (dish) =>
                          `<li><div><strong>${escapeHtml(dish.name)}</strong><b>${escapeHtml(formatReportMoney(dish.revenue))}</b></div><small><span>${escapeHtml(dish.menuType)}</span><span>${Number(dish.quantitySold).toLocaleString()} sold</span></small></li>`,
                  )
                  .join("")
            : '<li class="top-dishes-empty">No paid dish sales for this week.</li>';
    }

    function renderReportChanges(currentReport, previousWeek) {
        const metrics = [
            ["totalSales", "money"],
            ["dailyAverage", "money"],
            ["totalReservations", "reservations"],
            ["totalDishes", "dishes"],
        ];
        metrics.forEach(([metric, unit]) => {
            const indicator = document.querySelector(
                `[data-report-change="${metric}"]`,
            );
            const percentage = document.querySelector(
                `[data-report-percentage="${metric}"]`,
            );
            if (!indicator) return;
            const current = Number(currentReport[metric]) || 0;
            const previous = Number(previousWeek?.[metric]) || 0;
            indicator.classList.remove(
                "is-increase",
                "is-decrease",
                "is-steady",
            );
            if (percentage) {
                percentage.classList.remove(
                    "is-increase",
                    "is-decrease",
                    "is-steady",
                );
                if (previous === 0 && current !== 0) {
                    const isIncrease = current > 0;
                    percentage.textContent = `${isIncrease ? "↑" : "↓"} New`;
                    percentage.classList.add(
                        isIncrease ? "is-increase" : "is-decrease",
                    );
                    percentage.setAttribute(
                        "aria-label",
                        `New ${isIncrease ? "increase" : "decrease"} compared with the previous week`,
                    );
                } else {
                    const percentChange =
                        previous === 0
                            ? 0
                            : ((current - previous) / Math.abs(previous)) * 100;
                    const roundedPercent =
                        Math.round(Math.abs(percentChange) * 10) / 10;
                    const formattedPercent = roundedPercent.toLocaleString(
                        undefined,
                        {
                            minimumFractionDigits:
                                roundedPercent % 1 === 0 ? 0 : 1,
                            maximumFractionDigits: 1,
                        },
                    );
                    if (percentChange > 0) {
                        percentage.textContent = `↑ ${formattedPercent}%`;
                        percentage.classList.add("is-increase");
                        percentage.setAttribute(
                            "aria-label",
                            `Increased ${formattedPercent}% from the previous week`,
                        );
                    } else if (percentChange < 0) {
                        percentage.textContent = `↓ ${formattedPercent}%`;
                        percentage.classList.add("is-decrease");
                        percentage.setAttribute(
                            "aria-label",
                            `Decreased ${formattedPercent}% from the previous week`,
                        );
                    } else {
                        percentage.textContent = "• 0%";
                        percentage.classList.add("is-steady");
                        percentage.setAttribute(
                            "aria-label",
                            "No percentage change from the previous week",
                        );
                    }
                }
            }
            const difference = current - previous;
            const formatDifference = (value) => {
                if (unit === "money") return formatReportMoney(Math.abs(value));
                const label =
                    unit === "reservations"
                        ? Math.abs(value) === 1
                            ? "reservation"
                            : "reservations"
                        : Math.abs(value) === 1
                          ? "dish"
                          : "dishes";
                return `${Math.abs(value).toLocaleString()} ${label}`;
            };
            if (difference > 0) {
                const amount = formatDifference(difference);
                indicator.textContent = `+${amount} than last week`;
                indicator.classList.add("is-increase");
                indicator.setAttribute(
                    "aria-label",
                    `Increased by ${amount} than last week`,
                );
            } else if (difference < 0) {
                const amount = formatDifference(difference);
                indicator.textContent = `-${amount} than last week`;
                indicator.classList.add("is-decrease");
                indicator.setAttribute(
                    "aria-label",
                    `Decreased by ${amount} than last week`,
                );
            } else {
                indicator.textContent = "No change than last week";
                indicator.classList.add("is-steady");
                indicator.setAttribute(
                    "aria-label",
                    "No change from the previous week",
                );
            }
        });
    }

    async function loadWeeklyReport() {
        if (!reportWeekInput) return;
        const week = reportWeekInput.value || sundayWeekStart();
        document.querySelectorAll("[data-report-range]").forEach((element) => {
            element.textContent = "Loading selected week…";
        });
        try {
            const response = await fetch(
                `reports.php?start=${encodeURIComponent(week)}`,
                { headers: { Accept: "application/json" } },
            );
            const report = await response.json();
            if (!response.ok || !report.success)
                throw new Error(
                    report.error || "Report data could not be loaded.",
                );
            const startYear = report.startDate.slice(0, 4);
            const endYear = report.endDate.slice(0, 4);
            const range =
                startYear === endYear
                    ? `${formatReportDate(report.startDate)}–${formatReportDate(report.endDate)}, ${endYear}`
                    : `${formatReportDate(report.startDate)}, ${startYear}–${formatReportDate(report.endDate)}, ${endYear}`;
            document.getElementById("daily-sales-range").textContent = range;
            renderDailySalesChart(report.dailySales);
            renderMenuTypeSalesChart(report.salesByMenuType);
            renderTopDishes(report.topDishes);
            renderReservationStatusChart(report.reservationStatusBreakdown);
            renderSalesSourceChart(report);
            document.getElementById("report-total-sales").textContent =
                formatReportMoney(report.totalSales);
            document.getElementById("report-daily-average").textContent =
                formatReportMoney(report.dailyAverage);
            document.getElementById("report-total-reservations").textContent =
                Number(report.totalReservations).toLocaleString();
            document.getElementById("report-total-dishes").textContent = Number(
                report.totalDishes,
            ).toLocaleString();
            renderReportChanges(report, report.previousWeek);
            document.getElementById("report-reservation-count").textContent = (
                Number(report.totalReservations) > 0
                    ? Number(report.totalGuests) /
                      Number(report.totalReservations)
                    : 0
            ).toFixed(2);
            document.getElementById("report-guest-count").textContent = Number(
                report.totalGuests,
            ).toLocaleString();
            const averageFormat = {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            };
            document.getElementById("report-average-reservations").textContent =
                Number(report.averageDailyReservations).toLocaleString(
                    undefined,
                    averageFormat,
                );
            document.getElementById("report-average-guests").textContent =
                Number(report.averageDailyGuests).toLocaleString(
                    undefined,
                    averageFormat,
                );
            document.getElementById("report-average-dishes").textContent =
                Number(report.averageDailyDishes).toLocaleString(
                    undefined,
                    averageFormat,
                );
            document.getElementById(
                "report-average-unique-dishes",
            ).textContent = Number(
                report.averageDailyUniqueDishes,
            ).toLocaleString(undefined, averageFormat);
            document.getElementById("report-dishes-per-guest").textContent =
                Number(report.dishesPerGuest).toLocaleString(
                    undefined,
                    averageFormat,
                );
            document.getElementById(
                "report-dishes-per-reservation",
            ).textContent = Number(report.dishesPerReservation).toLocaleString(
                undefined,
                averageFormat,
            );
            document
                .querySelectorAll("[data-report-range]")
                .forEach((element) => {
                    element.textContent = range;
                });
            const dateRange = document.querySelector(".report-date-range");
            if (dateRange)
                dateRange.setAttribute(
                    "aria-label",
                    `Report date range: ${range}`,
                );
        } catch (error) {
            [
                "report-total-sales",
                "report-daily-average",
                "report-total-reservations",
                "report-total-dishes",
                "report-reservation-count",
                "report-guest-count",
                "report-average-reservations",
                "report-average-guests",
                "report-average-dishes",
                "report-average-unique-dishes",
                "report-dishes-per-guest",
                "report-dishes-per-reservation",
            ].forEach((id) => {
                const element = document.getElementById(id);
                if (element) element.textContent = "Unavailable";
            });
            document
                .querySelectorAll("[data-report-change]")
                .forEach((indicator) => {
                    indicator.textContent = "—";
                    indicator.classList.remove(
                        "is-increase",
                        "is-decrease",
                        "is-steady",
                    );
                    indicator.setAttribute(
                        "aria-label",
                        "Week-over-week change unavailable",
                    );
                });
            document
                .querySelectorAll("[data-report-percentage]")
                .forEach((indicator) => {
                    indicator.textContent = "—";
                    indicator.classList.remove(
                        "is-increase",
                        "is-decrease",
                        "is-steady",
                    );
                    indicator.setAttribute(
                        "aria-label",
                        "Week-over-week percentage unavailable",
                    );
                });
            document
                .querySelectorAll("[data-report-range]")
                .forEach((element) => {
                    element.textContent = error.message;
                });
            const chart = document.getElementById("sales-line-chart");
            if (chart) chart.textContent = error.message;
            const reservationChart = document.getElementById(
                "reservation-status-rows",
            );
            if (reservationChart) reservationChart.textContent = error.message;
            const salesSourcePanel =
                document.getElementById("sales-source-panel");
            if (salesSourcePanel) salesSourcePanel.textContent = error.message;
            const menuTypeChart = document.getElementById(
                "menu-type-sales-chart",
            );
            if (menuTypeChart) menuTypeChart.textContent = error.message;
            const topDishList = document.getElementById("top-dish-list");
            if (topDishList) topDishList.textContent = error.message;
        }
    }
    if (reportWeekInput) {
        reportWeekInput.value = sundayWeekStart();
        reportWeekInput.addEventListener("change", () => {
            reportWeekInput.value = sundayWeekStart(reportWeekInput.value);
            void loadWeeklyReport();
        });
        void loadWeeklyReport();
    }

    let recordsCsrfToken = "";

    async function recordsRequest(payload) {
        const isFormData = payload instanceof FormData;
        const response = await fetch("records.php", {
            method: payload ? "POST" : "GET",
            headers: payload
                ? {
                      ...(isFormData
                          ? {}
                          : { "Content-Type": "application/json" }),
                      Accept: "application/json",
                      "X-CSRF-Token": recordsCsrfToken,
                  }
                : { Accept: "application/json" },
            body: payload
                ? isFormData
                    ? payload
                    : JSON.stringify(payload)
                : undefined,
        });
        const result = await response.json();
        if (result.csrfToken) recordsCsrfToken = result.csrfToken;
        if (!response.ok || !result.success)
            throw new Error(result.error || "The records could not be loaded.");
        return result;
    }

    function setTableTypeOptions(selectedId) {
        typeInput.innerHTML = tableTypes
            .map(
                (type) =>
                    `<option value="${type.id}">${escapeHtml(type.name)}</option>`,
            )
            .join("");
        if (selectedId !== undefined) typeInput.value = String(selectedId);
        typeInput.dispatchEvent(new Event("change"));
        const currentFilter = tableFilterType.value || activeTableFilters.type;
        tableFilterType.innerHTML =
            '<option value="all">Room type: All</option>' +
            tableTypes
                .map(
                    (type) =>
                        `<option value="${escapeHtml(type.name)}">${escapeHtml(type.name)}</option>`,
                )
                .join("");
        tableFilterType.value = tableTypes.some(
            (type) => type.name === currentFilter,
        )
            ? currentFilter
            : "all";
    }

    function setMenuTypeOptions(selectedId) {
        const select = document.getElementById("menu-category");
        select.innerHTML = menuTypes
            .map(
                (type) =>
                    `<option value="${type.id}">${escapeHtml(type.name)}</option>`,
            )
            .join("");
        if (selectedId !== undefined) select.value = String(selectedId);
    }

    function normalizedMenuPhotoKey(name) {
        return String(name || "")
            .trim()
            .toLocaleLowerCase();
    }

    function setMenuPhotoPreview(source) {
        activeMenuPhotoPreview = source || "";
        menuPhotoPreviewImage.src = activeMenuPhotoPreview;
        menuPhotoPreviewImage.hidden = !activeMenuPhotoPreview;
        menuPhotoPlaceholder.hidden = Boolean(activeMenuPhotoPreview);
        menuPhotoRemoveButton.hidden = !activeMenuPhotoPreview;
        menuPhotoChooseButton.textContent = editingMenuId
            ? "Change photo"
            : "Add photo";
    }

    function dishPhotoSource(item) {
        const key = normalizedMenuPhotoKey(item.name);
        if (menuPhotoOverrides.has(key))
            return menuPhotoOverrides.get(key) || "";
        return item.itemImage
            ? `../assets/menu-items/${encodeURIComponent(item.itemImage)}`
            : "";
    }

    function syncMockActionControls() {
        // Keep the form buttons available; table submissions still require records
        // loaded from the database before a write can be made.
        document.getElementById("add-table-button").disabled = false;
        // Keep menu dialogs available in preview mode; the save handler still
        // prevents writes when the list is backed by fallback records.
        document.getElementById("add-menu-item-button").disabled = false;
        // Staff account forms remain openable in the frontend preview, even when
        // the records endpoint is unavailable. The save handler still blocks writes.
        document.getElementById("add-staff-button").disabled = false;
        rows?.querySelectorAll("[data-edit]").forEach((button) => {
            button.disabled = false;
        });
        // Keep Delete clickable in preview mode so the confirmation is still shown;
        // confirmDelete will avoid sending a write when only fallback rows are loaded.
        rows?.querySelectorAll("[data-delete]").forEach((button) => {
            button.disabled = false;
        });
        rows?.querySelectorAll("[data-table-archive]").forEach((button) => {
            button.disabled = false;
        });
        menuRows?.querySelectorAll("[data-menu-edit]").forEach((button) => {
            button.disabled = false;
        });
        menuRows?.querySelectorAll("[data-menu-archive]").forEach((button) => {
            button.disabled = false;
        });
        staffRows?.querySelectorAll("[data-staff-edit]").forEach((button) => {
            button.disabled = false;
        });
        staffRows
            ?.querySelectorAll("[data-staff-archive]")
            .forEach((button) => {
                button.disabled = false;
            });
    }

    async function loadManagerRecords() {
        try {
            const result = await recordsRequest();
            reservationEditDateWindow = result.reservationEditWindow || {
                min: "",
                max: "",
            };
            const customerAccounts = Array.isArray(result.customerAccounts)
                ? result.customerAccounts
                : [];
            renderReservations(
                Array.isArray(result.reservations) ? result.reservations : [],
            );
            inquiries = Array.isArray(result.inquiries) ? result.inquiries : [];
            customers = customerAccounts.map((customer) => ({
                id: customer.id,
                archiveId: Number(customer.archiveId),
                username: customer.username || "",
                name: customer.name || "",
                email: customer.email || "",
                phone: customer.phone || "",
                status: customer.status || "Active",
                logs: Array.isArray(customer.logs) ? customer.logs : [],
            }));
            reservationCustomerNames = new Map(
                customerAccounts.map((customer) => [
                    String(customer.id).replace(/^CUST-/, ""),
                    customer.name,
                ]),
            );
            reservationCustomerProfiles = new Map(
                customerAccounts.map((customer) => [
                    String(customer.id).replace(/^CUST-/, ""),
                    {
                        name: customer.name,
                        email: customer.email || "",
                        phone: customer.phone || "",
                    },
                ]),
            );
            renderOrders();
            usingMockTables = !Array.isArray(result.tables);
            usingMockMenu = !Array.isArray(result.menuItems);
            usingMockStaff = !Array.isArray(result.staffAccounts);
            tables = Array.isArray(result.tables) ? result.tables : [];
            updateReservationTableOptions(tables);
            tableTypes = Array.isArray(result.tableTypes)
                ? result.tableTypes
                : [];
            menuTypes =
                Array.isArray(result.menuTypes) && result.menuTypes.length
                    ? result.menuTypes
                    : mockRecords.menuTypes.map((item) => ({ ...item }));
            menuItems = usingMockMenu
                ? mockRecords.menuItems.map((item) => ({ ...item }))
                : result.menuItems;
            staffAccounts = usingMockStaff
                ? mockRecords.staffAccounts.map((item) => ({
                      ...item,
                      phone: item.phone || "—",
                  }))
                : result.staffAccounts.map((item) => ({
                      ...item,
                      phone: item.phone || "—",
                  }));
            setTableTypeOptions(tableTypes[0]?.id);
            setMenuTypeOptions(menuTypes[0]?.id);
            render();
            renderMenu();
            renderStaff();
            renderCustomers();
            syncMockActionControls();
        } catch (error) {
            customers = [];
            reservationEditDateWindow = { min: "", max: "" };
            renderReservations([]);
            reservationCustomerNames = new Map();
            reservationCustomerProfiles = new Map();
            renderOrders();
            usingMockTables = usingMockMenu = usingMockStaff = true;
            tables = [];
            updateReservationTableOptions(tables);
            tableTypes = [];
            menuTypes = mockRecords.menuTypes.map((item) => ({ ...item }));
            menuItems = mockRecords.menuItems.map((item) => ({ ...item }));
            staffAccounts = mockRecords.staffAccounts.map((item) => ({
                ...item,
                phone: item.phone || "—",
            }));
            setTableTypeOptions(tableTypes[0]?.id);
            setMenuTypeOptions(menuTypes[0]?.id);
            render();
            renderMenu();
            renderStaff();
            renderCustomers();
            syncMockActionControls();
        }
    }

    function requestDelete(type, id, label) {
        pendingDelete = { type, id };
        const permanent =
            type === "table" ||
            type === "menuDelete" ||
            type === "customerDelete";
        document.getElementById("delete-confirm-title").textContent =
            type === "menuDelete"
                ? "Delete this dish?"
                : type === "customerDelete"
                  ? "Delete this customer?"
                  : permanent
                    ? "Delete this table?"
                    : type === "order"
                      ? "Archive this order?"
                      : type === "inquiryArchive"
                        ? "Archive this inquiry?"
                        : type === "tableArchive"
                          ? "Archive this room or table?"
                          : type === "reservationArchive"
                            ? "Archive this reservation?"
                            : "Archive this account or item?";
        document.getElementById("delete-confirm-message").textContent =
            type === "table" || type === "tableArchive"
                ? `${label} can only be removed when it has no ongoing reservations. Any confirmed reservations will be cancelled and their remaining payments refunded.`
                : permanent
                ? type === "menuDelete" || type === "customerDelete"
                    ? `Permanently delete ${label}? This cannot be undone.`
                    : `${label} will be permanently deleted. Tables with reservation history cannot be deleted.`
                : `${label} will be moved to Archives and hidden from the active list. You can restore it later.`;
        document.getElementById("confirm-delete-button").textContent = permanent
            ? "Delete"
            : "Archive";
        deleteDialog.showModal();
    }

    async function confirmDelete() {
        if (!pendingDelete) return;
        const { type, id } = pendingDelete;
        if (type === "reservationArchive") {
            const source = id?.__tableReservationSource;
            if (source?.occupantRef && source.tableRef) {
                source.tableRef.occupants = (
                    source.tableRef.occupants || []
                ).filter((person) => person !== source.occupantRef);
            }
            pendingDelete = null;
            reservationArchiveReturnToDetails = false;
            deleteDialog.close();
            archiveReservationRow(id);
            return;
        }
        if (type === "order") {
            const order = orders.find((item) => item.id === id);
            if (order) {
                archivedOrders.push(order);
                orders = orders.filter((item) => item.id !== id);
            }
            pendingDelete = null;
            deleteDialog.close();
            renderOrders();
            renderOrderArchives();
            return;
        }
        if (type === "customers") {
            const button = document.getElementById("confirm-delete-button");
            button.disabled = true;
            try {
                await recordsRequest({
                    action: "archive",
                    kind: "customers",
                    id: Number(id),
                });
                pendingDelete = null;
                deleteDialog.close();
                await loadManagerRecords();
                if (archiveDialog?.open && activeArchiveKind === "customers")
                    await loadArchives("customers");
            } catch (error) {
                document.getElementById("delete-confirm-message").textContent =
                    error.message;
            } finally {
                button.disabled = false;
            }
            return;
        }
        if (type === "customerDelete") {
            customers = customers.filter(
                (item) => Number(item.archiveId) !== Number(id),
            );
            pendingDelete = null;
            deleteDialog.close();
            renderCustomers();
            return;
        }
        if (type === "inquiryArchive") {
            const inquiry = inquiries.find((item) => item.id === id);
            if (!inquiry) return;
            const button = document.getElementById("confirm-delete-button");
            button.disabled = true;
            try {
                await recordsRequest({
                    action: "archive",
                    kind: "inquiries",
                    id: Number(inquiry.recordId),
                });
                pendingDelete = null;
                deleteDialog.close();
                await loadManagerRecords();
                if (inquiryArchivesDialog.open) await renderInquiryArchives();
            } catch (error) {
                document.getElementById("delete-confirm-message").textContent =
                    error.message;
            } finally {
                button.disabled = false;
            }
            return;
        }
        if (type === "menu") {
            const button = document.getElementById("confirm-delete-button");
            button.disabled = true;
            try {
                await recordsRequest({
                    action: "archive",
                    kind: "menu",
                    id: Number(id),
                });
                pendingDelete = null;
                deleteDialog.close();
                await loadManagerRecords();
                if (archiveDialog?.open && activeArchiveKind === "menu")
                    await loadArchives("menu");
            } catch (error) {
                document.getElementById("delete-confirm-message").textContent =
                    error.message;
            } finally {
                button.disabled = false;
            }
            return;
        }
        if (type === "menuDelete") {
            menuItems = menuItems.filter(
                (entry) => Number(entry.id) !== Number(id),
            );
            pendingDelete = null;
            deleteDialog.close();
            renderMenu();
            return;
        }
        if (type === "staff") {
            const button = document.getElementById("confirm-delete-button");
            button.disabled = true;
            try {
                const result = await recordsRequest({
                    action: "archive",
                    kind: "staff",
                    id: Number(id),
                });
                pendingDelete = null;
                deleteDialog.close();
                await loadManagerRecords();
                if (archiveDialog?.open && activeArchiveKind === "staff")
                    await loadArchives("staff");
                if (result.emailWarning)
                    window.alert(
                        "The account was archived, but the notification email could not be sent. Check the server error log.",
                    );
            } catch (error) {
                document.getElementById("delete-confirm-message").textContent =
                    error.message;
            } finally {
                button.disabled = false;
            }
            return;
        }
        if (type === "tableArchive") {
            const button = document.getElementById("confirm-delete-button");
            button.disabled = true;
            try {
                const result = await recordsRequest({
                    action: "archive",
                    kind: "table",
                    id: Number(id),
                });
                pendingDelete = null;
                deleteDialog.close();
                await loadManagerRecords();
                if (archiveDialog?.open && activeArchiveKind === "tables")
                    await loadArchives("tables");
                if (result.cancelledReservations > 0 || result.emailWarning)
                    window.alert(
                        `${result.cancelledReservations} confirmed ${result.cancelledReservations === 1 ? "reservation was" : "reservations were"} cancelled. Refunds recorded: ₱${Number(result.refundTotal || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.${result.emailWarning ? " A customer notification email could not be sent." : ""}`,
                    );
            } catch (error) {
                document.getElementById("delete-confirm-message").textContent =
                    error.message;
            } finally {
                button.disabled = false;
            }
            return;
        }
        if (type === "table" && usingMockTables) {
            document.getElementById("delete-confirm-message").textContent =
                "This room or table could not be updated. Please try again.";
            return;
        }
        if (type === "table") {
            const button = document.getElementById("confirm-delete-button");
            button.disabled = true;
            try {
                const result = await recordsRequest({
                    action: "delete",
                    kind: type,
                    id: Number(id),
                });
                pendingDelete = null;
                deleteDialog.close();
                await loadManagerRecords();
                if (result.cancelledReservations > 0 || result.emailWarning)
                    window.alert(
                        `${result.cancelledReservations} confirmed ${result.cancelledReservations === 1 ? "reservation was" : "reservations were"} cancelled. Refunds recorded: ₱${Number(result.refundTotal || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.${result.emailWarning ? " A customer notification email could not be sent." : ""}`,
                    );
            } catch (error) {
                document.getElementById("delete-confirm-message").textContent =
                    error.message;
            } finally {
                button.disabled = false;
            }
            return;
        }
        pendingDelete = null;
        deleteDialog.close();
    }

    const archiveDialog = document.getElementById("archives-dialog");
    const archiveHead = document.getElementById("archives-table-head");
    const archiveRows = document.getElementById("archives-table-rows");
    const archiveEmpty = document.getElementById("archives-empty");
    const archiveFilterForm = document.getElementById("archives-filter-form");
    const archiveFilterSelect = document.getElementById(
        "archives-filter-select",
    );
    let activeArchiveItems = [];
    let activeArchiveSearch = "";
    let activeArchiveFilter = "all";

    function renderArchiveRows() {
        const kind = activeArchiveKind;
        const query = activeArchiveSearch.trim().toLocaleLowerCase();
        let filteredItems = activeArchiveItems.filter((item) => {
            const searchableText = Object.values(item)
                .map((value) => String(value ?? ""))
                .join(" ")
                .toLocaleLowerCase();
            const matchesSearch = !query || searchableText.includes(query);
            const filterValue =
                kind === "menu"
                    ? item.category
                    : kind === "staff"
                      ? item.role
                      : kind === "tables"
                        ? item.type
                        : "all";
            const matchesFilter =
                kind === "customers" ||
                activeArchiveFilter === "all" ||
                filterValue === activeArchiveFilter;
            return matchesSearch && matchesFilter;
        });
        if (kind === "customers") {
            const sort = activeArchiveFilter || "id-asc";
            filteredItems.sort((a, b) =>
                sort === "name-asc"
                    ? a.name.localeCompare(b.name)
                    : sort === "name-desc"
                      ? b.name.localeCompare(a.name)
                      : Number(a.id) - Number(b.id),
            );
        } else if (kind === "tables") {
            filteredItems.sort((a, b) =>
                String(a.code).localeCompare(String(b.code), undefined, {
                    numeric: true,
                }),
            );
        } else {
            filteredItems.sort((a, b) => Number(a.id) - Number(b.id));
        }

        const rowsMarkup = filteredItems
            .map((item) => {
                const id = kind === "staff" ? String(item.id) : Number(item.id);
                const restore = `<button class="unarchive-button" type="button" data-unarchive="${escapeHtml(id)}" data-unarchive-kind="${kind}">Unarchive</button>`;
                if (kind === "menu")
                    return `<tr><td>${escapeHtml(id)}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.description)}</td><td>${escapeHtml(item.category)}</td><td>${Number(item.prepMinutes)} min</td><td>₱${Number(item.price).toLocaleString("en-PH", { minimumFractionDigits: 2 })}</td><td>${restore}</td></tr>`;
                if (kind === "staff") {
                    return `<tr><td>${escapeHtml(item.fullname)}</td><td>${escapeHtml(item.email)}</td><td>${escapeHtml(item.role)}</td><td><span class="staff-status inactive">${escapeHtml(item.status || "Inactive")}</span></td><td>${restore}</td></tr>`;
                }
                if (kind === "tables")
                    return `<tr><td>${escapeHtml(item.code)}</td><td>${escapeHtml(item.type)}</td><td>${Number(item.min)}–${Number(item.max)} persons</td><td>${escapeHtml(item.status)}</td><td>${restore}</td></tr>`;
                return `<tr><td>${escapeHtml("CUST-" + item.customerId)}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.email)}</td><td>${escapeHtml(item.phone)}</td><td>${escapeHtml(item.username)}</td><td>${restore}</td></tr>`;
            })
            .join("");
        archiveRows.innerHTML =
            rowsMarkup ||
            (kind === "tables"
                ? `<tr class="tables-archives-empty"><td colspan="5"><div><h3>${activeArchiveItems.length ? "No matching rooms or tables" : "No archived rooms or tables yet"}</h3><p>${activeArchiveItems.length ? "Try another search or room type." : "Rooms and tables you archive will appear here."}</p></div></td></tr>`
                : `<tr><td class="archives-no-results" colspan="${archiveHead.querySelectorAll("th").length}">No archived records match these filters.</td></tr>`);
        const countLabel =
            kind === "menu"
                ? `${filteredItems.length} archived ${filteredItems.length === 1 ? "dish" : "dishes"}`
                : kind === "tables"
                  ? `${filteredItems.length} archived ${filteredItems.length === 1 ? "room / table" : "rooms / tables"}`
                  : `${filteredItems.length} archived ${filteredItems.length === 1 ? "account" : "accounts"}`;
        const tablesArchivesCount = document.getElementById(
            "tables-archives-count",
        );
        const generalArchivesCount = document.getElementById("archives-count");
        generalArchivesCount.hidden = kind === "tables";
        tablesArchivesCount.hidden = kind !== "tables";
        if (kind === "tables") tablesArchivesCount.textContent = countLabel;
        if (kind === "staff") {
            const managers = filteredItems.filter(
                (item) => String(item.role).toLowerCase() === "manager",
            ).length;
            generalArchivesCount.textContent = `${countLabel} · ${managers} ${managers === 1 ? "manager" : "managers"}`;
        } else if (kind !== "tables") {
            generalArchivesCount.textContent = countLabel;
        }
        archiveRows.querySelectorAll("[data-unarchive]").forEach((button) =>
            button.addEventListener("click", async () => {
                button.disabled = true;
                try {
                    if (button.dataset.unarchiveKind === "customers") {
                        await recordsRequest({
                            action: "restore",
                            kind: "customers",
                            id: Number(button.dataset.unarchive),
                        });
                        await loadManagerRecords();
                    } else {
                        const kind = button.dataset.unarchiveKind;
                        const id = String(button.dataset.unarchive);
                        const result = await recordsRequest({
                            action: "restore",
                            kind: kind === "tables" ? "table" : kind,
                            id: Number(id),
                        });
                        await loadManagerRecords();
                        await loadArchives(activeArchiveKind);
                        if (kind === "staff" && result.emailWarning)
                            window.alert(
                                "The account was restored, but the notification email could not be sent. Check the server error log.",
                            );
                        return;
                        const localItem = frontendArchivedRecords[kind].find(
                            (item) => String(item.id) === id,
                        );
                        const item =
                            localItem ||
                            activeArchiveItems.find(
                                (entry) => String(entry.id) === id,
                            );
                        if (item) {
                            frontendArchivedRecords[kind] =
                                frontendArchivedRecords[kind].filter(
                                    (entry) => String(entry.id) !== id,
                                );
                            frontendRestoredIds[kind].add(id);
                            const restoredItem = { ...item };
                            delete restoredItem.frontendOnly;
                            if (kind === "menu") {
                                restoredItem.categoryId = Number(
                                    restoredItem.categoryId ||
                                        menuTypes.find(
                                            (type) =>
                                                type.name ===
                                                restoredItem.category,
                                        )?.id ||
                                        0,
                                );
                                restoredItem.isAvailable =
                                    restoredItem.isAvailable !== false;
                            } else if (kind === "staff") {
                                restoredItem.status =
                                    restoredItem.status || "Inactive";
                                restoredItem.phone = restoredItem.phone || "—";
                            } else if (kind === "tables") {
                                restoredItem.occupants =
                                    restoredItem.occupants || [];
                            }
                            if (
                                kind === "menu" &&
                                !menuItems.some(
                                    (entry) => String(entry.id) === id,
                                )
                            ) {
                                menuItems.push(restoredItem);
                                renderMenu();
                            } else if (
                                kind === "staff" &&
                                !staffAccounts.some(
                                    (entry) => String(entry.id) === id,
                                )
                            ) {
                                staffAccounts.push(restoredItem);
                                renderStaff();
                            } else if (
                                kind === "tables" &&
                                !tables.some((entry) => String(entry.id) === id)
                            ) {
                                tables.push(restoredItem);
                                render();
                            }
                        }
                    }
                    await loadArchives(activeArchiveKind);
                } catch (error) {
                    button.disabled = false;
                    document.getElementById("archives-count").textContent =
                        error.message;
                }
            }),
        );
    }

    async function loadArchives(kind = activeArchiveKind) {
        activeArchiveKind = kind;
        const titles = {
            menu: [
                "Archived dishes",
                "Review archived dishes and restore them to the menu when needed.",
            ],
            staff: [
                "Archived Accounts",
                "Review archived staff and manager accounts. Restore accounts when needed.",
            ],
            tables: [
                "Room and table archives",
                "Review archived rooms and tables, and restore them when needed.",
            ],
            customers: [
                "Archived customer accounts",
                "Review archived customer accounts and restore them when needed.",
            ],
        };
        archiveDialog.classList.toggle("tables-archives", kind === "tables");
        document.getElementById("archives-title").textContent = titles[kind][0];
        document.getElementById("archives-description").textContent =
            titles[kind][1];
        const archiveSearch = document.getElementById("archives-search");
        archiveSearch.value = "";
        archiveSearch.placeholder =
            kind === "menu"
                ? "Search archived dishes..."
                : kind === "staff"
                  ? "Search account ID, name, or email"
                  : kind === "tables"
                    ? "Search room or table code..."
                    : "Search archived customers...";
        archiveFilterForm.classList.toggle(
            "staff-archives-filter",
            kind === "staff",
        );
        archiveFilterForm.hidden = kind === "tables";
        document.getElementById("archives-filter-button").hidden =
            kind === "staff";
        activeArchiveSearch = "";
        activeArchiveFilter = kind === "customers" ? "id-asc" : "all";
        archiveHead.innerHTML = "";
        archiveRows.innerHTML =
            '<tr><td colspan="8">Loading archives…</td></tr>';
        document.getElementById("archives-count").textContent = "";
        archiveEmpty.hidden = true;
        try {
            let data;
            if (kind === "customers") {
                const response = await fetch(
                    `records.php?archives=${encodeURIComponent(kind)}`,
                    { headers: { Accept: "application/json" } },
                );
                data = await response.json();
                if (!response.ok || !data.success)
                    throw new Error(
                        data.error || "Archives could not be loaded.",
                    );
            } else if (kind === "tables") {
                const response = await fetch(
                    `records.php?archives=${encodeURIComponent(kind)}`,
                    { headers: { Accept: "application/json" } },
                );
                data = await response.json();
                if (!response.ok || !data.success)
                    throw new Error(
                        data.error || "Archives could not be loaded.",
                    );
            } else {
                try {
                    const response = await fetch(
                        `records.php?archives=${encodeURIComponent(kind)}`,
                        { headers: { Accept: "application/json" } },
                    );
                    data = await response.json();
                    if (!response.ok || !data.success)
                        throw new Error(
                            data.error || "Archives could not be loaded.",
                        );
                } catch (error) {
                    if (!frontendArchivedRecords[kind].length) throw error;
                    data = { success: true, items: [] };
                }
            }
            const headers = {
                menu: [
                    "ID",
                    "Dish",
                    "Description",
                    "Category",
                    "Prep Time",
                    "Price",
                    "",
                ],
                staff: ["Full Name", "Email", "Role", "Status", "Actions"],
                tables: ["Code", "Type", "Capacity", "Status", "Action"],
                customers: [
                    "Account ID",
                    "Customer",
                    "Email",
                    "Phone Number",
                    "Username",
                    "",
                ],
            }[kind];
            archiveHead.innerHTML = `<tr>${headers.map((label) => `<th>${escapeHtml(label)}</th>`).join("")}</tr>`;
            if (kind === "menu" || kind === "staff") {
                const localIds = new Set(
                    frontendArchivedRecords[kind].map((item) =>
                        String(item.id),
                    ),
                );
                activeArchiveItems = [
                    ...data.items.filter(
                        (item) =>
                            !frontendRestoredIds[kind].has(String(item.id)) &&
                            !localIds.has(String(item.id)),
                    ),
                    ...frontendArchivedRecords[kind],
                ];
            } else if (kind === "tables") {
                const localIds = new Set(
                    frontendArchivedRecords.tables.map((item) =>
                        String(item.id),
                    ),
                );
                activeArchiveItems = [
                    ...data.items.filter(
                        (item) => !localIds.has(String(item.id)),
                    ),
                    ...frontendArchivedRecords.tables,
                ];
            } else {
                activeArchiveItems = data.items;
            }
            const filterLabel =
                kind === "menu"
                    ? "Category: All"
                    : kind === "staff"
                      ? "All roles"
                      : kind === "tables"
                        ? "Type: All"
                        : "Sort by: Account ID";
            const options =
                kind === "menu"
                    ? Array.from(
                          new Set(
                              activeArchiveItems.map((item) => item.category),
                          ),
                      )
                          .sort()
                          .map(
                              (value) =>
                                  `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`,
                          )
                          .join("")
                    : kind === "staff"
                      ? Array.from(
                            new Set(
                                activeArchiveItems.map((item) => item.role),
                            ),
                        )
                            .sort()
                            .map(
                                (value) =>
                                    `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`,
                            )
                            .join("")
                      : kind === "tables"
                        ? Array.from(
                              new Set(
                                  activeArchiveItems.map((item) => item.type),
                              ),
                          )
                              .sort()
                              .map(
                                  (value) =>
                                      `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`,
                              )
                              .join("")
                        : '<option value="name-asc">Name A–Z</option><option value="name-desc">Name Z–A</option>';
            archiveFilterSelect.innerHTML = `<option value="${kind === "customers" ? "id-asc" : "all"}">${filterLabel}</option>${options}`;
            document.getElementById("back-from-archives").textContent =
                kind === "tables"
                    ? "Close"
                    : kind === "staff"
                      ? "Back to accounts"
                      : kind === "customers"
                        ? "Back to customers"
                        : "Back to menu";
            renderArchiveRows();
        } catch (error) {
            archiveRows.innerHTML = `<tr><td colspan="8">${escapeHtml(error.message)}</td></tr>`;
            if (kind === "tables")
                document.getElementById("tables-archives-count").textContent =
                    error.message;
            else
                document.getElementById("archives-count").textContent =
                    error.message;
        }
    }

    archiveFilterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        activeArchiveSearch = document.getElementById("archives-search").value;
        activeArchiveFilter = archiveFilterSelect.value;
        renderArchiveRows();
    });
    document
        .getElementById("archives-search")
        .addEventListener("input", (event) => {
            if (!["staff", "tables"].includes(activeArchiveKind)) return;
            activeArchiveSearch = event.currentTarget.value;
            renderArchiveRows();
        });
    archiveFilterSelect.addEventListener("change", () => {
        if (!["staff", "tables"].includes(activeArchiveKind)) return;
        activeArchiveFilter = archiveFilterSelect.value;
        renderArchiveRows();
    });

    document.querySelectorAll("[data-open-archives]").forEach((button) =>
        button.addEventListener("click", () => {
            archiveDialog.showModal();
            void loadArchives(button.dataset.openArchives);
        }),
    );
    document
        .getElementById("back-from-archives")
        .addEventListener("click", () => archiveDialog.close());
    archiveDialog.addEventListener("click", (event) => {
        if (event.target === archiveDialog) archiveDialog.close();
    });

    function renderOrderCard(order) {
        const nextStatus = orderSteps[orderSteps.indexOf(order.status) + 1];
        const action = nextStatus
            ? {
                  Preparing: "Mark as Preparing",
                  Ready: "Mark as Ready",
                  Served: "Mark as Served",
              }[nextStatus]
            : "Served";
        const guestCounts = {
            "ORD-104": 3,
            "ORD-105": 5,
            "ORD-106": 2,
            "ORD-107": 15,
            "ORD-108": 4,
            "ORD-109": 8,
            "ORD-110": 4,
            "ORD-111": 6,
            "ORD-112": 3,
            "ORD-113": 15,
            "ORD-114": 6,
        };
        const guests = Number(order.guests || guestCounts[order.id] || 2);
        const itemRows = order.items
            .map(
                ([name, quantity, price]) =>
                    `<tr><td>${escapeHtml(name)}</td><td>${quantity}x</td><td>₱ ${Number(quantity * price).toLocaleString("en-PH")}</td></tr>`,
            )
            .join("");
        const undoButton = order.statusHistory?.length
            ? `<button class="small-button order-undo" type="button" data-undo="${escapeHtml(order.id)}">Undo</button>`
            : "";
        const archiveButton = `<button class="secondary-button order-detail-archive" type="button" data-archive-order="${escapeHtml(order.id)}">Archive order</button>`;
        const statusAction = nextStatus
            ? `<button class="primary-button order-detail-advance" type="button" data-advance="${escapeHtml(order.id)}">${action}</button>`
            : "";
        return `<article class="order-detail-sheet"><section class="order-customer-summary"><div><span class="order-detail-label">Customer</span><h3>${escapeHtml(order.customer)}</h3><strong>${escapeHtml(order.table)}: ${guests} persons</strong></div><span class="order-status ${order.status.toLowerCase()}">${escapeHtml(order.status)}</span><div class="order-reference-line"><span>Order ID: ${escapeHtml(order.id)}</span><span>Placed date: ${escapeHtml(order.placedDate || "Nov 7, 2026")}</span></div></section><div class="order-detail-table-wrap"><table class="order-detail-items-table"><thead><tr><th>Dish</th><th>Quantity</th><th>Amount</th></tr></thead><tbody>${itemRows}</tbody><tfoot><tr><td colspan="2">Order total</td><td>₱ ${Number(order.total).toLocaleString("en-PH")}</td></tr></tfoot></table></div><footer class="order-detail-actions"><button class="secondary-button order-detail-close" id="close-order-dialog" type="button">Close</button><div class="order-detail-action-group">${undoButton}${archiveButton}${statusAction}</div></footer></article>`;
    }

    function refreshOrderDetails() {
        const order = orders.find((item) => item.id === selectedOrderId);
        if (!order) {
            if (orderDialog.open) orderDialog.close();
            return;
        }
        orderDetailCard.innerHTML = renderOrderCard(order);
        bindOrderActions(orderDetailCard);
    }

    function bindOrderActions(container) {
        container
            .querySelectorAll("[data-undo]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    undoOrder(button.dataset.undo),
                ),
            );
        container.querySelectorAll("[data-archive-order]").forEach((button) =>
            button.addEventListener("click", () => {
                const order = orders.find(
                    (item) => item.id === button.dataset.archiveOrder,
                );
                if (order)
                    requestDelete("order", order.id, `Order ${order.id}`);
            }),
        );
        container.querySelectorAll("[data-advance]").forEach((button) =>
            button.addEventListener("click", () => {
                advanceManagerOrder(button.dataset.advance);
            }),
        );
    }

    function advanceManagerOrder(orderId) {
        const order = orders.find((item) => item.id === orderId);
        if (!order) return;
        const nextIndex = orderSteps.indexOf(order.status) + 1;
        if (nextIndex >= orderSteps.length) return;
        if (!Array.isArray(order.statusHistory)) order.statusHistory = [];
        order.statusHistory.push(order.status);
        order.status = orderSteps[nextIndex];
        if (order.status === "Served") {
            orders.splice(orders.indexOf(order), 1);
            orders.push(order);
        }
        renderOrders();
    }

    function renderOrders() {
        const orderMetrics = document.getElementById("order-metrics");
        const ordersGrid = document.getElementById("orders-grid");
        const todayOrders = orders.filter(orderIsForToday);
        const counts = Object.fromEntries(
            orderSteps.map((status) => [
                status,
                todayOrders.filter((order) => order.status === status).length,
            ]),
        );
        orderMetrics.innerHTML = orderSteps
            .map(
                (status) =>
                    `<button class="metric-card order-filter${activeOrderFilter === status ? " active" : ""}" type="button" data-order-filter="${status}" aria-pressed="${activeOrderFilter === status}"><strong>${counts[status]}</strong><span>${status}</span></button>`,
            )
            .join("");
        orderMetrics.querySelectorAll("[data-order-filter]").forEach((button) =>
            button.addEventListener("click", () => {
                const status = button.dataset.orderFilter;
                activeOrderFilter =
                    activeOrderFilter === status ? null : status;
                renderOrders();
            }),
        );
        const visibleOrders = activeOrderFilter
            ? todayOrders.filter((order) => order.status === activeOrderFilter)
            : todayOrders;
        document.getElementById("order-count-label").textContent =
            activeOrderFilter
                ? `${visibleOrders.length} ${activeOrderFilter.toLowerCase()} orders`
                : `${todayOrders.length} orders`;
        ordersGrid.innerHTML = visibleOrders.length
            ? visibleOrders
                  .map((order) => {
                      const nextStatus =
                          orderSteps[orderSteps.indexOf(order.status) + 1];
                      const nextStatusLabel =
                          nextStatus === "Preparing"
                              ? "Mark as Preparing"
                              : nextStatus === "Ready"
                                ? "Mark as Ready"
                                : nextStatus === "Served"
                                  ? "Mark as Served"
                                  : "Served";
                      return `<tr class="manager-order-row"><td>${escapeHtml(order.id)}</td><td><strong>${escapeHtml(order.customer)}</strong></td><td>${escapeHtml(order.table)}</td><td>${escapeHtml(order.placedDate || "—")}</td><td><span class="status-pill order-status ${order.status.toLowerCase()}">${escapeHtml(order.status)}</span></td><td><button class="manager-order-open" type="button" data-open-order="${escapeHtml(order.id)}">View details</button></td><td>${nextStatus ? `<button class="primary-button manager-order-next-status" type="button" data-order-next="${escapeHtml(order.id)}">${nextStatusLabel}</button>` : '<button class="primary-button manager-order-next-status is-served" type="button" disabled aria-disabled="true">Served</button>'}</td></tr>`;
                  })
                  .join("")
            : `<tr><td class="manager-orders-empty" colspan="7">${activeOrderFilter ? `No ${escapeHtml(activeOrderFilter.toLowerCase())} orders right now.` : "No orders right now."}</td></tr>`;
        const openOrder = (button) => {
            selectedOrderId = button.dataset.openOrder;
            refreshOrderDetails();
            if (!orderDialog.open) orderDialog.showModal();
        };
        ordersGrid.querySelectorAll("[data-open-order]").forEach((button) => {
            button.addEventListener("click", () => openOrder(button));
            button.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openOrder(button);
                }
            });
        });
        ordersGrid
            .querySelectorAll("[data-order-next]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    advanceManagerOrder(button.dataset.orderNext),
                ),
            );
        if (orderDialog.open) {
            if (todayOrders.some((order) => order.id === selectedOrderId))
                refreshOrderDetails();
            else orderDialog.close();
        }
    }

    function renderOrderArchives() {
        const count = archivedOrders.length;
        document.getElementById("order-archives-count").textContent =
            `${count} archived ${count === 1 ? "order" : "orders"}`;
        orderArchivesRows.innerHTML = count
            ? archivedOrders
                  .map(
                      (order) =>
                          `<tr><td>${escapeHtml(order.id)}</td><td>${escapeHtml(order.customer)}</td><td>${escapeHtml(order.table)}</td><td>${escapeHtml(order.placedDate || "—")}</td><td><span class="status-pill order-status ${order.status.toLowerCase()}">${escapeHtml(order.status)}</span></td><td><button class="unarchive-button" type="button" data-restore-order="${escapeHtml(order.id)}">Unarchive</button></td></tr>`,
                  )
                  .join("")
            : '<tr class="order-archives-empty"><td colspan="6"><div><h3>No archived orders yet</h3><p>Orders you archive from the queue will appear here.</p></div></td></tr>';
        orderArchivesRows
            .querySelectorAll("[data-restore-order]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const order = archivedOrders.find(
                        (item) => item.id === button.dataset.restoreOrder,
                    );
                    if (!order) return;
                    archivedOrders = archivedOrders.filter(
                        (item) => item.id !== order.id,
                    );
                    orders.push(order);
                    renderOrders();
                    renderOrderArchives();
                }),
            );
    }

    document
        .getElementById("order-archives-button")
        .addEventListener("click", () => {
            renderOrderArchives();
            orderArchivesDialog.showModal();
        });
    document
        .getElementById("close-order-archives")
        .addEventListener("click", () => orderArchivesDialog.close());
    orderArchivesDialog.addEventListener("click", (event) => {
        if (event.target === orderArchivesDialog) orderArchivesDialog.close();
    });

    function undoOrder(orderId) {
        const order = orders.find((item) => item.id === orderId);
        if (!order || !order.statusHistory?.length) return;
        order.status = order.statusHistory.pop();
        delete order.justCompleted;
        delete order.dismissStarted;
        delete order.justMoved;
        if (Number.isInteger(order.previousOrderIndex)) {
            const currentIndex = orders.indexOf(order);
            orders.splice(currentIndex, 1);
            orders.splice(
                Math.min(order.previousOrderIndex, orders.length),
                0,
                order,
            );
            delete order.previousOrderIndex;
        }
        renderOrders();
    }

    function detailLine(label, value) {
        return (
            '<div class="customer-detail-line"><strong>' +
            escapeHtml(label) +
            "</strong><span>" +
            escapeHtml(value) +
            "</span></div>"
        );
    }

    function renderCustomers() {
        if (!customerRows || !inquiryRows) return;
        const normalizedCustomerSearch = customerSearch
            .trim()
            .toLocaleLowerCase();
        const visibleCustomers = customers.filter((customer) => {
            const matchesSearch =
                !normalizedCustomerSearch ||
                [customer.id, customer.name, customer.email].some((value) =>
                    String(value)
                        .toLocaleLowerCase()
                        .includes(normalizedCustomerSearch),
                );
            return (
                matchesSearch &&
                (customerStatusFilter === "all" ||
                    customer.status === customerStatusFilter)
            );
        });
        customerRows.innerHTML = visibleCustomers.length
            ? visibleCustomers
                  .map((customer) => {
                      const statusClassName =
                          customer.status.toLowerCase() === "banned"
                              ? "banned"
                              : "";
                      const banLabel =
                          customer.status === "Banned" ? "Unban" : "Ban";
                      return (
                          "<tr><td>" +
                          escapeHtml(customer.id) +
                          "</td><td>" +
                          escapeHtml(customer.name) +
                          "</td><td>" +
                          escapeHtml(customer.email) +
                          "</td><td>" +
                          escapeHtml(customer.phone) +
                          '</td><td><div class="customer-log-cell"><span class="customer-log-count">' +
                          customer.logs.length +
                          ' recent</span><button class="mini-pill-button" type="button" data-customer-logs="' +
                          escapeHtml(customer.id) +
                          '">View Logs</button></div></td><td><span class="customer-status ' +
                          statusClassName +
                          '">' +
                          escapeHtml(customer.status) +
                          '</span></td><td><div class="customer-actions"><button class="mini-pill-button" type="button" data-customer-toggle="' +
                          escapeHtml(customer.id) +
                          '">' +
                          banLabel +
                          '</button><button class="mini-pill-button" type="button" data-customer-delete="' +
                          Number(customer.archiveId) +
                          '">Delete</button><button class="mini-pill-button" type="button" data-customer-archive="' +
                          Number(customer.archiveId) +
                          '">Archive</button></div></td></tr>'
                      );
                  })
                  .join("")
            : '<tr><td class="directory-empty-state" colspan="7">No customers match these filters.</td></tr>';
        const normalizedInquirySearch = inquirySearch
            .trim()
            .toLocaleLowerCase();
        const visibleInquiries = inquiries.filter((inquiry) => {
            const matchesSearch =
                !normalizedInquirySearch ||
                [inquiry.id, inquiry.customer, inquiry.message].some((value) =>
                    String(value)
                        .toLocaleLowerCase()
                        .includes(normalizedInquirySearch),
                );
            return (
                matchesSearch &&
                (inquiryStatusFilter === "all" ||
                    inquiry.status === inquiryStatusFilter)
            );
        });
        inquiryRows.innerHTML = visibleInquiries.length
            ? visibleInquiries
                  .map((inquiry) => {
                      const statusClassName = inquiry.status.toLowerCase();
                      const replyButton =
                          inquiry.status === "Replied"
                              ? ""
                              : '<button class="mini-pill-button" type="button" data-inquiry-reply="' +
                                escapeHtml(inquiry.id) +
                                '">Reply</button>';
                      return (
                          "<tr><td>" +
                          escapeHtml(inquiry.id) +
                          "</td><td>" +
                          escapeHtml(inquiry.customer) +
                          '</td><td><div class="inquiry-message">' +
                          escapeHtml(inquiry.message) +
                          "</div></td><td>" +
                          escapeHtml(inquiry.date) +
                          '</td><td><span class="inquiry-status ' +
                          statusClassName +
                          '">' +
                          escapeHtml(inquiry.status) +
                          '</span></td><td><div class="inquiry-actions"><button class="mini-pill-button" type="button" data-inquiry-view="' +
                          escapeHtml(inquiry.id) +
                          '">View</button>' +
                          replyButton +
                          '<button class="mini-pill-button" type="button" data-inquiry-archive="' +
                          escapeHtml(inquiry.id) +
                          '">Archive</button></div></td></tr>'
                      );
                  })
                  .join("")
            : '<tr><td class="directory-empty-state" colspan="6">No inquiries match these filters.</td></tr>';

        customerRows
            .querySelectorAll("[data-customer-logs]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    openCustomerLogs(button.dataset.customerLogs),
                ),
            );
        customerRows
            .querySelectorAll("[data-customer-toggle]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const customer = customers.find(
                        (item) => item.id === button.dataset.customerToggle,
                    );
                    if (!customer) return;
                    customer.status =
                        customer.status === "Banned" ? "Active" : "Banned";
                    renderCustomers();
                }),
            );
        customerRows
            .querySelectorAll("[data-customer-delete]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const customer = customers.find(
                        (item) =>
                            Number(item.archiveId) ===
                            Number(button.dataset.customerDelete),
                    );
                    if (customer)
                        requestDelete(
                            "customerDelete",
                            customer.archiveId,
                            customer.name,
                        );
                }),
            );
        customerRows
            .querySelectorAll("[data-customer-archive]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const customer = customers.find(
                        (item) =>
                            Number(item.archiveId) ===
                            Number(button.dataset.customerArchive),
                    );
                    if (customer)
                        requestDelete(
                            "customers",
                            customer.archiveId,
                            customer.name,
                        );
                }),
            );
        inquiryRows
            .querySelectorAll("[data-inquiry-view]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    openInquiry(button.dataset.inquiryView, false),
                ),
            );
        inquiryRows
            .querySelectorAll("[data-inquiry-reply]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    openInquiry(button.dataset.inquiryReply, true),
                ),
            );
        inquiryRows
            .querySelectorAll("[data-inquiry-archive]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const inquiry = inquiries.find(
                        (item) => item.id === button.dataset.inquiryArchive,
                    );
                    if (inquiry)
                        requestDelete("inquiryArchive", inquiry.id, inquiry.id);
                }),
            );
    }

    async function renderInquiryArchives() {
        const response = await fetch("records.php?archives=inquiries", {
            headers: { Accept: "application/json" },
        });
        const result = await response.json();
        if (!response.ok || !result.success)
            throw new Error(
                result.error || "Inquiry archives could not be loaded.",
            );
        archivedInquiries = Array.isArray(result.items) ? result.items : [];
        const count = archivedInquiries.length;
        document.getElementById("inquiry-archives-count").textContent =
            `${count} archived ${count === 1 ? "inquiry" : "inquiries"}`;
        inquiryArchivesRows.innerHTML = count
            ? archivedInquiries
                  .map(
                      (inquiry) =>
                          `<tr><td>${escapeHtml(inquiry.id)}</td><td>${escapeHtml(inquiry.customer)}</td><td>${escapeHtml(inquiry.date)}</td><td><button class="unarchive-button" type="button" data-restore-inquiry="${escapeHtml(inquiry.id)}">Unarchive</button></td></tr>`,
                  )
                  .join("")
            : '<tr class="inquiry-archives-empty"><td colspan="4"><div><h3>No archived inquiries yet</h3><p>Inquiries you archive will appear here.</p></div></td></tr>';
        inquiryArchivesRows
            .querySelectorAll("[data-restore-inquiry]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const inquiry = archivedInquiries.find(
                        (item) => item.id === button.dataset.restoreInquiry,
                    );
                    if (!inquiry) return;
                    button.disabled = true;
                    void recordsRequest({
                        action: "restore",
                        kind: "inquiries",
                        id: Number(inquiry.recordId),
                    })
                        .then(() =>
                            Promise.all([
                                loadManagerRecords(),
                                renderInquiryArchives(),
                            ]),
                        )
                        .catch((error) => {
                            button.disabled = false;
                            document.getElementById(
                                "inquiry-archives-count",
                            ).textContent = error.message;
                        });
                }),
            );
    }

    document
        .getElementById("customer-search")
        ?.addEventListener("input", (event) => {
            customerSearch = event.currentTarget.value;
            renderCustomers();
        });
    document
        .getElementById("customer-status-filter")
        ?.addEventListener("change", (event) => {
            customerStatusFilter = event.currentTarget.value;
            renderCustomers();
        });
    document
        .getElementById("inquiry-search")
        ?.addEventListener("input", (event) => {
            inquirySearch = event.currentTarget.value;
            renderCustomers();
        });
    document
        .getElementById("inquiry-status-filter")
        ?.addEventListener("change", (event) => {
            inquiryStatusFilter = event.currentTarget.value;
            renderCustomers();
        });
    document
        .getElementById("inquiry-archives-button")
        ?.addEventListener("click", async () => {
            try {
                await renderInquiryArchives();
            } catch (error) {
                document.getElementById("inquiry-archives-count").textContent =
                    error.message;
            }
            inquiryArchivesDialog.showModal();
        });
    document
        .getElementById("close-inquiry-archives")
        ?.addEventListener("click", () => inquiryArchivesDialog.close());
    inquiryArchivesDialog?.addEventListener("click", (event) => {
        if (event.target === inquiryArchivesDialog)
            inquiryArchivesDialog.close();
    });

    function showCustomerDialog(title, summary, body, mode) {
        document.getElementById("customer-dialog-title").textContent = title;
        document.getElementById("customer-dialog-summary").textContent =
            summary;
        customerDialogBody.innerHTML = body;
        inquiryReplyForm.hidden = true;
        inquiryReplyForm.reset();
        document.getElementById("customer-dialog-error").textContent = "";
        inquiryDialogTabs.hidden = mode !== "inquiry";
        customerDialogReplyAction.hidden = mode !== "inquiry";
        customerDialogSendReply.hidden = true;
        customerDialogBack.textContent =
            mode === "logs" ? "Back to customers" : "Back to inquiries";
        customerDialog.classList.toggle("inquiry-mode", mode === "inquiry");
        customerDialog.classList.toggle("logs-mode", mode === "logs");
        customerDialog.showModal();
    }

    function openCustomerLogs(id) {
        const customer = customers.find((item) => item.id === id);
        if (!customer) return;
        const logRows = customer.logs.length
            ? customer.logs
                  .map(
                      (log) =>
                          "<tr><td>" +
                          escapeHtml(log.id || log.reservationId || "—") +
                          "</td><td>" +
                          escapeHtml(log.date || "—") +
                          "</td><td>" +
                          escapeHtml(log.table || "—") +
                          "</td><td>" +
                          escapeHtml(log.guests == null ? "—" : log.guests) +
                          "</td><td>" +
                          escapeHtml(log.status || "—") +
                          "</td></tr>",
                  )
                  .join("")
            : '<tr><td colspan="5" class="customer-dialog-empty">No reservation history yet.</td></tr>';
        const body =
            '<p class="customer-dialog-contact">' +
            escapeHtml(customer.email || "—") +
            " · " +
            escapeHtml(customer.phone || "—") +
            "</p>" +
            '<h3 class="customer-dialog-subtitle">' +
            customer.logs.length +
            " recent reservations</h3>" +
            '<div class="customer-dialog-table-wrap"><table class="customer-dialog-table"><thead><tr><th>Reservation ID</th><th>Date</th><th>Table / Room</th><th>Guests</th><th>Status</th></tr></thead><tbody>' +
            logRows +
            "</tbody></table></div>" +
            '<p class="customer-dialog-count">Showing ' +
            (customer.logs.length ? "1–" + customer.logs.length : "0") +
            " of " +
            customer.logs.length +
            " reservations</p>";
        showCustomerDialog(
            "Customer Reservation Logs",
            customer.name + " · " + customer.id,
            body,
            "logs",
        );
    }

    function openInquiry(id, replyMode) {
        const inquiry = inquiries.find((item) => item.id === id);
        if (!inquiry) return;
        activeInquiryId = id;
        const customer = customers.find(
            (item) => item.id === inquiry.customerId,
        );
        const body =
            '<section class="inquiry-dialog-customer"><div><h3>' +
            escapeHtml(inquiry.customer) +
            "</h3><p>" +
            escapeHtml(customer?.email || "—") +
            '</p></div><span class="inquiry-dialog-status">' +
            escapeHtml(inquiry.status) +
            "</span></section>" +
            '<section class="inquiry-dialog-message"><h3>Customer message</h3><p>' +
            escapeHtml(inquiry.message) +
            "</p></section>" +
            '<section class="inquiry-dialog-conversation"><h3>Conversation</h3><p>' +
            (inquiry.reply
                ? escapeHtml(inquiry.reply)
                : "No reply has been sent yet.") +
            "</p></section>";
        showCustomerDialog(
            "Inquiry Details",
            inquiry.id + " · Received " + inquiry.date,
            body,
            "inquiry",
        );
        setInquiryReplyMode(Boolean(replyMode));
    }

    function setInquiryReplyMode(isReplying) {
        inquiryReplyForm.hidden = !isReplying;
        customerDialogReplyAction.hidden = isReplying;
        customerDialogSendReply.hidden = !isReplying;
        inquiryDialogTabs
            .querySelectorAll("[data-inquiry-tab]")
            .forEach((button) => {
                const selected =
                    button.dataset.inquiryTab ===
                    (isReplying ? "reply" : "view");
                button.classList.toggle("active", selected);
                button.setAttribute("aria-pressed", String(selected));
            });
    }

    function renderMenu() {
        const availableCount = menuItems.filter(
            (item) => item.isAvailable !== false,
        ).length;
        const unavailableCount = menuItems.length - availableCount;
        document.getElementById("menu-summary").textContent =
            menuItems.length +
            " menu items · " +
            availableCount +
            " available · " +
            unavailableCount +
            " unavailable";
        const categoryCounts = new Map();
        menuItems.forEach((item) =>
            categoryCounts.set(
                item.category,
                (categoryCounts.get(item.category) || 0) + 1,
            ),
        );
        const categories = Array.from(categoryCounts.keys()).sort((a, b) => {
            const idA = Number(
                menuItems.find((item) => item.category === a)?.categoryId ||
                    menuTypes.find((type) => type.name === a)?.id ||
                    0,
            );
            const idB = Number(
                menuItems.find((item) => item.category === b)?.categoryId ||
                    menuTypes.find((type) => type.name === b)?.id ||
                    0,
            );
            return idA - idB || a.localeCompare(b);
        });
        const categoryLabel = (category) =>
            ({
                "Main Courses/Specialties": "Main courses",
                "Appetizers & Soups": "Appetizers & soups",
                "Desserts & Drinks": "Dessert & drinks",
            })[category] || category;
        const categoryButtons = [
            { name: "all", label: "All", count: menuItems.length },
            ...categories.map((name) => ({
                name,
                label: categoryLabel(name),
                count: categoryCounts.get(name),
            })),
        ];
        menuCategoryFilters.innerHTML = categoryButtons
            .map(
                (category) =>
                    `<button type="button" class="menu-category-filter${activeMenuCategory === category.name ? " active" : ""}" data-menu-category="${escapeHtml(category.name)}" aria-pressed="${activeMenuCategory === category.name}">${escapeHtml(category.label)} · ${category.count}</button>`,
            )
            .join("");

        const normalizedSearch = activeMenuSearch.trim().toLocaleLowerCase();
        const filteredItems = menuItems
            .filter((item) => {
                const matchesCategory =
                    activeMenuCategory === "all" ||
                    item.category === activeMenuCategory;
                const matchesSearch =
                    !normalizedSearch ||
                    String(item.id)
                        .toLocaleLowerCase()
                        .includes(normalizedSearch) ||
                    item.name.toLocaleLowerCase().includes(normalizedSearch);
                const matchesAvailability =
                    activeMenuAvailability === "all" ||
                    (activeMenuAvailability === "available"
                        ? item.isAvailable !== false
                        : item.isAvailable === false);
                return matchesCategory && matchesSearch && matchesAvailability;
            })
            .sort((a, b) => Number(a.id) - Number(b.id));
        const pageCount = Math.max(
            1,
            Math.ceil(filteredItems.length / menuPageSize),
        );
        menuPage = Math.max(1, Math.min(menuPage, pageCount));
        const pageItems = filteredItems.slice(
            (menuPage - 1) * menuPageSize,
            menuPage * menuPageSize,
        );
        menuRows.innerHTML = pageItems.length
            ? pageItems
                  .map((item) => {
                      const availabilityText =
                          item.isAvailable === false
                              ? "Unavailable"
                              : "Available";
                      const availabilityClass =
                          item.isAvailable === false
                              ? "unavailable"
                              : "available";
                      const price = Number(item.price).toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                      });
                      return (
                          "<tr><td>" +
                          escapeHtml(item.id) +
                          "</td><td>" +
                          escapeHtml(item.name) +
                          "</td><td>" +
                          escapeHtml(item.description) +
                          "</td><td>" +
                          escapeHtml(item.category) +
                          "</td><td>" +
                          Number(item.prepMinutes) +
                          " min</td><td>₱" +
                          price +
                          '</td><td><span class="menu-availability ' +
                          availabilityClass +
                          '">' +
                          availabilityText +
                          '</span></td><td><div class="menu-action-cell"><button class="small-button edit-button" type="button" data-menu-edit="' +
                          Number(item.id) +
                          '">Edit</button><button class="small-button menu-row-archive" type="button" data-menu-archive="' +
                          Number(item.id) +
                          '">Archive</button><button class="small-button menu-row-delete" type="button" data-menu-delete="' +
                          Number(item.id) +
                          '">Delete</button></div></td></tr>'
                      );
                  })
                  .join("")
            : '<tr><td class="menu-empty-state" colspan="8">No dishes match these filters.</td></tr>';
        const firstItem = filteredItems.length
            ? (menuPage - 1) * menuPageSize + 1
            : 0;
        const lastItem = Math.min(
            menuPage * menuPageSize,
            filteredItems.length,
        );
        document.getElementById("menu-results-summary").textContent =
            `Showing ${firstItem}–${lastItem} of ${filteredItems.length} dishes · ${menuPageSize} per page`;
        menuPagination.hidden = false;
        const pageButtons = [];
        const addPageButton = (page) =>
            pageButtons.push(
                `<button type="button" data-menu-page="${page}"${page === menuPage ? ' class="active" aria-current="page"' : ""}>${page}</button>`,
            );
        pageButtons.push(
            `<button type="button" data-menu-page="${menuPage - 1}" aria-label="Previous page"${menuPage === 1 ? " disabled" : ""}>‹</button>`,
        );
        if (pageCount <= 7) {
            for (let page = 1; page <= pageCount; page += 1)
                addPageButton(page);
        } else {
            const pages = new Set([
                1,
                pageCount,
                menuPage,
                menuPage - 1,
                menuPage + 1,
            ]);
            const visiblePages = Array.from(pages)
                .filter((page) => page >= 1 && page <= pageCount)
                .sort((a, b) => a - b);
            visiblePages.forEach((page, index) => {
                if (index && page - visiblePages[index - 1] > 1)
                    pageButtons.push(
                        '<span class="menu-page-ellipsis" aria-hidden="true">…</span>',
                    );
                addPageButton(page);
            });
        }
        pageButtons.push(
            `<button type="button" data-menu-page="${menuPage + 1}" aria-label="Next page"${menuPage === pageCount ? " disabled" : ""}>›</button>`,
        );
        menuPagination.innerHTML = pageButtons.join("");
        menuPagination.querySelectorAll("[data-menu-page]").forEach((button) =>
            button.addEventListener("click", () => {
                if (button.disabled) return;
                menuPage = Number(button.dataset.menuPage);
                document.querySelector(".manager-menu-table-wrap").scrollTop =
                    0;
                document.querySelector(".manager-menu-table-wrap").scrollLeft =
                    0;
                renderMenu();
            }),
        );
        menuCategoryFilters
            .querySelectorAll("[data-menu-category]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    activeMenuCategory = button.dataset.menuCategory;
                    menuPage = 1;
                    renderMenu();
                }),
            );
        menuRows
            .querySelectorAll("[data-menu-edit]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    openMenuEdit(Number(button.dataset.menuEdit)),
                ),
            );
        menuRows.querySelectorAll("[data-menu-archive]").forEach((button) =>
            button.addEventListener("click", () => {
                const item = menuItems.find(
                    (entry) =>
                        Number(entry.id) === Number(button.dataset.menuArchive),
                );
                if (item) requestDelete("menu", item.id, item.name);
            }),
        );
        menuRows.querySelectorAll("[data-menu-delete]").forEach((button) =>
            button.addEventListener("click", () => {
                const item = menuItems.find(
                    (entry) =>
                        Number(entry.id) === Number(button.dataset.menuDelete),
                );
                if (item) requestDelete("menuDelete", item.id, item.name);
            }),
        );
        syncMockActionControls();
    }

    menuFilterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        activeMenuSearch = document.getElementById("menu-search").value;
        activeMenuAvailability = document.getElementById(
            "menu-availability-filter",
        ).value;
        menuPage = 1;
        renderMenu();
    });
    menuFilterForm.addEventListener("reset", () => {
        requestAnimationFrame(() => {
            activeMenuSearch = "";
            activeMenuAvailability = "all";
            activeMenuCategory = "all";
            menuPage = 1;
            renderMenu();
        });
    });

    function openMenuEdit(id) {
        const item = menuItems.find((row) => Number(row.id) === id);
        if (!item) return;
        editingMenuId = id;
        editingMenuOriginalName = item.name;
        menuPhotoChanged = false;
        menuForm.classList.add("editing");
        menuDialog.classList.add("editing");
        document.getElementById("menu-dialog-kicker").textContent = "Edit Menu";
        document.getElementById("menu-dialog-title").textContent = "Edit dish";
        document.getElementById("menu-save-button").textContent =
            "Save changes";
        document.getElementById("menu-dialog-summary").textContent =
            "Update dish details and its pre-order photo.";
        menuPhotoInput.value = "";
        setMenuPhotoPreview(dishPhotoSource(item));
        document.getElementById("menu-name").value = item.name;
        document.getElementById("menu-description").value = item.description;
        setMenuTypeOptions(item.categoryId);
        document.getElementById("menu-prep-time").value = item.prepMinutes;
        document.getElementById("menu-price").value = Number(
            item.price,
        ).toFixed(2);
        document.getElementById("menu-availability").value =
            item.isAvailable === false ? "0" : "1";
        document.getElementById("menu-form-error").textContent = "";
        menuDialog.showModal();
    }

    function openMenuAdd() {
        editingMenuId = null;
        editingMenuOriginalName = "";
        menuPhotoChanged = false;
        menuForm.reset();
        menuForm.classList.remove("editing");
        menuDialog.classList.remove("editing");
        document.getElementById("menu-dialog-kicker").textContent = "Add Dish";
        document.getElementById("menu-dialog-title").textContent = "Add dish";
        document.getElementById("menu-save-button").textContent = "Add dish";
        document.getElementById("menu-dialog-summary").textContent =
            "Add dish details and a pre-order photo.";
        menuPhotoInput.value = "";
        setMenuPhotoPreview("");
        setMenuTypeOptions(menuTypes[0]?.id);
        document.getElementById("menu-prep-time").value = "15";
        document.getElementById("menu-price").value = "100.00";
        document.getElementById("menu-availability").value = "1";
        document.getElementById("menu-form-error").textContent = "";
        menuDialog.showModal();
    }

    function renderStaff() {
        staffRows.innerHTML = staffAccounts
            .map((staff) => {
                const statusClassName =
                    staff.status.toLowerCase() === "active"
                        ? "active"
                        : "inactive";
                const isCurrentManager =
                    staff.role === "Manager" &&
                    Number(window.MANAGER_CURRENT_ACCOUNT_ID) > 0 &&
                    Number(staff.id) ===
                        Number(window.MANAGER_CURRENT_ACCOUNT_ID);
                return (
                    "<tr><td>" +
                    escapeHtml(staff.fullname) +
                    "</td><td>" +
                    escapeHtml(staff.email) +
                    "</td><td>" +
                    escapeHtml(staff.role) +
                    '</td><td><span class="staff-status ' +
                    statusClassName +
                    '">' +
                    escapeHtml(staff.status) +
                    '</span></td><td><div class="action-cell staff-action-cell"><button class="small-button edit-button" type="button" data-staff-edit="' +
                    escapeHtml(staff.id) +
                    '">Edit</button><button class="small-button delete-button" type="button" data-staff-archive="' +
                    escapeHtml(staff.id) +
                    '"' +
                    (isCurrentManager
                        ? ' disabled title="You cannot archive the account currently in use."'
                        : "") +
                    ">Archive</button></div></td></tr>"
                );
            })
            .join("");
        const managerCount = staffAccounts.filter(
            (staff) => staff.role === "Manager",
        ).length;
        const staffCount = staffAccounts.filter(
            (staff) => staff.role === "Staff",
        ).length;
        document.getElementById("staff-summary").textContent =
            staffAccounts.length +
            " accounts · " +
            staffCount +
            " staff · " +
            managerCount +
            " managers";

        staffRows
            .querySelectorAll("[data-staff-edit]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    openStaffEdit(button.dataset.staffEdit),
                ),
            );
        staffRows.querySelectorAll("[data-staff-archive]").forEach((button) =>
            button.addEventListener("click", () => {
                const staff = staffAccounts.find(
                    (entry) =>
                        String(entry.id) ===
                        String(button.dataset.staffArchive),
                );
                if (staff) requestDelete("staff", staff.id, staff.fullname);
            }),
        );
        syncMockActionControls();
    }

    function openStaffEdit(id) {
        const staff = staffAccounts.find(
            (account) => String(account.id) === String(id),
        );
        if (!staff) return;
        editingStaffId = id;
        staffDialog.classList.remove("adding");
        staffDialog.classList.add("editing");
        document.getElementById("staff-id-note").hidden = true;
        document.getElementById("staff-account-id-field").hidden = false;
        document.getElementById("staff-archive-note").hidden = true;
        document.getElementById("staff-dialog-kicker").textContent =
            "Edit Account";
        document.getElementById("staff-edit-title").textContent =
            "Edit Account";
        document.getElementById("staff-edit-summary").textContent =
            staff.fullname + " · " + staff.id;
        document.getElementById("staff-account-id").value = staff.id;
        const fallbackNameParts = String(staff.fullname || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean);
        document.getElementById("staff-surname").value =
            staff.surname || fallbackNameParts.pop() || "";
        document.getElementById("staff-firstname").value =
            staff.firstName || fallbackNameParts.shift() || "";
        document.getElementById("staff-middlename").value =
            staff.middleName || fallbackNameParts.join(" ");
        document.getElementById("staff-email").value = staff.email;
        document.getElementById("staff-phone").value = staff.phone || "";
        document.getElementById("staff-password-field").hidden = true;
        document.getElementById("staff-confirm-password-field").hidden = true;
        document.getElementById("staff-password-hint").hidden = true;
        document.getElementById("staff-password").required = false;
        document.getElementById("staff-confirm-password").required = false;
        document.getElementById("staff-password").value = "";
        document.getElementById("staff-confirm-password").value = "";
        document.getElementById("staff-password").type = "password";
        document.getElementById("staff-confirm-password").type = "password";
        document
            .getElementById("staff-password-toggle")
            .setAttribute("aria-pressed", "false");
        document
            .getElementById("staff-confirm-password-toggle")
            .setAttribute("aria-pressed", "false");
        document.getElementById("staff-role").value = staff.role;
        document.getElementById("staff-status").value = staff.status;
        document.getElementById("staff-form-error").textContent = "";
        document.getElementById("staff-save-button").textContent =
            "Save Changes";
        staffDialog.showModal();
    }

    function openStaffAdd() {
        editingStaffId = null;
        staffDialog.classList.remove("editing");
        staffDialog.classList.add("adding");
        staffForm.reset();
        document.getElementById("staff-dialog-kicker").textContent =
            "Add Account";
        document.getElementById("staff-edit-title").textContent = "Add Account";
        document.getElementById("staff-edit-summary").textContent =
            "Create access for a staff member or manager.";
        document.getElementById("staff-id-note").hidden = false;
        document.getElementById("staff-account-id-field").hidden = true;
        document.getElementById("staff-archive-note").hidden = false;
        document.getElementById("staff-password-field").hidden = false;
        document.getElementById("staff-confirm-password-field").hidden = false;
        document.getElementById("staff-password-hint").hidden = false;
        document.getElementById("staff-password").required = true;
        document.getElementById("staff-confirm-password").required = true;
        document.getElementById("staff-role").value = "";
        document.getElementById("staff-status").value = "Active";
        document.getElementById("staff-form-error").textContent = "";
        document.getElementById("staff-save-button").textContent =
            "Create Account";
        staffDialog.showModal();
    }

    function getCurrentTableStatus(table) {
        return normalizeTableStatus(table.status);
    }

    function allowedTableStatuses(currentStatus) {
        const transitions = {
            Available: ["Occupied"],
            Occupied: ["Clean-up"],
            "Clean-up": ["Available", "Occupied"],
            Reserved: ["Available", "Occupied"],
        };
        return transitions[currentStatus] || [];
    }

    function localDateKey(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    function reservationDateKey(value) {
        const dateValue = String(value || "").trim();
        if (!dateValue) return "";
        const isoDate = dateValue.match(/^\d{4}-\d{2}-\d{2}/);
        if (isoDate) return isoDate[0];
        const parsed = new Date(dateValue);
        return Number.isNaN(parsed.getTime()) ? "" : localDateKey(parsed);
    }

    function orderIsForToday(order) {
        const today = localDateKey();
        const orderDate =
            order.placedDate ||
            order.orderDate ||
            order.orderDatetime ||
            order.order_datetime ||
            order.createdAt ||
            order.date;
        if (reservationDateKey(orderDate) === today) return true;

        const reservation = order.reservation || {};
        const reservationDate =
            order.reservationDate ||
            order.reservation_date ||
            reservation.date ||
            reservation.reservationDate ||
            reservation.reservation_date;
        if (reservationDateKey(reservationDate) === today) return true;

        const reservationId =
            order.reservationId ??
            order.reservation_id ??
            reservation.id ??
            reservation.reservationId ??
            reservation.reservation_id;
        const orderTable = String(
            order.table ||
                order.tableCode ||
                order.table_code ||
                reservation.table ||
                reservation.tableCode ||
                "",
        )
            .replace(/\s+/g, "")
            .toUpperCase();
        const orderCustomer = String(
            order.customer || order.customerName || order.customer_name || "",
        )
            .trim()
            .toLocaleLowerCase();
        const orderCustomerId = String(
            order.customerId ??
                order.customer_id ??
                reservation.customerId ??
                reservation.customer_id ??
                "",
        ).replace(/^CUST-/, "");

        return Array.from(reservationRows?.querySelectorAll("tr") || []).some(
            (row) => {
                if (reservationDateKey(row.dataset.reservationDate) !== today)
                    return false;
                const rowReservationId =
                    row.dataset.reservationId || row.dataset.reservation_id;
                if (
                    reservationId != null &&
                    rowReservationId &&
                    String(rowReservationId) === String(reservationId)
                )
                    return true;

                const rowTable = String(row.cells[1]?.textContent || "")
                    .replace(/\s+/g, "")
                    .toUpperCase();
                if (!orderTable || rowTable !== orderTable) return false;
                const rowCustomerId = String(row.dataset.customerId || "")
                    .trim()
                    .replace(/^CUST-/, "");
                if (orderCustomerId && rowCustomerId === orderCustomerId)
                    return true;
                const rowCustomer = String(
                    row.dataset.customerName ||
                        reservationCustomerNames.get(rowCustomerId) ||
                        "",
                )
                    .trim()
                    .toLocaleLowerCase();
                return Boolean(
                    orderCustomer &&
                    rowCustomer &&
                    rowCustomer === orderCustomer,
                );
            },
        );
    }

    function setTableStatusChoices(currentStatus) {
        const allowed = allowedTableStatuses(currentStatus);
        statusInput.replaceChildren(
            ...allowed.map((status) => new Option(status, status)),
        );
        if (allowed.length) statusInput.value = allowed[0];

        document
            .querySelectorAll("#table-status-form .table-status-choice")
            .forEach((choice) => {
                const radio = choice.querySelector('[name="new_table_status"]');
                const isAllowed = allowed.includes(radio.value);
                choice.hidden = !isAllowed;
                choice.style.display = isAllowed ? "" : "none";
                radio.disabled = !isAllowed;
                radio.checked = false;
                radio.required = isAllowed && radio.value === allowed[0];
            });
    }

    function openTableStatus(id) {
        const table = tables.find((entry) => Number(entry.id) === Number(id));
        if (!table) return;
        document.getElementById("table-status-error").textContent = "";
        activeStatusTableId = table.id;
        const currentStatus = getCurrentTableStatus(table);
        document.getElementById("table-status-summary-name").textContent =
            `${table.code} · ${table.type} Room`;
        document.getElementById("table-status-summary-capacity").textContent =
            `Capacity: ${table.min}–${table.max} persons`;
        document.getElementById("table-status-current").textContent =
            currentStatus;
        setTableStatusChoices(currentStatus);
        tableStatusDialog.showModal();
    }

    function reservationRecordFromRow(row) {
        if (!row) return null;
        let preorderItems = [];
        try {
            preorderItems = JSON.parse(row.dataset.preorderItems || "[]");
        } catch {
            preorderItems = [];
        }
        const userId = row.dataset.customerId || "";
        const profile =
            reservationCustomerProfiles.get(
                String(userId).replace(/^CUST-/, ""),
            ) || {};
        const start = row.dataset.startTime || "";
        const end = row.dataset.endTime || "";
        return {
            rowRef: row,
            userId,
            customer: row.dataset.customerName || profile.name || "",
            email: row.dataset.customerEmail || profile.email || "",
            phone: row.dataset.customerPhone || profile.phone || "",
            requests: row.dataset.specialRequests || "",
            preOrderItems: Array.isArray(preorderItems) ? preorderItems : [],
            table: row.cells[1]?.textContent.trim() || "",
            tableId: Number(row.dataset.tableId) || 0,
            date: row.dataset.reservationDate || "",
            start,
            end,
            schedule: `${formatReservationTime(start)} – ${formatReservationTime(end)}`,
            guests: row.dataset.guests || "",
            status: row.cells[4]?.textContent.trim() || "",
            paidAmount: Number(row.dataset.paidAmount) || 0,
            editFrequency: Number(row.dataset.editFrequency),
            isOngoing: row.dataset.isOngoing === "1",
            maxCapacity: Number(row.dataset.maxCapacity) || 0,
            preOrderOrderId: Number(row.dataset.preorderOrderId) || 0,
            preOrderEditable: row.dataset.preorderEditable === "1",
            fee: "",
            extra: "",
        };
    }

    function canEditReservation(reservation) {
        const editFrequency = Number(reservation?.editFrequency);
        const status = String(reservation?.status || "")
            .trim()
            .toLowerCase();
        if (status === "ongoing") {
            return (
                Number.isInteger(editFrequency) &&
                editFrequency >= 0 &&
                editFrequency < 3
            );
        }
        if (status !== "confirmed") return false;
        const date = String(reservation?.date || "");
        const start = String(reservation?.start || "");
        const startAt = new Date(`${date}T${start.slice(0, 8)}+08:00`);
        return (
            Number.isFinite(startAt.getTime()) &&
            startAt.getTime() - Date.now() >= 24 * 60 * 60 * 1000
        );
    }

    function formatReservationTime(value) {
        const match = String(value || "").match(
            /^\s*(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?\s*$/i,
        );
        if (!match) return String(value || "");
        let hour = Number(match[1]);
        const meridiem = match[3]?.toUpperCase() || (hour >= 12 ? "PM" : "AM");
        if (match[3]) hour = (hour % 12) + (meridiem === "PM" ? 12 : 0);
        return `${hour % 12 || 12}:${match[2]} ${meridiem}`;
    }

    function showReservationDetails(reservation) {
        if (!reservation) return;
        activeTableReservation = reservation;
        refreshActiveReservationDetails();
        if (!tableReservationDetailDialog.open)
            tableReservationDetailDialog.showModal();
    }

    function refreshReservationRowActions(row) {
        if (!row || !row.cells[5]) return;
        const status = row.cells[4]?.textContent.trim().toLowerCase() || "";
        const canEdit = canEditReservation({
            editFrequency: row.dataset.editFrequency,
            status,
            date: row.dataset.reservationDate,
            start: row.dataset.startTime,
        });
        const actions = row.cells[5].querySelector(".reservation-row-actions");
        if (!actions) return;
        const button = (label, action, kind = "secondary", disabled = false) =>
            `<button class="reservation-row-action ${kind}" type="button" data-reservation-action="${action}"${disabled ? " disabled" : ""}>${label}</button>`;
        let content = "";
        if (status === "pending") {
            content =
                button("Review", "review", "primary") +
                button("Archive", "archive");
        } else if (["confirmed", "approved", "active"].includes(status)) {
            content =
                (canEdit ? button("Edit", "edit", "primary") : "") +
                button("Cancel", "cancel") +
                button("Archive", "archive");
        } else if (status === "ongoing") {
            content =
                (canEdit ? button("Edit", "edit", "primary") : "") +
                button("Archive", "archive");
        } else if (status === "completed") {
            content =
                (canEdit ? button("Edit", "edit", "primary", true) : "") +
                button("Cancel", "cancel", "secondary", true) +
                button("Archive", "archive");
        } else {
            content =
                button("Cancel", "cancel", "secondary", true) +
                button("Archive", "archive");
        }
        actions.innerHTML = content;
        actions.dataset.count = String(actions.children.length);
        row.tabIndex = 0;
        row.setAttribute(
            "aria-label",
            `View reservation for ${row.cells[0]?.textContent.trim() || "customer"}, table ${row.cells[1]?.textContent.trim() || ""}`,
        );
    }

    function archiveReservationFromRow(row) {
        if (!row) return;
        reservationArchiveReturnToDetails = false;
        const label = `Reservation for table ${row.cells[1]?.textContent.trim() || ""} on ${row.cells[2]?.textContent.trim() || ""}`;
        requestDelete("reservationArchive", row, label);
    }

    function refreshActiveReservationDetails() {
        const reservation = activeTableReservation;
        if (!reservation) return;
        document.getElementById(
            "table-reservation-detail-customer",
        ).textContent =
            `User ${reservation.userId || "—"} · ${reservation.table || "—"} · ${reservation.date || "—"}`;
        document.getElementById("detail-reservation-user-id").textContent =
            reservation.userId || "—";
        document.getElementById("detail-reservation-table").textContent =
            reservation.table || "—";
        document.getElementById("detail-reservation-date").textContent =
            reservation.date || "—";
        document.getElementById("detail-reservation-time").textContent =
            reservation.schedule ||
            `${reservation.start || ""} – ${reservation.end || ""}`;
        document.getElementById("detail-reservation-guests").textContent =
            reservation.guests || "—";
        const status = reservation.status || "Pending";
        document.getElementById("detail-reservation-status").innerHTML =
            `<span class="table-status-pill ${reservationStatusClass(status)}">${escapeHtml(status)}</span>`;
        document.getElementById("detail-reservation-fee").textContent =
            reservation.fee === "—" ? "—" : `₱${reservation.fee}`;
        document.getElementById("detail-reservation-extra").textContent =
            reservation.extra || "—";
        const normalizedStatus = status.toLowerCase();
        const pending = normalizedStatus === "pending";
        const accepted = [
            "confirmed",
            "approved",
            "active",
            "ongoing",
        ].includes(normalizedStatus);
        const completed = normalizedStatus === "completed";
        const rejected = normalizedStatus === "rejected";
        const cancelled = normalizedStatus === "cancelled";
        const terminal =
            completed ||
            cancelled ||
            rejected ||
            normalizedStatus === "no-show";
        document.getElementById("reject-table-reservation").hidden = !pending;
        document.getElementById("approve-table-reservation").hidden = !pending;
        document.getElementById("edit-table-reservation").hidden =
            terminal || !canEditReservation(reservation);
        document.getElementById("edit-table-reservation").disabled =
            completed || !canEditReservation(reservation);
        const cancelAllowed = ["confirmed", "approved", "active"].includes(
            normalizedStatus,
        );
        document.getElementById("cancel-accepted-reservation").hidden =
            !cancelAllowed;
        document.getElementById("cancel-accepted-reservation").disabled =
            !cancelAllowed;
        document.getElementById("archive-table-reservation").hidden = !(
            completed ||
            cancelled ||
            rejected
        );
    }

    function updateActiveReservationStatus(status) {
        const reservation = activeTableReservation;
        if (!reservation) return;
        reservation.status = status;
        writeReservationRowStatus(reservation.rowRef, status);
        refreshReservationRowActions(reservation.rowRef);
        if (reservation.occupantRef) reservation.occupantRef.status = status;
        refreshActiveReservationDetails();
        render();
        // Rendering refreshes table rows while the detail dialog stays open.
        refreshActiveReservationDetails();
    }

    function openReservationConfirmation(action, returnToDetails = true) {
        const reservation = activeTableReservation;
        if (!reservation) return;
        reservationConfirmationAction = action;
        reservationConfirmationReturnToDetails = returnToDetails;
        const rejecting = action === "reject";
        document.getElementById("reservation-cancel-title").textContent =
            rejecting ? "Reject reservation?" : "Cancel reservation?";
        document.getElementById("reservation-cancel-message").textContent =
            rejecting
                ? "Confirm that you want to reject this reservation request."
                : "Confirm that you want to cancel this reservation.";
        document.getElementById("reservation-cancel-note").textContent =
            rejecting
                ? "The reservation status will change to Rejected."
                : "You can cancel at any time. No refund is issued when the reservation starts in less than 24 hours.";
        document.getElementById(
            "reservation-cancel-summary-title",
        ).textContent =
            `User ${reservation.userId || "—"} · Table ${reservation.table || "—"}`;
        document.getElementById(
            "reservation-cancel-summary-details",
        ).textContent =
            `${reservation.date || "—"} · ${reservation.schedule || "—"} · ${reservation.guests || "—"} guests`;
        document.getElementById("keep-reservation").textContent = rejecting
            ? "Keep request"
            : "Keep reservation";
        document.getElementById("confirm-cancel-reservation").textContent =
            rejecting ? "Reject reservation" : "Cancel reservation";
        tableReservationDetailDialog.close();
        reservationCancelDialog.showModal();
    }

    function renderReservationPreorderDraft() {
        const list = document.getElementById("edit-reservation-preorder-list");
        if (!list) return;
        list.innerHTML = reservationEditDraftItems.length
            ? reservationEditDraftItems
                  .map(
                      (item, index) =>
                          `<li class="reservation-edit-preorder-item"><strong>${escapeHtml(item.name)}</strong><div class="reservation-edit-preorder-controls"><button type="button" data-preorder-quantity="${index}" data-step="-1" aria-label="Decrease ${escapeHtml(item.name)} quantity"${reservationPreorderEditable ? "" : " disabled"}>−</button><span>${Number(item.quantity) || 1}</span><button type="button" data-preorder-quantity="${index}" data-step="1" aria-label="Increase ${escapeHtml(item.name)} quantity"${reservationPreorderEditable ? "" : " disabled"}>+</button><button type="button" data-preorder-remove="${index}" aria-label="Remove ${escapeHtml(item.name)}"${reservationPreorderEditable ? "" : " disabled"}>Remove</button></div></li>`,
                  )
                  .join("")
            : '<li class="reservation-edit-preorder-empty">No pre-order items.</li>';
    }

    function updateReservationPreorderOptions() {
        const select = document.getElementById(
            "edit-reservation-preorder-select",
        );
        if (!select) return;
        const availableItems = menuItems.filter(
            (item) => item.isAvailable !== false,
        );
        select.innerHTML =
            '<option value="">Choose dish</option>' +
            availableItems
                .map(
                    (item) =>
                        `<option value="${Number(item.id)}">${escapeHtml(item.name)}</option>`,
                )
                .join("");
    }

    function openReservationEdit() {
        if (
            !activeTableReservation ||
            !canEditReservation(activeTableReservation)
        )
            return;
        const reservation = activeTableReservation;
        const profile =
            reservationCustomerProfiles.get(
                String(reservation.userId || "").replace(/^CUST-/, ""),
            ) || {};
        document.getElementById("table-reservation-edit-customer").textContent =
            `${reservation.customer || profile.name || "Guest reservation"} · ${reservation.table || ""} · User ${reservation.userId || "—"}`;
        document.getElementById("edit-reservation-name").value =
            reservation.customer || profile.name || "";
        document.getElementById("edit-reservation-email").value =
            reservation.email || profile.email || "";
        document.getElementById("edit-reservation-phone").value =
            reservation.phone || profile.phone || "";
        document.getElementById("edit-reservation-paid").textContent =
            `₱${Number(reservation.paidAmount || 0).toFixed(2)}`;
        document.getElementById("edit-reservation-requests").value =
            reservation.requests || "";
        const tableSelect = document.getElementById("edit-reservation-table");
        const selectedTableId =
            Number(reservation.tableId) ||
            Number(
                tables.find((table) => table.code === reservation.table)?.id,
            ) ||
            0;
        tableSelect.innerHTML = tables
            .map(
                (table) =>
                    `<option value="${Number(table.id)}">${escapeHtml(table.code)} · ${escapeHtml(table.type)} (max ${Number(table.max)})</option>`,
            )
            .join("");
        if (
            selectedTableId &&
            !Array.from(tableSelect.options).some(
                (option) => Number(option.value) === selectedTableId,
            )
        ) {
            tableSelect.insertAdjacentHTML(
                "beforeend",
                `<option value="${selectedTableId}">${escapeHtml(reservation.table)} · ${escapeHtml(reservation.tableType || "Room / table")} (current)</option>`,
            );
        }
        tableSelect.value = String(selectedTableId);

        const dateInput = document.getElementById("edit-reservation-date");
        dateInput.min = reservationEditDateWindow.min;
        dateInput.max = reservationEditDateWindow.max;
        dateInput.value = /^\d{4}-\d{2}-\d{2}$/.test(reservation.date || "")
            ? reservation.date
            : "";

        const timeSlotSelect = document.getElementById(
            "edit-reservation-time-slot",
        );
        const validStarts = [
            "10:00",
            "12:00",
            "14:00",
            "16:00",
            "18:00",
            "20:00",
        ];
        const startValue = String(reservation.start || "").slice(0, 5);
        const slotOptions = validStarts.map((start) => {
            const end = `${String(Number(start.slice(0, 2)) + 2).padStart(2, "0")}:00`;
            const label = `${formatReservationTime(start).toLowerCase()} – ${formatReservationTime(end).toLowerCase()}`;
            return `<option value="${start}">${label}</option>`;
        });
        if (reservation.isOngoing && !validStarts.includes(startValue)) {
            slotOptions.unshift(
                `<option value="${escapeHtml(startValue)}">${escapeHtml(reservation.schedule)} · current</option>`,
            );
        }
        timeSlotSelect.innerHTML = slotOptions.join("");
        timeSlotSelect.value = startValue;

        const statusSelect = document.getElementById("edit-reservation-status");
        const currentStatus = String(reservation.status || "").toLowerCase();
        const statusOptions =
            currentStatus === "confirmed"
                ? [
                      ["confirmed", "Confirmed"],
                      ["cancelled", "Cancelled"],
                  ]
                : [["ongoing", "Ongoing"]];
        statusSelect.innerHTML = statusOptions
            .map(
                ([value, label]) =>
                    `<option value="${value}">${label}</option>`,
            )
            .join("");
        statusSelect.value = currentStatus;

        const guestsInput = document.getElementById("edit-reservation-guests");
        const guestsHint = document.getElementById(
            "edit-reservation-guests-hint",
        );
        const updateGuestCapacity = () => {
            const selectedTable = tables.find(
                (table) => Number(table.id) === Number(tableSelect.value),
            );
            const maximum =
                Number(selectedTable?.max || reservation.maxCapacity) || 1;
            guestsInput.max = String(maximum);
            guestsHint.textContent = `Allowed: 1–${maximum} guests`;
        };
        tableSelect.onchange = updateGuestCapacity;
        updateGuestCapacity();
        guestsInput.value = Number(reservation.guests) || "";

        const ongoing = Boolean(reservation.isOngoing);
        dateInput.setCustomValidity("");
        dateInput.onchange = () => {
            const selectedDate = dateInput.value;
            const isMonday =
                selectedDate &&
                new Date(`${selectedDate}T00:00:00Z`).getUTCDay() === 1;
            dateInput.setCustomValidity(
                !ongoing && isMonday
                    ? "The restaurant is closed on Mondays. Choose another date."
                    : "",
            );
            if (!ongoing && isMonday) dateInput.reportValidity();
        };
        dateInput.disabled = ongoing;
        tableSelect.disabled = ongoing;
        timeSlotSelect.disabled = ongoing;
        document.getElementById("edit-reservation-requests").readOnly = ongoing;
        reservationPreorderEditable =
            Boolean(reservation.preOrderEditable) && !ongoing;
        document.getElementById("edit-reservation-preorder-select").disabled =
            !reservationPreorderEditable;
        document.getElementById("add-reservation-preorder").disabled =
            !reservationPreorderEditable;
        reservationEditDraftItems = (
            Array.isArray(reservation.preOrderItems)
                ? reservation.preOrderItems
                : []
        ).map((item) => ({
            id: Number(item.id) || null,
            name: String(item.name || ""),
            quantity: Math.max(1, Number(item.quantity) || 1),
            price: Number(item.price) || 0,
        }));
        updateReservationPreorderOptions();
        document.getElementById("edit-reservation-preorder-select").disabled =
            !reservationPreorderEditable;
        renderReservationPreorderDraft();
        document.getElementById("table-reservation-edit-error").textContent =
            "";
        tableReservationDetailDialog.close();
        tableReservationEditDialog.showModal();
    }

    function render() {
        const displayTableStatus = getCurrentTableStatus;
        const counts = {
            Available: tables.filter(
                (table) => displayTableStatus(table) === "Available",
            ).length,
            Occupied: tables.filter(
                (table) => displayTableStatus(table) === "Occupied",
            ).length,
            Reserved: tables.filter(
                (table) => displayTableStatus(table) === "Reserved",
            ).length,
            "Clean-up": tables.filter(
                (table) => displayTableStatus(table) === "Clean-up",
            ).length,
        };
        metrics.innerHTML = [
            ["Available", counts.Available],
            ["Occupied", counts.Occupied],
            ["Reserved", counts.Reserved],
            ["Clean-up", counts["Clean-up"]],
        ]
            .map(
                ([label, count]) =>
                    `<article class="metric-card"><strong>${count}</strong><span>${label}</span></article>`,
            )
            .join("");

        const visibleTables = tables.filter((table) => {
            const matchesType =
                activeTableFilters.type === "all" ||
                table.type === activeTableFilters.type;
            const matchesStatus =
                activeTableFilters.status === "all" ||
                displayTableStatus(table) ===
                    normalizeTableStatus(activeTableFilters.status);
            const matchesCapacity =
                activeTableFilters.capacity === "all" ||
                `${table.min}-${table.max}` === activeTableFilters.capacity;
            return matchesType && matchesStatus && matchesCapacity;
        });
        const roomTypeName = (type) =>
            ({
                Standard: "Standard Room",
                Family: "Family Room",
                VIP: "VIP Function Room",
            })[type] || type;
        const reservationRecords = Array.from(
            reservationRows.querySelectorAll("tr[data-reservation-id]"),
        )
            .map(reservationRecordFromRow)
            .filter(
                (reservation) =>
                    reservation.customer && reservation.status !== "No-Show",
            );
        const today = localDateKey();
        const sortedTables = [...visibleTables].sort(
            (a, b) =>
                Number(a.typeId || 0) - Number(b.typeId || 0) ||
                String(a.code).localeCompare(String(b.code), undefined, {
                    numeric: true,
                }),
        );
        renderedTableReservations = [];
        const tableReservations = new Map();
        availability.innerHTML = sortedTables.length
            ? sortedTables
                  .map((table) => {
                      const tableKey = String(table.code)
                          .replace(/\s+/g, "")
                          .toUpperCase();
                      const liveBookings = reservationRecords.filter(
                          (reservation) =>
                              String(reservation.table)
                                  .replace(/\s+/g, "")
                                  .toUpperCase() === tableKey &&
                              reservationDateKey(reservation.date) === today,
                      );
                      const occupantBookings = (table.occupants || [])
                          .filter((person) => person?.name)
                          .map((person) => ({
                              customer: person.name,
                              userId: person.userId || person.user_id || "—",
                              guests: Number(person.guests) || 0,
                              schedule: person.time || person.schedule || "—",
                              date: person.date || "—",
                              status: person.status || "Pending",
                              fee: person.fee ?? "—",
                              extra: person.extra ?? "—",
                              table: table.code,
                              occupantRef: person,
                              tableRef: table,
                          }))
                          .filter(
                              (reservation) =>
                                  reservationDateKey(reservation.date) ===
                                  today,
                          );
                      const bookings = occupantBookings.length
                          ? occupantBookings
                          : liveBookings.length
                            ? liveBookings.map((reservation) => ({
                                  ...reservation,
                                  table: table.code,
                                  rowRef:
                                      Array.from(
                                          reservationRows.querySelectorAll(
                                              "tr",
                                          ),
                                      ).find(
                                          (row) =>
                                              (row.dataset.customerId || "") ===
                                                  reservation.userId &&
                                              (row.cells[1]?.textContent.trim() ||
                                                  "") === reservation.table &&
                                              (row.dataset.reservationDate ||
                                                  "") === reservation.date,
                                      ) || null,
                              }))
                            : [];
                      bookings.forEach((reservation) => {
                          reservation.table = table.code;
                          renderedTableReservations.push(reservation);
                      });
                      tableReservations.set(tableKey, bookings);
                      return `<tr><td><strong class="table-code-label">${escapeHtml(table.code)}</strong></td><td>${escapeHtml(roomTypeName(table.type))}</td><td>${Number(table.min)}–${Number(table.max)} persons</td><td><span class="table-status-pill ${statusClass(displayTableStatus(table))}">${escapeHtml(displayTableStatus(table))}</span></td><td>${bookings.length}</td><td><div class="table-dashboard-actions"><button class="outline-button" type="button" data-view-table-reservations="${escapeHtml(table.code)}">View reservations <span aria-hidden="true">›</span></button><button class="primary-button" type="button" data-update-table-status="${escapeHtml(table.id)}">Update status</button></div></td></tr>`;
                  })
                  .join("")
            : '<tr><td class="table-availability-empty" colspan="6">No tables match these filters.</td></tr>';

        const openReservationDetail = (reservation) => {
            if (!reservation) return;
            activeTableReservation = reservation;
            refreshActiveReservationDetails();
            tableReservationDetailDialog.showModal();
        };
        const openTableReservations = (tableCode) => {
            const table = tables.find(
                (entry) =>
                    String(entry.code).replace(/\s+/g, "").toUpperCase() ===
                    String(tableCode).replace(/\s+/g, "").toUpperCase(),
            );
            if (!table) return;
            const status = displayTableStatus(table);
            const reservations =
                tableReservations.get(
                    String(table.code).replace(/\s+/g, "").toUpperCase(),
                ) || [];
            document.getElementById("table-reservations-title").textContent =
                `${table.code} reservations`;
            document.getElementById(
                "table-reservations-description",
            ).textContent =
                `${roomTypeName(table.type)} good for ${Number(table.min)}–${Number(table.max)} persons`;
            const statusNode = document.getElementById(
                "table-reservations-status",
            );
            statusNode.className = `table-status-pill ${statusClass(status)}`;
            statusNode.textContent = status;
            document.getElementById("table-reservations-count").textContent =
                `${reservations.length} reservation${reservations.length === 1 ? "" : "s"}`;
            document.getElementById("table-reservations-list").innerHTML =
                reservations.length
                    ? reservations
                          .map((reservation) => {
                              const index =
                                  renderedTableReservations.indexOf(
                                      reservation,
                                  );
                              const name =
                                  reservation.customer || "Guest reservation";
                              return `<tr tabindex="0" role="button" aria-label="View reservation for ${escapeHtml(name)}" data-open-room-reservation="${index}"><td><strong>${escapeHtml(name)}</strong></td><td>${Number(reservation.guests) || "—"} ${Number(reservation.guests) === 1 ? "person" : "persons"}</td><td>${escapeHtml(reservation.schedule || "—")}</td></tr>`;
                          })
                          .join("")
                    : '<tr class="table-reservations-empty"><td colspan="3">No reservations for this room or table.</td></tr>';
            document
                .getElementById("table-reservations-list")
                .querySelectorAll("[data-open-room-reservation]")
                .forEach((row) => {
                    const openDetails = () =>
                        openReservationDetail(
                            renderedTableReservations[
                                Number(row.dataset.openRoomReservation)
                            ],
                        );
                    row.addEventListener("click", openDetails);
                    row.addEventListener("keydown", (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            openDetails();
                        }
                    });
                });
            tableReservationsDialog.showModal();
        };
        availability
            .querySelectorAll("[data-view-table-reservations]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    openTableReservations(button.dataset.viewTableReservations),
                ),
            );
        availability
            .querySelectorAll("[data-update-table-status]")
            .forEach((button) =>
                button.addEventListener("click", () =>
                    openTableStatus(Number(button.dataset.updateTableStatus)),
                ),
            );
        rows.innerHTML = tables.length
            ? tables
                  .map((table) => {
                      const status = displayTableStatus(table);
                      return `<tr><td>${escapeHtml(table.code)}</td><td>${escapeHtml(table.type)}</td><td>${table.min}–${table.max} persons</td><td><span class="status-pill ${statusClass(status)}">${escapeHtml(status)}</span></td><td><div class="action-cell"><button class="small-button edit-button" type="button" data-edit="${table.id}">Edit</button><button class="small-button table-archive-row" type="button" data-table-archive="${escapeHtml(table.id)}">Archive</button><button class="small-button delete-button" type="button" data-delete="${table.id}">Delete</button></div></td></tr>`;
                  })
                  .join("")
            : '<tr><td colspan="5">No rooms or tables are available.</td></tr>';

        rows.querySelectorAll("[data-edit]").forEach((button) =>
            button.addEventListener("click", () =>
                openEdit(Number(button.dataset.edit)),
            ),
        );
        rows.querySelectorAll("[data-delete]").forEach((button) =>
            button.addEventListener("click", () => {
                const table = tables.find(
                    (entry) => entry.id === Number(button.dataset.delete),
                );
                if (table)
                    requestDelete(
                        "table",
                        table.id,
                        `Room / table ${table.code}`,
                    );
            }),
        );
        rows.querySelectorAll("[data-table-archive]").forEach((button) =>
            button.addEventListener("click", () => {
                const table = tables.find(
                    (entry) => String(entry.id) === button.dataset.tableArchive,
                );
                if (table)
                    requestDelete(
                        "tableArchive",
                        table.id,
                        `Room / table ${table.code}`,
                    );
            }),
        );
        syncMockActionControls();
    }

    tableFilterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        activeTableFilters = {
            type: tableFilterType.value,
            status: tableFilterStatus.value,
            capacity: tableFilterCapacity.value,
        };
        render();
    });
    document
        .getElementById("table-filter-reset")
        .addEventListener("click", () => {
            tableFilterType.value = "all";
            tableFilterStatus.value = "all";
            tableFilterCapacity.value = "all";
            activeTableFilters = {
                type: "all",
                status: "all",
                capacity: "all",
            };
            render();
        });

    const reservationDateInputs = [
        "reservation-date-from",
        "reservation-date-to",
    ].map((id) => document.getElementById(id));
    const dateToLocalValue = (date) =>
        [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0"),
        ].join("-");
    const localToday = new Date();
    const todayValue = dateToLocalValue(localToday);
    reservationDateInputs.forEach((input) => {
        input.value = todayValue;
    });
    function formatReservationDate(value) {
        const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!match) return String(value || "—");
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
        }).format(
            new Date(
                Date.UTC(
                    Number(match[1]),
                    Number(match[2]) - 1,
                    Number(match[3]),
                ),
            ),
        );
    }

    function reservationStatusLabel(value) {
        const normalized = String(value || "")
            .trim()
            .toLowerCase();
        return (
            { "no-show": "No-Show", "in progress": "In Progress" }[
                normalized
            ] || normalized.replace(/\b\w/g, (letter) => letter.toUpperCase())
        );
    }

    function renderReservations(reservations) {
        reservationRows.innerHTML = reservations.length
            ? reservations
                  .map((reservation) => {
                      const status = reservationStatusLabel(reservation.status);
                      const timeSlot = `${formatReservationTime(reservation.start).toLowerCase()} – ${formatReservationTime(reservation.end).toLowerCase()}`;
                      const row = `<tr tabindex="0" data-reservation-id="${Number(reservation.id) || 0}" data-customer-id="${Number(reservation.customerId) || 0}" data-customer-name="${escapeHtml(reservation.customer || "")}" data-customer-email="${escapeHtml(reservation.email || "")}" data-customer-phone="${escapeHtml(reservation.phone || "")}" data-paid-amount="${Number(reservation.paidAmount) || 0}" data-table-id="${Number(reservation.tableId) || 0}" data-reservation-date="${escapeHtml(reservation.date || "")}" data-start-time="${escapeHtml(reservation.start || "")}" data-end-time="${escapeHtml(reservation.end || "")}" data-guests="${Number(reservation.guests) || 0}" data-max-capacity="${Number(reservation.maxCapacity) || 0}" data-edit-frequency="${Number(reservation.editFrequency)}" data-is-ongoing="${reservation.isOngoing ? "1" : "0"}" data-preorder-order-id="${Number(reservation.preOrderOrderId) || 0}" data-preorder-editable="${reservation.preOrderEditable ? "1" : "0"}" data-preorder-items="${escapeHtml(JSON.stringify(reservation.preOrderItems || []))}" data-special-requests="${escapeHtml(reservation.requests || "")}"><td>${escapeHtml(reservation.customer || "—")}</td><td>${escapeHtml(reservation.table || "—")}</td><td>${escapeHtml(formatReservationDate(reservation.date))}</td><td>${escapeHtml(timeSlot)}</td><td><span class="reservation-status ${{ Pending: "pending", Confirmed: "confirmed", Completed: "completed", Cancelled: "cancelled", Rejected: "rejected", "No-Show": "no-show" }[status] || "pending"}">${escapeHtml(status)}</span></td><td><div class="reservation-row-actions"></div></td></tr>`;
                      return row;
                  })
                  .join("")
            : '<tr class="reservation-empty"><td colspan="6">No reservations are available.</td></tr>';
        reservationRows
            .querySelectorAll("tr[data-reservation-id]")
            .forEach(refreshReservationRowActions);
        applyReservationFilters();
    }

    function updateReservationTableOptions(tableRecords) {
        const select = document.getElementById("reservation-table-filter");
        if (!select) return;
        const selected = select.value || "all";
        const codes = [
            ...new Set(
                (tableRecords || [])
                    .map((table) => String(table.code || "").trim())
                    .filter(Boolean),
            ),
        ];
        select.innerHTML =
            '<option value="all">Table: All</option>' +
            codes
                .map(
                    (code) =>
                        `<option value="${escapeHtml(code)}">${escapeHtml(code)}</option>`,
                )
                .join("");
        select.value = codes.includes(selected) ? selected : "all";
    }

    function applyReservationFilters() {
        const startDate = reservationDateInputs[0].value;
        const endDate = reservationDateInputs[1].value;
        const selectedTable = document.getElementById(
            "reservation-table-filter",
        ).value;
        const selectedStatus = document
            .getElementById("reservation-status-filter")
            .value.toLowerCase();
        reservationRows
            .querySelectorAll("tr[data-reservation-id]")
            .forEach((row) => {
                const date = row.dataset.reservationDate || "";
                const table = row.cells[1]?.textContent.trim();
                const status = row.cells[4]?.textContent.trim().toLowerCase();
                row.hidden = Boolean(
                    (startDate && date < startDate) ||
                    (endDate && date > endDate) ||
                    (selectedTable !== "all" && table !== selectedTable) ||
                    (selectedStatus !== "all" && status !== selectedStatus),
                );
            });
    }

    reservationFilterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const startDate = reservationDateInputs[0].value;
        const endDate = reservationDateInputs[1].value;
        reservationDateInputs.forEach((input) => input.setCustomValidity(""));
        if (startDate && endDate && startDate > endDate) {
            reservationDateInputs[1].setCustomValidity(
                "End date must be on or after the start date.",
            );
            reservationDateInputs[1].reportValidity();
            return;
        }
        applyReservationFilters();
    });
    reservationFilterForm.addEventListener("reset", () => {
        requestAnimationFrame(() => {
            reservationDateInputs.forEach((input) => {
                input.value = todayValue;
                input.setCustomValidity("");
            });
            applyReservationFilters();
        });
    });

    function renderReservationArchives() {
        document.getElementById("reservation-archives-count").textContent =
            `${archivedReservations.length} archived ${archivedReservations.length === 1 ? "reservation" : "reservations"}`;
        const query = document
            .getElementById("reservation-archives-search")
            .value.trim()
            .toLocaleLowerCase();
        const selectedStatus = document.getElementById(
            "reservation-archives-status",
        ).value;
        const matchingReservations = archivedReservations.filter((item) => {
            const matchesSearch =
                !query ||
                `${item.userId} ${item.table} ${item.date} ${item.status}`
                    .toLocaleLowerCase()
                    .includes(query);
            return (
                matchesSearch &&
                (selectedStatus === "all" || item.status === selectedStatus)
            );
        });
        reservationArchivesRows.innerHTML = matchingReservations.length
            ? matchingReservations
                  .map(
                      (item) =>
                          `<tr><td>${escapeHtml(item.userId)}</td><td>${escapeHtml(item.table)}</td><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.time)}</td><td>${escapeHtml(item.status)}</td><td><button class="unarchive-button" type="button" data-restore-reservation="${item.key}">Unarchive</button></td></tr>`,
                  )
                  .join("")
            : archivedReservations.length
              ? '<tr class="reservation-archives-empty"><td colspan="6"><div><h3>No matching reservations</h3><p>Try another search or status.</p></div></td></tr>'
              : '<tr class="reservation-archives-empty"><td colspan="6"><div><h3>No archived reservations yet</h3><p>Reservations you archive will appear here.</p></div></td></tr>';
        reservationArchivesRows
            .querySelectorAll("[data-restore-reservation]")
            .forEach((button) =>
                button.addEventListener("click", () => {
                    const reservation = archivedReservations.find(
                        (item) =>
                            item.key ===
                            Number(button.dataset.restoreReservation),
                    );
                    if (!reservation) return;
                    const restoredRow = reservation.row.cloneNode(true);
                    restoredRow.hidden = false;
                    refreshReservationRowActions(restoredRow);
                    reservationRows.append(restoredRow);
                    archivedReservations = archivedReservations.filter(
                        (item) => item.key !== reservation.key,
                    );
                    render();
                    renderReservationArchives();
                }),
            );
    }

    function archiveReservationRow(row) {
        if (!row) return;
        const cells = row.cells;
        const start = row.dataset.startTime || "";
        const end = row.dataset.endTime || "";
        archivedReservations.push({
            key: Date.now() + Math.floor(Math.random() * 1000),
            userId: cells[0]?.textContent.trim() || "",
            table: cells[1]?.textContent.trim() || "",
            date: row.dataset.reservationDate || "",
            time: `${formatReservationTime(start)} – ${formatReservationTime(end)}`,
            status: cells[4]?.textContent.trim() || "",
            row: row.cloneNode(true),
        });
        row.remove();
        render();
        renderReservationArchives();
    }

    reservationRows
        .querySelectorAll("tr")
        .forEach(refreshReservationRowActions);
    reservationRows.addEventListener("click", (event) => {
        const row = event.target.closest("tr");
        if (!row || !reservationRows.contains(row)) return;
        const actionButton = event.target.closest("[data-reservation-action]");
        if (actionButton) {
            event.stopPropagation();
            if (actionButton.disabled) return;
            activeTableReservation = reservationRecordFromRow(row);
            const action = actionButton.dataset.reservationAction;
            if (action === "review")
                showReservationDetails(activeTableReservation);
            if (action === "edit") openReservationEdit();
            if (action === "cancel")
                openReservationConfirmation("cancel", false);
            if (action === "archive") archiveReservationFromRow(row);
            return;
        }
        showReservationDetails(reservationRecordFromRow(row));
    });
    reservationRows.addEventListener("keydown", (event) => {
        if (event.target !== event.target.closest("tr")) return;
        if (!["Enter", " "].includes(event.key)) return;
        event.preventDefault();
        showReservationDetails(reservationRecordFromRow(event.target));
    });
    document
        .getElementById("reservation-archives-button")
        .addEventListener("click", () => {
            document.getElementById("reservation-archives-search").value = "";
            document.getElementById("reservation-archives-status").value =
                "all";
            renderReservationArchives();
            reservationArchivesDialog.showModal();
        });
    document
        .getElementById("reservation-archives-search")
        .addEventListener("input", renderReservationArchives);
    document
        .getElementById("reservation-archives-status")
        .addEventListener("change", renderReservationArchives);
    document
        .getElementById("close-reservation-archives")
        .addEventListener("click", () => reservationArchivesDialog.close());
    reservationArchivesDialog.addEventListener("click", (event) => {
        if (event.target === reservationArchivesDialog)
            reservationArchivesDialog.close();
    });
    document
        .getElementById("close-table-reservation-detail")
        .addEventListener("click", () => tableReservationDetailDialog.close());
    document
        .getElementById("close-table-reservation-detail-footer")
        .addEventListener("click", () => tableReservationDetailDialog.close());
    tableReservationDetailDialog.addEventListener("click", (event) => {
        if (event.target === tableReservationDetailDialog)
            tableReservationDetailDialog.close();
    });
    document
        .getElementById("edit-table-reservation")
        .addEventListener("click", openReservationEdit);
    document
        .getElementById("approve-table-reservation")
        .addEventListener("click", () =>
            updateActiveReservationStatus("Confirmed"),
        );
    document
        .getElementById("reject-table-reservation")
        .addEventListener("click", () => openReservationConfirmation("reject"));
    document
        .getElementById("cancel-accepted-reservation")
        .addEventListener("click", () => {
            openReservationConfirmation("cancel");
        });
    document
        .getElementById("keep-reservation")
        .addEventListener("click", () => reservationCancelDialog.close());
    document
        .getElementById("confirm-cancel-reservation")
        .addEventListener("click", () => {
            reservationCancelDialog.close();
            updateActiveReservationStatus(
                reservationConfirmationAction === "reject"
                    ? "Rejected"
                    : "Cancelled",
            );
        });
    reservationCancelDialog.addEventListener("click", (event) => {
        if (event.target === reservationCancelDialog)
            reservationCancelDialog.close();
    });
    reservationCancelDialog.addEventListener("close", () => {
        if (
            reservationConfirmationReturnToDetails &&
            activeTableReservation &&
            !tableReservationDetailDialog.open &&
            !tableReservationEditDialog.open &&
            !deleteDialog.open
        )
            tableReservationDetailDialog.showModal();
        reservationConfirmationReturnToDetails = true;
    });
    document
        .getElementById("archive-table-reservation")
        .addEventListener("click", () => {
            const reservation = activeTableReservation;
            if (!reservation) return;
            let row = reservation.rowRef;
            if (!row) {
                row = document.createElement("tr");
                const cells = [
                    reservation.userId,
                    reservation.table,
                    reservation.date,
                    reservation.start || "",
                    reservation.end || "",
                    reservation.guests,
                    reservation.status,
                    reservation.fee,
                    reservation.extra,
                    "",
                ];
                cells.forEach((value) => {
                    const cell = document.createElement("td");
                    cell.textContent = String(value ?? "");
                    row.append(cell);
                });
            }
            row.__tableReservationSource = reservation;
            const label = `Reservation for table ${reservation.table || ""} on ${reservation.date || ""}`;
            reservationArchiveReturnToDetails = true;
            tableReservationDetailDialog.close();
            requestDelete("reservationArchive", row, label);
        });
    tableReservationsDialog.addEventListener("click", (event) => {
        if (event.target === tableReservationsDialog)
            tableReservationsDialog.close();
    });
    document
        .getElementById("close-table-reservations")
        .addEventListener("click", () => tableReservationsDialog.close());
    document
        .getElementById("close-table-status")
        .addEventListener("click", () => tableStatusDialog.close());
    document
        .getElementById("cancel-table-status")
        .addEventListener("click", () => tableStatusDialog.close());
    tableStatusDialog.addEventListener("click", (event) => {
        if (event.target === tableStatusDialog) tableStatusDialog.close();
    });
    document
        .getElementById("table-status-form")
        .addEventListener("submit", async (event) => {
            event.preventDefault();
            const table = tables.find(
                (entry) => Number(entry.id) === Number(activeStatusTableId),
            );
            const selected = document.querySelector(
                '#table-status-form [name="new_table_status"]:checked',
            );
            if (!table || !selected) return;
            if (
                !allowedTableStatuses(getCurrentTableStatus(table)).includes(
                    selected.value,
                )
            )
                return;
            const saveButton = document.querySelector(
                '#table-status-form [type="submit"]',
            );
            const error = document.getElementById("table-status-error");
            saveButton.disabled = true;
            error.textContent = "";
            try {
                await recordsRequest({
                    action: "save",
                    kind: "table",
                    id: table.id,
                    code: table.code,
                    typeId: table.typeId,
                    min: table.min,
                    max: table.max,
                    status: selected.value,
                });
                tableStatusDialog.close();
                await loadManagerRecords();
            } catch (saveError) {
                error.textContent = saveError.message;
            } finally {
                saveButton.disabled = false;
            }
        });
    const closeReservationEdit = () => tableReservationEditDialog.close();
    document
        .getElementById("close-table-reservation-edit")
        .addEventListener("click", closeReservationEdit);
    document
        .getElementById("cancel-table-reservation-edit")
        .addEventListener("click", closeReservationEdit);
    tableReservationEditDialog.addEventListener("click", (event) => {
        if (event.target === tableReservationEditDialog)
            tableReservationEditDialog.close();
    });
    tableReservationEditForm.addEventListener("click", (event) => {
        const quantityButton = event.target.closest("[data-preorder-quantity]");
        const removeButton = event.target.closest("[data-preorder-remove]");
        if (quantityButton) {
            const index = Number(quantityButton.dataset.preorderQuantity);
            const item = reservationEditDraftItems[index];
            if (!item) return;
            item.quantity = Math.max(
                1,
                (Number(item.quantity) || 1) +
                    Number(quantityButton.dataset.step || 0),
            );
            renderReservationPreorderDraft();
        }
        if (removeButton) {
            reservationEditDraftItems.splice(
                Number(removeButton.dataset.preorderRemove),
                1,
            );
            renderReservationPreorderDraft();
        }
    });
    document
        .getElementById("add-reservation-preorder")
        .addEventListener("click", () => {
            const select = document.getElementById(
                "edit-reservation-preorder-select",
            );
            const item = menuItems.find(
                (entry) => Number(entry.id) === Number(select.value),
            );
            if (!item) return;
            const existing = reservationEditDraftItems.find(
                (entry) => Number(entry.id) === Number(item.id),
            );
            if (existing) existing.quantity += 1;
            else
                reservationEditDraftItems.push({
                    id: Number(item.id),
                    name: item.name,
                    quantity: 1,
                    price: Number(item.price) || 0,
                });
            select.value = "";
            renderReservationPreorderDraft();
        });
    tableReservationEditForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const reservation = activeTableReservation;
        if (!reservation || !canEditReservation(reservation)) return;
        const date = document.getElementById("edit-reservation-date").value;
        const start = document.getElementById(
            "edit-reservation-time-slot",
        ).value;
        const guests = Number(
            document.getElementById("edit-reservation-guests").value,
        );
        const tableId = Number(
            document.getElementById("edit-reservation-table").value,
        );
        const maxCapacity = Number(
            document.getElementById("edit-reservation-guests").max,
        );
        const specialRequests = document.getElementById(
            "edit-reservation-requests",
        ).value;
        const status = document.getElementById("edit-reservation-status").value;
        const error = document.getElementById("table-reservation-edit-error");
        error.textContent = "";
        if (
            !Number.isInteger(guests) ||
            guests < 1 ||
            guests > maxCapacity ||
            !tableId
        ) {
            error.textContent = `Choose a room or table and enter 1–${maxCapacity} guests.`;
            return;
        }
        const isMonday =
            date && new Date(`${date}T00:00:00Z`).getUTCDay() === 1;
        const currentStatus = String(reservation.status || "").toLowerCase();
        const allowedStatuses =
            currentStatus === "confirmed"
                ? ["confirmed", "cancelled"]
                : ["ongoing"];
        if (!allowedStatuses.includes(status)) {
            error.textContent =
                "Choose a valid status change for this reservation.";
            return;
        }
        if (currentStatus === "confirmed" && status === "cancelled") {
            const saveButton =
                tableReservationEditForm.querySelector('[type="submit"]');
            saveButton.disabled = true;
            try {
                const result = await recordsRequest({
                    action: "editReservation",
                    kind: "reservation",
                    id: Number(
                        reservation.id ||
                            reservation.rowRef?.dataset.reservationId,
                    ),
                    status,
                });
                tableReservationEditDialog.close();
                await loadManagerRecords();
                if (result.emailWarning)
                    window.alert(
                        "The reservation was cancelled, but the customer notification email could not be sent. Check the server error log.",
                    );
            } catch (saveError) {
                error.textContent = saveError.message;
            } finally {
                saveButton.disabled = false;
            }
            return;
        }
        if (
            !reservation.isOngoing &&
            (!date ||
                date < reservationEditDateWindow.min ||
                date > reservationEditDateWindow.max ||
                isMonday ||
                ![
                    "10:00",
                    "12:00",
                    "14:00",
                    "16:00",
                    "18:00",
                    "20:00",
                ].includes(start))
        ) {
            error.textContent = isMonday
                ? "The restaurant is closed on Mondays. Choose another reservation date."
                : "Choose a date from tomorrow through one month from today and a two-hour time slot between 10:00 am and 10:00 pm.";
            return;
        }
        const saveButton =
            tableReservationEditForm.querySelector('[type="submit"]');
        saveButton.disabled = true;
        try {
            const result = await recordsRequest({
                action: "editReservation",
                kind: "reservation",
                id: Number(
                    reservation.id || reservation.rowRef?.dataset.reservationId,
                ),
                date,
                tableId,
                start,
                guests,
                status,
                notes: specialRequests,
                items: reservationEditDraftItems.map((item) => ({
                    id: Number(item.id),
                    quantity: Number(item.quantity),
                })),
            });
            tableReservationEditDialog.close();
            await loadManagerRecords();
            if (result.emailWarning)
                window.alert(
                    "The reservation was updated, but the customer email could not be sent. Check the server error log.",
                );
        } catch (saveError) {
            error.textContent = saveError.message;
        } finally {
            saveButton.disabled = false;
        }
    });

    function openEdit(id) {
        const table = tables.find((item) => item.id === id);
        if (!table) return;
        editingId = id;
        dialog.classList.remove("adding");
        document.getElementById("edit-dialog-kicker").textContent =
            "Edit Room / Table";
        document.getElementById("table-edit-title").textContent =
            "Edit Room / Table";
        form.querySelector('[type="submit"]').textContent = "Save Changes";
        document.getElementById("table-edit-summary").textContent =
            `${table.code} · ${table.type}`;
        codeInput.value = table.code;
        setTableTypeOptions(table.typeId);
        minInput.value = table.min;
        maxInput.value = table.max;
        setTableStatusChoices(getCurrentTableStatus(table));
        formError.textContent = "";
        dialog.showModal();
    }

    function openAdd() {
        editingId = null;
        dialog.classList.add("adding");
        document.getElementById("edit-dialog-kicker").textContent =
            "Add Room / Table";
        document.getElementById("table-edit-title").textContent =
            "Add Room / Table";
        form.querySelector('[type="submit"]').textContent = "Save";
        document.getElementById("table-edit-summary").textContent =
            "Enter the new room or table details.";
        form.reset();
        codeInput.value = "";
        setTableTypeOptions(tableTypes[0]?.id);
        statusInput.replaceChildren(
            ...["Available", "Reserved", "Occupied", "Clean-up"].map(
                (status) => new Option(status, status),
            ),
        );
        statusInput.value = "Available";
        formError.textContent = "";
        dialog.showModal();
    }

    typeInput.addEventListener("change", () => {
        const type = tableTypes.find(
            (item) => item.id === Number(typeInput.value),
        );
        if (!type) return;
        minInput.value = type.min;
        maxInput.value = type.max;
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const code = codeInput.value.trim();
        const min = Number(minInput.value);
        const max = Number(maxInput.value);
        if (min < 1 || max < min) {
            formError.textContent = "Enter a valid guest capacity range.";
            return;
        }
        const typeId = Number(typeInput.value);
        if (!typeId || !tableTypes.some((type) => type.id === typeId)) {
            formError.textContent = "Choose a valid room or table type.";
            return;
        }
        const existing = tables.find(
            (table) => Number(table.id) === Number(editingId),
        );
        const selectedStatus = statusInput.value;
        if (usingMockTables) {
            formError.textContent =
                "Room and table data could not be loaded from the database. Reload and try again.";
            return;
        }
        if (
            existing &&
            !allowedTableStatuses(getCurrentTableStatus(existing)).includes(
                selectedStatus,
            )
        ) {
            formError.textContent =
                "Choose a status allowed from the table’s current status.";
            return;
        }
        const normalizedCode = code.replace(/\s+/g, "").toUpperCase();
        const duplicate = tables.some(
            (table) =>
                String(table.code).replace(/\s+/g, "").toUpperCase() ===
                    normalizedCode && Number(table.id) !== Number(editingId),
        );
        if (duplicate) {
            formError.textContent =
                "That room or table code is already in use.";
            return;
        }
        const saveButton = form.querySelector('[type="submit"]');
        saveButton.disabled = true;
        formError.textContent = "";
        try {
            await recordsRequest({
                action: "save",
                kind: "table",
                id: existing?.id || 0,
                code: normalizedCode,
                typeId,
                min,
                max,
                status: selectedStatus,
            });
            dialog.close();
            await loadManagerRecords();
        } catch (saveError) {
            formError.textContent = saveError.message;
        } finally {
            saveButton.disabled = false;
        }
    });

    document
        .getElementById("add-table-button")
        .addEventListener("click", openAdd);
    document
        .getElementById("close-edit-dialog")
        .addEventListener("click", () => dialog.close());
    document
        .getElementById("cancel-edit-dialog")
        .addEventListener("click", () => dialog.close());
    document
        .getElementById("confirm-delete-button")
        .addEventListener("click", confirmDelete);
    document
        .getElementById("cancel-delete-button")
        .addEventListener("click", () => {
            const returnToReservation =
                pendingDelete?.type === "reservationArchive" &&
                reservationArchiveReturnToDetails &&
                activeTableReservation;
            pendingDelete = null;
            reservationArchiveReturnToDetails = false;
            deleteDialog.close();
            if (returnToReservation) tableReservationDetailDialog.showModal();
        });
    deleteDialog.addEventListener("close", () => {
        const returnToReservation =
            pendingDelete?.type === "reservationArchive" &&
            reservationArchiveReturnToDetails &&
            activeTableReservation;
        pendingDelete = null;
        reservationArchiveReturnToDetails = false;
        if (returnToReservation) tableReservationDetailDialog.showModal();
    });
    deleteDialog.addEventListener("click", (event) => {
        if (event.target === deleteDialog) deleteDialog.close();
    });
    document
        .getElementById("add-staff-button")
        .addEventListener("click", openStaffAdd);
    document
        .getElementById("close-staff-dialog")
        .addEventListener("click", () => staffDialog.close());
    document
        .getElementById("cancel-staff-dialog")
        .addEventListener("click", () => staffDialog.close());
    [
        ["staff-password", "staff-password-toggle"],
        ["staff-confirm-password", "staff-confirm-password-toggle"],
    ].forEach(([inputId, buttonId]) => {
        const passwordInput = document.getElementById(inputId);
        const toggle = document.getElementById(buttonId);
        toggle.addEventListener("click", () => {
            const showPassword = passwordInput.type === "password";
            passwordInput.type = showPassword ? "text" : "password";
            toggle.setAttribute("aria-pressed", String(showPassword));
            toggle.setAttribute(
                "aria-label",
                showPassword ? "Hide password" : "Show password",
            );
            toggle.title = showPassword ? "Hide password" : "Show password";
        });
    });
    customerDialogBack.addEventListener("click", () => customerDialog.close());
    customerDialogReplyAction.addEventListener("click", () =>
        setInquiryReplyMode(true),
    );
    inquiryDialogTabs
        .querySelectorAll("[data-inquiry-tab]")
        .forEach((button) => {
            button.addEventListener("click", () =>
                setInquiryReplyMode(button.dataset.inquiryTab === "reply"),
            );
        });
    document
        .getElementById("add-menu-item-button")
        .addEventListener("click", openMenuAdd);
    document
        .getElementById("cancel-menu-dialog")
        .addEventListener("click", () => menuDialog.close());
    menuPhotoChooseButton.addEventListener("click", () =>
        menuPhotoInput.click(),
    );
    menuPhotoRemoveButton.addEventListener("click", () => {
        menuPhotoChanged = true;
        menuPhotoInput.value = "";
        setMenuPhotoPreview("");
    });
    menuPhotoInput.addEventListener("change", () => {
        const file = menuPhotoInput.files?.[0];
        if (!file) return;
        const formMessage = document.getElementById("menu-form-error");
        if (!file.type.startsWith("image/")) {
            formMessage.textContent =
                "Choose an image file for the dish photo.";
            menuPhotoInput.value = "";
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            formMessage.textContent = "Choose a dish photo smaller than 5 MB.";
            menuPhotoInput.value = "";
            return;
        }
        const reader = new FileReader();
        reader.addEventListener("load", () => {
            menuPhotoChanged = true;
            setMenuPhotoPreview(
                typeof reader.result === "string" ? reader.result : "",
            );
            formMessage.textContent = "";
        });
        reader.addEventListener("error", () => {
            formMessage.textContent =
                "The dish photo could not be opened. Choose another image.";
        });
        reader.readAsDataURL(file);
    });
    orderDialog.addEventListener("click", (event) => {
        if (event.target.id === "close-order-dialog") orderDialog.close();
    });
    menuForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const name = document.getElementById("menu-name").value.trim();
        const description = document
            .getElementById("menu-description")
            .value.trim();
        const categoryId = Number(
            document.getElementById("menu-category").value,
        );
        const category = menuTypes.find((type) => type.id === categoryId)?.name;
        const prepMinutes = Number(
            document.getElementById("menu-prep-time").value,
        );
        const price = Number(document.getElementById("menu-price").value);
        const isAvailable =
            document.getElementById("menu-availability").value === "1";
        const formMessage = document.getElementById("menu-form-error");
        if (
            !Number.isFinite(prepMinutes) ||
            prepMinutes < 1 ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            formMessage.textContent =
                "Enter a valid preparation time and price.";
            return;
        }
        if (!category) {
            formMessage.textContent = "Choose a valid menu category.";
            return;
        }
        const saveButton = document.getElementById("menu-save-button");
        saveButton.disabled = true;
        try {
            if (usingMockMenu) {
                formMessage.textContent =
                    "This dish could not be saved. Please try again.";
                return;
            }
            const payload = new FormData();
            payload.set("action", "save");
            payload.set("kind", "menu");
            payload.set("id", String(editingMenuId || 0));
            payload.set("name", name);
            payload.set("description", description);
            payload.set("categoryId", String(categoryId));
            payload.set("prepMinutes", String(prepMinutes));
            payload.set("price", String(price));
            payload.set("isAvailable", String(isAvailable));
            // Read the current file directly so a quick submit cannot race the
            // asynchronous preview FileReader and omit the upload.
            payload.set("imageSelected", menuPhotoInput.files?.[0] ? "1" : "0");
            if (menuPhotoInput.files?.[0])
                payload.set("itemImage", menuPhotoInput.files[0]);
            if (menuPhotoChanged && !menuPhotoInput.files?.[0])
                payload.set("removeImage", "1");
            await recordsRequest(payload);
            menuPhotoOverrides.clear();
            menuDialog.close();
            await loadManagerRecords();
        } catch (error) {
            formMessage.textContent = error.message;
        } finally {
            saveButton.disabled = false;
        }
    });
    inquiryReplyForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const inquiry = inquiries.find((item) => item.id === activeInquiryId);
        if (!inquiry) return;
        const reply = document
            .getElementById("inquiry-reply-text")
            .value.trim();
        const sendButton = document.getElementById(
            "customer-dialog-send-reply",
        );
        sendButton.disabled = true;
        try {
            await recordsRequest({
                action: "reply",
                kind: "inquiries",
                id: Number(inquiry.recordId),
                reply,
            });
            await loadManagerRecords();
            customerDialog.close();
        } catch (error) {
            document.getElementById("customer-dialog-error").textContent =
                error.message;
        } finally {
            sendButton.disabled = false;
        }
    });
    staffForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const surname = document.getElementById("staff-surname").value.trim();
        const firstname = document
            .getElementById("staff-firstname")
            .value.trim();
        const middlename = document
            .getElementById("staff-middlename")
            .value.trim();
        const email = document.getElementById("staff-email").value.trim();
        const role = document.getElementById("staff-role").value;
        const status = document.getElementById("staff-status").value;
        const phone = document.getElementById("staff-phone").value.trim();
        const password = document.getElementById("staff-password").value;
        const confirmPassword = document.getElementById(
            "staff-confirm-password",
        ).value;
        const formMessage = document.getElementById("staff-form-error");
        const saveButton = staffForm.querySelector('[type="submit"]');
        if (!role) {
            formMessage.textContent =
                "Select whether this account is for a staff member or manager.";
            return;
        }
        if (!editingStaffId && (password.length < 8 || !/\d/.test(password))) {
            formMessage.textContent =
                "Use at least 8 characters, including a number.";
            return;
        }
        if (!editingStaffId && password !== confirmPassword) {
            formMessage.textContent = "The passwords do not match.";
            return;
        }
        saveButton.disabled = true;
        if (usingMockStaff) {
            formMessage.textContent =
                "This account could not be saved. Please try again.";
            saveButton.disabled = false;
            return;
        }
        void recordsRequest({
            action: "save",
            kind: "account",
            id: editingStaffId || 0,
            surname,
            firstname,
            middlename,
            email,
            phone,
            password,
            role,
            status,
        })
            .then(async (result) => {
                staffDialog.close();
                await loadManagerRecords();
                if (result.emailWarning)
                    window.alert(
                        "The account was created, but the email with its sign-in details could not be sent. Check the server error log.",
                    );
            })
            .catch((error) => {
                formMessage.textContent = error.message;
            })
            .finally(() => {
                saveButton.disabled = false;
            });
    });
    document.querySelectorAll("[data-manager-tab]").forEach((tab) =>
        tab.addEventListener("click", () => {
            const selectedView = tab.dataset.managerTab;
            document.body.classList.toggle(
                "menu-table-active",
                selectedView === "menu",
            );
            document.querySelectorAll("[data-manager-tab]").forEach((item) => {
                const selected = item === tab;
                item.classList.toggle("active", selected);
                item.setAttribute("aria-selected", String(selected));
            });
            document.querySelectorAll("[data-manager-view]").forEach((view) => {
                view.hidden = view.dataset.managerView !== selectedView;
            });
            window.scrollTo(0, 0);
        }),
    );
    const requestedManagerTab = new URLSearchParams(window.location.search).get(
        "tab",
    );
    if (requestedManagerTab) {
        document
            .querySelector(
                '[data-manager-tab="' + CSS.escape(requestedManagerTab) + '"]',
            )
            ?.click();
    }
    renderOrders();
    renderStaff();
    renderCustomers();
    renderMenu();
    render();
    void loadManagerRecords();
    window.setInterval(() => {
        if (
            document.visibilityState === "visible" &&
            !document.querySelector("dialog[open]")
        ) {
            void loadManagerRecords();
        }
    }, 60000);
})();
