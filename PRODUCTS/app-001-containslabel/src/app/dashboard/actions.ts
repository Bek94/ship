"use server";
import { revalidatePath } from "next/cache";
import { trackServer } from "@/lib/analytics-server";
import { isAllergenId } from "@/lib/allergens";
import { getProfile } from "@/lib/billing";
import { getFormat } from "@/lib/labelFormats";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, getUser } from "@/lib/supabase/server";
import { hasPaidAccess, product } from "@/config/product";

type Result = { ok: true; message?: string } | { ok: false; message: string };

async function requireUser() {
  const user = await getUser();
  if (!user) throw new Error("Not signed in");
  return user;
}

async function isPaid(userId: string) {
  const profile = await getProfile(userId);
  return profile ? hasPaidAccess(profile) : false;
}

export async function saveItem(input: {
  id?: string;
  name: string;
  ingredients: string;
  allergens: string[];
}): Promise<Result> {
  const user = await requireUser();
  const name = input.name.trim().slice(0, 120);
  if (!name) return { ok: false, message: "Give the item a name." };
  const ingredients = input.ingredients.trim().slice(0, 2000) || null;
  const allergens = [...new Set(input.allergens.filter(isAllergenId))];
  const supabase = await createClient(); // RLS: users only touch their own rows

  if (input.id) {
    const { error } = await supabase
      .from("items")
      .update({ name, ingredients, allergens, updated_at: new Date().toISOString() })
      .eq("id", input.id);
    if (error) return { ok: false, message: error.message };
    await trackServer("item_updated", { allergens: allergens.length }, user.id);
  } else {
    if (!(await isPaid(user.id))) {
      const { count } = await supabase.from("items").select("id", { count: "exact", head: true });
      if ((count ?? 0) >= product.freeItemLimit)
        return { ok: false, message: `The free plan saves up to ${product.freeItemLimit} items. Upgrade to Pro for unlimited items.` };
    }
    const { error } = await supabase.from("items").insert({ user_id: user.id, name, ingredients, allergens });
    if (error) return { ok: false, message: error.message };
    await trackServer("item_created", { allergens: allergens.length }, user.id);
  }
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteItem(id: string): Promise<Result> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Records what was printed (audit trail), using the saved allergens, not what the browser sent. */
export async function logPrint(formatId: string, lines: { id: string; qty: number }[]): Promise<Result> {
  const user = await requireUser();
  const wanted = lines.filter((l) => l.qty > 0).slice(0, 200);
  if (!wanted.length) return { ok: false, message: "Nothing to print." };

  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("items")
    .select("id, name, allergens")
    .in("id", wanted.map((l) => l.id));
  if (error) return { ok: false, message: error.message };

  const printed = wanted.flatMap((l) => {
    const item = items?.find((i) => i.id === l.id);
    return item ? [{ name: item.name, allergens: item.allergens, qty: Math.min(Math.floor(l.qty), 1000) }] : [];
  });
  const labelCount = printed.reduce((n, l) => n + l.qty, 0);

  const { error: insertError } = await createAdminClient()
    .from("print_jobs")
    .insert({ user_id: user.id, format: getFormat(formatId).id, label_count: labelCount, lines: printed });
  if (insertError) return { ok: false, message: insertError.message };

  await trackServer("labels_printed", { format: formatId, labels: labelCount, items: printed.length }, user.id);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function saveShopName(shopName: string): Promise<Result> {
  const user = await requireUser();
  if (!(await isPaid(user.id))) return { ok: false, message: "Shop name on labels is a Pro feature." };
  const { error } = await createAdminClient()
    .from("profiles")
    .update({ shop_name: shopName.trim().slice(0, 80) || null, updated_at: new Date().toISOString() })
    .eq("id", user.id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/dashboard");
  return { ok: true, message: "Saved." };
}
