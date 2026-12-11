import "server-only";
import Stripe from "stripe";
import { requireEnv } from "@/lib/env";

let stripe: Stripe | undefined;

/** Lazily created so builds work without Stripe keys. Uses the SDK's pinned API version.
 *  fetch-based HTTP client so it runs on Cloudflare Workers as well as Node. */
export function getStripe() {
  stripe ??= new Stripe(requireEnv("STRIPE_SECRET_KEY"), { httpClient: Stripe.createFetchHttpClient() });
  return stripe;
}
