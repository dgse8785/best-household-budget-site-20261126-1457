// Planning maths for Hearth Ledger: safe-to-spend, bill pressure and goal ETAs.
// Pure functions over the store state, so every view can reuse the same numbers.
import { totalsFor, spentByCategory, monthOf } from "./store.js";

export function daysInMonthOf(month) {
  const year = Number(month.slice(0, 4));
  const mon = Number(month.slice(5, 7));
  return new Date(year, mon, 0).getDate();
}

export function safeToSpendPerDay(state, month, todayIso) {
  const t = totalsFor(state, month);
  const days = daysInMonthOf(month);
  const todayDay = monthOf(todayIso) === month ? Number(todayIso.slice(8, 10)) : 1;
  const daysLeft = Math.max(1, days - todayDay + 1);
  const unpaidThisMonth = state.bills
    .filter((b) => !b.paid && monthOf(b.due) === month)
    .reduce((sum, b) => sum + b.amount, 0);
  const reserve = Math.max(0, t.balance - unpaidThisMonth);
  return { perDay: reserve / daysLeft, daysLeft, unpaidThisMonth, reserve };
}

export function budgetHealth(state, month) {
  const byCat = spentByCategory(state, month);
  return Object.entries(state.budgets).map(([id, limit]) => {
    const spent = byCat[id] || 0;
    const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const status = pct > 100 ? "over" : pct > 85 ? "close" : "on track";
    return { id, limit, spent, pct, status, left: limit - spent };
  }).sort((a, b) => b.pct - a.pct);
}

export function goalEta(goal, monthlyContribution) {
  const remaining = Math.max(0, goal.target - goal.saved);
  if (remaining === 0) return { months: 0, label: "Reached" };
  if (!monthlyContribution || monthlyContribution <= 0) {
    return { months: null, label: "Add a monthly amount to see an ETA" };
  }
  const months = Math.ceil(remaining / monthlyContribution);
  return { months, label: months === 1 ? "About 1 month of steady saving" : "About " + months + " months of steady saving" };
}

export function nextBills(state, count) {
  return state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, count);
}

export function monthlySeries(state, month, count) {
  const series = [];
  let year = Number(month.slice(0, 4));
  let mon = Number(month.slice(5, 7));
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(year, mon - 1 - i, 1);
    const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    const t = totalsFor(state, key);
    series.push({ key, label: d.toLocaleString("en", { month: "short" }), income: t.income, spent: t.spent });
  }
  return series;
}
