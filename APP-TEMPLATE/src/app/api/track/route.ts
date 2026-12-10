import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";

const NAME_RE = /^[a-z0-9_]{1,64}$/;

export async function POST(request: Request) {
  if (!isSupabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return new NextResponse(null, { status: 204 });

  let body: { name?: unknown; props?: unknown; path?: unknown; anonId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name : "";
  if (!NAME_RE.test(name)) return NextResponse.json({ error: "bad event name" }, { status: 400 });

  const props = body.props && typeof body.props === "object" && JSON.stringify(body.props).length <= 2000 ? body.props : {};
  const user = await getUser().catch(() => null);

  await createAdminClient()
    .from("events")
    .insert({
      name,
      props,
      path: typeof body.path === "string" ? body.path.slice(0, 300) : null,
      anon_id: typeof body.anonId === "string" ? body.anonId.slice(0, 64) : null,
      user_id: user?.id ?? null,
    });

  return new NextResponse(null, { status: 204 });
}
