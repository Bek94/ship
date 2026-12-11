"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ALLERGENS } from "@/lib/allergens";
import type { LabelFormat } from "@/lib/labelFormats";

export type PrintItem = { name: string; allergens: string[]; ingredients?: string | null };

export type PrintOptions = {
  shopName?: string;
  showIngredients?: boolean;
  dateLine?: string;
  watermark?: boolean;
};

// Keep black fills when the browser's "background graphics" print option is off.
const exact = { printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" } as const;

/** One label, sized in inches so it prints at true size. Pure black on white so it prints on thermal printers. */
export function Label({ item, format, options }: { item: PrintItem; format: LabelFormat; options: PrintOptions }) {
  const small = format.height <= 1;
  const showIngredients = options.showIngredients && !!item.ingredients && !small;
  const names = ALLERGENS.filter((a) => item.allergens.includes(a.id)).map((a) => a.label);
  const footer = [options.shopName, options.dateLine].filter(Boolean).join("  ·  ");
  const pad = small ? 0.05 : 0.09;

  return (
    <div
      className="label-cell overflow-hidden bg-white text-black"
      style={{ width: `${format.width}in`, height: `${format.height}in`, padding: `${pad}in`, boxSizing: "border-box" }}
    >
      <div
        className="flex h-full flex-col overflow-hidden"
        style={{ border: "1.5pt solid #000", borderRadius: small ? "0.06in" : "0.1in", lineHeight: 1.12 }}
      >
        <div
          className={`${small ? "truncate" : "line-clamp-2"} px-[0.07in] pt-[0.04in] font-extrabold tracking-tight`}
          style={{ fontSize: small ? "9pt" : format.width >= 4 ? "15pt" : "12pt" }}
        >
          {item.name || "Item name"}
        </div>
        {showIngredients && (
          <div className="line-clamp-3 px-[0.07in] pt-[0.02in]" style={{ fontSize: "6.5pt" }}>
            <span className="font-bold">Ingredients: </span>
            {item.ingredients}
          </div>
        )}
        <div className="mt-auto px-[0.07in] pb-[0.04in]">
          {!names.length ? (
            <div className="font-bold" style={{ fontSize: small ? "6.5pt" : "8.5pt" }}>
              ✓ No major food allergens
            </div>
          ) : small ? (
            <div className="flex items-start gap-[0.05in]">
              <span className="shrink-0 rounded-[0.03in] bg-black px-[0.05in] py-[0.01in] font-black tracking-wider text-white" style={{ fontSize: "6pt", ...exact }}>
                CONTAINS
              </span>
              <span className="font-extrabold uppercase" style={{ fontSize: "6.8pt" }}>
                {names.join(" · ")}
              </span>
            </div>
          ) : (
            <>
              <div className="mb-[0.03in] flex items-center gap-[0.05in]">
                <span className="font-black tracking-[0.12em]" style={{ fontSize: "7pt" }}>
                  ALLERGENS · CONTAINS
                </span>
                <span className="h-px flex-1 bg-black" style={exact} />
              </div>
              <div className="flex flex-wrap gap-[0.04in]">
                {names.map((n) => (
                  <span
                    key={n}
                    className="rounded-full bg-black px-[0.07in] py-[0.015in] font-extrabold uppercase text-white"
                    style={{ fontSize: format.width >= 4 ? "8.5pt" : "7.5pt", ...exact }}
                  >
                    {n}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
        {(footer || options.watermark) && (
          <div
            className="flex justify-between gap-1 border-t border-black px-[0.07in] py-[0.015in]"
            style={{ fontSize: "5.2pt", borderTopWidth: "0.75pt" }}
          >
            <span className="truncate font-semibold">{footer}</span>
            {options.watermark && <span className="shrink-0">containslabel.com</span>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Lays labels out on sheets (or one per page for rolls). */
export function LabelSheet({
  items,
  format,
  options,
}: {
  items: PrintItem[];
  format: LabelFormat;
  options: PrintOptions;
}) {
  return (
    <>
      <Pages items={items} format={format} options={options} preview />
      <PrintPortal>
        <Pages items={items} format={format} options={options} />
      </PrintPortal>
    </>
  );
}

/** Renders children straight into <body>, shown only when printing, so page layout can't shift the labels. */
function PrintPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- portal target only exists after mount
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(<div className="print-only">{children}</div>, document.body);
}

function Pages({
  items,
  format,
  options,
  preview,
}: {
  items: PrintItem[];
  format: LabelFormat;
  options: PrintOptions;
  preview?: boolean;
}) {
  const perPage = format.cols * format.rows;
  const pages: PrintItem[][] = [];
  for (let i = 0; i < items.length; i += perPage) pages.push(items.slice(i, i + perPage));
  const pageSize = format.kind === "sheet" ? "8.5in 11in" : `${format.width}in ${format.height}in`;

  return (
    <div>
      {!preview && (
        <style>{`
          @media screen { .print-only { display: none; } }
          @media print {
            @page { size: ${pageSize}; margin: 0; }
            body > *:not(.print-only) { display: none !important; }
            body { background: white !important; }
          }
        `}</style>
      )}
      {pages.map((page, p) => (
        <div
          key={p}
          className={preview ? "mx-auto mb-6 bg-white shadow-md" : "bg-white"}
          style={{
            width: format.kind === "sheet" ? "8.5in" : `${format.width}in`,
            height: format.kind === "sheet" ? "11in" : `${format.height}in`,
            paddingTop: `${format.marginTop}in`,
            paddingLeft: `${format.marginLeft}in`,
            boxSizing: "border-box",
            overflow: "hidden",
            breakAfter: p < pages.length - 1 ? "page" : "auto",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${format.cols}, ${format.width}in)`,
              gridAutoRows: `${format.height}in`,
              columnGap: `${format.gapX}in`,
              rowGap: `${format.gapY}in`,
            }}
          >
            {page.map((item, i) => (
              <div key={i} className={preview ? "outline outline-1 outline-dashed outline-gray-300" : undefined}>
                <Label item={item} format={format} options={options} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
