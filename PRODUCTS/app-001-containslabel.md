# ContainsLabel (app-001)

- **Status:** building (started 2026-12-11)
- **Code:** `PRODUCTS/app-001-containslabel/` in this repo (move to its own repo before launch)
- **Live URL:** not yet
- **Ship date (Fri):** 2026-12-18

## Problem
Since **Nov 12, 2026**, every New York State food business that packs food on site before a customer orders it
(delis, bakeries, cafés, bodegas with a prepared-food counter, food trucks, grocery prepared foods) must put a
written notice of the 9 major allergens on each package (NY Agriculture & Markets Law §199-g, Public Health Law §1357).
No size exemption. Fines under AGM §39: up to $600 first violation, $1,200 after. A wall sign or QR code doesn't count.
Today they hand-write stickers or use Word templates. Existing software (Dill, Foodini, TransAct) is demo-gated, priced for chains.

Sources: allergicliving.com (2025-11-13), mydill.com/compliance-hub/new-york-allergen-labeling-law,
foodini.co/resources/ny-allergen-law, shevafood.com NY grab-and-go guide, qsrmagazine.com.

## Buyer and price
Owner/manager of a single NY deli, bakery or café. Self-serve, no demo.
- Free: 5 saved items, unlimited printing, small watermark (acquisition + SEO)
- Pro: $19/month or $149/year: unlimited items, no watermark, shop name on labels, print log for inspections

## The one core feature
Type a menu item (+ ingredients), confirm the suggested allergens, print "Contains: ..." labels on Avery 5160/5163/22806
sheets or 2x1 / 2x2 thermal rolls straight from the browser.

## Out of scope this week
- QR allergen menu page, POS integrations, multi-location, UK Natasha's Law (full ingredient lists), Spanish labels
- AI ingredient parsing (keyword suggestions are free and good enough for v1)

## Launch checklist (needs Bek)
1. Supabase project (free tier): run `supabase/migrations/0001_init.sql` then `0002_items.sql`, enable email magic link.
2. Stripe: two prices (Pro $19/mo, Pro yearly $149/yr) in **test mode**, webhook to `/api/webhooks/stripe`.
3. Vercel: Hobby plan is non-commercial only, so a paid product needs **Pro ($20/mo)** — Bek approves.
4. Domain, e.g. containslabel.com (~$12/yr) — Bek approves.
5. Switch Stripe to live — Bek approves.

## Launch channels (free)
- SEO: `/ny-allergen-labeling-law` guide targets "new york allergen labeling law", "NY allergen label requirements"
- Free no-signup label maker on the landing page ("free allergen label template/maker")
- Reddit r/nyc, r/smallbusiness, r/Bakery, r/KitchenConfidential (answer questions, don't spam)
- Cold email / walk-in list: delis and bakeries from Google Maps in NYC, Long Island, Westchester, Buffalo
- NY bakery / deli associations, Facebook groups for NY small food businesses

## Results
| Week | Visitors | Sign-ups | Paying | Revenue |
|---|---|---|---|---|
