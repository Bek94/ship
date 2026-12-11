import Link from "next/link";
import { Pricing } from "@/components/Pricing";
import { product } from "@/config/product";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-6">
      <section className="py-20 text-center sm:py-28">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">{product.tagline}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">{product.description}</p>
        <div className="mt-10 flex justify-center gap-4">
          <Link href="/login" className="rounded-md bg-brand px-6 py-3 font-medium text-white">
            {product.cta}
          </Link>
          <Link href="#pricing" className="rounded-md border border-gray-300 px-6 py-3 font-medium dark:border-gray-700">
            See pricing
          </Link>
        </div>
      </section>

      <section className="grid gap-8 py-16 sm:grid-cols-3">
        {product.features.map((f) => (
          <div key={f.title}>
            <h2 className="font-semibold">{f.title}</h2>
            <p className="mt-2 text-muted">{f.body}</p>
          </div>
        ))}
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
