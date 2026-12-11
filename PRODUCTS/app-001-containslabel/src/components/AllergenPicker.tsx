"use client";
import { ALLERGENS, suggestAllergens, type AllergenId } from "@/lib/allergens";

/** Ingredient box + the 9 allergen checkboxes, with suggestions from the ingredients. */
export function AllergenPicker({
  ingredients,
  onIngredients,
  selected,
  onSelected,
}: {
  ingredients: string;
  onIngredients: (v: string) => void;
  selected: AllergenId[];
  onSelected: (v: AllergenId[]) => void;
}) {
  const suggested = suggestAllergens(ingredients);
  const missing = suggested.filter((a) => !selected.includes(a));

  const toggle = (id: AllergenId) =>
    onSelected(selected.includes(id) ? selected.filter((a) => a !== id) : [...selected, id]);

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="text-sm font-medium">Ingredients (optional, helps us suggest allergens)</span>
        <textarea
          value={ingredients}
          onChange={(e) => onIngredients(e.target.value)}
          rows={3}
          placeholder="e.g. sourdough bread, cheddar, butter, turkey, honey mustard"
          className="mt-1 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm dark:border-gray-700"
        />
      </label>

      {missing.length > 0 && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Your ingredients suggest:{" "}
          <strong>{ALLERGENS.filter((a) => missing.includes(a.id)).map((a) => a.label).join(", ")}</strong>.{" "}
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => onSelected([...new Set([...selected, ...missing])])}
          >
            Add {missing.length === 1 ? "it" : "them"}
          </button>
        </div>
      )}

      <fieldset>
        <legend className="text-sm font-medium">Contains (tick every major allergen in the item)</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ALLERGENS.map((a) => (
            <label
              key={a.id}
              className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${
                selected.includes(a.id) ? "border-brand bg-brand/10" : "border-gray-300 dark:border-gray-700"
              }`}
            >
              <input type="checkbox" checked={selected.includes(a.id)} onChange={() => toggle(a.id)} />
              {a.label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
