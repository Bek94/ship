import type { Metadata } from "next";
import { product } from "@/config/product";

export const metadata: Metadata = { title: "Privacy" };

// Placeholder. Replace with a real policy before taking payments.
export default function Privacy() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 px-6 py-16">
      <h1 className="text-3xl font-bold">Privacy policy</h1>
      <p>
        {product.name} stores your email address to sign you in, and your purchase status to give you access. Payments
        are handled by Stripe; we never see your card number. We record basic usage events to improve the product. We
        don&apos;t sell your data.
      </p>
      <p>To delete your account or data, email {product.supportEmail}.</p>
    </article>
  );
}
