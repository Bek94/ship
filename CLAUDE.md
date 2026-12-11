# VentureLab: rapid app factory

One idea, one week, one shipped product, then the next. No big backlogs. Small, monetized, live by Friday.

## Weekly ship loop

| Day | What happens | Output |
|---|---|---|
| **Mon** | Pick one idea (problem + who pays + how). Kill anything that can't ship in 4 days. | `PRODUCTS/app-NNN-slug.md` brief, registry entry (`status: building`) |
| **Tue** | Scaffold from the template: `node scripts/new-product.mjs "Name"`. Edit `src/config/product.ts`, build the one core feature. | Own repo, running locally |
| **Wed** | Finish the core feature, wire paywall (`hasPaidAccess` / `consumeCredits`), landing copy. | Feature works end to end in Stripe test mode |
| **Thu** | Polish, legal pages, analytics events on the key steps, preview deploy on Vercel. | Preview URL |
| **Fri** | **Deploy.** Production on Vercel, Stripe live (with Bek's OK), announce. | Live URL, registry `status: live` |
| **Sat** | Light distribution only (free channels). No new features. | |
| **Sun** | **Review.** Fill `CONTROL-CENTER/weekly-reports/YYYY-Www.md`, update revenue tracker and dashboard, decide keep / iterate / kill. | Weekly report |

Rules of the loop:
- Scope to one core feature. Anything else goes in "later" in the brief and usually dies there.
- Web first (Next.js + Supabase + Stripe + Vercel). Android via Flutter only when the idea is mobile-native. Play Store needs a 12-tester, 14-day closed test, so start that clock early.
- Free tiers first. Budget is €100–200/month for everything.
- A product that makes €0 after 4 weeks live is a kill candidate at Sunday review.

## Approval rules (hard)

Bek must approve **before** any of these. Ask, then wait. Never assume.
1. **Spending money**: any paid plan, upgrade, API credits, subscription, tool.
2. **Buying domains.**
3. **Publishing**: production deploys to a public URL, app store submissions, public posts/announcements.
4. **Paid ads.**
5. **Irreversible production changes**: dropping/rewriting prod data, switching Stripe to live mode, deleting projects or repos, DNS changes.

Without approval you may: write code, open PRs, create preview deploys, use Stripe test mode, use free tiers that don't need a card, draft copy and reports.

## Repo layout

```
CLAUDE.md                 this file: workflow + rules
CONTROL-CENTER/
  dashboard.md            one-screen status of every product
  product-registry.json   source of truth: every product, status, URLs, pricing
  revenue-tracker.md      MRR and revenue per product per month
  weekly-reports/         one file per week (copy _TEMPLATE.md)
APP-TEMPLATE/             Next.js starter every product is cloned from
PRODUCTS/                 one brief per product (app-NNN-slug.md); code lives in its own repo
SHARED/                   reusable bits: copy, legal, prompts, assets, snippets
scripts/new-product.mjs   scaffolds a product from APP-TEMPLATE
```

## Conventions

- Product ids: `app-NNN` (zero-padded, sequential), slug in kebab-case: `app-001-invoice-bot`.
- Each product = its own GitHub repo + Vercel project + Supabase project (free tier allows 2 active; pause dead ones).
- Keys only in env vars, never committed. `.env.example` documents them.
- Update `product-registry.json` whenever status, URL or pricing changes. Dashboard and reports read from it.
- Improvements that every product needs go into `APP-TEMPLATE/` first, then get copied forward.
