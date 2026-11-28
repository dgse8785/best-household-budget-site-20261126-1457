// All views for Hearth Ledger. Every control here is wired in main.js.
import { CATEGORIES } from "./data.js";
import { money, spentByCategory, totalsFor, monthOf } from "./store.js";
import { safeToSpendPerDay, budgetHealth, goalEta, nextBills } from "./plan.js";
export const catById = id => CATEGORIES.find(c => c.id === id) || CATEGORIES[0];
export function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}
export function progressBar(pct, color) {
  const w = Math.min(100, Math.max(0, pct));
  const cls = pct > 100 ? "bar over" : pct > 85 ? "bar warn" : "bar";
  return `<div class="${cls}"><span style="width:${w}%;background:${color}"></span></div>`;
}
export function monthInsights(state, month) {
  const t = totalsFor(state, month); const byCat = spentByCategory(state, month);
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const budgetTotal = Object.values(state.budgets).reduce((a, v) => a + (v || 0), 0);
  const unpaid = state.bills.filter(b => !b.paid).reduce((a, b) => a + b.amount, 0);
  const goalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const goalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  return {
    perDay: t.spent / daysInMonth,
    topLabel: top ? catById(top[0]).label : "—",
    topValue: top ? top[1] : 0,
    budgetLeft: budgetTotal - t.spent,
    unpaid, goalSaved, goalTarget,
    savingsRate: t.income ? Math.round((t.balance / t.income) * 100) : 0,
  };
}
export function overviewView(state, month) {
  const t = totalsFor(state, month); const byCat = spentByCategory(state, month);
  const ins = monthInsights(state, month);
  const rows = CATEGORIES.filter(c => c.id !== "income").map(c => {
    const spent = byCat[c.id] || 0, budget = state.budgets[c.id] || 0;
    return `<div class="cat-row"><span>${c.icon} ${c.label}</span><span>${money(spent)} / ${money(budget)}</span></div>${progressBar(budget ? spent / budget * 100 : 0, c.color)}`;
  }).join("");
  const upcoming = nextBills(state, 3)
    .map(b => `<li><strong>${esc(b.name)}</strong> — ${money(b.amount)} due ${b.due}</li>`).join("");
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
    .map(x => `<li><span>${x.date} · ${esc(x.note)}</span><strong class="${x.amount < 0 ? "neg" : "pos"}">${money(x.amount)}</strong></li>`).join("");
  const safe = safeToSpendPerDay(state, month, month + "-15");
  const health = budgetHealth(state, month);
  const worst = health[0];
  const planPanel = `<section class="panel"><h2>This month's plan</h2>
  <p class="plan-note">After the ${money(safe.unpaidThisMonth)} of unpaid bills dated this month, the household can safely spend about <strong>${money(safe.perDay)} a day</strong> for the remaining ${safe.daysLeft} days and still finish the month in the black.</p>
  <p>Tightest budget: <strong>${worst ? esc(catById(worst.id).label) : "—"}</strong>${worst ? ` at ${worst.pct}% of its limit (${money(worst.left)} left)` : ""}. <a href="#/budgets">Review budgets →</a></p></section>`;
  return `<section class="hero"><h1>The Miller household — ${month}</h1>
  <p>A clear month at a glance. Add a bill, nudge a budget, or top up a goal — everything updates instantly.</p>
  <div class="cards">
    <article class="card"><label>Income this month</label><strong class="pos">${money(t.income)}</strong><small>${t.count} entries</small></article>
    <article class="card"><label>Spent this month</label><strong class="neg">${money(t.spent)}</strong><small>across ${Object.keys(byCat).length} categories</small></article>
    <article class="card"><label>Left to spend / save</label><strong>${money(t.balance)}</strong><small>${t.income ? Math.round(t.balance / t.income * 100) : 0}% of income kept</small></article>
  </div>
  <div class="insights">
    <span class="chip">Average spend <strong>${money(ins.perDay)} / day</strong></span>
    <span class="chip">Biggest category <strong>${ins.topLabel} ${money(ins.topValue)}</strong></span>
    <span class="chip">Budget room left <strong>${money(ins.budgetLeft)}</strong></span>
    <span class="chip">Bills still due <strong>${money(ins.unpaid)}</strong></span>
    <span class="chip">Goals saved <strong>${money(ins.goalSaved)} of ${money(ins.goalTarget)}</strong></span>
    <span class="chip">Savings rate <strong>${ins.savingsRate}%</strong></span>
  </div></section>
  <div class="grid2"><section class="panel"><h2>Spending by category</h2><canvas id="donut" width="220" height="220"></canvas><div id="donut-legend"></div></section>
  <section class="panel"><h2>Budgets at a glance</h2>${rows}<p><a href="#/budgets">Open budgets to edit limits →</a></p></section></div>
  <div class="grid2"><section class="panel"><h2>Last 6 months — income vs spending</h2><canvas id="bars" width="520" height="240"></canvas><p class="legend"><i style="background:#3e7c4f"></i> Income <i style="background:#d9930d"></i> Spending</p></section>
  <section class="panel"><h2>Coming up</h2><h3>Next bills</h3><ul class="list">${upcoming || "<li>No unpaid bills — nice.</li>"}</ul><h3>Recent activity</h3><ul class="list">${recent}</ul>
  <p><a href="#/ledger">Add or edit an entry →</a> · <a href="#/goals">Savings goals →</a></p></section></div>
  ${planPanel}`;
}
export function ledgerView(state, month, filter) {
  const txs = state.transactions.filter(x => monthOf(x.date) === month && (!filter || x.category === filter || x.note.toLowerCase().includes(filter.toLowerCase())))
    .sort((a, b) => b.date.localeCompare(a.date));
  const rows = txs.map(x => `<tr><td>${x.date}</td><td>${esc(x.note)}</td><td>${catById(x.category).label}</td>
    <td class="${x.amount < 0 ? "neg" : "pos"}">${money(x.amount)}</td>
    <td><button data-edit="${x.id}">Edit</button> <button data-del="${x.id}">Delete</button></td></tr>`).join("");
  const opts = CATEGORIES.map(c => `<option value="${c.id}">${c.label}</option>`).join("");
  return `<section class="panel"><h1>Ledger — ${month}</h1>
  <form id="tx-form"><h2 id="tx-form-title">Add an entry</h2><input type="hidden" id="tx-id">
  <label>Date <input type="date" id="tx-date" required value="${month}-15"></label>
  <label>What for <input id="tx-note" required placeholder="e.g. Weekly shop — Green Basket"></label>
  <label>Category <select id="tx-cat">${opts}</select></label>
  <label>Amount $ <input type="number" id="tx-amount" step="0.01" required placeholder="Use minus for spending, e.g. -42.50"></label>
  <button type="submit">Save entry</button> <button type="button" id="tx-cancel">Clear</button></form>
  <label>Filter <input id="tx-filter" placeholder="Search notes or pick a category name" value="${esc(filter || "")}"></label>
  <button type="button" id="tx-export" class="secondary">Download this month as CSV</button>
  <div class="table-wrap"><table><thead><tr><th>Date</th><th>Note</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="5">No entries match. Add one above.</td></tr>`}</tbody></table></div>
  <button id="reset-data">Reset to the example household data</button></section>`;
}
export function budgetsView(state, month) {
  const byCat = spentByCategory(state, month);
  const rows = CATEGORIES.filter(c => c.id !== "income").map(c => {
    const spent = byCat[c.id] || 0, budget = state.budgets[c.id] || 0, pct = budget ? spent / budget * 100 : 0;
    return `<article class="budget-card"><h3>${c.icon} ${c.label}</h3><p>${money(spent)} spent of ${money(budget)} — ${Math.round(pct)}%</p>
    ${progressBar(pct, c.color)}<label>Monthly limit $ <input type="number" step="1" min="0" data-budget="${c.id}" value="${budget}"></label>
    <p class="hint"><span class="${pct > 100 ? "status-over" : pct > 85 ? "status-close" : "status-ok"}">${pct > 100 ? "Over budget" : pct > 85 ? "Close to the limit" : "On track"}</span> — ${pct > 100 ? "consider moving money from a quieter category." : pct > 85 ? "watch the next two weeks." : "no action needed."} ${money(Math.max(0, budget - spent))} left.</p></article>`;
  }).join("");
  return `<section><h1>Category budgets — ${month}</h1><p>Change any limit and the overview, progress bars and warnings update right away.</p><div class="budget-grid">${rows}</div></section>`;
}
export function goalsView(state) {
  const cards = state.goals.map(g => {
    const pct = g.target ? g.saved / g.target * 100 : 0;
    const eta = goalEta(g, 150);
    return `<article class="budget-card"><h3>${esc(g.name)}</h3><p>${money(g.saved)} of ${money(g.target)} — ${Math.round(pct)}% · due ${g.due}</p>${progressBar(pct, "#3e7c4f")}
    <p class="hint">At $150 a month: ${eta.label}.</p>
    <label>Add $ <input type="number" min="1" step="1" id="add-${g.id}" placeholder="50"></label> <button data-contribute="${g.id}">Add to goal</button>
    ${pct >= 100 ? "<p><strong>Reached! 🎉</strong></p>" : ""}</article>`;
  }).join("");
  return `<section><h1>Savings goals</h1><div class="budget-grid">${cards}</div>
  <section class="panel"><h2>New goal</h2><form id="goal-form"><label>Name <input id="goal-name" required placeholder="e.g. Winter tyres"></label>
  <label>Target $ <input type="number" id="goal-target" min="1" required></label><label>Due <input type="date" id="goal-due" required></label><button> Create goal</button></form></section></section>`;
}
export function billsView(state) {
  const rows = [...state.bills].sort((a, b) => a.due.localeCompare(b.due)).map(b =>
    `<tr><td>${b.due}</td><td>${esc(b.name)}</td><td>${catById(b.category).label}</td><td>${money(b.amount)}</td>
     <td>${b.paid ? "Paid ✓" : "Due"}</td><td><button data-pay="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button> <button data-delbill="${b.id}">Delete</button></td></tr>`).join("");
  const opts = CATEGORIES.filter(c => c.id !== "income").map(c => `<option value="${c.id}">${c.label}</option>`).join("");
  const dueSoon = state.bills.filter(b => !b.paid).reduce((a, b) => a + b.amount, 0);
  return `<section class="panel"><h1>Bills & reminders</h1><p><strong>${money(dueSoon)}</strong> still due across unpaid bills. Marking a bill paid here is a reminder only — it does not move money.</p>
  <table><thead><tr><th>Due</th><th>Bill</th><th>Category</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table>
  <h2>Add a bill</h2><form id="bill-form"><label>Name <input id="bill-name" required></label><label>Amount $ <input type="number" step="0.01" min="0" id="bill-amount" required></label>
  <label>Due <input type="date" id="bill-due" required></label><label>Category <select id="bill-cat">${opts}</select></label><button>Add bill</button></form></section>`;
}
