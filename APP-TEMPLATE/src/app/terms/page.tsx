import type { Metadata } from "next";
import { product } from "@/config/product";

export const metadata: Metadata = { title: "Terms" };

// Placeholder. Replace with real terms before taking payments.
export default function Terms() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 px-6 py-16">
      <h1 className="text-3xl font-bold">Terms of service</h1>
      <p>
        {product.name} is provided as is. Subscriptions renew until cancelled and can be cancelled anytime from the
        dashboard. One-time purchases and credits are non-refundable unless required by law. Contact{" "}
        {product.supportEmail} with any questions.
      </p>
    </article>
  );
}
