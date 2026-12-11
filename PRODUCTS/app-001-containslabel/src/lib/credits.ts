import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/** Adds credits and returns the new balance. */
export async function addCredits(userId: string, amount: number) {
  const { data, error } = await createAdminClient().rpc("add_credits", { p_user: userId, p_amount: amount });
  if (error) throw error;
  return data as number;
}

/** Spends credits atomically. Returns the new balance, or null if the user can't afford it. */
export async function consumeCredits(userId: string, amount = 1) {
  const { data, error } = await createAdminClient().rpc("consume_credits", { p_user: userId, p_amount: amount });
  if (error) throw error;
  return (data as number | null) ?? null;
}
