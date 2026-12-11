import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { EventProps } from "@/lib/analytics";

/** Record an event from server code (webhooks, server actions). Never throws. */
export async function trackServer(name: string, props: EventProps = {}, userId?: string | null) {
  try {
    await createAdminClient().from("events").insert({ name, props, user_id: userId ?? null });
  } catch (err) {
    console.error("[analytics]", name, err);
  }
}
