import {
  type CategoryId,
  DELIVERY_DAYS,
  type MetalId,
  metals,
  type Product,
  renderSrc,
} from "./catalog";

/** A design with prices: the only kind on the public line sheet. */
export type PricedProduct = Product & { fromPrice: number; carat: number };

export const isPriced = (p: Product): p is PricedProduct => p.priced;

/**
 * Indicative trade (wholesale) terms. The trade price is a share of the
 * retail price, which the owner sets for each retailer; minimum quantities
 * and volume breaks depend on the category and the price of the piece. All
 * figures are placeholders until Aurevane sets its price list.
 */
export const TRADE_SHARE = 0.55;

export const volumeBreaks = [
  { min: 1, off: 0, label: "Base" },
  { min: 10, off: 0.05, label: "10+ pcs" },
  { min: 25, off: 0.1, label: "25+ pcs" },
] as const;

const round5 = (n: number) => Math.round(n / 5) * 5;

/** The price of one piece in an order of this many. */
export function withBreak(unit: number, qty: number) {
  const step = [...volumeBreaks].reverse().find((b) => qty >= b.min);
  return round5(unit * (1 - (step?.off ?? 0)));
}

export function moq(p: Product) {
  const retail = p.prices[p.defaultMetal] ?? p.fromPrice ?? 0;
  if (retail >= 5000) return 1;
  if (retail >= 2000) return 2;
  if (p.category === "earrings" || p.type === "band") return 6;
  return 3;
}

export function tradePrice(p: PricedProduct, metal = p.defaultMetal, qty = 1) {
  const retail = p.prices[metal] ?? p.fromPrice;
  return withBreak(retail * TRADE_SHARE, qty);
}

export const leadTime = `Crafted to order · ${DELIVERY_DAYS} days`;

/** A design as a signed-in retailer sees it. */
export type TradeItem = {
  slug: string;
  name: string;
  sku: string;
  category: CategoryId;
  collectionSlug: string;
  image: string;
  alt: string;
  moq: number;
  /** The metal and stone it is first shown in, and all its stones. */
  metal: MetalId;
  stone: string;
  stones: string[];
  /** Listed weights with the price of one piece, in the order of `metals`. */
  weights: { stone: string; carat: number; prices: number[] }[];
};

/**
 * The catalog for a retailer. Prices are worked out here, on the server, so
 * that a retailer who may not see them never receives them.
 */
export const tradeItems = (
  list: Product[],
  share: number | null,
): TradeItem[] =>
  list.map((p) => ({
    slug: p.slug,
    name: p.name,
    sku: p.sku,
    category: p.category,
    collectionSlug: p.collectionSlug,
    image: renderSrc(p.render, p.defaultMetal, undefined, p.stone),
    alt: p.alt,
    moq: moq(p),
    metal: p.defaultMetal,
    stone: p.stone,
    stones: p.stones,
    weights: p.variants.map((v) => ({
      stone: v.stone,
      carat: v.carat,
      prices:
        share === null
          ? []
          : metals.map((m) => round5((v.prices[m.id] ?? 0) * share)),
    })),
  }));
