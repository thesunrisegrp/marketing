"use client";

import { useState } from "react";
import { gemById, metalById } from "@/lib/catalog";
import { site } from "@/lib/site";
import { caratText, usd, type useOrder } from "./order";

/** The order of a retailer: to change, to download and to send to us. */
export function OrderSheet({
  id,
  company,
  order: { lines, pieces, setQty, remove, clear },
  priced,
  back,
}: {
  id: string;
  company: string;
  order: ReturnType<typeof useOrder>;
  priced: boolean;
  back: () => void;
}) {
  const [notes, setNotes] = useState("");
  const [po, setPo] = useState("");
  if (!lines.length)
    return (
      <div className="mt-10 border border-line p-10 text-center">
        <p className="text-muted">Your order sheet is empty.</p>
        <button type="button" onClick={back} className="btn btn-primary mt-6">
          Choose from your catalog
        </button>
      </div>
    );

  const rows = lines.map((l) => ({
    ...l,
    detail: [
      metalById[l.metal].label,
      gemById[l.stone].label,
      caratText(l.carat),
      l.item.closure ?? "",
    ].filter(Boolean),
    total: l.unit === null ? null : l.unit * l.qty,
  }));
  const total = rows.reduce((n, r) => n + (r.total ?? 0), 0);
  const quoted = rows.filter((r) => r.total === null).length;

  const csv = [
    "SKU,Design,Metal,Stone,Size (ct),Closure,Pieces,Per piece USD,Total USD",
    ...rows.map((r) =>
      [
        r.item.sku,
        `"${r.item.name}"`,
        `"${metalById[r.metal].label}"`,
        `"${gemById[r.stone].label}"`,
        r.carat ?? "",
        r.item.closure ?? "",
        r.qty,
        r.unit ?? "on request",
        r.total ?? "on request",
      ].join(","),
    ),
    `,,,,,,${pieces},,${total || "on request"}`,
  ].join("\n");

  const text = [
    `Order from ${company} (${id})${po ? `, PO ${po}` : ""}`,
    "",
    ...rows.map((r) =>
      [
        r.item.sku,
        r.item.name,
        ...r.detail,
        `${r.qty} pcs${r.unit === null ? ", price on request" : ` × ${usd(r.unit)} = ${usd(r.total ?? 0)}`}`,
      ].join(" · "),
    ),
    "",
    `Total: ${pieces} pieces${total ? `, ${usd(total)}` : ""}${quoted ? `, ${quoted} to quote` : ""}`,
    "",
    `Notes: ${notes || "none"}`,
  ].join("\n");
  const mail = `mailto:${site.email}?subject=${encodeURIComponent(`Order from ${company}${po ? `, PO ${po}` : ""}`)}&body=${encodeURIComponent(text)}`;

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[1.7fr_1fr]">
      <ul className="divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <li key={r.key} className="grid grid-cols-[72px_1fr] gap-5 py-6">
            {/* biome-ignore lint/performance/noImgElement: static studio picture */}
            <img
              src={r.item.image}
              alt=""
              className="aspect-[4/5] w-full bg-champagne object-cover"
            />
            <div className="grid gap-4 sm:grid-cols-[1fr_auto_8rem] sm:items-center">
              <div>
                <p className="font-display text-lg leading-snug">
                  {r.item.name}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {[r.item.sku, ...r.detail].join(" · ")}
                </p>
                <button
                  type="button"
                  onClick={() => remove(r.key)}
                  className="mt-2 text-sm underline underline-offset-4 hover:text-maroon"
                >
                  Remove
                </button>
              </div>
              <input
                type="number"
                min={r.item.moq}
                value={r.qty}
                onChange={(e) =>
                  setQty(
                    r.key,
                    Math.max(r.item.moq, Number(e.target.value) || r.item.moq),
                  )
                }
                aria-label={`Pieces of ${r.item.name}`}
                className="field w-24 text-right"
              />
              <div className="text-sm sm:text-right">
                {r.total === null ? (
                  <p className="text-muted">On request</p>
                ) : (
                  <>
                    <p className="text-base">{usd(r.total)}</p>
                    <p className="text-muted">{usd(r.unit ?? 0)} each</p>
                  </>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="h-fit space-y-5 border border-line p-7 lg:sticky lg:top-6 lg:p-8">
        <div className="flex justify-between">
          <span className="text-muted">Pieces</span>
          <span>{pieces}</span>
        </div>
        {priced && (
          <div className="flex items-baseline justify-between border-b border-line pb-5">
            <span className="text-muted">Total, before shipping</span>
            <span className="font-display text-2xl">{usd(total)}</span>
          </div>
        )}
        {quoted > 0 && (
          <p className="text-sm leading-relaxed text-muted">
            {quoted === rows.length
              ? "We quote these pieces within one business day."
              : `${quoted} ${quoted === 1 ? "line is" : "lines are"} quoted separately, within one business day.`}
          </p>
        )}
        <label className="block">
          <span className="mb-2 block text-sm">Your PO number</span>
          <input
            value={po}
            onChange={(e) => setPo(e.target.value)}
            className="field"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="field min-h-24"
            placeholder="Delivery date, stamping, packaging"
          />
        </label>
        <a href={mail} className="btn btn-primary w-full">
          Send by email
        </a>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
          download="aurevane-order.csv"
          className="btn btn-outline w-full"
        >
          Download as CSV
        </a>
        <button
          type="button"
          onClick={clear}
          className="w-full text-sm text-muted underline underline-offset-4 hover:text-maroon"
        >
          Clear the order sheet
        </button>
        <p className="text-sm leading-relaxed text-muted">
          We confirm prices, stones and the delivery date in writing before we
          begin.
        </p>
      </aside>
    </div>
  );
}
