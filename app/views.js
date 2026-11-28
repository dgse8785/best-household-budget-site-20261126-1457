// Views for Hearth Ledger: one function per page, each returning the
// page's HTML as a string. main.js drops the string into <main> and
// then wires up whatever controls the markup contains.
import { CATEGORIES } from "./data.js";
import { money, monthOf, spentByCategory, totalsFor } from "./store.js";
import { budgetHealth, goalEta, nextBills, safeToSpendPerDay } from "./plan.js";

// Look a category up by id; unknown ids fall back to the first one
// so a stray entry can never break a whole page.
export const catById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];

// Escape user-typed text before it goes into markup. Notes, goal
// names and bill names all pass through here, so a typed "<" shows
// up as text instead of turning into an element.
export function esc(text) {
  const replacements = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text ?? "").replace(/[&<>"']/g, (ch) => replacements[ch]);
}

// A progress bar that turns amber near the limit and red past it.
export function progressBar(pct, color) {
  const width = Math.min(100, Math.max(0, pct));
  let className = "bar";
  if (pct > 100) className = "bar over";
  else if (pct > 85) className = "bar warn";
  return `<div class="${className}"><span style="width:${width}%;background:${color}"></span></div>`;
}

// The little facts that sit under the overview's summary cards.
export function monthInsights(state, month) {
  const totals = totalsFor(state, month);
  const byCategory = spentByCategory(state, month);
  const days = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const ranked = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const biggest = ranked[0];
  let budgetTotal = 0;
  for (const value of Object.values(state.budgets)) budgetTotal += value || 0;
  let unpaidTotal = 0;
  for (const bill of state.bills) if (!bill.paid) unpaidTotal += bill.amount;
  let savedTotal = 0;
  let targetTotal = 0;
  for (const goal of state.goals) { savedTotal += goal.saved; targetTotal += goal.target; }
  return {
    perDay: totals.spent / days,
    topLabel: biggest ? catById(biggest[0]).label : "—",
    topValue: biggest ? biggest[1] : 0,
    budgetLeft: budgetTotal - totals.spent,
    unpaid: unpaidTotal,
    goalSaved: savedTotal,
    goalTarget: targetTotal,
    savingsRate: totals.income ? Math.round((totals.balance / totals.income) * 100) : 0,
  };
}

export function overviewView(state, month) {
  const totals = totalsFor(state, month);
  const byCategory = spentByCategory(state, month);
  const insights = monthInsights(state, month);

  const budgetRows = CATEGORIES.filter((c) => c.id !== "income").map((c) => {
    const spent = byCategory[c.id] || 0;
    const budget = state.budgets[c.id] || 0;
    const pct = budget ? (spent / budget) * 100 : 0;
    return `<div class="cat-row"><span>${c.icon} ${c.label}</span><span>${money(spent)} / ${money(budget)}</span></div>${progressBar(pct, c.color)}`;
  }).join("");

  const billItems = nextBills(state, 3)
    .map((b) => `<li><strong>${esc(b.name)}</strong> — ${money(b.amount)} due ${b.due}</li>`)
    .join("");
  const recentItems = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)
    .map((x) => `<li><span>${x.date} · ${esc(x.note)}</span><strong class="${x.amount < 0 ? "neg" : "pos"}">${money(x.amount)}</strong></li>`)
    .join("");

  const safe = safeToSpendPerDay(state, month, month + "-15");
  const tightest = budgetHealth(state, month)[0];
  const planPanel = `<section class="panel"><h2>This month's plan</h2>
  <p class="plan-note">After the ${money(safe.unpaidThisMonth)} of unpaid bills dated this month, the household can safely spend about <strong>${money(safe.perDay)} a day</strong> for the remaining ${safe.daysLeft} days and still finish the month in the black.</p>
  <p>Tightest budget: <strong>${tightest ? esc(catById(tightest.id).label) : "—"}</strong>${tightest ? ` at ${tightest.pct}% of its limit (${money(tightest.left)} left)` : ""}. <a href="#/budgets">Review budgets →</a></p></section>`;

  return `<section class="hero"><h1>The Miller household — ${month}</h1>
  <p>A clear month at a glance. Add a bill, nudge a budget, or top up a goal — everything updates instantly.</p>
  <div class="cards">
    <article class="card"><label>Income this month</label><strong class="pos">${money(totals.income)}</strong><small>${totals.count} entries</small></article>
    <article class="card"><label>Spent this month</label><strong class="neg">${money(totals.spent)}</strong><small>across ${Object.keys(byCategory).length} categories</small></article>
    <article class="card"><label>Left to spend / save</label><strong>${money(totals.balance)}</strong><small>${totals.income ? Math.round((totals.balance / totals.income) * 100) : 0}% of income kept</small></article>
  </div>
  <div class="insights">
    <span class="chip">Average spend <strong>${money(insights.perDay)} / day</strong></span>
    <span class="chip">Biggest category <strong>${insights.topLabel} ${money(insights.topValue)}</strong></span>
    <span class="chip">Budget room left <strong>${money(insights.budgetLeft)}</strong></span>
    <span class="chip">Bills still due <strong>${money(insights.unpaid)}</strong></span>
    <span class="chip">Goals saved <strong>${money(insights.goalSaved)} of ${money(insights.goalTarget)}</strong></span>
    <span class="chip">Savings rate <strong>${insights.savingsRate}%</strong></span>
  </div></section>
  <div class="grid2"><section class="panel"><h2>Spending by category</h2><canvas id="donut" width="220" height="220"></canvas><div id="donut-legend"></div></section>
  <section class="panel"><h2>Budgets at a glance</h2>${budgetRows}<p><a href="#/budgets">Open budgets to edit limits →</a></p></section></div>
  <div class="grid2"><section class="panel"><h2>Last 6 months — income vs spending</h2><canvas id="bars" width="520" height="240"></canvas><p class="legend"><i style="background:#3e7c4f"></i> Income <i style="background:#d9930d"></i> Spending</p></section>
  <section class="panel"><h2>Coming up</h2><h3>Next bills</h3><ul class="list">${billItems || "<li>No unpaid bills — nice.</li>"}</ul><h3>Recent activity</h3><ul class="list">${recentItems}</ul>
  <p><a href="#/ledger">Add or edit an entry →</a> · <a href="#/goals">Savings goals →</a></p></section></div>
  ${planPanel}`;
}

export function ledgerView(state, month, filter) {
  const needle = (filter || "").toLowerCase();
  const shown = state.transactions
    .filter((x) => monthOf(x.date) === month)
    .filter((x) => !needle || x.category === filter || x.note.toLowerCase().includes(needle))
    .sort((a, b) => b.date.localeCompare(a.date));
  const bodyRows = shown.map((x) => `<tr><td>${x.date}</td><td>${esc(x.note)}</td><td>${catById(x.category).label}</td>
    <td class="${x.amount < 0 ? "neg" : "pos"}">${money(x.amount)}</td>
    <td><button data-edit="${x.id}">Edit</button> <button data-del="${x.id}">Delete</button></td></tr>`).join("");
  const categoryOptions = CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("");
  return `<section class="panel"><h1>Ledger — ${month}</h1>
  <form id="tx-form"><h2 id="tx-form-title">Add an entry</h2><input type="hidden" id="tx-id">
  <label>Date <input type="date" id="tx-date" required value="${month}-15"></label>
  <label>What for <input id="tx-note" required placeholder="e.g. Weekly shop — Green Basket"></label>
  <label>Category <select id="tx-cat">${categoryOptions}</select></label>
  <label>Amount $ <input type="number" id="tx-amount" step="0.01" required placeholder="Use minus for spending, e.g. -42.50"></label>
  <button type="submit">Save entry</button> <button type="button" id="tx-cancel">Clear</button></form>
  <label>Filter <input id="tx-filter" placeholder="Search notes or pick a category name" value="${esc(filter || "")}"></label>
  <button type="button" id="tx-export" class="secondary">Download this month as CSV</button>
  <div class="table-wrap"><table><thead><tr><th>Date</th><th>Note</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>${bodyRows || `<tr><td colspan="5">No entries match. Add one above.</td></tr>`}</tbody></table></div>
  <button id="reset-data">Reset to the example household data</button></section>`;
}

export function budgetsView(state, month) {
  const byCategory = spentByCategory(state, month);
  const cards = CATEGORIES.filter((c) => c.id !== "income").map((c) => {
    const spent = byCategory[c.id] || 0;
    const budget = state.budgets[c.id] || 0;
    const pct = budget ? (spent / budget) * 100 : 0;
    let statusWord = "On track";
    let statusClass = "status-ok";
    let advice = "no action needed.";
    if (pct > 100) { statusWord = "Over budget"; statusClass = "status-over"; advice = "consider moving money from a quieter category."; }
    else if (pct > 85) { statusWord = "Close to the limit"; statusClass = "status-close"; advice = "watch the next two weeks."; }
    return `<article class="budget-card"><h3>${c.icon} ${c.label}</h3><p>${money(spent)} spent of ${money(budget)} — ${Math.round(pct)}%</p>
    ${progressBar(pct, c.color)}<label>Monthly limit $ <input type="number" step="1" min="0" data-budget="${c.id}" value="${budget}"></label>
    <p class="hint"><span class="${statusClass}">${statusWord}</span> — ${advice} ${money(Math.max(0, budget - spent))} left.</p></article>`;
  }).join("");
  return `<section><h1>Category budgets — ${month}</h1><p>Change any limit and the overview, progress bars and warnings update right away.</p><div class="budget-grid">${cards}</div></section>`;
}

export function goalsView(state) {
  const cards = state.goals.map((goal) => {
    const pct = goal.target ? (goal.saved / goal.target) * 100 : 0;
    const eta = goalEta(goal, 150);
    return `<article class="budget-card"><h3>${esc(goal.name)}</h3><p>${money(goal.saved)} of ${money(goal.target)} — ${Math.round(pct)}% · due ${goal.due}</p>${progressBar(pct, "#3e7c4f")}
    <p class="hint">At $150 a month: ${eta.label}.</p>
    <label>Add $ <input type="number" min="1" step="1" id="add-${goal.id}" placeholder="50"></label> <button data-contribute="${goal.id}">Add to goal</button>
    ${pct >= 100 ? "<p><strong>Reached! 🎉</strong></p>" : ""}</article>`;
  }).join("");
  return `<section><h1>Savings goals</h1><div class="budget-grid">${cards}</div>
  <section class="panel"><h2>New goal</h2><form id="goal-form"><label>Name <input id="goal-name" required placeholder="e.g. Winter tyres"></label>
  <label>Target $ <input type="number" id="goal-target" min="1" required></label><label>Due <input type="date" id="goal-due" required></label><button> Create goal</button></form></section></section>`;
}

export function billsView(state) {
  const ordered = [...state.bills].sort((a, b) => a.due.localeCompare(b.due));
  const bodyRows = ordered.map((b) => `<tr><td>${b.due}</td><td>${esc(b.name)}</td><td>${catById(b.category).label}</td><td>${money(b.amount)}</td>
     <td>${b.paid ? "Paid ✓" : "Due"}</td><td><button data-pay="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button> <button data-delbill="${b.id}">Delete</button></td></tr>`).join("");
  const categoryOptions = CATEGORIES.filter((c) => c.id !== "income")
    .map((c) => `<option value="${c.id}">${c.label}</option>`).join("");
  let stillDue = 0;
  for (const bill of state.bills) if (!bill.paid) stillDue += bill.amount;
  return `<section class="panel"><h1>Bills & reminders</h1><p><strong>${money(stillDue)}</strong> still due across unpaid bills. Marking a bill paid here is a reminder only — it does not move money.</p>
  <div class="table-wrap"><table><thead><tr><th>Due</th><th>Bill</th><th>Category</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>${bodyRows}</tbody></table></div>
  <h2>Add a bill</h2><form id="bill-form"><label>Name <input id="bill-name" required></label><label>Amount $ <input type="number" step="0.01" min="0" id="bill-amount" required></label>
  <label>Due <input type="date" id="bill-due" required></label><label>Category <select id="bill-cat">${categoryOptions}</select></label><button>Add bill</button></form></section>`;
}
