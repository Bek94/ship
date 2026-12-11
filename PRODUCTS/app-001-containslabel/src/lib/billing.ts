import "server-only";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export type Profile = {
  id: string;
  email: string | null;
  stripe_customer_id: string | null;
  plan: string | null;
  subscription_status: string | null;
  credits: number;
  shop_name?: string | null;
};

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await createAdminClient().from("profiles").select("*").eq("id", userId).maybeSingle();
  return data as Profile | null;
}

/** Returns the user's Stripe customer id, creating the customer on first checkout. */
export async function getOrCreateCustomer(userId: string, email: string | undefined) {
  const profile = await getProfile(userId);
  if (profile?.stripe_customer_id) return profile.stripe_customer_id;

  const customer = await getStripe().customers.create({ email, metadata: { user_id: userId } });
  const { error } = await createAdminClient()
    .from("profiles")
    .upsert({ id: userId, email, stripe_customer_id: customer.id, updated_at: new Date().toISOString() });
  if (error) throw error;
  return customer.id;
}
