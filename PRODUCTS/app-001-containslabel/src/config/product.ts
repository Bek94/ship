// ─────────────────────────────────────────────────────────────
// Edit THIS file first for every new product.
// Landing page, pricing, checkout and the dashboard all read from it.
// ─────────────────────────────────────────────────────────────

export type PlanKind = "subscription" | "one_time" | "credits";

export type Plan = {
  id: string; // stable id, stored in profiles.plan and Stripe metadata
  name: string;
  kind: PlanKind;
  priceLabel: string; // display only; the real price lives in Stripe
  priceEnv?: string; // env var holding the Stripe price id (omit for free)
  credits?: number; // for kind "credits": credits granted per purchase
  features: string[];
  highlighted?: boolean;
};

export const product = {
  slug: "app-001-containslabel",
  name: "ContainsLabel",
  tagline: "NY allergen labels for grab-and-go food, printed in 2 minutes.",
  description:
    "Since Nov 12, 2026, New York delis, bakeries and cafés must label the 9 major allergens on food they pack on site. ContainsLabel turns your menu into compliant stickers on the label paper you already have.",
  supportEmail: "support@containslabel.com",
  cta: "Start free",

  features: [
    {
      title: "Type ingredients, get the allergens",
      body: "We flag butter as milk, tahini as sesame, mayo as eggs. You confirm with one tap, so nothing slips through.",
    },
    {
      title: "Prints on paper you already own",
      body: "Avery 5160 sheets on any office printer, or 2x1 rolls on Brother, Zebra, DYMO and Rollo label printers.",
    },
    {
      title: "Save the menu, reprint every morning",
      body: "Pick today's items, set how many, print. Every print is logged with date and allergens, ready for an inspector.",
    },
  ],

  faq: [
    {
      q: "Who has to follow the New York allergen label law?",
      a: "Any food business in New York State that prepares and packs food on site before a customer orders it: delis, bakeries, cafés, grocery prepared-food counters, food trucks. There is no size exemption. Food made to order is not covered.",
    },
    {
      q: "What does the label have to say?",
      a: "It must identify any of the 9 major allergens the food contains: milk, eggs, fish, crustacean shellfish, tree nuts, peanuts, wheat, soy and sesame. A clear \"Contains:\" line, like ours, does that. A wall sign or QR code alone does not.",
    },
    {
      q: "Do I need a special printer?",
      a: "No. Avery 5160 address labels (about $25 for 3,000) work in any home or office printer. If you already have a thermal label printer, use the 2x1 or 2x2 roll setting.",
    },
    {
      q: "Is the allergen suggestion legal advice?",
      a: "No. Suggestions come from common ingredient words and can miss things, like allergens hidden in sauces or supplier products. You are responsible for checking every item before printing.",
    },
    { q: "Is there a free plan?", a: "Yes. Save up to 5 items and print as many labels as you like. Pro removes the small watermark and limits." },
    { q: "Can I cancel anytime?", a: "Yes. Manage or cancel from your dashboard in one click." },
  ],

  // Credits a new user gets on sign-up (0 to disable).
  freeCredits: 0,

  // Free-plan limit on saved items.
  freeItemLimit: 5,

  plans: [
    {
      id: "free",
      name: "Free",
      kind: "credits",
      priceLabel: "$0",
      features: ["Up to 5 saved items", "Unlimited printing", "Small containslabel.com watermark"],
    },
    {
      id: "pro",
      name: "Pro",
      kind: "subscription",
      priceLabel: "$19 / month",
      priceEnv: "STRIPE_PRICE_PRO_MONTHLY",
      features: ["Unlimited items", "No watermark", "Your shop name on every label", "Print log for inspections"],
      highlighted: true,
    },
    {
      id: "pro_yearly",
      name: "Pro yearly",
      kind: "subscription",
      priceLabel: "$149 / year",
      priceEnv: "STRIPE_PRICE_PRO_YEARLY",
      features: ["Everything in Pro", "Save 35%"],
    },
  ] satisfies Plan[] as Plan[],
};

export function getPlan(id: string | null | undefined): Plan | undefined {
  return product.plans.find((p) => p.id === id);
}

/** Paid access = active subscription or a one-time purchase. Credits are checked separately. */
export function hasPaidAccess(profile: { plan: string | null; subscription_status: string | null }) {
  const plan = getPlan(profile.plan);
  if (!plan) return false;
  if (plan.kind === "one_time") return true;
  if (plan.kind === "subscription")
    return profile.subscription_status === "active" || profile.subscription_status === "trialing";
  return false;
}
