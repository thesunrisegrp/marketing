import type { Metadata } from "next";
import { metalById, products, stoneLabel } from "@/lib/catalog";
import { leadTime, moq, TRADE_SHARE, volumeBreaks } from "@/lib/trade";
import { TradeCatalogue, type TradeItem } from "./TradeCatalogue";

export const metadata: Metadata = { title: "Retailer Catalogue" };

export default function PortalPage() {
  const items: TradeItem[] = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    sku: p.sku,
    category: p.category,
    stone: stoneLabel(p.stoneType),
    stoneType: p.stoneType,
    carat: p.carat,
    photo: p.photo,
    alt: p.alt,
    moq: moq(p),
    lead: leadTime(p),
    metals: p.metals.map((m) => ({
      id: m,
      label: metalById[m].label,
      retail: p.prices[m] ?? p.fromPrice,
    })),
    defaultMetal: p.defaultMetal,
  }));
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-10">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow">Retailer catalogue</p>
          <h1 className="mt-3 font-display text-4xl">{items.length} designs</h1>
        </div>
        <p className="max-w-xl text-sm text-muted">
          Wholesale prices in USD, ex-works, excluding duties and shipping.
          Volume breaks:{" "}
          {volumeBreaks
            .filter((b) => b.off)
            .map((b) => `${b.label} −${Math.round(b.off * 100)}%`)
            .join(", ")}{" "}
          per line. Indicative demo terms at {Math.round(TRADE_SHARE * 100)}% of
          retail until the official price list is loaded.
        </p>
      </div>
      <TradeCatalogue items={items} />
    </div>
  );
}
