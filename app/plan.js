// Planning helpers for Hearth Ledger.
// Everything in this file is a pure function of the saved state: the
// views ask these helpers for numbers instead of redoing the maths.
import { monthOf, spentByCategory, totalsFor } from "./store.js";

// How many days does a "YYYY-MM" month have? Day 0 of the next
// month is the last day of this one, which handles leap years too.
export function daysInMonthOf(monthKey) {
  const year = Number(monthKey.slice(0, 4));
  const month = Number(monthKey.slice(5, 7));
  return new Date(year, month, 0).getDate();
}

// Money that can still be spent, per remaining day, once the month's
// unpaid bills are held back from the current balance. The "today"
// is passed in (the overview uses mid-month) so this stays testable
// and pure: the same state and day always give the same answer.
export function safeToSpendPerDay(state, monthKey, todayIso) {
  const totals = totalsFor(state, monthKey);
  const viewingCurrentMonth = monthOf(todayIso) === monthKey;
  const todayDay = viewingCurrentMonth ? Number(todayIso.slice(8, 10)) : 1;
  const daysLeft = Math.max(1, daysInMonthOf(monthKey) - todayDay + 1);
  let unpaidThisMonth = 0;
  for (const bill of state.bills) {
    if (!bill.paid && monthOf(bill.due) === monthKey) unpaidThisMonth += bill.amount;
  }
  const reserve = Math.max(0, totals.balance - unpaidThisMonth);
  return { perDay: reserve / daysLeft, daysLeft, unpaidThisMonth, reserve };
}

// One row per budget category, tightest first, so the overview can
// point at the budget that needs attention before any other.
export function budgetHealth(state, monthKey) {
  const spentMap = spentByCategory(state, monthKey);
  const rows = [];
  for (const [id, limit] of Object.entries(state.budgets)) {
    const spent = spentMap[id] || 0;
    const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    let status = "on track";
    if (pct > 100) status = "over";
    else if (pct > 85) status = "close";
    rows.push({ id, limit, spent, pct, status, left: limit - spent });
  }
  rows.sort((a, b) => b.pct - a.pct);
  return rows;
}

// How long a goal takes at a steady monthly contribution.
export function goalEta(goal, monthlyContribution) {
  const remaining = Math.max(0, goal.target - goal.saved);
  if (remaining === 0) return { months: 0, label: "Reached" };
  if (!monthlyContribution || monthlyContribution <= 0) {
    return { months: null, label: "Add a monthly amount to see an ETA" };
  }
  const months = Math.ceil(remaining / monthlyContribution);
  const label = months === 1
    ? "About 1 month of steady saving"
    : "About " + months + " months of steady saving";
  return { months, label };
}

// The next unpaid bills, soonest due first.
export function nextBills(state, count) {
  const unpaid = state.bills.filter((bill) => !bill.paid);
  unpaid.sort((a, b) => a.due.localeCompare(b.due));
  return unpaid.slice(0, count);
}

// Income and spending for the last `count` months ending at monthKey.
// Month keys are assembled from local date fields on purpose: going
// through UTC can roll a household in the Americas back a month.
export function monthlySeries(state, monthKey, count) {
  const endYear = Number(monthKey.slice(0, 4));
  const endMonth = Number(monthKey.slice(5, 7));
  const series = [];
  for (let back = count - 1; back >= 0; back--) {
    const first = new Date(endYear, endMonth - 1 - back, 1);
    const key = first.getFullYear() + "-" + String(first.getMonth() + 1).padStart(2, "0");
    const totals = totalsFor(state, key);
    series.push({
      key,
      label: first.toLocaleString("en", { month: "short" }),
      income: totals.income,
      spent: totals.spent,
    });
  }
  return series;
}
