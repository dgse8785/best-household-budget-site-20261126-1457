// Hearth Ledger wiring: hash routing, forms, and live re-rendering.
import { CATEGORIES } from "./data.js";
import { loadState, saveState, resetState, spentByCategory, uid, monthOf } from "./store.js";
import { drawDonut, drawBars } from "./charts.js";
import { overviewView, ledgerView, budgetsView, goalsView, billsView, catById } from "./views.js";
import { monthlySeries } from "./plan.js";
let state = loadState();
// Default to November 2026, the seeded example month, so the site opens full.
let month = "2026-11";
let filter = "";
const app = document.getElementById("app");
const monthInput = document.getElementById("month-input");
monthInput.addEventListener("change", () => { month = monthInput.value || "2026-11"; render(); });
function route() { return (location.hash.replace("#/", "") || "overview").split("/")[0]; }
function render() {
  const r = route();
  document.querySelectorAll("#main-nav a").forEach(a => a.classList.toggle("active", a.dataset.route === r || (r === "overview" && a.dataset.route === "overview")));
  if (r === "ledger") app.innerHTML = ledgerView(state, month, filter);
  else if (r === "budgets") app.innerHTML = budgetsView(state, month);
  else if (r === "goals") app.innerHTML = goalsView(state);
  else if (r === "bills") app.innerHTML = billsView(state);
  else app.innerHTML = overviewView(state, month);
  wire(r);
}
function lastSixMonths() {
  // Month keys are built from local date fields inside monthlySeries:
  // a UTC conversion can shift the month for households west of Greenwich.
  return monthlySeries(state, month, 6);
}
function exportMonthCsv() {
  const rows = [["date", "note", "category", "amount"]];
  for (const t of state.transactions.filter(x => monthOf(x.date) === month)) {
    rows.push([t.date, t.note, catById(t.category).label, t.amount.toFixed(2)]);
  }
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = "hearth-ledger-" + month + ".csv"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function wire(r) {
  if (r === "overview" || r === "") {
    const byCat = spentByCategory(state, month);
    const entries = CATEGORIES.filter(c => byCat[c.id]).map(c => ({ label: c.label, value: byCat[c.id], color: c.color }));
    const donut = document.getElementById("donut"); if (donut) drawDonut(donut, entries);
    const legend = document.getElementById("donut-legend");
    if (legend) legend.innerHTML = entries.map(e => `<p><i style="background:${e.color}"></i> ${e.label} — $${e.value.toFixed(2)}</p>`).join("");
    const bars = document.getElementById("bars"); if (bars) drawBars(bars, lastSixMonths());
  }
  const txForm = document.getElementById("tx-form");
  if (txForm) txForm.addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("tx-id").value;
    const entry = { id: id || uid("t"), date: document.getElementById("tx-date").value, note: document.getElementById("tx-note").value.trim(), category: document.getElementById("tx-cat").value, amount: Number(document.getElementById("tx-amount").value) };
    if (!entry.note || !entry.date || !entry.amount) return;
    if (id) state.transactions = state.transactions.map(t => t.id === id ? entry : t); else state.transactions.push(entry);
    saveState(state); render();
  });
  app.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => { state.transactions = state.transactions.filter(t => t.id !== b.dataset.del); saveState(state); render(); }));
  app.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => {
    const t = state.transactions.find(x => x.id === b.dataset.edit); if (!t) return;
    document.getElementById("tx-id").value = t.id; document.getElementById("tx-date").value = t.date;
    document.getElementById("tx-note").value = t.note; document.getElementById("tx-cat").value = t.category;
    document.getElementById("tx-amount").value = t.amount; document.getElementById("tx-form-title").textContent = "Edit entry";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }));
  const cancel = document.getElementById("tx-cancel"); if (cancel) cancel.addEventListener("click", () => render());
  const filt = document.getElementById("tx-filter"); if (filt) filt.addEventListener("input", () => { filter = filt.value; const pos = filt.selectionStart; render(); const nf = document.getElementById("tx-filter"); nf.focus(); nf.setSelectionRange(pos, pos); });
  const reset = document.getElementById("reset-data"); if (reset) reset.addEventListener("click", () => { state = resetState(); render(); });
  const exp = document.getElementById("tx-export"); if (exp) exp.addEventListener("click", exportMonthCsv);
  app.querySelectorAll("[data-budget]").forEach(inp => inp.addEventListener("change", () => { state.budgets[inp.dataset.budget] = Math.max(0, Number(inp.value) || 0); saveState(state); render(); }));
  app.querySelectorAll("[data-contribute]").forEach(b => b.addEventListener("click", () => {
    const g = state.goals.find(x => x.id === b.dataset.contribute); const v = Number(document.getElementById("add-" + g.id).value);
    if (g && v > 0) { g.saved = Math.min(g.target, g.saved + v); saveState(state); render(); }
  }));
  const goalForm = document.getElementById("goal-form");
  if (goalForm) goalForm.addEventListener("submit", e => { e.preventDefault(); state.goals.push({ id: uid("g"), name: document.getElementById("goal-name").value.trim(), target: Number(document.getElementById("goal-target").value), saved: 0, due: document.getElementById("goal-due").value }); saveState(state); render(); });
  app.querySelectorAll("[data-pay]").forEach(b => b.addEventListener("click", () => { const bill = state.bills.find(x => x.id === b.dataset.pay); if (bill) bill.paid = !bill.paid; saveState(state); render(); }));
  app.querySelectorAll("[data-delbill]").forEach(b => b.addEventListener("click", () => { state.bills = state.bills.filter(x => x.id !== b.dataset.delbill); saveState(state); render(); }));
  const billForm = document.getElementById("bill-form");
  if (billForm) billForm.addEventListener("submit", e => { e.preventDefault(); state.bills.push({ id: uid("b"), name: document.getElementById("bill-name").value.trim(), amount: Number(document.getElementById("bill-amount").value), due: document.getElementById("bill-due").value, category: document.getElementById("bill-cat").value, paid: false }); saveState(state); render(); });
}
window.addEventListener("hashchange", render);
render();
