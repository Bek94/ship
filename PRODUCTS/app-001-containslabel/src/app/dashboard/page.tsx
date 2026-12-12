import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getProfile } from "@/lib/billing";
import { isSupabaseConfigured } from "@/lib/env";
import { getPlan, hasPaidAccess, product } from "@/config/product";
import { createClient, getUser } from "@/lib/supabase/server";
import { Workspace, type Item, type PrintJob } from "./Workspace";

export const metadata: Metadata = { title: "Dashboard" };

type Search = Promise<{ checkout?: string; already?: string }>;

export default function DashboardPage({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold print:hidden">Your labels</h1>
      <Suspense fallback={<p className="mt-8 text-muted print:hidden">Loading…</p>}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function DashboardContent({ searchParams }: { searchParams: Search }) {
  await connection(); // always render per request
  if (!isSupabaseConfigured) {
    return <p className="mt-8 text-muted">Supabase isn&apos;t configured yet. Fill in .env.local (see .env.example).</p>;
  }

  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");

  const profile = await getProfile(user.id);
  const plan = getPlan(profile?.plan);
  const paid = profile ? hasPaidAccess(profile) : false;

  const supabase = await createClient();
  const [{ data: items }, { data: jobs }] = await Promise.all([
    supabase.from("items").select("id, name, ingredients, allergens").order("name"),
    supabase.from("print_jobs").select("id, format, label_count, lines, created_at").order("created_at", { ascending: false }).limit(100),
  ]);

  const { checkout, already } = await searchParams;
  const notice =
    paid && checkout === "success"
      ? `Welcome to ${plan?.name ?? "Pro"}! Watermarks are gone and you have unlimited items.`
      : paid && already
        ? `You're already on ${plan?.name ?? "Pro"}. To switch plans or cancel, use Manage billing below.`
        : checkout === "success"
          ? "Payment received. Your Pro access is being activated; refresh in a few seconds."
          : null;

  return (
    <div>
      {notice && (
        <p className="mt-6 rounded-md border border-brand/30 bg-brand/10 px-4 py-3 text-sm print:hidden">{notice}</p>
      )}
      <Workspace
        items={(items ?? []) as Item[]}
        jobs={(jobs ?? []) as PrintJob[]}
        paid={paid}
        shopName={profile?.shop_name ?? ""}
        freeLimit={product.freeItemLimit}
      />

      <div className="mt-16 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-6 text-sm print:hidden dark:border-gray-800">
        <span className="text-muted">
          {user.email} · {plan && paid ? plan.name : "Free plan"}
          {profile?.subscription_status && plan?.kind === "subscription" ? ` (${profile.subscription_status})` : ""}
        </span>
        {!paid && (
          <Link href="/#pricing" className="rounded-md bg-brand px-3 py-1.5 font-medium text-white">
            Upgrade to Pro
          </Link>
        )}
        {profile?.stripe_customer_id && (
          <form action="/api/portal" method="POST">
            <button className="rounded-md border border-gray-300 px-3 py-1.5 dark:border-gray-700">Manage billing</button>
          </form>
        )}
        <form action="/auth/signout" method="POST">
          <button className="rounded-md px-3 py-1.5 text-muted">Sign out</button>
        </form>
      </div>
    </div>
  );
}
