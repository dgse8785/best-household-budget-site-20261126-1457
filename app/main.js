// Hearth Ledger's wiring: hash routing, the month picker, and every
// form and button the views render. Rendering is simple on purpose —
// each change saves the state and redraws the current page whole.
import { CATEGORIES } from "./data.js";
import { loadState, monthOf, resetState, saveState, spentByCategory, uid } from "./store.js";
import { drawBars, drawDonut } from "./charts.js";
import { billsView, budgetsView, catById, goalsView, ledgerView, overviewView } from "./views.js";
import { monthlySeries } from "./plan.js";

let state = loadState();
// Open on November 2026, the seeded example month, so the first
// screen is a full month rather than an empty current one.
let currentMonth = "2026-11";
let ledgerFilter = "";

const appElement = document.getElementById("app");
const monthInput = document.getElementById("month-input");
monthInput.addEventListener("change", () => {
  currentMonth = monthInput.value || "2026-11";
  render();
});

// "#/ledger" -> "ledger"; a bare "#" or "#/" means the overview.
function currentRoute() {
  const cleaned = location.hash.replace("#/", "").split("/")[0];
  return cleaned || "overview";
}

function render() {
  const routeName = currentRoute();
  for (const link of document.querySelectorAll("#main-nav a")) {
    link.classList.toggle("active", link.dataset.route === routeName);
  }
  if (routeName === "ledger") appElement.innerHTML = ledgerView(state, currentMonth, ledgerFilter);
  else if (routeName === "budgets") appElement.innerHTML = budgetsView(state, currentMonth);
  else if (routeName === "goals") appElement.innerHTML = goalsView(state);
  else if (routeName === "bills") appElement.innerHTML = billsView(state);
  else appElement.innerHTML = overviewView(state, currentMonth);
  wirePage(routeName);
}

// Download the visible month as a small CSV file, built in the page.
function exportMonthCsv() {
  const lines = [["date", "note", "category", "amount"]];
  for (const transaction of state.transactions) {
    if (monthOf(transaction.date) !== currentMonth) continue;
    lines.push([transaction.date, transaction.note, catById(transaction.category).label, transaction.amount.toFixed(2)]);
  }
  const csvText = lines
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blobUrl = URL.createObjectURL(new Blob([csvText], { type: "text/csv" }));
  const anchor = document.createElement("a");
  anchor.href = blobUrl;
  anchor.download = "hearth-ledger-" + currentMonth + ".csv";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
}

// Attach handlers to whatever the current page rendered. Each
// wire* helper looks for its own controls and quietly does nothing
// on pages that do not have them, so all five can run every time.
function wirePage(routeName) {
  if (routeName === "overview" || routeName === "") wireOverview();
  wireLedger();
  wireBudgets();
  wireGoals();
  wireBills();
}

function wireOverview() {
  const byCategory = spentByCategory(state, currentMonth);
  const entries = [];
  for (const category of CATEGORIES) {
    if (byCategory[category.id]) {
      entries.push({ label: category.label, value: byCategory[category.id], color: category.color });
    }
  }
  const donut = document.getElementById("donut");
  if (donut) drawDonut(donut, entries);
  const legend = document.getElementById("donut-legend");
  if (legend) {
    legend.innerHTML = entries
      .map((e) => `<p><i style="background:${e.color}"></i> ${e.label} — $${e.value.toFixed(2)}</p>`)
      .join("");
  }
  const bars = document.getElementById("bars");
  if (bars) drawBars(bars, monthlySeries(state, currentMonth, 6));
}

function wireLedger() {
  const form = document.getElementById("tx-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const editingId = document.getElementById("tx-id").value;
      const entry = {
        id: editingId || uid("t"),
        date: document.getElementById("tx-date").value,
        note: document.getElementById("tx-note").value.trim(),
        category: document.getElementById("tx-cat").value,
        amount: Number(document.getElementById("tx-amount").value),
      };
      if (!entry.note || !entry.date || !entry.amount) return;
      if (editingId) {
        state.transactions = state.transactions.map((t) => (t.id === editingId ? entry : t));
      } else {
        state.transactions.push(entry);
      }
      saveState(state);
      render();
    });
  }
  for (const button of appElement.querySelectorAll("[data-del]")) {
    button.addEventListener("click", () => {
      state.transactions = state.transactions.filter((t) => t.id !== button.dataset.del);
      saveState(state);
      render();
    });
  }
  for (const button of appElement.querySelectorAll("[data-edit]")) {
    button.addEventListener("click", () => {
      const found = state.transactions.find((t) => t.id === button.dataset.edit);
      if (!found) return;
      document.getElementById("tx-id").value = found.id;
      document.getElementById("tx-date").value = found.date;
      document.getElementById("tx-note").value = found.note;
      document.getElementById("tx-cat").value = found.category;
      document.getElementById("tx-amount").value = found.amount;
      document.getElementById("tx-form-title").textContent = "Edit entry";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  const clearButton = document.getElementById("tx-cancel");
  if (clearButton) clearButton.addEventListener("click", () => render());
  const filterInput = document.getElementById("tx-filter");
  if (filterInput) {
    filterInput.addEventListener("input", () => {
      ledgerFilter = filterInput.value;
      const caret = filterInput.selectionStart;
      render();
      const freshInput = document.getElementById("tx-filter");
      freshInput.focus();
      freshInput.setSelectionRange(caret, caret);
    });
  }
  const resetButton = document.getElementById("reset-data");
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      state = resetState();
      render();
    });
  }
  const exportButton = document.getElementById("tx-export");
  if (exportButton) exportButton.addEventListener("click", exportMonthCsv);
}

function wireBudgets() {
  for (const input of appElement.querySelectorAll("[data-budget]")) {
    input.addEventListener("change", () => {
      state.budgets[input.dataset.budget] = Math.max(0, Number(input.value) || 0);
      saveState(state);
      render();
    });
  }
}

function wireGoals() {
  for (const button of appElement.querySelectorAll("[data-contribute]")) {
    button.addEventListener("click", () => {
      const goal = state.goals.find((g) => g.id === button.dataset.contribute);
      if (!goal) return;
      const added = Number(document.getElementById("add-" + goal.id).value);
      if (added > 0) {
        goal.saved = Math.min(goal.target, goal.saved + added);
        saveState(state);
        render();
      }
    });
  }
  const form = document.getElementById("goal-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      state.goals.push({
        id: uid("g"),
        name: document.getElementById("goal-name").value.trim(),
        target: Number(document.getElementById("goal-target").value),
        saved: 0,
        due: document.getElementById("goal-due").value,
      });
      saveState(state);
      render();
    });
  }
}

function wireBills() {
  for (const button of appElement.querySelectorAll("[data-pay]")) {
    button.addEventListener("click", () => {
      const bill = state.bills.find((b) => b.id === button.dataset.pay);
      if (bill) bill.paid = !bill.paid;
      saveState(state);
      render();
    });
  }
  for (const button of appElement.querySelectorAll("[data-delbill]")) {
    button.addEventListener("click", () => {
      state.bills = state.bills.filter((b) => b.id !== button.dataset.delbill);
      saveState(state);
      render();
    });
  }
  const form = document.getElementById("bill-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      state.bills.push({
        id: uid("b"),
        name: document.getElementById("bill-name").value.trim(),
        amount: Number(document.getElementById("bill-amount").value),
        due: document.getElementById("bill-due").value,
        category: document.getElementById("bill-cat").value,
        paid: false,
      });
      saveState(state);
      render();
    });
  }
}

window.addEventListener("hashchange", render);
render();
