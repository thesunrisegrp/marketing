import type { CurrencyCode } from "./currency";

/**
 * The markets we serve. Visitors are matched to one automatically from the
 * country Vercel detects for their IP address (the free x-vercel-ip-country
 * header), and can switch at any time.
 */
export type MarketId = "us" | "uk" | "ca" | "au" | "ae" | "it" | "in";

export type Market = {
  id: MarketId;
  name: string;
  /** The name as it reads after "to", e.g. "the United States". */
  to: string;
  flag: string;
  currency: CurrencyCode;
  ringSizes: "US" | "UK" | "EU";
  countries: string[];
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
  },
  {
    id: "uk",
    name: "United Kingdom",
    to: "the United Kingdom",
    flag: "🇬🇧",
    currency: "GBP",
    ringSizes: "UK",
    countries: ["GB", "IE"],
  },
  {
    id: "ca",
    name: "Canada",
    to: "Canada",
    flag: "🇨🇦",
    currency: "CAD",
    ringSizes: "US",
    countries: ["CA"],
  },
  {
    id: "au",
    name: "Australia",
    to: "Australia",
    flag: "🇦🇺",
    currency: "AUD",
    ringSizes: "UK",
    countries: ["AU", "NZ"],
  },
  {
    id: "ae",
    name: "United Arab Emirates",
    to: "the UAE",
    flag: "🇦🇪",
    currency: "AED",
    ringSizes: "US",
    countries: ["AE", "SA", "QA", "KW", "BH", "OM"],
  },
  {
    id: "it",
    name: "Italy & Europe",
    to: "Italy and Europe",
    flag: "🇮🇹",
    currency: "EUR",
    ringSizes: "EU",
    countries: ["IT", "FR", "DE", "ES", "NL", "BE", "AT", "PT", "CH"],
  },
  {
    id: "in",
    name: "India",
    to: "India",
    flag: "🇮🇳",
    currency: "INR",
    ringSizes: "US",
    countries: ["IN"],
  },
];

export const MARKET_COOKIE = "aur_market";

export const marketById = Object.fromEntries(
  markets.map((m) => [m.id, m]),
) as Record<MarketId, Market>;

export function marketForCountry(country?: string | null): MarketId {
  const c = (country ?? "").toUpperCase();
  return markets.find((m) => m.countries.includes(c))?.id ?? "us";
}
