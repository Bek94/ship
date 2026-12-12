import { NextResponse } from "next/server";
import { getProfile } from "@/lib/billing";
import { getUser } from "@/lib/supabase/server";
import { hasPaidAccess } from "@/config/product";

// GET → { signedIn, plan, paid } for the current visitor. Lets static pages show plan-aware buttons.
export async function GET() {
  const user = await getUser().catch(() => null);
  if (!user) return NextResponse.json({ signedIn: false, plan: null, paid: false }, { headers: { "Cache-Control": "no-store" } });
  const profile = await getProfile(user.id).catch(() => null);
  const paid = profile ? hasPaidAccess(profile) : false;
  return NextResponse.json(
    { signedIn: true, plan: paid ? profile!.plan : null, paid },
    { headers: { "Cache-Control": "no-store" } },
  );
}
