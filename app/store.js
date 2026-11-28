// Local-only store: state lives in localStorage, seeded on first run.
import { CATEGORIES, SEED_TRANSACTIONS, SEED_GOALS, SEED_BILLS } from "./data.js";
const KEY = "hearth-ledger-v1";
function seed() {
  return {
    transactions: structuredClone(SEED_TRANSACTIONS),
    budgets: Object.fromEntries(CATEGORIES.filter(c => c.id !== "income").map(c => [c.id, c.budget])),
    goals: structuredClone(SEED_GOALS),
    bills: structuredClone(SEED_BILLS),
  };
}
export function loadState() {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch {}
  const s = seed(); saveState(s); return s;
}
export function saveState(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
export function resetState() { const s = seed(); saveState(s); return s; }
export function monthOf(dateStr) { return dateStr.slice(0, 7); }
export function inMonth(tx, month) { return monthOf(tx.date) === month; }
export function totalsFor(state, month) {
  const txs = state.transactions.filter(t => inMonth(t, month));
  const income = txs.filter(t => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const spent = txs.filter(t => t.amount < 0).reduce((a, t) => a - t.amount, 0);
  return { income, spent, balance: income - spent, count: txs.length };
}
export function spentByCategory(state, month) {
  const map = {};
  for (const t of state.transactions) if (t.amount < 0 && inMonth(t, month)) map[t.category] = (map[t.category] || 0) - t.amount;
  return map;
}
export function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
export function uid(prefix) { return prefix + Math.random().toString(36).slice(2, 9) + Date.now().toString(36); }
