const STORAGE_KEY = "personal_expense_tracker_v1";
const MIN_BALANCE_KEY = "personal_expense_min_bank_balance_v1";
const DEFAULT_MIN_BANK_BALANCE = 2000;

const PALETTE = [
  "#0f766e",
  "#ea580c",
  "#2563eb",
  "#db2777",
  "#7c3aed",
  "#ca8a04",
  "#dc2626",
  "#4b5563",
];

// DOM elements
const menuBtn = document.getElementById("menu-btn");
const closeDrawerBtn = document.getElementById("close-drawer-btn");
const sideDrawer = document.getElementById("side-drawer");
const drawerBackdrop = document.getElementById("drawer-backdrop");
const navItems = document.querySelectorAll(".nav-item");
const topbarAddBtn = document.getElementById("topbar-add-btn");
const navTxCount = document.getElementById("nav-tx-count");

const monthPrevBtn = document.getElementById("month-prev-btn");
const monthNextBtn = document.getElementById("month-next-btn");
const monthLabel = document.getElementById("month-label");

const views = {
  overview: document.getElementById("view-overview"),
  add: document.getElementById("view-add"),
  transactions: document.getElementById("view-transactions"),
  categories: document.getElementById("view-categories"),
};

// Overview elements
const summaryIncome = document.getElementById("summary-income");
const summaryExpense = document.getElementById("summary-expense");
const summaryIncomeSplit = document.getElementById("summary-income-split");
const summaryExpenseSplit = document.getElementById("summary-expense-split");
const bankUsableEl = document.getElementById("bank-usable");
const bankUsableLabelEl = document.getElementById("bank-usable-label");
const bankTotalLineEl = document.getElementById("bank-total-line");
const bankMinAlertEl = document.getElementById("bank-min-alert");
const cashBalanceEl = document.getElementById("cash-balance");
const editMinBtn = document.getElementById("edit-min-btn");
const totalWithMinLabelEl = document.getElementById("total-with-min-label");
const totalWithoutMinLabelEl = document.getElementById("total-without-min-label");
const totalWithMinEl = document.getElementById("total-with-min");
const totalWithoutMinEl = document.getElementById("total-without-min");
const donutCountPill = document.getElementById("donut-count-pill");
const donutContent = document.getElementById("donut-content");
const donutSvg = document.getElementById("donut-svg");
const donutTotal = document.getElementById("donut-total");
const donutLegend = document.getElementById("donut-legend");
const donutEmpty = document.getElementById("donut-empty");
const barChartWrap = document.getElementById("bar-chart-wrap");
const barSvg = document.getElementById("bar-svg");
const barHighlight = document.getElementById("bar-highlight");
const barEmpty = document.getElementById("bar-empty");
const recentList = document.getElementById("recent-list");
const recentEmpty = document.getElementById("recent-empty");
const viewAllTxBtn = document.getElementById("view-all-tx-btn");

// Form elements
const formHeading = document.getElementById("form-heading");
const typeExpenseBtn = document.getElementById("type-expense-btn");
const typeIncomeBtn = document.getElementById("type-income-btn");
const modeLabel = document.getElementById("mode-label");
const modeBankBtn = document.getElementById("mode-bank-btn");
const modeCashBtn = document.getElementById("mode-cash-btn");
const txForm = document.getElementById("tx-form");
const amountInput = document.getElementById("amount-input");
const categoryInput = document.getElementById("category-input");
const dateInput = document.getElementById("date-input");
const noteInput = document.getElementById("note-input");
const submitBtn = document.getElementById("submit-btn");
const cancelFormBtn = document.getElementById("cancel-form-btn");

// Transactions view elements
const filterType = document.getElementById("filter-type");
const filterMode = document.getElementById("filter-mode");
const filterCategory = document.getElementById("filter-category");
const txList = document.getElementById("tx-list");
const txEmpty = document.getElementById("tx-empty");
const txFilteredTotal = document.getElementById("tx-filtered-total");

// Category breakdown elements
const catTabExpense = document.getElementById("cat-tab-expense");
const catTabIncome = document.getElementById("cat-tab-income");
const catTotalPill = document.getElementById("cat-total-pill");
const categoryBreakdownList = document.getElementById("category-breakdown-list");
const categoryBreakdownEmpty = document.getElementById("category-breakdown-empty");

// Info modal elements
const infoBackdrop = document.getElementById("info-backdrop");
const infoModal = document.getElementById("info-modal");
const closeInfoBtn = document.getElementById("close-info-btn");
const infoTxAmount = document.getElementById("info-tx-amount");
const infoTxType = document.getElementById("info-tx-type");
const infoTxCategory = document.getElementById("info-tx-category");
const infoTxMode = document.getElementById("info-tx-mode");
const infoTxDate = document.getElementById("info-tx-date");
const infoTxCreated = document.getElementById("info-tx-created");
const infoTxNote = document.getElementById("info-tx-note");
const infoEditBtn = document.getElementById("info-edit-btn");
const infoDeleteBtn = document.getElementById("info-delete-btn");

// Min balance modal elements
const minBackdrop = document.getElementById("min-backdrop");
const minModal = document.getElementById("min-modal");
const closeMinBtn = document.getElementById("close-min-btn");
const cancelMinBtn = document.getElementById("cancel-min-btn");
const minForm = document.getElementById("min-form");
const minBalanceInput = document.getElementById("min-balance-input");

// App state
const now = new Date();
let transactions = loadTransactions();
let minBankBalance = loadMinBankBalance();
let selectedYear = now.getFullYear();
let selectedMonth = now.getMonth(); // 0-11
let formType = "expense";
let formMode = "bank";
let breakdownType = "expense";
let editingId = null;
let selectedInfoId = null;

function loadTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadMinBankBalance() {
  try {
    const raw = localStorage.getItem(MIN_BALANCE_KEY);
    if (raw === null) return DEFAULT_MIN_BANK_BALANCE;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0
      ? parsed
      : DEFAULT_MIN_BANK_BALANCE;
  } catch {
    return DEFAULT_MIN_BANK_BALANCE;
  }
}

function saveMinBankBalance(value) {
  localStorage.setItem(MIN_BALANCE_KEY, String(value));
}

function formatRupees(amount) {
  const num = Number(amount) || 0;
  const absFormatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(num));
  return num < 0 ? `-${absFormatted}` : absFormatted;
}

function getTodayString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(isoStr) {
  if (!isoStr) return "—";
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getMonthKey(year, month) {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

function getMonthTransactions() {
  const key = getMonthKey(selectedYear, selectedMonth);
  return transactions
    .filter((tx) => tx.date && tx.date.startsWith(key))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function getPaymentMode(tx) {
  return tx.paymentMode === "cash" ? "cash" : "bank";
}

function formatPaymentMode(mode) {
  return mode === "cash" ? "Hand Cash (Purse)" : "Bank (Online)";
}

function calculateBalancesUpToSelectedMonth() {
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const monthEndKey = `${getMonthKey(selectedYear, selectedMonth)}-${String(
    daysInMonth
  ).padStart(2, "0")}`;

  let bankIncome = 0;
  let bankExpense = 0;
  let cashIncome = 0;
  let cashExpense = 0;

  transactions.forEach((tx) => {
    if (!tx.date || tx.date > monthEndKey) return;
    const mode = getPaymentMode(tx);
    if (tx.type === "income") {
      if (mode === "cash") cashIncome += tx.amount;
      else bankIncome += tx.amount;
    } else {
      if (mode === "cash") cashExpense += tx.amount;
      else bankExpense += tx.amount;
    }
  });

  const bankTotal = bankIncome - bankExpense;
  const bankUsable = Math.max(0, bankTotal - minBankBalance);
  const bankShortfall =
    bankTotal < minBankBalance ? minBankBalance - bankTotal : 0;
  const cashBalance = cashIncome - cashExpense;

  return {
    bankTotal,
    bankUsable,
    bankShortfall,
    cashBalance,
    totalWithMin: bankTotal + cashBalance,
    totalSpendable: bankUsable + cashBalance,
  };
}

function getCategoryColor(index = 0) {
  return PALETTE[index % PALETTE.length];
}

// Drawer & View Navigation
function openDrawer() {
  sideDrawer.classList.add("open");
  drawerBackdrop.classList.remove("hidden");
}

function closeDrawer() {
  sideDrawer.classList.remove("open");
  drawerBackdrop.classList.add("hidden");
}

function switchView(viewName) {
  Object.entries(views).forEach(([name, el]) => {
    el.classList.toggle("hidden", name !== viewName);
  });
  navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });
  closeDrawer();
}

menuBtn.addEventListener("click", openDrawer);
closeDrawerBtn.addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    const viewName = item.dataset.view;
    if (viewName === "add" && !editingId) {
      resetForm();
    }
    switchView(viewName);
  });
});

topbarAddBtn.addEventListener("click", () => {
  resetForm();
  switchView("add");
  amountInput.focus();
});

viewAllTxBtn.addEventListener("click", () => switchView("transactions"));

// Month Switcher
monthPrevBtn.addEventListener("click", () => {
  selectedMonth -= 1;
  if (selectedMonth < 0) {
    selectedMonth = 11;
    selectedYear -= 1;
  }
  render();
});

monthNextBtn.addEventListener("click", () => {
  selectedMonth += 1;
  if (selectedMonth > 11) {
    selectedMonth = 0;
    selectedYear += 1;
  }
  render();
});

// Form Handling
function setFormType(type, selectedCategory = "") {
  formType = type;
  typeExpenseBtn.classList.toggle("active", type === "expense");
  typeIncomeBtn.classList.toggle("active", type === "income");
  modeLabel.textContent = type === "expense" ? "Paid Via *" : "Received In *";
  categoryInput.placeholder =
    type === "expense"
      ? "e.g., Food, Travel, Bills"
      : "e.g., Salary, Freelance, Gift";
  if (selectedCategory) {
    categoryInput.value = selectedCategory;
  }
}

function setFormMode(mode) {
  formMode = mode === "cash" ? "cash" : "bank";
  modeBankBtn.classList.toggle("active", formMode === "bank");
  modeCashBtn.classList.toggle("active", formMode === "cash");
}

typeExpenseBtn.addEventListener("click", () => setFormType("expense"));
typeIncomeBtn.addEventListener("click", () => setFormType("income"));
modeBankBtn.addEventListener("click", () => setFormMode("bank"));
modeCashBtn.addEventListener("click", () => setFormMode("cash"));

function resetForm() {
  txForm.reset();
  editingId = null;
  formHeading.textContent = "Add Transaction";
  submitBtn.textContent = "Save Transaction";
  setFormType("expense");
  setFormMode("bank");
  dateInput.value = getTodayString();
}

function startEdit(tx) {
  closeInfoModal();
  editingId = tx.id;
  formHeading.textContent = "Edit Transaction";
  submitBtn.textContent = "Save Changes";
  setFormType(tx.type, tx.category);
  setFormMode(getPaymentMode(tx));
  amountInput.value = tx.amount;
  dateInput.value = tx.date;
  noteInput.value = tx.note || "";
  switchView("add");
  amountInput.focus();
}

txForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const amount = Math.round(parseFloat(amountInput.value) * 100) / 100;
  const category = categoryInput.value.trim();
  const date = dateInput.value;
  const note = noteInput.value.trim();

  if (!Number.isFinite(amount) || amount <= 0 || !category || !date) return;

  if (editingId) {
    transactions = transactions.map((tx) =>
      tx.id === editingId
        ? {
            ...tx,
            type: formType,
            paymentMode: formMode,
            amount,
            category,
            date,
            note,
          }
        : tx
    );
  } else {
    transactions.push({
      id: Date.now().toString(),
      type: formType,
      paymentMode: formMode,
      amount,
      category,
      date,
      note,
      createdAt: new Date().toISOString(),
    });
  }

  // Jump month switcher to the saved transaction's month
  const [y, m] = date.split("-").map(Number);
  selectedYear = y;
  selectedMonth = m - 1;

  saveTransactions();
  resetForm();
  render();
  switchView("overview");
});

cancelFormBtn.addEventListener("click", () => {
  resetForm();
  switchView("overview");
});

// Info Modal
function openInfoModal(tx) {
  selectedInfoId = tx.id;
  const sign = tx.type === "income" ? "+" : "-";
  infoTxAmount.textContent = `${sign}${formatRupees(tx.amount)}`;
  infoTxAmount.style.color =
    tx.type === "income" ? "var(--income)" : "var(--expense)";
  infoTxType.textContent = tx.type === "income" ? "Income" : "Expense";
  infoTxCategory.textContent = tx.category;
  infoTxMode.textContent = formatPaymentMode(getPaymentMode(tx));
  infoTxDate.textContent = formatDate(tx.date);
  infoTxCreated.textContent = formatDateTime(tx.createdAt);
  infoTxNote.textContent = tx.note || "No note added.";

  infoBackdrop.classList.remove("hidden");
  infoModal.classList.remove("hidden");
}

function closeInfoModal() {
  selectedInfoId = null;
  infoBackdrop.classList.add("hidden");
  infoModal.classList.add("hidden");
}

closeInfoBtn.addEventListener("click", closeInfoModal);
infoBackdrop.addEventListener("click", closeInfoModal);

infoEditBtn.addEventListener("click", () => {
  const tx = transactions.find((t) => t.id === selectedInfoId);
  if (tx) startEdit(tx);
});

infoDeleteBtn.addEventListener("click", () => {
  if (!selectedInfoId) return;
  transactions = transactions.filter((t) => t.id !== selectedInfoId);
  if (editingId === selectedInfoId) resetForm();
  closeInfoModal();
  saveTransactions();
  render();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeDrawer();
    closeInfoModal();
    closeMinModal();
  }
});

// Min Balance Modal
function openMinModal() {
  minBalanceInput.value = minBankBalance;
  minBackdrop.classList.remove("hidden");
  minModal.classList.remove("hidden");
  minBalanceInput.focus();
}

function closeMinModal() {
  minBackdrop.classList.add("hidden");
  minModal.classList.add("hidden");
}

editMinBtn.addEventListener("click", openMinModal);
closeMinBtn.addEventListener("click", closeMinModal);
cancelMinBtn.addEventListener("click", closeMinModal);
minBackdrop.addEventListener("click", closeMinModal);

minForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = Math.round(parseFloat(minBalanceInput.value) * 100) / 100;
  if (!Number.isFinite(val) || val < 0) return;
  minBankBalance = val;
  saveMinBankBalance(minBankBalance);
  closeMinModal();
  render();
});

// Filters & Category Tabs
filterType.addEventListener("change", renderTransactionsList);
filterMode.addEventListener("change", renderTransactionsList);
filterCategory.addEventListener("change", renderTransactionsList);

[catTabExpense, catTabIncome].forEach((btn) => {
  btn.addEventListener("click", () => {
    breakdownType = btn.dataset.catType;
    catTabExpense.classList.toggle("active", breakdownType === "expense");
    catTabIncome.classList.toggle("active", breakdownType === "income");
    renderCategoryBreakdown(getMonthTransactions());
  });
});

// SVG Charts
function renderDonutChart(monthExpenses) {
  const totalSpent = monthExpenses.reduce((sum, tx) => sum + tx.amount, 0);
  donutCountPill.textContent = `${monthExpenses.length} ${
    monthExpenses.length === 1 ? "entry" : "entries"
  }`;

  if (totalSpent <= 0) {
    donutContent.classList.add("hidden");
    donutEmpty.classList.remove("hidden");
    return;
  }

  donutContent.classList.remove("hidden");
  donutEmpty.classList.add("hidden");
  donutTotal.textContent = formatRupees(totalSpent);

  const grouped = groupByCategory(monthExpenses);
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  donutSvg.innerHTML = "";
  donutLegend.innerHTML = "";

  // Background track circle
  const track = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  track.setAttribute("cx", "90");
  track.setAttribute("cy", "90");
  track.setAttribute("r", String(radius));
  track.setAttribute("fill", "none");
  track.setAttribute("stroke", "#f3f4f6");
  track.setAttribute("stroke-width", "24");
  donutSvg.appendChild(track);

  grouped.forEach(([category, amount], idx) => {
    const fraction = amount / totalSpent;
    const dash = fraction * circumference;
    const color = getCategoryColor(idx);

    const circle = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle"
    );
    circle.setAttribute("cx", "90");
    circle.setAttribute("cy", "90");
    circle.setAttribute("r", String(radius));
    circle.setAttribute("fill", "none");
    circle.setAttribute("stroke", color);
    circle.setAttribute("stroke-width", "24");
    circle.setAttribute("stroke-dasharray", `${dash} ${circumference}`);
    circle.setAttribute("stroke-dashoffset", String(-offset));
    donutSvg.appendChild(circle);

    offset += dash;

    const pct = Math.round(fraction * 100);
    const li = document.createElement("li");
    li.className = "legend-item";

    const left = document.createElement("div");
    left.className = "legend-left";

    const dot = document.createElement("span");
    dot.className = "legend-dot";
    dot.style.background = color;

    const name = document.createElement("span");
    name.className = "legend-name";
    name.textContent = `${category} (${pct}%)`;

    left.append(dot, name);

    const val = document.createElement("span");
    val.className = "legend-val";
    val.textContent = formatRupees(amount);

    li.append(left, val);
    donutLegend.appendChild(li);
  });
}

function renderBarChart(monthExpenses) {
  if (monthExpenses.length === 0) {
    barChartWrap.classList.add("hidden");
    barEmpty.classList.remove("hidden");
    barHighlight.textContent = "Peak: ₹0";
    return;
  }

  barChartWrap.classList.remove("hidden");
  barEmpty.classList.add("hidden");

  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const dailyTotals = new Array(daysInMonth).fill(0);

  monthExpenses.forEach((tx) => {
    const dayNum = Number(tx.date.split("-")[2]);
    if (dayNum >= 1 && dayNum <= daysInMonth) {
      dailyTotals[dayNum - 1] += tx.amount;
    }
  });

  const maxSpent = Math.max(...dailyTotals, 1);
  const peakDay = dailyTotals.indexOf(maxSpent) + 1;
  const shortMonth = new Date(selectedYear, selectedMonth, 1).toLocaleString(
    "en-IN",
    { month: "short" }
  );
  barHighlight.textContent = `Peak: ${formatRupees(maxSpent)} (${shortMonth} ${peakDay})`;

  const width = 360;
  const height = 160;
  const padLeft = 10;
  const padRight = 10;
  const padTop = 14;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const slotW = plotW / daysInMonth;
  const barW = Math.max(4, slotW * 0.68);

  barSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  barSvg.innerHTML = "";

  // Baseline
  const baseLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
  baseLine.setAttribute("x1", String(padLeft));
  baseLine.setAttribute("x2", String(width - padRight));
  baseLine.setAttribute("y1", String(padTop + plotH));
  baseLine.setAttribute("y2", String(padTop + plotH));
  baseLine.setAttribute("stroke", "#e5e7eb");
  baseLine.setAttribute("stroke-width", "1");
  barSvg.appendChild(baseLine);

  const labelDays = new Set([1, 8, 15, 22, daysInMonth]);

  dailyTotals.forEach((val, idx) => {
    const day = idx + 1;
    const x = padLeft + idx * slotW + (slotW - barW) / 2;
    const barH = val > 0 ? Math.max(4, (val / maxSpent) * plotH) : 2;
    const y = padTop + plotH - barH;

    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", x.toFixed(2));
    rect.setAttribute("y", y.toFixed(2));
    rect.setAttribute("width", barW.toFixed(2));
    rect.setAttribute("height", barH.toFixed(2));
    rect.setAttribute("rx", "2");
    rect.setAttribute("fill", val > 0 ? "#0f766e" : "#e5e7eb");
    rect.style.cursor = val > 0 ? "pointer" : "default";

    if (val > 0) {
      rect.addEventListener("click", () => {
        barHighlight.textContent = `${shortMonth} ${day}: ${formatRupees(val)}`;
      });
    }
    barSvg.appendChild(rect);

    if (labelDays.has(day)) {
      const label = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text"
      );
      label.setAttribute("x", (x + barW / 2).toFixed(2));
      label.setAttribute("y", String(height - 7));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("fill", "#6b7280");
      label.setAttribute("font-size", "10");
      label.setAttribute("font-weight", "600");
      label.textContent = String(day);
      barSvg.appendChild(label);
    }
  });
}

function groupByCategory(list) {
  const map = new Map();
  list.forEach((tx) => {
    map.set(tx.category, (map.get(tx.category) || 0) + tx.amount);
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

function buildTxCard(tx, compact = false) {
  const li = document.createElement("li");
  li.className = "tx-item";

  const top = document.createElement("div");
  top.className = "tx-top";

  const left = document.createElement("div");
  left.className = "tx-left";

  const title = document.createElement("div");
  title.className = "tx-title";
  title.textContent = tx.note || tx.category;

  const meta = document.createElement("div");
  meta.className = "tx-meta";

  const catPill = document.createElement("span");
  catPill.className = `pill ${tx.type}`;
  catPill.textContent = tx.category;

  const mode = getPaymentMode(tx);
  const modePill = document.createElement("span");
  modePill.className = `pill ${mode}`;
  modePill.textContent = mode === "cash" ? "Hand Cash" : "Bank";

  const datePill = document.createElement("span");
  datePill.className = "pill";
  datePill.textContent = formatDate(tx.date);

  meta.append(catPill, modePill, datePill);
  left.append(title, meta);

  const amountEl = document.createElement("span");
  amountEl.className = `tx-amount ${tx.type}`;
  amountEl.textContent = `${tx.type === "income" ? "+" : "-"}${formatRupees(
    tx.amount
  )}`;

  top.append(left, amountEl);
  li.appendChild(top);

  if (!compact) {
    const buttons = document.createElement("div");
    buttons.className = "tx-buttons";

    const infoBtn = document.createElement("button");
    infoBtn.type = "button";
    infoBtn.className = "action-btn info";
    infoBtn.textContent = "View Info";
    infoBtn.addEventListener("click", () => openInfoModal(tx));

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "action-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(tx));

    buttons.append(infoBtn, editBtn);
    li.appendChild(buttons);
  } else {
    li.style.cursor = "pointer";
    li.addEventListener("click", () => openInfoModal(tx));
  }

  return li;
}

function populateFilterCategories(monthTxs) {
  const currentVal = filterCategory.value;
  const uniqueCats = [...new Set(monthTxs.map((tx) => tx.category))].sort();
  filterCategory.innerHTML = '<option value="all">All Categories</option>';
  uniqueCats.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    filterCategory.appendChild(opt);
  });
  if (uniqueCats.includes(currentVal)) {
    filterCategory.value = currentVal;
  }
}

function renderTransactionsList() {
  const monthTxs = getMonthTransactions();
  const typeVal = filterType.value;
  const modeVal = filterMode.value;
  const catVal = filterCategory.value;

  const filtered = monthTxs.filter((tx) => {
    const matchType = typeVal === "all" || tx.type === typeVal;
    const matchMode = modeVal === "all" || getPaymentMode(tx) === modeVal;
    const matchCat = catVal === "all" || tx.category === catVal;
    return matchType && matchMode && matchCat;
  });

  txFilteredTotal.textContent = `${filtered.length} ${
    filtered.length === 1 ? "item" : "items"
  }`;

  txList.innerHTML = "";
  txEmpty.classList.toggle("hidden", filtered.length > 0);
  filtered.forEach((tx) => txList.appendChild(buildTxCard(tx, false)));
}

function renderCategoryBreakdown(monthTxs) {
  const subset = monthTxs.filter((tx) => tx.type === breakdownType);
  const total = subset.reduce((sum, tx) => sum + tx.amount, 0);
  catTotalPill.textContent = formatRupees(total);

  categoryBreakdownList.innerHTML = "";
  categoryBreakdownEmpty.classList.toggle("hidden", subset.length > 0);

  if (subset.length === 0) return;

  groupByCategory(subset).forEach(([category, amount], idx) => {
    const pct = total > 0 ? Math.round((amount / total) * 100) : 0;
    const color = getCategoryColor(idx);

    const li = document.createElement("li");
    li.className = "breakdown-item";

    const row = document.createElement("div");
    row.className = "breakdown-row";

    const name = document.createElement("span");
    name.className = "breakdown-name";
    name.textContent = `${category} (${pct}%)`;

    const val = document.createElement("span");
    val.className = "breakdown-amount";
    val.textContent = formatRupees(amount);

    row.append(name, val);

    const track = document.createElement("div");
    track.className = "progress-track";

    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = `${pct}%`;
    fill.style.background = color;

    track.appendChild(fill);
    li.append(row, track);
    categoryBreakdownList.appendChild(li);
  });
}

function render() {
  monthLabel.textContent = new Date(
    selectedYear,
    selectedMonth,
    1
  ).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const monthTxs = getMonthTransactions();
  const monthExpenses = monthTxs.filter((tx) => tx.type === "expense");
  const monthIncome = monthTxs.filter((tx) => tx.type === "income");

  const totalIncome = monthIncome.reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpense = monthExpenses.reduce((sum, tx) => sum + tx.amount, 0);

  const bankMonthIncome = monthIncome
    .filter((tx) => getPaymentMode(tx) === "bank")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const cashMonthIncome = totalIncome - bankMonthIncome;

  const bankMonthExpense = monthExpenses
    .filter((tx) => getPaymentMode(tx) === "bank")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const cashMonthExpense = totalExpense - bankMonthExpense;

  const balances = calculateBalancesUpToSelectedMonth();

  summaryIncome.textContent = formatRupees(totalIncome);
  summaryExpense.textContent = formatRupees(totalExpense);
  summaryIncomeSplit.textContent = `Bank ${formatRupees(
    bankMonthIncome
  )} · Cash ${formatRupees(cashMonthIncome)}`;
  summaryExpenseSplit.textContent = `Bank ${formatRupees(
    bankMonthExpense
  )} · Cash ${formatRupees(cashMonthExpense)}`;

  const minLabelFormatted = formatRupees(minBankBalance);
  editMinBtn.textContent = `Min: ${minLabelFormatted} ✎`;
  bankUsableLabelEl.textContent =
    minBankBalance > 0
      ? `Usable after ${minLabelFormatted} min`
      : "No min balance set";
  totalWithMinLabelEl.textContent =
    minBankBalance > 0 ? `Including ${minLabelFormatted} Min` : "Total Balance";
  totalWithoutMinLabelEl.textContent =
    minBankBalance > 0 ? "After Removing Min" : "Spendable Balance";

  bankUsableEl.textContent = formatRupees(balances.bankUsable);
  bankTotalLineEl.textContent = `Total incl. min: ${formatRupees(
    balances.bankTotal
  )}`;

  if (balances.bankShortfall > 0) {
    bankMinAlertEl.textContent = `${formatRupees(
      balances.bankShortfall
    )} below ${minLabelFormatted} min`;
    bankMinAlertEl.classList.remove("hidden");
  } else {
    bankMinAlertEl.classList.add("hidden");
  }

  cashBalanceEl.textContent = formatRupees(balances.cashBalance);
  totalWithMinEl.textContent = formatRupees(balances.totalWithMin);
  totalWithoutMinEl.textContent = formatRupees(balances.totalSpendable);
  navTxCount.textContent = monthTxs.length;

  renderDonutChart(monthExpenses);
  renderBarChart(monthExpenses);

  // Recent 5 transactions on Overview
  const recent = monthTxs.slice(0, 5);
  recentList.innerHTML = "";
  recentEmpty.classList.toggle("hidden", recent.length > 0);
  recent.forEach((tx) => recentList.appendChild(buildTxCard(tx, true)));

  populateFilterCategories(monthTxs);
  renderTransactionsList();
  renderCategoryBreakdown(monthTxs);
}

// Initial setup
resetForm();
render();
switchView("overview");

// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.error("Service worker registration failed:", err);
    });
  });
}
