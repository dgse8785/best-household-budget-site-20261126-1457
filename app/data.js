// Seed data for Hearth Ledger: the Miller household.
// November 2026 is filled in entry by entry; the five months before
// it carry monthly summaries so the six-month chart has a history.
// Amounts are dollars: positive is income, negative is spending.

export const CATEGORIES = [
  { id: "housing", label: "Housing", icon: "⌂", color: "#b4552d", budget: 1450 },
  { id: "groceries", label: "Groceries", icon: "✿", color: "#3e7c4f", budget: 620 },
  { id: "dining", label: "Dining out", icon: "◍", color: "#d9930d", budget: 240 },
  { id: "transport", label: "Transport", icon: "➤", color: "#38618c", budget: 310 },
  { id: "utilities", label: "Utilities", icon: "⚡", color: "#7a5aa6", budget: 285 },
  { id: "health", label: "Health", icon: "✚", color: "#c24b6a", budget: 180 },
  { id: "kids", label: "Kids & school", icon: "✎", color: "#2a9d8f", budget: 260 },
  { id: "fun", label: "Fun & streaming", icon: "♪", color: "#e07a3f", budget: 150 },
  { id: "income", label: "Income", icon: "$", color: "#2f6f3e", budget: 0 },
];

// One helper keeps the long list below readable: each call is one
// ledger entry with a stable id, a date, a note, a category, an amount.
// The ids matter beyond tidiness — editing and deleting in the ledger
// find their entry by id, so the seeds need stable ones too.
function entry(id, date, note, category, amount) {
  return { id, date, note, category, amount };
}

export const SEED_TRANSACTIONS = [
  entry("t1", "2026-11-01", "Salary — Alex (teaching)", "income", 2850),
  entry("t2", "2026-11-05", "Salary — Sam (design, part-time)", "income", 1420),
  entry("t3", "2026-11-12", "Freelance illustration invoice", "income", 340),
  entry("t4", "2026-11-01", "Rent — Maple Street flat", "housing", -1380),
  entry("t5", "2026-11-03", "Weekly shop — Green Basket", "groceries", -146.2),
  entry("t6", "2026-11-10", "Weekly shop — Green Basket", "groceries", -158.75),
  entry("t7", "2026-11-17", "Weekly shop — market hall", "groceries", -121.4),
  entry("t8", "2026-11-22", "Weekly shop — Green Basket", "groceries", -139.9),
  entry("t9", "2026-11-06", "Pizza night with neighbours", "dining", -48.5),
  entry("t10", "2026-11-15", "Noodle bar — family lunch", "dining", -62),
  entry("t11", "2026-11-21", "Coffee & pastries, station cafe", "dining", -23.8),
  entry("t12", "2026-11-02", "Monthly transit passes x2", "transport", -118),
  entry("t13", "2026-11-14", "Fuel + parking — school trip", "transport", -54.3),
  entry("t14", "2026-11-08", "Electricity bill", "utilities", -86.4),
  entry("t15", "2026-11-09", "Water & heating", "utilities", -112.15),
  entry("t16", "2026-11-18", "Broadband & phones", "utilities", -59.99),
  entry("t17", "2026-11-11", "Pharmacy — winter supplies", "health", -37.6),
  entry("t18", "2026-11-19", "Dentist check-up — Mia", "health", -75),
  entry("t19", "2026-11-04", "School books & art supplies", "kids", -64.25),
  entry("t20", "2026-11-16", "Swimming lessons — Leo", "kids", -90),
  entry("t21", "2026-11-07", "Cinema + popcorn", "fun", -42),
  entry("t22", "2026-11-13", "Music & film streaming", "fun", -24.98),
  entry("t23", "2026-10-03", "October groceries — market", "groceries", -512.3),
  entry("t24", "2026-10-01", "October rent", "housing", -1380),
  entry("t25", "2026-10-01", "October salaries combined", "income", 4490),
  entry("t26", "2026-06-01", "June salaries combined", "income", 4380),
  entry("t27", "2026-06-01", "June rent", "housing", -1380),
  entry("t28", "2026-06-12", "June groceries — four weekly shops", "groceries", -548.6),
  entry("t29", "2026-06-18", "June utilities bundle", "utilities", -244.1),
  entry("t30", "2026-06-21", "June transport & fuel", "transport", -196.4),
  entry("t31", "2026-07-01", "July salaries combined", "income", 4415),
  entry("t32", "2026-07-01", "July rent", "housing", -1380),
  entry("t33", "2026-07-11", "July groceries — four weekly shops", "groceries", -571.25),
  entry("t34", "2026-07-19", "July utilities bundle", "utilities", -251.8),
  entry("t35", "2026-07-24", "Day trip — train & picnic", "fun", -88.5),
  entry("t36", "2026-08-01", "August salaries combined", "income", 4520),
  entry("t37", "2026-08-01", "August rent", "housing", -1380),
  entry("t38", "2026-08-09", "August groceries — four weekly shops", "groceries", -533.9),
  entry("t39", "2026-08-16", "August utilities bundle", "utilities", -238.45),
  entry("t40", "2026-08-27", "Back-to-school clothes", "kids", -132.7),
  entry("t41", "2026-09-01", "September salaries combined", "income", 4470),
  entry("t42", "2026-09-01", "September rent", "housing", -1380),
  entry("t43", "2026-09-13", "September groceries — four weekly shops", "groceries", -559.35),
  entry("t44", "2026-09-20", "September utilities bundle", "utilities", -246.2),
  entry("t45", "2026-09-26", "Car service & inspection", "transport", -214.9),
  entry("t46", "2026-10-08", "October utilities bundle", "utilities", -249.55),
  entry("t47", "2026-10-15", "October groceries — four weekly shops", "groceries", -566.8),
  entry("t48", "2026-10-22", "October dining & fun", "dining", -96.4),
];

export const SEED_GOALS = [
  { id: "g1", name: "Summer trip to the coast", target: 1800, saved: 1240, due: "2027-07-01" },
  { id: "g2", name: "Emergency cushion (3 months)", target: 6000, saved: 3850, due: "2027-06-30" },
  { id: "g3", name: "New washing machine", target: 650, saved: 650, due: "2026-12-15" },
];

export const SEED_BILLS = [
  { id: "b1", name: "Rent — Maple Street", amount: 1380, due: "2026-12-01", category: "housing", paid: false },
  { id: "b2", name: "Electricity", amount: 92, due: "2026-11-28", category: "utilities", paid: false },
  { id: "b3", name: "Broadband & phones", amount: 59.99, due: "2026-11-30", category: "utilities", paid: false },
  { id: "b4", name: "Swimming lessons — Leo", amount: 90, due: "2026-12-04", category: "kids", paid: false },
  { id: "b5", name: "Home insurance (quarterly)", amount: 118, due: "2026-12-10", category: "housing", paid: true },
];
