# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/dgse8785/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/dgse8785/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Hearth Ledger — a household budget site

This is my entry for the make.fun competition
**best-household-budget-site-20261126-1457**, "Make the best household budget site".
The bounty page is here:
https://make.fun/bounty/best-household-budget-site-20261126-1457

## What it does

Hearth Ledger is a complete, working household budget site for the example
Miller household. It runs entirely from static files in `app/` — no build
step, no network requests, data kept only in the browser's localStorage.

- **Overview** — this month's income, spending and balance, insight chips
  (average daily spend, biggest category, budget room left, savings rate),
  a hand-drawn Canvas spending donut, budget progress at a glance, a
  6-month income-vs-spending bar chart with value labels (the seed data
  covers June–November 2026, so every month is real), next bills, recent
  activity, and a "This month's plan" panel that works out a safe-to-spend
  daily amount after unpaid bills (planning maths lives in `app/plan.js`).
- **Ledger** — add, edit, delete and filter entries; totals, charts and
  budgets update instantly. Includes a one-click CSV download of the
  current month and a reset back to the example data.
- **Budgets** — editable monthly limits per category with progress bars
  and on-track / close / over warnings with the amount left.
- **Goals** — savings goals with progress, one-click contributions, an
  ETA at a steady $150 a month, and a form to create new goals.
- **Bills** — upcoming bills and reminders, mark paid/unpaid, add and
  delete bills, with the total still due.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `app/` and `screenshots/` to `out/` and writes
`out/dossier.json` with the vendored make.fun library.

## License

MIT — see the `LICENSE` file.
