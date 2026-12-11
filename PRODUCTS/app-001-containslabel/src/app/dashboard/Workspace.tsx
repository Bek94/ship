"use client";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { AllergenPicker } from "@/components/AllergenPicker";
import { LabelSheet, type PrintItem } from "@/components/LabelSheet";
import { containsLine, isAllergenId, type AllergenId } from "@/lib/allergens";
import { getFormat, LABEL_FORMATS } from "@/lib/labelFormats";
import { deleteItem, logPrint, saveItem, saveShopName } from "./actions";

export type Item = { id: string; name: string; ingredients: string | null; allergens: string[] };
export type PrintJob = { id: number; format: string; label_count: number; created_at: string; lines: { name: string; qty: number }[] };

const field = "mt-1 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700";

export function Workspace({
  items,
  paid,
  shopName,
  freeLimit,
  jobs,
}: {
  items: Item[];
  paid: boolean;
  shopName: string;
  freeLimit: number;
  jobs: PrintJob[];
}) {
  const [tab, setTab] = useState<"print" | "items" | "log">(items.length ? "print" : "items");
  const tabs = [
    ["print", "Print labels"],
    ["items", `Menu items (${items.length}${paid ? "" : `/${freeLimit}`})`],
    ["log", "Print log"],
  ] as const;

  return (
    <div className="mt-8">
      <div className="flex gap-2 border-b border-gray-200 print:hidden dark:border-gray-800">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === id ? "border-brand text-foreground" : "border-transparent text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="pt-6">
        {tab === "print" && <PrintPanel items={items} paid={paid} shopName={shopName} onAddItems={() => setTab("items")} />}
        {tab === "items" && <ItemsPanel items={items} paid={paid} freeLimit={freeLimit} />}
        {tab === "log" && <LogPanel jobs={jobs} paid={paid} shopName={shopName} />}
      </div>
    </div>
  );
}

function PrintPanel({
  items,
  paid,
  shopName,
  onAddItems,
}: {
  items: Item[];
  paid: boolean;
  shopName: string;
  onAddItems: () => void;
}) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [formatId, setFormatId] = useState(LABEL_FORMATS[0].id);
  const [showIngredients, setShowIngredients] = useState(false);
  const [dated, setDated] = useState(true);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const format = getFormat(formatId);

  const printItems = useMemo<PrintItem[]>(
    () => items.flatMap((item) => Array.from({ length: qty[item.id] ?? 0 }, () => item)),
    [items, qty],
  );
  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });

  if (!items.length)
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
        <p className="font-medium">Add your first menu item to start printing.</p>
        <button onClick={onAddItems} className="mt-4 rounded-md bg-brand px-4 py-2 font-medium text-white">
          Add items
        </button>
      </div>
    );

  const fill = (n: number) => setQty(Object.fromEntries(items.map((i) => [i.id, n])));

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">How many of each today?</h2>
          <div className="flex gap-2 text-sm">
            <button onClick={() => fill(format.cols * format.rows)} className="rounded border px-2 py-1">
              One {format.kind === "sheet" ? "sheet" : "label"} each
            </button>
            <button onClick={() => fill(0)} className="rounded border px-2 py-1">
              Clear
            </button>
          </div>
        </div>
        <ul className="mt-3 divide-y divide-gray-200 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{item.name}</p>
                <p className="truncate text-xs text-muted">{containsLine(item.allergens)}</p>
              </div>
              <input
                type="number"
                min={0}
                max={1000}
                value={qty[item.id] ?? 0}
                onChange={(e) => setQty({ ...qty, [item.id]: Math.max(0, Number(e.target.value) || 0) })}
                className="w-20 rounded-md border border-gray-300 bg-transparent px-2 py-1 text-right dark:border-gray-700"
                aria-label={`How many ${item.name} labels`}
              />
            </li>
          ))}
        </ul>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium">Label paper</span>
            <select value={formatId} onChange={(e) => setFormatId(e.target.value)} className={field}>
              {LABEL_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-xs text-muted">{format.hint}</span>
          </label>
          <div className="space-y-2 pt-6 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={dated} onChange={(e) => setDated(e.target.checked)} /> Print today&apos;s date
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={showIngredients} onChange={(e) => setShowIngredients(e.target.checked)} />{" "}
              Include ingredients (2&quot; tall labels)
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            disabled={!printItems.length || pending}
            onClick={() =>
              start(async () => {
                setError("");
                const res = await logPrint(
                  formatId,
                  Object.entries(qty).map(([id, n]) => ({ id, qty: n })),
                );
                if (!res.ok) setError(res.message);
                window.print();
              })
            }
            className="rounded-md bg-brand px-5 py-2.5 font-medium text-white disabled:opacity-50"
          >
            Print {printItems.length} label{printItems.length === 1 ? "" : "s"}
          </button>
          <span className="text-xs text-muted">Set Scale to 100% and Margins to None in the print dialog.</span>
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        {!paid && (
          <p className="mt-2 text-xs text-muted">
            Free labels carry a small containslabel.com mark. <Link href="/#pricing" className="underline">Go Pro</Link> to remove
            it and add your shop name.
          </p>
        )}
      </div>

      {printItems.length > 0 && (
        <div className="max-h-[40rem] overflow-auto rounded-xl bg-gray-100 p-4 dark:bg-gray-900">
          <div className="origin-top-left scale-[0.5]" style={{ width: "fit-content" }}>
            <LabelSheet
              items={printItems}
              format={format}
              options={{
                watermark: !paid,
                shopName: paid ? shopName : undefined,
                dateLine: dated ? `Packed ${today}` : undefined,
                showIngredients,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ItemsPanel({ items, paid, freeLimit }: { items: Item[]; paid: boolean; freeLimit: number }) {
  const [editing, setEditing] = useState<Item | null>(null);
  const atLimit = !paid && items.length >= freeLimit;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h2 className="font-semibold">{editing?.id ? `Edit ${editing.name}` : "Add an item"}</h2>
        {atLimit && !editing?.id ? (
          <div className="mt-3 rounded-xl border border-brand p-5">
            <p className="font-medium">You&apos;ve saved {freeLimit} items, the free limit.</p>
            <p className="mt-1 text-sm text-muted">Pro saves your whole menu, removes the watermark and keeps a print log.</p>
            <Link href="/#pricing" className="mt-4 inline-block rounded-md bg-brand px-4 py-2 font-medium text-white">
              See Pro
            </Link>
          </div>
        ) : (
          <ItemForm key={editing?.id ?? "new"} item={editing} onDone={() => setEditing(null)} />
        )}
      </div>
      <div>
        <h2 className="font-semibold">Your items</h2>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Nothing yet. Start with your best sellers.</p>
        ) : (
          <ul className="mt-3 divide-y divide-gray-200 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="truncate text-xs text-muted">{containsLine(item.allergens)}</p>
                </div>
                <div className="flex shrink-0 gap-2 text-sm">
                  <button onClick={() => setEditing(item)} className="rounded border px-2 py-1">
                    Edit
                  </button>
                  <DeleteButton id={item.id} name={item.name} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function DeleteButton({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  if (!confirming)
    return (
      <button onClick={() => setConfirming(true)} className="rounded border px-2 py-1 text-red-600">
        Delete
      </button>
    );
  return (
    <button
      disabled={pending}
      onClick={() => start(async () => void (await deleteItem(id)))}
      className="rounded border border-red-600 bg-red-600 px-2 py-1 text-white"
      aria-label={`Confirm delete ${name}`}
    >
      Confirm
    </button>
  );
}

function ItemForm({ item, onDone }: { item: Item | null; onDone: () => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [ingredients, setIngredients] = useState(item?.ingredients ?? "");
  const [allergens, setAllergens] = useState<AllergenId[]>((item?.allergens ?? []).filter(isAllergenId));
  const [confirmed, setConfirmed] = useState(Boolean(item));
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  return (
    <form
      className="mt-3 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await saveItem({ id: item?.id, name, ingredients, allergens });
          if (!res.ok) return setMessage(res.message);
          setMessage("");
          if (!item) {
            setName("");
            setIngredients("");
            setAllergens([]);
            setConfirmed(false);
          }
          onDone();
        });
      }}
    >
      <label className="block">
        <span className="text-sm font-medium">Item name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} className={field} />
      </label>
      <AllergenPicker ingredients={ingredients} onIngredients={setIngredients} selected={allergens} onSelected={setAllergens} />
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1" required />
        <span>
          I checked this item&apos;s recipe and supplier labels. The label will read:{" "}
          <strong>{containsLine(allergens)}</strong>
        </span>
      </label>
      {message && <p className="text-sm text-red-600">{message}</p>}
      <div className="flex gap-3">
        <button disabled={pending} className="rounded-md bg-brand px-4 py-2 font-medium text-white disabled:opacity-50">
          {item ? "Save changes" : "Add item"}
        </button>
        {item && (
          <button type="button" onClick={onDone} className="rounded-md border px-4 py-2">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function LogPanel({ jobs, paid, shopName }: { jobs: PrintJob[]; paid: boolean; shopName: string }) {
  const [name, setName] = useState(shopName);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="space-y-8">
      <form
        className="max-w-md"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => setMsg((await saveShopName(name)).message ?? ""));
        }}
      >
        <label className="block">
          <span className="text-sm font-medium">Shop name on labels {paid ? "" : "(Pro)"}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} disabled={!paid} maxLength={80} className={field} />
        </label>
        <button disabled={!paid || pending} className="mt-2 rounded-md border px-3 py-1.5 text-sm disabled:opacity-50">
          Save
        </button>
        {msg && <span className="ml-3 text-sm text-muted">{msg}</span>}
      </form>

      <div>
        <h2 className="font-semibold">Print log</h2>
        <p className="text-sm text-muted">What you printed and when, with the allergens on the label at the time.</p>
        {!paid ? (
          <p className="mt-3 text-sm">
            The print log is a Pro feature. <Link href="/#pricing" className="underline">Upgrade</Link> to keep a record for inspections.
          </p>
        ) : jobs.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No prints yet.</p>
        ) : (
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2">When</th>
                <th>Labels</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id} className="border-t border-gray-200 align-top dark:border-gray-800">
                  <td className="py-2 pr-4 whitespace-nowrap">{new Date(j.created_at).toLocaleString("en-US")}</td>
                  <td className="pr-4">{j.label_count}</td>
                  <td>{j.lines.map((l) => `${l.name} ×${l.qty}`).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
