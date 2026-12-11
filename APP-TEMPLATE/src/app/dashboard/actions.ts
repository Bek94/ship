"use server";
import { revalidatePath } from "next/cache";
import { trackServer } from "@/lib/analytics-server";
import { consumeCredits } from "@/lib/credits";
import { getUser } from "@/lib/supabase/server";

/** Example paid action: replace the body with the product's core feature. */
export async function spendCredit() {
  const user = await getUser();
  if (!user) throw new Error("Not signed in");

  const balance = await consumeCredits(user.id, 1);
  if (balance === null) return { ok: false as const, message: "Out of credits. Top up on the pricing page." };

  // ...do the real work here...
  await trackServer("credit_used", { balance }, user.id);
  revalidatePath("/dashboard");
  return { ok: true as const, message: `Done. ${balance} credits left.` };
}
