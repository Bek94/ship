"use client";
import Link from "next/link";
import { useState } from "react";
import { track } from "@/lib/analytics";
import type { AllergenId } from "@/lib/allergens";
import { getFormat, LABEL_FORMATS } from "@/lib/labelFormats";
import { AllergenPicker } from "./AllergenPicker";
import { LabelSheet } from "./LabelSheet";

/** Free, no-signup label maker on the landing page: one item, printed with a small watermark. */
export function QuickLabel() {
  const [name, setName] = useState("Turkey & Cheddar Sandwich");
  const [ingredients, setIngredients] = useState("sourdough bread, turkey, cheddar, butter, mayo, lettuce");
  const [allergens, setAllergens] = useState<AllergenId[]>(["wheat", "milk", "eggs"]);
  const [formatId, setFormatId] = useState(LABEL_FORMATS[0].id);
  const [qty, setQty] = useState(30);
  const format = getFormat(formatId);
  const items = Array.from({ length: Math.max(1, Math.min(qty, 300)) }, () => ({ name, allergens, ingredients }));

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4 print:hidden">
        <label className="block">
          <span className="text-sm font-medium">Item name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700"
          />
        </label>
        <AllergenPicker
          ingredients={ingredients}
          onIngredients={setIngredients}
          selected={allergens}
          onSelected={setAllergens}
        />
        <div className="grid grid-cols-3 gap-3">
          <label className="col-span-2 block">
            <span className="text-sm font-medium">Label paper</span>
            <select
              value={formatId}
              onChange={(e) => setFormatId(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 bg-transparent px-2 py-2 text-sm dark:border-gray-700"
            >
              {LABEL_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium">How many</span>
            <input
              type="number"
              min={1}
              max={300}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700"
            />
          </label>
        </div>
        <p className="text-xs text-muted">{format.hint}</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              track("quick_label_printed", { format: formatId, qty, allergens: allergens.length });
              window.print();
            }}
            className="rounded-md bg-brand px-5 py-2.5 font-medium text-white"
          >
            Print labels
          </button>
          <Link href="/login" className="rounded-md border border-gray-300 px-5 py-2.5 font-medium dark:border-gray-700">
            Save your whole menu
          </Link>
        </div>
        <p className="text-xs text-muted">
          In the print dialog, set Scale to 100% (or &quot;Actual size&quot;) and Margins to None.
        </p>
      </div>
      <div className="max-h-[36rem] overflow-auto rounded-xl bg-gray-100 p-4 dark:bg-gray-900">
        <div className="origin-top-left scale-[0.5]" style={{ width: "fit-content" }}>
          <LabelSheet items={items} format={format} options={{ watermark: true, showIngredients: true }} />
        </div>
      </div>
    </div>
  );
}
