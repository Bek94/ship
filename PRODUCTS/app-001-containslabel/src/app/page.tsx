import Link from "next/link";
import { Pricing } from "@/components/Pricing";
import { QuickLabel } from "@/components/QuickLabel";
import { product } from "@/config/product";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-6">
      <section className="py-16 text-center sm:py-24">
        <p className="mx-auto mb-4 inline-block rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
          New York allergen label law: in force since November 12, 2026
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">{product.tagline}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">{product.description}</p>
        <div className="mt-10 flex justify-center gap-4">
          <Link href="#try" className="rounded-md bg-brand px-6 py-3 font-medium text-white">
            Make a label now, free
          </Link>
          <Link href="/ny-allergen-labeling-law" className="rounded-md border border-gray-300 px-6 py-3 font-medium dark:border-gray-700">
            Does the law apply to me?
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted">No signup to try. Works with the label paper you already have.</p>
      </section>

      <section id="try" className="scroll-mt-10 rounded-2xl border border-gray-200 p-6 sm:p-8 dark:border-gray-800">
        <h2 className="text-2xl font-bold">Try it: print a sheet of labels</h2>
        <p className="mt-1 mb-6 text-muted">Change the item, tick the allergens, hit print.</p>
        <QuickLabel />
      </section>

      <section className="grid gap-8 py-16 sm:grid-cols-3">
        {product.features.map((f) => (
          <div key={f.title}>
            <h2 className="font-semibold">{f.title}</h2>
            <p className="mt-2 text-muted">{f.body}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl bg-gray-50 p-8 dark:bg-gray-900">
        <h2 className="text-2xl font-bold">Why a sign on the wall isn&apos;t enough</h2>
        <p className="mt-3 text-muted">
          The law (NY Agriculture &amp; Markets Law §199-g and Public Health Law §1357) requires the allergen notice on the
          package itself or a label attached to it, for every item you pack before the customer orders. Fines under the
          Agriculture &amp; Markets Law run up to $600 for a first violation and $1,200 after that. A roll of Avery labels and
          two minutes each morning is cheaper.
        </p>
        <Link href="/ny-allergen-labeling-law" className="mt-4 inline-block font-medium text-brand underline">
          Read the plain-English guide
        </Link>
      </section>

      <section id="pricing" className="scroll-mt-10 py-16">
        <h2 className="mb-10 text-center text-3xl font-bold">Pricing</h2>
        <Pricing />
      </section>

      <section className="mx-auto max-w-2xl py-16">
        <h2 className="mb-8 text-center text-3xl font-bold">FAQ</h2>
        <dl className="space-y-6">
          {product.faq.map((item) => (
            <div key={item.q}>
              <dt className="font-semibold">{item.q}</dt>
              <dd className="mt-1 text-muted">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
