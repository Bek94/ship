import "server-only";
import Stripe from "stripe";
import { requireEnv } from "@/lib/env";

let stripe: Stripe | undefined;

/** Lazily created so builds work without Stripe keys. Uses the SDK's pinned API version. */
export function getStripe() {
  stripe ??= new Stripe(requireEnv("STRIPE_SECRET_KEY"));
  return stripe;
}
