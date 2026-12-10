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
  slug: "app-000",
  name: "ProductName",
  tagline: "One sentence on the painful problem this solves.",
  description: "Two sentences for SEO and social cards. Who it is for and the outcome they get.",
  supportEmail: "support@example.com",
  cta: "Get started free",

  features: [
    { title: "Feature one", body: "The main job the user hires this product for." },
    { title: "Feature two", body: "The second most valuable thing." },
    { title: "Feature three", body: "Why it beats doing it by hand." },
  ],

  faq: [
    { q: "Is there a free plan?", a: "Yes. You can try it without a card." },
    { q: "Can I cancel anytime?", a: "Yes. Manage or cancel from your dashboard in one click." },
  ],

  // Credits a new user gets on sign-up (0 to disable).
  freeCredits: 5,

  // Remove the plans you don't use. Kinds can be mixed.
  plans: [
    {
      id: "free",
      name: "Free",
      kind: "credits",
      priceLabel: "€0",
      features: ["5 credits to try it"],
    },
    {
      id: "pro",
      name: "Pro",
      kind: "subscription",
      priceLabel: "€9 / month",
      priceEnv: "STRIPE_PRICE_PRO_MONTHLY",
      features: ["Unlimited use", "Priority support"],
      highlighted: true,
    },
    {
      id: "lifetime",
      name: "Lifetime",
      kind: "one_time",
      priceLabel: "€49 once",
      priceEnv: "STRIPE_PRICE_LIFETIME",
      features: ["Everything in Pro", "Pay once"],
    },
    {
      id: "credits_100",
      name: "100 credits",
      kind: "credits",
      priceLabel: "€5",
      priceEnv: "STRIPE_PRICE_CREDITS_100",
      credits: 100,
      features: ["Top up anytime", "Credits never expire"],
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
