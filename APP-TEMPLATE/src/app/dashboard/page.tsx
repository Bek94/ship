import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getProfile } from "@/lib/billing";
import { isSupabaseConfigured } from "@/lib/env";
import { getUser } from "@/lib/supabase/server";
import { getPlan, hasPaidAccess } from "@/config/product";
import { CreditButton } from "./CreditButton";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <Suspense fallback={<p className="mt-8 text-muted">Loading…</p>}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

async function DashboardContent() {
  await connection(); // always render per request
  if (!isSupabaseConfigured) {
    return <p className="mt-8 text-muted">Supabase isn&apos;t configured yet. Fill in .env.local (see .env.example).</p>;
  }

  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");

  const profile = await getProfile(user.id);
  const plan = getPlan(profile?.plan);
  const paid = profile ? hasPaidAccess(profile) : false;

  return (
    <div className="mt-8 space-y-8">
      <p className="text-muted">Signed in as {user.email}</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
          <p className="text-sm text-muted">Plan</p>
          <p className="mt-1 text-xl font-semibold">
            {plan && paid ? plan.name : "Free"}
            {profile?.subscription_status && plan?.kind === "subscription" && (
              <span className="ml-2 text-sm font-normal text-muted">({profile.subscription_status})</span>
            )}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
          <p className="text-sm text-muted">Credits</p>
          <p className="mt-1 text-xl font-semibold">{profile?.credits ?? 0}</p>
        </div>
      </div>

      <CreditButton />

      <div className="flex flex-wrap gap-3">
        <Link href="/#pricing" className="rounded-md border border-gray-300 px-4 py-2 dark:border-gray-700">
          Upgrade or buy credits
        </Link>
        {profile?.stripe_customer_id && (
          <form action="/api/portal" method="POST">
            <button className="rounded-md border border-gray-300 px-4 py-2 dark:border-gray-700">Manage billing</button>
          </form>
        )}
        <form action="/auth/signout" method="POST">
          <button className="rounded-md px-4 py-2 text-muted">Sign out</button>
        </form>
      </div>
    </div>
  );
}
