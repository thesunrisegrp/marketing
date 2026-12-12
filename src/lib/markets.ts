import type { Karat, MetalId } from "./catalog";
import type { CurrencyCode } from "./currency";

/**
 * The markets we serve. Visitors are matched to one automatically from the
 * country Vercel detects for their IP address (the free x-vercel-ip-country
 * header), and can switch at any time. Each market has its own currency,
 * gold karats, ring sizes and price display.
 */
export type MarketId = "us" | "uk" | "ca" | "au" | "ae" | "it" | "in";

export type RingSizeSystem = "US" | "UK" | "EU";

export type Market = {
  id: MarketId;
  name: string;
  /** The name as it reads after "to", e.g. "the United States". */
  to: string;
  flag: string;
  currency: CurrencyCode;
  ringSizes: RingSizeSystem;
  countries: string[];
  /** Gold karats offered, following each market's hallmarking norms. */
  karats: Karat[];
  /**
   * Multiplier applied to the base (export) price so that the price shown is
   * the final price where shoppers expect it: VAT or GST plus import duty.
   * Indicative rates, to be confirmed with the shipping entity's customs
   * adviser before launch.
   */
  priceFactor: number;
  /** The short line shown under prices. */
  priceNote: string;
  /** Hallmarking line for product pages, where the market requires one. */
  hallmark?: string;
};

export const markets: Market[] = [
  {
    id: "us",
    name: "United States",
    to: "the United States",
    flag: "🇺🇸",
    currency: "USD",
    ringSizes: "US",
    countries: ["US"],
    karats: [10, 14, 18],
    // US import duty (including the additional duty on Indian jewellery in
    // force since July 2026) and sales tax are shown before payment.
    priceFactor: 1,
    priceNote: "Import duty and sales tax confirmed before payment.",
  },
  {
    id: "uk",
    name: "United Kingdom",
    to: "the United Kingdom",
    flag: "🇬🇧",
    currency: "GBP",
    ringSizes: "UK",
    countries: ["GB", "IE"],
    karats: [14, 18],
    priceFactor: 1.23,
    priceNote: "Including VAT and duties.",
    hallmark: "Gold is hallmarked by a UK assay office before delivery.",
  },
  {
    id: "ca",
    name: "Canada",
    to: "Canada",
    flag: "🇨🇦",
    currency: "CAD",
    ringSizes: "US",
    countries: ["CA"],
    karats: [10, 14, 18],
    priceFactor: 1.18,
    priceNote: "Including duties and taxes. Nothing to pay on delivery.",
  },
  {
    id: "au",
    name: "Australia",
    to: "Australia",
    flag: "🇦🇺",
    currency: "AUD",
    ringSizes: "UK",
    countries: ["AU", "NZ"],
    karats: [14, 18],
    priceFactor: 1.1,
    priceNote: "Including GST and duties.",
  },
  {
    id: "ae",
    name: "United Arab Emirates",
    to: "the UAE",
    flag: "🇦🇪",
    currency: "AED",
    ringSizes: "US",
    countries: ["AE", "SA", "QA", "KW", "BH", "OM"],
    karats: [18, 21],
    priceFactor: 1.05,
    priceNote: "Including VAT. Customs duty confirmed before payment.",
  },
  {
    id: "it",
    name: "Italy & Europe",
    to: "Italy and Europe",
    flag: "🇮🇹",
    currency: "EUR",
    ringSizes: "EU",
    countries: ["IT", "FR", "DE", "ES", "NL", "BE", "AT", "PT", "CH"],
    karats: [18],
    priceFactor: 1.25,
    priceNote: "Including IVA and duties.",
  },
  {
    id: "in",
    name: "India",
    to: "India",
    flag: "🇮🇳",
    currency: "INR",
    ringSizes: "US",
    countries: ["IN"],
    karats: [18, 22],
    priceFactor: 1.03,
    priceNote: "Including GST.",
    hallmark: "Gold is BIS hallmarked with a HUID number.",
  },
];

export const MARKET_COOKIE = "aur_market";
/** Set with the first automatic choice, so the site can say so once. */
export const MARKET_NOTICE_COOKIE = "aur_market_note";

export const marketById = Object.fromEntries(
  markets.map((m) => [m.id, m]),
) as Record<MarketId, Market>;

export function marketForCountry(country?: string | null): MarketId {
  const c = (country ?? "").toUpperCase();
  return markets.find((m) => m.countries.includes(c))?.id ?? "us";
}

/** The metals a market sees: gold only in its karats; silver and platinum everywhere. */
export function metalAllowed(market: Market, metal: MetalId) {
  const k = Number.parseInt(metal, 10);
  if (Number.isNaN(k)) return true;
  return market.karats.includes(k as Karat);
}

/** US sizes 3 to 13 with their UK and Australian letters and EU (ISO) numbers. */
export const ringSizeTable: { us: string; uk: string; eu: string }[] = [
  ["3", "F", "44"],
  ["3.5", "G", "45"],
  ["4", "H", "47"],
  ["4.5", "I", "48"],
  ["5", "J½", "49"],
  ["5.5", "K½", "50"],
  ["6", "L½", "52"],
  ["6.5", "M½", "53"],
  ["7", "N½", "54"],
  ["7.5", "O½", "56"],
  ["8", "P½", "57"],
  ["8.5", "Q½", "58"],
  ["9", "R½", "60"],
  ["9.5", "S½", "61"],
  ["10", "T½", "62"],
  ["10.5", "U½", "63"],
  ["11", "V½", "65"],
  ["11.5", "W½", "66"],
  ["12", "Y", "67"],
  ["12.5", "Z", "68"],
  ["13", "Z+1", "70"],
].map(([us, uk, eu]) => ({ us, uk, eu }));

/** A ring size label in the market's own system, keyed by the US size. */
export function sizeLabel(system: RingSizeSystem, us: string) {
  const row = ringSizeTable.find((r) => r.us === us);
  if (!row) return `US ${us}`;
  if (system === "UK") return `${row.uk} (US ${us})`;
  if (system === "EU") return `${row.eu} (US ${us})`;
  return `US ${us}`;
}

/** The product's metals that this market sees (all of them if none fit). */
export function metalsFor(market: Market, available: MetalId[]) {
  const ok = available.filter((m) => metalAllowed(market, m));
  return ok.length ? ok : available;
}

/** The best metal to show in a market: the preferred one, or its nearest allowed karat. */
export function pickMetal(
  market: Market,
  available: MetalId[],
  preferred: MetalId,
): MetalId {
  const ok = metalsFor(market, available);
  if (ok.includes(preferred)) return preferred;
  const family = preferred.replace(/^\d+k-/, "");
  const sameFamily = ok.filter((m) => m.endsWith(family));
  return (
    sameFamily.find((m) => m.startsWith("18k")) ??
    sameFamily.find((m) => m.startsWith("14k")) ??
    sameFamily[0] ??
    ok[0]
  );
}
