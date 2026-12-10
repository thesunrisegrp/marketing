"use client";

import Link from "next/link";
import { useState } from "react";
import { site } from "@/lib/site";
import { TRADE_SHARE, volumeBreaks } from "@/lib/trade";
import { usd, useTradeOrder } from "../TradeOrder";

/** Volume break applied per line (base unit is the 1-piece trade price). */
const lineUnit = (base: number, qty: number) => {
  const brk = [...volumeBreaks].reverse().find((b) => qty >= b.min);
  return Math.round((base * (1 - (brk?.off ?? 0))) / 5) * 5;
};

export function OrderSheet() {
  const { lines, setQty, remove, clear, ready } = useTradeOrder();
  const [notes, setNotes] = useState("");
  const [po, setPo] = useState("");
  if (!ready) return null;
  if (!lines.length)
    return (
      <div className="mt-10 border border-line p-10 text-center">
        <p className="text-muted">Your order sheet is empty.</p>
        <Link href="/retailers/portal" className="btn btn-primary mt-6">
          Browse the trade catalogue
        </Link>
      </div>
    );

  const rows = lines.map((l) => ({ ...l, u: lineUnit(l.unit, l.qty) }));
  const pcs = rows.reduce((n, r) => n + r.qty, 0);
  const total = rows.reduce((n, r) => n + r.u * r.qty, 0);

  const csv = [
    "SKU,Design,Metal,Qty,Unit USD,Line USD",
    ...rows.map(
      (r) =>
        `${r.sku},"${r.name}","${r.metalLabel}",${r.qty},${r.u},${r.u * r.qty}`,
    ),
    `,,,${pcs},,${total}`,
  ].join("\n");

  const send = () => {
    const body = `Trade order request${po ? ` (PO ${po})` : ""}\n\n${rows
      .map(
        (r) =>
          `${r.sku} · ${r.name} · ${r.metalLabel} · ${r.qty} pcs × ${usd(r.u)} = ${usd(r.u * r.qty)}`,
      )
      .join(
        "\n",
      )}\n\nTotal: ${pcs} pcs, ${usd(total)} (indicative, ex-works)\n\nNotes: ${notes || "-"}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Trade order${po ? ` ${po}` : ""}`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-ink text-[0.66rem] uppercase tracking-[0.18em] text-muted">
              <th className="py-3 font-normal">Design</th>
              <th className="py-3 font-normal">Metal</th>
              <th className="py-3 font-normal">Qty</th>
              <th className="py-3 text-right font-normal">Unit</th>
              <th className="py-3 text-right font-normal">Line</th>
              <th />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.key}>
                <td className="py-4 pr-4">
                  <p className="font-display text-base">{r.name}</p>
                  <p className="text-xs text-muted">{r.sku}</p>
                </td>
                <td className="py-4 pr-4 text-muted">{r.metalLabel}</td>
                <td className="py-4 pr-4">
                  <input
                    type="number"
                    min={r.moq}
                    value={r.qty}
                    onChange={(e) => setQty(r.key, Number(e.target.value))}
                    aria-label={`Quantity of ${r.name}`}
                    className="field h-10 min-h-0 w-20 py-1"
                  />
                </td>
                <td className="py-4 text-right">{usd(r.u)}</td>
                <td className="py-4 text-right">{usd(r.u * r.qty)}</td>
                <td className="py-4 pl-4 text-right">
                  <button
                    type="button"
                    onClick={() => remove(r.key)}
                    className="text-xs uppercase tracking-[0.14em] text-muted hover:text-maroon"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside className="h-fit space-y-5 border border-line p-8 lg:sticky lg:top-6">
        <div className="flex justify-between">
          <span className="text-muted">Pieces</span>
          <span>{pcs}</span>
        </div>
        <div className="flex justify-between border-b border-line pb-5">
          <span className="text-muted">Total (USD, ex-works)</span>
          <span className="font-display text-2xl">{usd(total)}</span>
        </div>
        <label className="block">
          <span className="eyebrow mb-2 block">Your PO number</span>
          <input
            value={po}
            onChange={(e) => setPo(e.target.value)}
            className="field"
          />
        </label>
        <label className="block">
          <span className="eyebrow mb-2 block">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="field min-h-24"
            placeholder="Delivery date, stamping, packaging…"
          />
        </label>
        <button type="button" onClick={send} className="btn btn-primary w-full">
          Send order request
        </button>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
          download="sunrise-jewels-trade-order.csv"
          className="btn btn-outline w-full"
        >
          Download as CSV
        </a>
        <button
          type="button"
          onClick={clear}
          className="w-full text-xs uppercase tracking-[0.16em] text-muted hover:text-maroon"
        >
          Clear order sheet
        </button>
        <p className="text-xs leading-relaxed text-muted">
          Prices are indicative demo terms ({Math.round(TRADE_SHARE * 100)}% of
          retail with volume breaks). Your account manager confirms prices,
          stone availability and delivery before production.
        </p>
      </aside>
    </div>
  );
}
