# WeddingMath

Free wedding budget calculators plus the paid **Wedding Budget Toolkit**.

## What it is

- **Budget Breakdown** — split any total budget into realistic categories, with cost per guest.
- **True Venue Cost** — rental + catering + service charge + tax, the number venues never quote.
- **Savings Plan** — the monthly amount that funds the wedding by the date.
- **Quote Comparison** — real quotes next to typical amounts, and whether the total still fits.

Free calculators earn search traffic. The **Wedding Budget Toolkit ($29, one-time)**
monetizes it: budget tracker, venue comparison sheet, vendor payment schedule,
guest-list cost model, and day-of timeline, sold through Stripe Checkout.

## Run it

```bash
npm install
cp .env.example .env.local   # optional; the app runs without
npm run dev                  # http://localhost:3000
npm test && npm run lint && NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run build
npm run test:coverage        # every test, and fails when coverage drops (CI runs this)
```

## Settings

All settings are environment variables; [`.env.example`](.env.example) lists
the names. Pages are built ahead of time, so **redeploy after changing one**.

**Site address.** On Vercel nothing is needed: the build uses the address
Vercel provides. Anywhere else, set `NEXT_PUBLIC_SITE_URL`; a production build
without an address stops with an error.

**Email sign-ups.** Without a store the form is hidden, so nobody is told they
are on a list that does not exist. To open sign-ups on Vercel:

1. Add an Upstash Redis database to the project (Vercel dashboard → Storage).
   It should set `KV_REST_API_URL` and `KV_REST_API_TOKEN`; if the names differ,
   add these two by hand with the REST address and token.
2. Set `SUBSCRIBER_STORE=redis` and redeploy.

Sign-ups are in the hash `weddingmath:subscribers`; read them in the Upstash console
with `HGETALL weddingmath:subscribers`. In development they go to
`.data/subscribers.jsonl` (gitignored).

**Selling the Toolkit.** The page says "Not on sale yet" and checkout refuses
until all five of these are set:

| Name | What it is |
| --- | --- |
| `TOOLKIT_DOWNLOAD_URL` | `https://` link to the finished product file |
| `STRIPE_SECRET_KEY` | Stripe API key |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of the webhook below |
| `RESEND_API_KEY` | [Resend](https://resend.com) key, for the delivery email |
| `EMAIL_FROM` | Sender, such as `Name <hello@your-domain>`, on a domain verified in Resend |

In Stripe, add a webhook to `https://<site>/api/stripe/webhook` for
`checkout.session.completed` and `checkout.session.async_payment_succeeded`.
After payment the buyer sees the link on the order page and gets it by email;
if the email fails, Stripe calls the webhook again. Orders carry the product id
`wedding-budget-toolkit`, so one Stripe account can serve several sites. The download link is
the same for every buyer. Try it with Stripe test keys before going live.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). AI coding assistants start at
[`SKILLS.md`](SKILLS.md); their rules are in [`.skills/`](.skills/README.md).
