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
      <h2 className="pt-4 text-xl font-semibold">Allergen information is your responsibility</h2>
      <p>
        {product.name} is a tool for printing labels. Allergen suggestions are generated from common ingredient words and
        can be wrong or incomplete. You are solely responsible for the accuracy of every label you print, for checking
        recipes and supplier ingredient labels, and for complying with the laws that apply to your business. Nothing on
        this site is legal advice. To the extent the law allows, {product.name} is not liable for any loss, fine or injury
        arising from label content.
      </p>
    </article>
  );
}
