// The store: Hearth Ledger's whole state, kept in localStorage.
// On the very first run the seed data from data.js is copied in;
// after that, whatever the household changes is what comes back.
import { CATEGORIES, SEED_BILLS, SEED_GOALS, SEED_TRANSACTIONS } from "./data.js";

const STORAGE_KEY = "hearth-ledger-v1";

// A fresh state built from the seeds. Budgets start from each
// category's suggested limit; income has no budget and is skipped.
function freshState() {
  const budgets = {};
  for (const category of CATEGORIES) {
    if (category.id !== "income") budgets[category.id] = category.budget;
  }
  return {
    transactions: structuredClone(SEED_TRANSACTIONS),
    budgets,
    goals: structuredClone(SEED_GOALS),
    bills: structuredClone(SEED_BILLS),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Corrupt or unavailable storage falls through to a fresh seed.
  }
  const state = freshState();
  saveState(state);
  return state;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the page still works for this session.
  }
}

export function resetState() {
  const state = freshState();
  saveState(state);
  return state;
}

// Dates are stored as "YYYY-MM-DD"; the month key is the first 7
// characters. Every month filter in the app goes through monthOf,
// so there is exactly one place where that convention lives.
export function monthOf(dateText) {
  return dateText.slice(0, 7);
}

export function inMonth(transaction, monthKey) {
  return monthOf(transaction.date) === monthKey;
}

// Income, spending (as a positive number) and what's left, for a month.
export function totalsFor(state, monthKey) {
  let income = 0;
  let spent = 0;
  let count = 0;
  for (const transaction of state.transactions) {
    if (!inMonth(transaction, monthKey)) continue;
    count += 1;
    if (transaction.amount > 0) income += transaction.amount;
    else spent -= transaction.amount;
  }
  return { income, spent, balance: income - spent, count };
}

// Spending grouped by category id, for a month, as positive numbers.
export function spentByCategory(state, monthKey) {
  const byCategory = {};
  for (const transaction of state.transactions) {
    if (transaction.amount >= 0) continue;
    if (!inMonth(transaction, monthKey)) continue;
    byCategory[transaction.category] = (byCategory[transaction.category] || 0) - transaction.amount;
  }
  return byCategory;
}

// "$1,234.50" for positive amounts, "-$42.00" for negative ones.
export function money(value) {
  const sign = value < 0 ? "-$" : "$";
  const digits = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return sign + digits;
}

// Short random ids for entries, goals and bills created in the page.
export function uid(prefix) {
  return prefix + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}
