"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { containsLine } from "@/lib/allergens";
import type { LabelFormat } from "@/lib/labelFormats";

export type PrintItem = { name: string; allergens: string[]; ingredients?: string | null };

export type PrintOptions = {
  shopName?: string;
  showIngredients?: boolean;
  dateLine?: string;
  watermark?: boolean;
};

/** One label, sized in inches so it prints at true size. */
export function Label({ item, format, options }: { item: PrintItem; format: LabelFormat; options: PrintOptions }) {
  const small = format.height <= 1;
  const showIngredients = options.showIngredients && !!item.ingredients && !small;
  return (
    <div
      className="label-cell flex flex-col overflow-hidden bg-white text-black"
      style={{
        width: `${format.width}in`,
        height: `${format.height}in`,
        padding: small ? "0.06in 0.1in" : "0.12in 0.14in",
        fontSize: small ? "7.5pt" : "9pt",
        lineHeight: 1.15,
      }}
    >
      <div className="truncate font-bold" style={{ fontSize: small ? "9pt" : "11pt" }}>
        {item.name || "Item name"}
      </div>
      {showIngredients && (
        <div className="mt-0.5 line-clamp-4" style={{ fontSize: "7pt" }}>
          <span className="font-semibold">Ingredients:</span> {item.ingredients}
        </div>
      )}
      <div className="mt-auto font-extrabold uppercase" style={{ fontSize: small ? "7.5pt" : "9pt" }}>
        {containsLine(item.allergens)}
      </div>
      {(options.shopName || options.dateLine || options.watermark) && (
        <div className="flex justify-between gap-1 truncate" style={{ fontSize: "5.5pt" }}>
          <span className="truncate">{[options.shopName, options.dateLine].filter(Boolean).join(" · ")}</span>
          {options.watermark && <span className="shrink-0 opacity-70">containslabel.com</span>}
        </div>
      )}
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
