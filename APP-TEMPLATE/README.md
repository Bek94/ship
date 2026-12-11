# APP-TEMPLATE

Starter for every VentureLab product. Next.js 16 (App Router, TypeScript, Tailwind), Supabase auth, Stripe payments (subscription, one-time, credits), a tiny analytics hook, a landing page, and Vercel deploy config.

## Make it yours (15 min)

1. Edit **`src/config/product.ts`**: name, tagline, features, FAQ, plans. The landing page, pricing, checkout and dashboard all read from it.
2. Change `--brand` in `src/app/globals.css`.
3. Put the core feature in `src/app/dashboard/actions.ts` (`spendCredit`) or a new page under `src/app/dashboard/`.

## Run locally

```bash
cp .env.example .env.local   # fill in keys (Windows: copy .env.example .env.local)
npm install
npm run dev
```

The landing page runs with no keys at all. Auth needs Supabase, checkout needs Stripe.

## Supabase (free tier)

1. Create a project, then run `supabase/migrations/0001_init.sql` in the SQL Editor.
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

## Deploy (Vercel, Hobby is free)

Import the repo in Vercel, add every var from `.env.example` (with `NEXT_PUBLIC_SITE_URL` set to the real URL), deploy. `vercel.json` is already set. Custom domains cost money: ask Bek first.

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
