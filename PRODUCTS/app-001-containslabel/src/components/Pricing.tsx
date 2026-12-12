"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { product } from "@/config/product";

type Me = { signedIn: boolean; plan: string | null; paid: boolean };

const primary = "mt-6 w-full rounded-md bg-brand px-4 py-2 font-medium text-white";
const secondary =
  "mt-6 block w-full rounded-md border border-gray-300 px-4 py-2 text-center font-medium dark:border-gray-700";

function ManageBilling({ label }: { label: string }) {
  return (
    <form action="/api/portal" method="POST">
      <button className={secondary}>{label}</button>
    </form>
  );
}

export function Pricing() {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {product.plans.map((plan) => {
        const current = me?.paid ? me.plan === plan.id : me?.signedIn && !plan.priceEnv;
        return (
          <div
            key={plan.id}
            className={`flex flex-col rounded-xl border p-6 ${
              current || (!me?.paid && plan.highlighted) ? "border-brand ring-2 ring-brand" : "border-gray-200 dark:border-gray-800"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold">{plan.name}</h3>
              {current && (
                <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">Your plan</span>
              )}
            </div>
            <p className="mt-2 text-2xl font-bold">{plan.priceLabel}</p>
            <ul className="mt-4 flex-1 space-y-2 text-sm text-muted">
              {plan.features.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>
            {me?.paid ? (
              // Already paying: no second checkout. Changes and cancelling happen in Stripe's billing portal.
              current ? (
                <ManageBilling label="Manage billing" />
              ) : plan.priceEnv ? (
                <ManageBilling label={`Switch to ${plan.name}`} />
              ) : (
                <Link href="/dashboard" className={secondary}>
                  Go to dashboard
                </Link>
              )
            ) : plan.priceEnv ? (
              <form action="/api/checkout" method="POST" onSubmit={() => track("checkout_clicked", { plan: plan.id })}>
                <input type="hidden" name="plan" value={plan.id} />
                <button className={primary}>Buy {plan.name}</button>
              </form>
            ) : (
              <Link
                href={me?.signedIn ? "/dashboard" : "/login"}
                onClick={() => track("signup_clicked", { plan: plan.id })}
                className={secondary}
              >
                {me?.signedIn ? "Go to dashboard" : product.cta}
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}
