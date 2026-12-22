import type { Karat, MetalId } from "./catalog";

/**
 * The countries we ship to most, and everywhere else. Visitors are matched to
 * one automatically from the country Vercel detects for their IP address (the
 * free x-vercel-ip-country header), and can switch at any time. A country sets
 * the ring sizes, the gold it wears and its hallmarking and duty notes. Prices
 * are the same everywhere, in US dollars.
 */
export type MarketId = "us" | "uk" | "ca" | "au" | "ae" | "it" | "ww";

export type RingSizeSystem = "US" | "UK" | "EU";

export type Market = {
  id: MarketId;
  name: string;
  /** The name as it reads after "to", e.g. "the United States". */
  to: string;
  flag: string;
  ringSizes: RingSizeSystem;
  countries: string[];
  /** Gold karats offered, following each market's hallmarking norms. */
  karats: Karat[];
  /** The short line shown under prices. */
  priceNote: string;
  /** Hallmarking line for product pages, where the market requires one. */
  hallmark?: string;
};

const abroad =
  "Priced in US dollars. Any import duty and taxes are confirmed before you pay.";

export const markets: Market[] = [
  {
    id: "us",
    name: "United States",
    to: "the United States",
    flag: "🇺🇸",
    ringSizes: "US",
    countries: ["US"],
    karats: [10, 14, 18],
    priceNote:
      "In US dollars. Any duty and sales tax are confirmed before you pay.",
  },
  {
    id: "uk",
    name: "United Kingdom",
    to: "the United Kingdom",
    flag: "🇬🇧",
    ringSizes: "UK",
    countries: ["GB", "IE"],
    karats: [14, 18],
    priceNote: abroad,
    hallmark: "Gold is hallmarked by a UK assay office before delivery.",
  },
  {
    id: "ca",
    name: "Canada",
    to: "Canada",
    flag: "🇨🇦",
    ringSizes: "US",
    countries: ["CA"],
    karats: [10, 14, 18],
    priceNote: abroad,
  },
  {
    id: "au",
    name: "Australia",
    to: "Australia",
    flag: "🇦🇺",
    ringSizes: "UK",
    countries: ["AU", "NZ"],
    karats: [14, 18],
    priceNote: abroad,
  },
  {
    id: "ae",
    name: "United Arab Emirates",
    to: "the UAE",
    flag: "🇦🇪",
    ringSizes: "US",
    countries: ["AE", "SA", "QA", "KW", "BH", "OM"],
    karats: [18],
    priceNote: abroad,
  },
  {
    id: "it",
    name: "Italy & Europe",
    to: "Italy and Europe",
    flag: "🇮🇹",
    ringSizes: "EU",
    countries: ["IT", "FR", "DE", "ES", "NL", "BE", "AT", "PT", "CH"],
    karats: [18],
    priceNote: abroad,
  },
  {
    id: "ww",
    name: "Everywhere else",
    to: "your country",
    flag: "🌍",
    ringSizes: "US",
    countries: [],
    karats: [10, 14, 18],
    priceNote: abroad,
  },
];

export const MARKET_COOKIE = "aur_market";
/** Set with the first automatic choice, so the site can say so once. */
export const MARKET_NOTICE_COOKIE = "aur_market_note";

export const marketById = Object.fromEntries(
  markets.map((m) => [m.id, m]),
) as Record<MarketId, Market>;

/** Unknown visitors see the United States, our home. */
export function marketForCountry(country?: string | null): MarketId {
  if (!country) return "us";
  const c = country.toUpperCase();
  return markets.find((m) => m.countries.includes(c))?.id ?? "ww";
}

/** The metals a market sees: gold only in its karats; silver and platinum everywhere. */
export function metalAllowed(market: Market, metal: MetalId) {
  const k = Number.parseInt(metal, 10);
  if (Number.isNaN(k)) return true;
  return market.karats.includes(k as Karat);
}

/** Inside diameter of a US ring size, in mm. */
export const ringDiameter = (us: string) => 11.63 + 0.8128 * Number(us);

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
