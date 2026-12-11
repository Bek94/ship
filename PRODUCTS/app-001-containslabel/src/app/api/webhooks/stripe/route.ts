import { NextResponse } from "next/server";
import Stripe from "stripe";
import { trackServer } from "@/lib/analytics-server";
import { addCredits } from "@/lib/credits";
import { requireEnv } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPlan } from "@/config/product";

// Stripe → Developers → Webhooks → endpoint https://YOUR-DOMAIN/api/webhooks/stripe
// Events: checkout.session.completed, checkout.session.async_payment_succeeded,
//         customer.subscription.created, customer.subscription.updated, customer.subscription.deleted
// Local: stripe listen --forward-to localhost:3000/api/webhooks/stripe

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = await getStripe().webhooks.constructEventAsync(
      payload,
      signature ?? "",
      requireEnv("STRIPE_WEBHOOK_SECRET"),
      undefined,
      Stripe.createSubtleCryptoProvider(), // Web Crypto: works on Cloudflare Workers and Node
    );
  } catch (err) {
    console.error("[stripe] bad signature", err);
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  const db = createAdminClient();

  // Idempotency: Stripe can deliver the same event more than once.
  const { error: dupError } = await db.from("stripe_events").insert({ id: event.id, type: event.type });
  if (dupError) {
    if (dupError.code === "23505") return NextResponse.json({ received: true, duplicate: true });
    console.error("[stripe] event log failed", dupError);
    return NextResponse.json({ error: "db error" }, { status: 500 });
  }

  try {
    await handleEvent(event);
  } catch (err) {
    console.error("[stripe] handler failed", event.type, err);
    // Let Stripe retry: forget we saw it.
    await db.from("stripe_events").delete().eq("id", event.id);
    return NextResponse.json({ error: "handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function handleEvent(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      return onCheckoutPaid(event.data.object);
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return onSubscriptionChange(event.data.object);
  }
}

async function onCheckoutPaid(session: Stripe.Checkout.Session) {
  if (session.payment_status === "unpaid") return; // async method still pending; wait for async_payment_succeeded

  const userId = session.client_reference_id ?? session.metadata?.user_id;
  const plan = getPlan(session.metadata?.plan_id);
  if (!userId || !plan) throw new Error(`checkout ${session.id} missing user or plan`);

  const db = createAdminClient();
  const now = new Date().toISOString();

  if (plan.kind === "credits") {
    await addCredits(userId, plan.credits ?? 0);
  } else if (plan.kind === "one_time") {
    const { error } = await db.from("profiles").update({ plan: plan.id, updated_at: now }).eq("id", userId);
    if (error) throw error;
  } else {
    // Subscription status is kept in sync by customer.subscription.* events.
    const { error } = await db
      .from("profiles")
      .update({ plan: plan.id, subscription_status: "active", updated_at: now })
      .eq("id", userId);
    if (error) throw error;
  }

  await trackServer(
    "purchase",
    { plan: plan.id, kind: plan.kind, amount: session.amount_total ?? 0, currency: session.currency ?? null },
    userId,
  );
}

async function onSubscriptionChange(sub: Stripe.Subscription) {
  const db = createAdminClient();
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;

  const { data: profile, error } = await db
    .from("profiles")
    .select("id, plan")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  if (error) throw error;
  if (!profile) throw new Error(`no profile for customer ${customerId}`);

  // Don't let a subscription change overwrite a lifetime (one-time) purchase.
  const keepPlan = getPlan(profile.plan)?.kind === "one_time";
  const planId = sub.metadata?.plan_id;

  const { error: updateError } = await db
    .from("profiles")
    .update({
      subscription_status: sub.status,
      ...(!keepPlan && planId ? { plan: planId } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);
  if (updateError) throw updateError;

  if (sub.status === "canceled") await trackServer("subscription_canceled", { plan: planId ?? null }, profile.id);
}
