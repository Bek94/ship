"use client";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { product } from "@/config/product";

export function Pricing() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {product.plans.map((plan) => (
        <div
          key={plan.id}
          className={`flex flex-col rounded-xl border p-6 ${plan.highlighted ? "border-brand ring-2 ring-brand" : "border-gray-200 dark:border-gray-800"}`}
        >
          <h3 className="font-semibold">{plan.name}</h3>
          <p className="mt-2 text-2xl font-bold">{plan.priceLabel}</p>
          <ul className="mt-4 flex-1 space-y-2 text-sm text-muted">
            {plan.features.map((f) => (
              <li key={f}>✓ {f}</li>
            ))}
          </ul>
          {plan.priceEnv ? (
            <form action="/api/checkout" method="POST" onSubmit={() => track("checkout_clicked", { plan: plan.id })}>
              <input type="hidden" name="plan" value={plan.id} />
              <button className="mt-6 w-full rounded-md bg-brand px-4 py-2 font-medium text-white">Buy {plan.name}</button>
            </form>
          ) : (
            <Link
              href="/login"
              onClick={() => track("signup_clicked", { plan: plan.id })}
              className="mt-6 block rounded-md border border-gray-300 px-4 py-2 text-center font-medium dark:border-gray-700"
            >
              {product.cta}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
