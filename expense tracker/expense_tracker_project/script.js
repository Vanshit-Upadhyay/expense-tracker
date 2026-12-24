"use strict";

const STORAGE_KEY = "expenseTracker.expenses.v1";

const CATEGORIES = [
  { name: "Food", color: "#e58b55" },
  { name: "Travel", color: "#4d91c7" },
  { name: "Study", color: "#8b78c8" },
  { name: "Shopping", color: "#d56b91" },
  { name: "Bills", color: "#d2a83e" },
  { name: "Other", color: "#5da58b" }
];

const form = document.getElementById("expense-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const errorMessage = document.getElementById("error-message");
const monthFilter = document.getElementById("month-filter");
const expenseList = document.getElementById("expense-list");
const listMessage = document.getElementById("list-message");
const totalSpent = document.getElementById("total-spent");
const expenseCount = document.getElementById("expense-count");
const topCategory = document.getElementById("top-category");
const exportButton = document.getElementById("export-button");
const exportMessage = document.getElementById("export-message");
const canvas = document.getElementById("expense-chart");

let expenses = loadExpenses();
let nextId = createNextId(expenses);

function todayString() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function parseAmount(amountText) {
  const value = String(amountText).trim();
  if (!/^(?:\d+)(?:\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const rupees = Number(whole);
  if (!Number.isSafeInteger(rupees) || rupees <= 0 || rupees > 1000000) return null;
  const paise = Number((fraction + "00").slice(0, 2));
  const totalPaise = rupees * 100 + paise;
  if (!Number.isSafeInteger(totalPaise) || totalPaise <= 0 || totalPaise > 100000000) return null;
  return totalPaise;
}

function validateExpense(desc, amountText, category, date) {
  const cleanDescription = String(desc).trim();
  if (cleanDescription.length < 1 || cleanDescription.length > 50) {
    return { error: "Description must contain 1 to 50 characters after trimming." };
  }
  const amountPaise = parseAmount(amountText);
  if (amountPaise === null) {
    return { error: "Enter an amount above ₹0, up to ₹1,000,000, with at most 2 decimal places." };
  }
  if (!CATEGORIES.some(item => item.name === category)) {
    return { error: "Choose a valid category." };
  }
  if (!isRealDate(date)) {
    return { error: "Enter a real calendar date." };
  }
  return { value: { description: cleanDescription, amountPaise, category, date } };
}

function addExpense(desc, amountText, category, date) {
  const result = validateExpense(desc, amountText, category, date);
  if (result.error) return result.error;

  expenses.push({
    id: String(nextId++),
    ...result.value,
    createdAt: Date.now()
  });
  saveExpenses();
  render();
  return "";
}

function createNextId(items) {
  let highest = 0;
  for (const item of items) {
    const numeric = Number(item.id);
    if (Number.isSafeInteger(numeric) && numeric > highest) highest = numeric;
  }
  return highest + 1;
}

function isValidStoredExpense(item) {
  return item && typeof item === "object" &&
    typeof item.id === "string" && item.id.length > 0 &&
    typeof item.description === "string" &&
    item.description.trim().length >= 1 && item.description.trim().length <= 50 &&
    Number.isSafeInteger(item.amountPaise) &&
    item.amountPaise > 0 && item.amountPaise <= 100000000 &&
    CATEGORIES.some(category => category.name === item.category) &&
    isRealDate(item.date) &&
    Number.isFinite(item.createdAt);
}

function loadExpenses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(isValidStoredExpense);
    const seenIds = new Set();
    return valid.filter(item => {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
      return true;
    });
  } catch (error) {
    console.warn("Saved expenses could not be read. Starting with an empty list.", error);
    return [];
  }
}

function saveExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error("Could not save expenses in this browser.", error);
    errorMessage.textContent = "Warning: your changes could not be saved in this browser.";
  }
}

function formatMoney(paise) {
  return "₹" + (paise / 100).toFixed(2);
}

function getVisibleExpenses() {
  const selectedMonth = monthFilter.value;
  const filtered = selectedMonth === "all"
    ? expenses.slice()
    : expenses.filter(item => item.date.slice(0, 7) === selectedMonth);

  return filtered.sort((a, b) =>
    b.date.localeCompare(a.date) || b.createdAt - a.createdAt
  );
}

function getCategoryTotals(items) {
  const totals = Object.fromEntries(CATEGORIES.map(category => [category.name, 0]));
  for (const item of items) totals[item.category] += item.amountPaise;
  return totals;
}

function updateMonthOptions() {
  const previous = monthFilter.value;
  const months = [...new Set(expenses.map(item => item.date.slice(0, 7)))].sort().reverse();

  monthFilter.replaceChildren();
  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All months";
  monthFilter.append(allOption);

  for (const month of months) {
    const option = document.createElement("option");
    option.value = month;
    const [year, number] = month.split("-").map(Number);
    option.textContent = new Date(year, number - 1, 1).toLocaleDateString(undefined, {
      month: "long", year: "numeric"
    });
    monthFilter.append(option);
  }

  monthFilter.value = months.includes(previous) ? previous : "all";
}

function renderList(items) {
  expenseList.replaceChildren();
  listMessage.hidden = items.length > 0;
  listMessage.textContent = items.length ? "" : "No expenses for this month.";

  for (const item of items) {
    const row = document.createElement("li");
    row.className = "expense-item";

    const main = document.createElement("div");
    main.className = "expense-main";

    const description = document.createElement("p");
    description.className = "expense-description";
    description.textContent = item.description;

    const meta = document.createElement("p");
    meta.className = "expense-meta";
    meta.textContent = `${item.category} · ${item.date}`;

    main.append(description, meta);

    const side = document.createElement("div");
    side.className = "expense-side";

    const amount = document.createElement("span");
    amount.className = "expense-amount";
    amount.textContent = formatMoney(item.amountPaise);

    const deleteButton = document.createElement("button");
    deleteButton.className = "button delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${item.description}`);
    deleteButton.addEventListener("click", () => deleteExpense(item.id));

    side.append(amount, deleteButton);
    row.append(main, side);
    expenseList.append(row);
  }
}

function deleteExpense(id) {
  const item = expenses.find(expense => expense.id === id);
  if (!item) return;
  if (!window.confirm(`Delete "${item.description}"?`)) return;

  expenses = expenses.filter(expense => expense.id !== id);
  saveExpenses();
  render();
}

function renderSummary(items) {
  const total = items.reduce((sum, item) => sum + item.amountPaise, 0);
  totalSpent.textContent = formatMoney(total);
  expenseCount.textContent = String(items.length);

  if (items.length === 0) {
    topCategory.textContent = "-";
    return;
  }

  const totals = getCategoryTotals(items);
  const highest = Math.max(...Object.values(totals));
  const winners = CATEGORIES.filter(category => totals[category.name] === highest);
  topCategory.textContent = winners[0].name;
}

function calculateBarHeights(totals, chartHeight) {
  const maxValue = Math.max(0, ...Object.values(totals));
  if (maxValue === 0) return Object.fromEntries(CATEGORIES.map(category => [category.name, 0]));
  return Object.fromEntries(CATEGORIES.map(category => [
    category.name,
    (totals[category.name] / maxValue) * chartHeight
  ]));
}

function drawChart(items) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const width = Math.max(300, canvas.clientWidth);
  const height = 250;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const totals = getCategoryTotals(items);
  const values = Object.values(totals);
  if (values.every(value => value === 0)) {
    context.fillStyle = "#7b8795";
    context.font = "14px system-ui";
    context.textAlign = "center";
    context.fillText("No spending data to display yet.", width / 2, height / 2);
    return;
  }

  const margin = { top: 28, right: 12, bottom: 52, left: 12 };
  const plotHeight = height - margin.top - margin.bottom;
  const barHeights = calculateBarHeights(totals, plotHeight);
  const slotWidth = (width - margin.left - margin.right) / CATEGORIES.length;
  const barWidth = Math.min(48, slotWidth * 0.58);

  context.strokeStyle = "#e8edf2";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(margin.left, margin.top + plotHeight);
  context.lineTo(width - margin.right, margin.top + plotHeight);
  context.stroke();

  CATEGORIES.forEach((category, index) => {
    const barHeight = barHeights[category.name];
    const x = margin.left + index * slotWidth + (slotWidth - barWidth) / 2;
    const y = margin.top + plotHeight - barHeight;

    if (barHeight > 0) {
      context.fillStyle = category.color;
      context.beginPath();
      context.roundRect(x, y, barWidth, Math.max(2, barHeight), 5);
      context.fill();
      context.fillStyle = "#344256";
      context.font = "11px system-ui";
      context.textAlign = "center";
      context.fillText(formatMoney(totals[category.name]), x + barWidth / 2, Math.max(14, y - 8));
    }

    context.fillStyle = "#5d6b7b";
    context.font = "11px system-ui";
    context.textAlign = "center";
    context.fillText(category.name, x + barWidth / 2, height - 24);
  });
}

function csvCell(value) {
  let safe = String(value);
  if (/^[\s]*[=+\-@]/.test(safe)) safe = "'" + safe;
  return '"' + safe.replace(/"/g, '""') + '"';
}

function exportCSV() {
  const items = getVisibleExpenses();
  exportMessage.className = "message";
  if (items.length === 0) {
    exportMessage.textContent = "Nothing to export.";
    return;
  }

  const rows = [
    ["Date", "Description", "Category", "Amount"],
    ...items.map(item => [
      item.date,
      item.description,
      item.category,
      (item.amountPaise / 100).toFixed(2)
    ])
  ];
  const csv = rows.map(row => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "expenses.csv";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  exportMessage.classList.add("success");
  exportMessage.textContent = `Exported ${items.length} expense(s).`;
}

function render() {
  updateMonthOptions();
  const visible = getVisibleExpenses();
  renderList(visible);
  renderSummary(visible);
  drawChart(visible);
}

function initialise() {
  for (const category of CATEGORIES) {
    const option = document.createElement("option");
    option.value = category.name;
    option.textContent = category.name;
    categoryInput.append(option);
  }

  dateInput.value = todayString();
  render();

  form.addEventListener("submit", event => {
    event.preventDefault();
    errorMessage.textContent = "";
    const error = addExpense(
      descriptionInput.value,
      amountInput.value,
      categoryInput.value,
      dateInput.value
    );

    if (error) {
      errorMessage.textContent = error;
      return;
    }

    form.reset();
    dateInput.value = todayString();
    monthFilter.value = "all";
    render();
    descriptionInput.focus();
  });

  monthFilter.addEventListener("change", render);
  exportButton.addEventListener("click", exportCSV);
  window.addEventListener("resize", () => drawChart(getVisibleExpenses()));
}

initialise();
