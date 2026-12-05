# Demo: daily company dashboard + stock, sales & expenses system

**Fictional company, made-up numbers.** "Tuti Gate Trading & Import" does not exist.
Built by Creativity on 2026-12-05 as proof of work for Sudan B2B outreach (portfolio plan item 1).

What it shows (Arabic first, English toggle, SDG / USD view at an example rate):
- **Today** – cash now (cash box vs bank & apps), sales so far today, owed to us (and how much is 30+ days late), stock value, a 14-day sales chart, and a "needs your attention today" list built from stock, debts and expenses.
- **Stock** – every item in every branch (Port Sudan, Khartoum, Atbara) with low/out flags; receive goods; transfer between branches.
- **Sales** – new invoice (cash or credit) that reduces stock and updates cash/debts.
- **Who owes what** – customers who owe us, debt ageing, record a payment; suppliers we owe.
- **Expenses** – add expense, this month by category.

Data lives in the visitor's browser (localStorage) and "Reset demo data" restores it.

## Honest framing for clients
This is a clickable prototype to show the idea. Real projects are set up on an established
system (Odoo is our pick) and configured to the client; scope and timing are agreed after a first review.
Do not say the client gets this exact screen.

## Run locally
Any static server: `python3 -m http.server` in this folder. No build step.
`?lang=en` opens in English.
