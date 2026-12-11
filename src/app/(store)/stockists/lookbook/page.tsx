import type { Metadata } from "next";
import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { formatPrice } from "@/lib/currency";
import { site } from "@/lib/site";
import { lineSheet, lineSheetRow, termsNote } from "@/lib/stockists";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = {
  title: "Stockist Lookbook",
  description:
    "The Aurevane stockist lookbook: twenty designs with sample trade prices, minimums and lead times, ready to print or save as a PDF.",
  alternates: { canonical: "/stockists/lookbook" },
};

const printCss = `@media print {
  header, footer, .no-print { display: none !important; }
  .lb-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 14px !important; }
  .lb-item { break-inside: avoid; }
  @page { margin: 12mm; }
}`;

export default function Lookbook() {
  const items = lineSheet();
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 lg:px-10">
      <style>{printCss}</style>
      <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <Link
          href="/stockists"
          className="label-caps text-muted hover:text-ink"
        >
          ← Become a stockist
        </Link>
        <PrintButton />
      </div>
      <div className="text-center">
        <p className="font-display text-4xl tracking-[0.3em]">AUREVANE</p>
        <p className="label-caps mt-3 text-muted">
          Stockist lookbook · Sample line sheet · {new Date().getFullYear()}
        </p>
      </div>
      <ul className="lb-grid mt-12 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        {items.map((p) => {
          const r = lineSheetRow(p);
          return (
            <li key={p.sku} className="lb-item">
              <div className="relative aspect-square overflow-hidden bg-champagne">
                <ProductImage product={p} sizes="25vw" />
              </div>
              <p className="mt-3 font-display text-lg leading-tight">
                {p.name}
              </p>
              <p className="text-xs text-muted">
                {r.sku} · {r.metal}
              </p>
              <p className="mt-1 text-sm">
                Trade {formatPrice(r.trade)}{" "}
                <span className="text-muted">
                  · Retail {formatPrice(r.retail)}
                </span>
              </p>
              <p className="text-xs text-muted">
                Min. {r.moq} · {r.lead}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-12 border-t border-line pt-6 text-center text-xs leading-relaxed text-muted">
        Sample trade prices in US dollars, ex works, before duties and taxes.{" "}
        {termsNote} {site.legalName} · {site.email} · WhatsApp {site.phone}
      </p>
    </div>
  );
}
