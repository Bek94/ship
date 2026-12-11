# ContainsLabel (app-001)

Allergen "Contains:" labels for New York grab-and-go food (NY law in force since Nov 12, 2026). Product brief: `../app-001-containslabel.md`.

- Landing page with a free, no-signup label maker (`src/components/QuickLabel.tsx`) and an SEO guide at `/ny-allergen-labeling-law`.
- Dashboard (`src/app/dashboard/`): save menu items, confirm allergens (suggested from ingredients by `src/lib/allergens.ts`), print labels, print log.
- Label layouts (Avery sheets, thermal rolls) in `src/lib/labelFormats.ts`. Printing is plain browser print at true size.
- Free plan: 5 items + watermark. Pro: $19/mo or $149/yr (`src/config/product.ts`).

## Run locally

```bash
cp .env.example .env.local   # fill in keys (Windows: copy .env.example .env.local)
npm install
npm run dev
```

The landing page runs with no keys at all. Auth needs Supabase, checkout needs Stripe.

## Supabase (free tier)

1. Create a project, then run `supabase/migrations/0001_init.sql`, then `0002_items.sql`, in the SQL Editor.
2. Copy the URL, publishable key and secret key into `.env.local`.
3. Auth → URL Configuration: Site URL = your domain, add `http://localhost:3000/auth/callback` and `https://YOUR-DOMAIN/auth/callback` to redirect URLs.

## Stripe (test mode)

1. Create one Product + Price per paid plan; put the price ids in the `STRIPE_PRICE_*` vars that `product.ts` references.
2. Webhook endpoint `https://YOUR-DOMAIN/api/webhooks/stripe` with events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`.
3. Local: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and use the printed `whsec_` secret.
4. Enable the Customer Portal (Settings → Billing → Customer portal) so "Manage billing" works.
5. Switching to live keys needs Bek's approval.

How billing state is stored: `profiles.plan` + `profiles.subscription_status` for subscriptions, `profiles.plan` for one-time (lifetime) buys, `profiles.credits` for credit packs. `hasPaidAccess()` in `product.ts` answers "can this user use the paid feature?". Spend credits with `consumeCredits()` (atomic, never goes below 0).

## Analytics

- Browser: `track("event_name", { any: "props" })` from `@/lib/analytics`. Page views are automatic.
- Server: `trackServer("purchase", {...}, userId)`. Purchases and cancellations are already tracked by the webhook.
- Everything lands in the Supabase `events` table. Weekly queries are at the bottom of the migration.

## Deploy (Cloudflare Workers, free plan allows commercial use)

Hosted on Cloudflare Workers via the OpenNext adapter instead of Vercel (Vercel Hobby is non-commercial; Pro is $20/mo).
Free plan: 100,000 requests/day, 3 MiB worker (this app is ~1.7 MiB gzipped).

- Local preview of the real Workers build: `npm run preview`
- Deploy from your machine: `npx wrangler login`, then `npm run deploy`
- Or connect the GitHub repo in Cloudflare → Workers & Pages → Create → Import a repository, with
  root directory `PRODUCTS/app-001-containslabel`, build command `npx opennextjs-cloudflare build`,
  deploy command `npx opennextjs-cloudflare deploy`.
- Env vars: `NEXT_PUBLIC_*` must be set as **build** variables (they're baked in at build time).
  The secrets (`SUPABASE_SECRET_KEY`, `STRIPE_*`) go in Worker → Settings → Variables and Secrets.
- Cache Components are turned off in `next.config.ts`: OpenNext doesn't fully support them yet (pages hung with them on).

## Map

```
src/config/product.ts        ← edit first
src/app/page.tsx             landing
src/app/login, auth/*        magic-link sign in / out
src/app/dashboard            signed-in area + example credit action
src/app/api/checkout         POST plan → Stripe Checkout
src/app/api/portal           POST → Stripe Customer Portal
src/app/api/webhooks/stripe  Stripe → Supabase sync (idempotent)
src/app/api/track            analytics ingest
src/proxy.ts                 session refresh + /dashboard guard
supabase/migrations          schema, RLS, credit functions
```
