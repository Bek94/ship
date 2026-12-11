import { NextResponse } from "next/server";
import { getProfile } from "@/lib/billing";
import { siteUrl } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { getUser } from "@/lib/supabase/server";

// POST → Stripe Customer Portal (manage card, cancel subscription, invoices).
export async function POST() {
  const user = await getUser().catch(() => null);
  if (!user) return NextResponse.redirect(`${siteUrl}/login`, 303);

  const profile = await getProfile(user.id);
  if (!profile?.stripe_customer_id) return NextResponse.redirect(`${siteUrl}/dashboard`, 303);

  const session = await getStripe().billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${siteUrl}/dashboard`,
  });
  return NextResponse.redirect(session.url, 303);
}
