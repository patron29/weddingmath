# WeddingMath

Free wedding budget calculators plus the paid **Wedding Budget Toolkit**.

## What it is

- **Budget Breakdown** — split any total budget into realistic categories, with cost per guest.
- **True Venue Cost** — rental + catering + service charge + tax, the number venues never quote.
- **Savings Plan** — the monthly amount that funds the wedding by the date.

Free calculators earn search traffic. The **Wedding Budget Toolkit ($29, one-time)**
monetizes it: budget tracker, venue comparison sheet, vendor payment schedule,
guest-list cost model, and day-of timeline, sold through Stripe Checkout.
Email signups are stored server-side in `.data/subscribers.jsonl` (gitignored).

## Run it

```bash
npm install
cp .env.example .env.local   # optional; the app runs without
npm run dev                  # http://localhost:3000
npm test && npm run lint && npm run build
```

Without `STRIPE_SECRET_KEY`, checkout returns a clear "opens at launch"
message and the email list becomes the call to action.
