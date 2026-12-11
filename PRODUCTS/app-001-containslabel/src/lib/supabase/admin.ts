import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv, supabaseUrl } from "@/lib/env";

/** Server-only client with the secret key. Bypasses RLS: never expose to the browser. */
export function createAdminClient() {
  return createClient(supabaseUrl, requireEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
