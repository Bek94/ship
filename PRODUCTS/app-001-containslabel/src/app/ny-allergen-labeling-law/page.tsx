import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "New York Allergen Labeling Law (2026): Plain-English Guide for Delis, Bakeries and Cafés",
  description:
    "Who must label allergens on grab-and-go food in New York since November 12, 2026, what the label must say, the 9 allergens, fines, and how to comply with cheap printable labels.",
};

const sections = [
  {
    h: "What changed on November 12, 2026",
    p: [
      "New York's allergen labeling law (Chapter 494 of the Laws of 2025, adding Agriculture & Markets Law §199-g and Public Health Law §1357) took effect on November 12, 2026.",
      "Food that is prepared and packaged on your premises before a customer orders it, and sold there, must carry a written notice of any major food allergen it contains. The notice goes on the package or on a label attached to it.",
    ],
  },
  {
    h: "Who it applies to",
    p: [
      "Any food establishment in New York State that packs food ahead of time and sells it on site: delis, bakeries, coffee shops, sandwich shops, bodegas with a prepared-food counter, grocery store prepared-food sections, cafeterias, ice cream shops and food trucks.",
      "There is no size threshold. A one-person bakery is covered the same way as a supermarket chain.",
      "Food made to order for a specific customer and food sold unpackaged are not covered. Food packed in a separate central kitchen may be covered by other packaged-food rules instead.",
    ],
  },
  {
    h: "The 9 major allergens",
    p: ["Milk, eggs, fish, crustacean shellfish, tree nuts, peanuts, wheat, soybeans and sesame."],
  },
  {
    h: "What the label must say",
    p: [
      "The law asks you to identify the major allergens the food contains. It does not require a full ingredient list, a price or a specific format.",
      "A clear line such as \"Contains: Milk, Wheat, Eggs\" on each package is the simplest way to do it. A wall chart, menu board or QR code can help customers, but it does not replace the label on the package.",
    ],
  },
  {
    h: "Penalties",
    p: [
      "Violations of §199-g fall under the general penalty section of the Agriculture & Markets Law (§39): up to $600 for a first violation and up to $1,200 for each later one. The Public Health Law side is enforced by the Department of Health, or the NYC Health Department in the city.",
    ],
  },
  {
    h: "How to comply in 10 minutes",
    p: [
      "1. List every item you pack ahead of time. 2. Check each recipe and the labels of every supplier product in it (sauces, breads and dressings hide allergens). 3. Print a \"Contains:\" sticker for each package. 4. Re-check whenever a recipe or supplier changes.",
      "ContainsLabel does step 3 for you on standard Avery sheets or a thermal label printer, suggests allergens from your ingredients, and keeps a print log.",
    ],
  },
];

export default function LawGuide() {
  return (
    <article className="mx-auto max-w-2xl px-6 py-16">
      <p className="text-sm font-medium text-brand">Updated December 2026</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">New York allergen labeling law: a plain-English guide</h1>
      <p className="mt-4 text-lg text-muted">
        For delis, bakeries, cafés and anyone selling grab-and-go food in New York State.
      </p>
      {sections.map((s) => (
        <section key={s.h} className="mt-10">
          <h2 className="text-2xl font-semibold">{s.h}</h2>
          {s.p.map((p) => (
            <p key={p} className="mt-3 leading-7">
              {p}
            </p>
          ))}
        </section>
      ))}
      <div className="mt-12 rounded-2xl border border-brand p-6">
        <p className="text-lg font-semibold">Print compliant allergen labels in 2 minutes</p>
        <p className="mt-1 text-muted">Free to try, no signup.</p>
        <Link href="/#try" className="mt-4 inline-block rounded-md bg-brand px-5 py-2.5 font-medium text-white">
          Make a label
        </Link>
      </div>
      <p className="mt-10 text-xs text-muted">
        This guide is general information, not legal advice. Check the current text of the law and any guidance from the
        NY Department of Agriculture and Markets or your local health department.
      </p>
    </article>
  );
}
