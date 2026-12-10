export type CurrencyCode =
  | "USD"
  | "GBP"
  | "EUR"
  | "AUD"
  | "AED"
  | "INR"
  | "CAD";

/**
 * Indicative display rates from USD. Final prices are confirmed on the
 * invoice. Replace with a live FX feed before taking payments.
 */
export const currencies: Record<
  CurrencyCode,
  { label: string; market: string; rate: number; locale: string; flag: string }
> = {
  USD: {
    label: "US Dollar",
    market: "United States",
    rate: 1,
    locale: "en-US",
    flag: "🇺🇸",
  },
  GBP: {
    label: "British Pound",
    market: "United Kingdom",
    rate: 0.79,
    locale: "en-GB",
    flag: "🇬🇧",
  },
  EUR: {
    label: "Euro",
    market: "Italy",
    rate: 0.92,
    locale: "it-IT",
    flag: "🇮🇹",
  },
  AUD: {
    label: "Australian Dollar",
    market: "Australia",
    rate: 1.52,
    locale: "en-AU",
    flag: "🇦🇺",
  },
  AED: {
    label: "UAE Dirham",
    market: "United Arab Emirates",
    rate: 3.67,
    locale: "en-AE",
    flag: "🇦🇪",
  },
  CAD: {
    label: "Canadian Dollar",
    market: "Canada",
    rate: 1.37,
    locale: "en-CA",
    flag: "🇨🇦",
  },
  INR: {
    label: "Indian Rupee",
    market: "India",
    rate: 84,
    locale: "en-IN",
    flag: "🇮🇳",
  },
};

export function formatPrice(usd: number, code: CurrencyCode = "USD") {
  const c = currencies[code];
  const value = usd * c.rate;
  const rounded =
    value >= 1000 ? Math.round(value / 10) * 10 : Math.round(value);
  return new Intl.NumberFormat(c.locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(rounded);
}
