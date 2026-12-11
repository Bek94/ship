@AGENTS.md

# Product repo rules

- Product copy, plans and prices live in `src/config/product.ts`. Don't hardcode them in pages.
- Billing state is written only by `src/app/api/webhooks/stripe` and server code using the secret key. Never let the browser write `plan`, `subscription_status` or `credits`.
- Gate paid features with `hasPaidAccess()` or `consumeCredits()` on the server.
- Next.js 16 with Cache Components: anything reading cookies/session goes inside `<Suspense>` (see `src/app/dashboard/page.tsx`). Middleware is `src/proxy.ts`.
- Keys only in env vars. Keep `.env.example` in sync when adding one.
- `npm run lint && npm run build` must pass before deploy.
- Bek approves: spending money, domains, publishing, paid ads, going live on Stripe, irreversible production changes.
