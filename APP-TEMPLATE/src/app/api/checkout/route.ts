import { NextResponse } from "next/server";
import { getOrCreateCustomer } from "@/lib/billing";
import { siteUrl } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { getUser } from "@/lib/supabase/server";
import { getPlan } from "@/config/product";

// POST form field `plan` (a plan id from src/config/product.ts). Redirects to Stripe Checkout.
export async function POST(request: Request) {
  const form = await request.formData();
  const plan = getPlan(String(form.get("plan") ?? ""));
  const priceId = plan?.priceEnv ? process.env[plan.priceEnv] : undefined;
  if (!plan || !priceId) return NextResponse.json({ error: "Unknown or unpriced plan" }, { status: 400 });

  const user = await getUser().catch(() => null);
  if (!user) return NextResponse.redirect(`${siteUrl}/login?next=${encodeURIComponent("/#pricing")}`, 303);

  const customer = await getOrCreateCustomer(user.id, user.email);
  const metadata = { user_id: user.id, plan_id: plan.id };

  const session = await getStripe().checkout.sessions.create({
    mode: plan.kind === "subscription" ? "subscription" : "payment",
    customer,
    client_reference_id: user.id,
    line_items: [{ price: priceId, quantity: 1 }],
    metadata,
    ...(plan.kind === "subscription" ? { subscription_data: { metadata } } : {}),
    allow_promotion_codes: true,
    success_url: `${siteUrl}/dashboard?checkout=success`,
    cancel_url: `${siteUrl}/#pricing`,
  });

  return NextResponse.redirect(session.url!, 303);
}
