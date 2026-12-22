import type { Product } from "./catalog";

/** A design with prices: the only kind on the line sheet and order forms. */
export type PricedProduct = Product & { fromPrice: number; carat: number };

export const isPriced = (p: Product): p is PricedProduct => p.priced;

/**
 * Indicative trade (wholesale) terms for the demo catalogue.
 * Trade price is a fixed share of the retail price; minimum order quantities
 * and volume breaks depend on the category and the price of the piece.
 * All figures are placeholders until Aurevane sets its price list.
 */
export const TRADE_SHARE = 0.55;

export const volumeBreaks = [
  { min: 1, off: 0, label: "Base" },
  { min: 10, off: 0.05, label: "10+ pcs" },
  { min: 25, off: 0.1, label: "25+ pcs" },
] as const;

export function moq(p: PricedProduct) {
  const retail = p.prices[p.defaultMetal] ?? p.fromPrice;
  if (retail >= 5000) return 1;
  if (retail >= 2000) return 2;
  if (p.category === "earrings" || p.type === "band") return 6;
  return 3;
}

export function tradePrice(p: PricedProduct, metal = p.defaultMetal, qty = 1) {
  const retail = p.prices[metal] ?? p.fromPrice;
  const brk = [...volumeBreaks].reverse().find((b) => qty >= b.min);
  const unit = retail * TRADE_SHARE * (1 - (brk?.off ?? 0));
  return Math.round(unit / 5) * 5;
}

export function leadTime(p: Product) {
  return p.readyToShip
    ? "Ready stock · ships in 3 days"
    : `Made to order · ${p.leadDays + 5} working days`;
}
