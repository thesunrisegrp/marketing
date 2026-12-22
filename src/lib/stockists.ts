import {
  byFeatured,
  categoryById,
  metalById,
  products,
  stoneLine,
} from "./catalog";
import {
  isPriced,
  leadTime,
  moq,
  type PricedProduct,
  tradePrice,
} from "./trade";

/**
 * Public stockist program: what a store sees before it has a login.
 * Every figure here is indicative and still to be confirmed by Aurevane.
 */

export const whyStock = [
  {
    title: "Made in our own workshop",
    text: "Every piece is cast, set and finished by hand in our family workshop. No middlemen between your order and the bench.",
  },
  {
    title: "Lab-grown and natural",
    text: "Forty diamonds and gemstones, natural and lab-created. Stock lab-grown for value and natural for heritage buyers, in the same designs.",
  },
  {
    title: "Eleven metals",
    text: "10, 14 and 18KT yellow, rose and white gold, plus 950 platinum and 925 silver.",
  },
  {
    title: "Private label",
    text: "Your hallmark, your packaging and your certificates, on runs from a single design.",
  },
  {
    title: "A certificate with every order",
    text: "GIA and IGI certificates for diamonds of 1 carat and above, and our own report by a GIA-credentialed gemologist for smaller diamonds and gemstones. All complimentary.",
  },
  {
    title: "Delivered in 15 days",
    text: "Single pieces and first orders are crafted and delivered within 15 days. For larger runs we agree the date with you before we begin.",
  },
];

export const termsAtAGlance = [
  ["First order", "From US$3,000, mixed designs allowed"],
  ["Re-orders", "From US$1,000, or a single piece for special orders"],
  ["Minimum per design", "1 to 6 pieces, shown on the line sheet"],
  ["Volume breaks", "5% off at 10 pieces, 10% off at 25 pieces"],
  ["Payment", "50% with order, 50% before shipment. Net 30 after three orders"],
  ["Shipping", "Insured door to door. DAP by default, DDP on request"],
  ["Samples", "Memo samples for approved stores, returned within 30 days"],
] as const;

/**
 * Duty: since 2026 imported jewelry can attract additional US tariffs on top
 * of the normal duty rate. Under DAP the importer of record pays them; under
 * DDP we quote them on the pro forma.
 */
export const dutyNote =
  "On duty: imported jewelry can carry additional tariffs on top of the normal rate, in the United States and elsewhere. On our default DAP terms the importer of record pays them on arrival. Ask for DDP and we quote the full duty on the pro forma, so the landed cost is fixed before you pay.";

export const termsNote =
  "Indicative terms for this preview. Final terms are confirmed in writing with each approved partner.";

/** The twenty priced designs shown on the sample line sheet and in the lookbook. */
export function lineSheet(): PricedProduct[] {
  const ranked = products.filter(isPriced).sort(byFeatured);
  // Keep the sheet balanced: at most four designs from one category.
  const per = new Map<string, number>();
  const out: PricedProduct[] = [];
  for (const p of ranked) {
    const n = per.get(p.category) ?? 0;
    if (n >= 4) continue;
    per.set(p.category, n + 1);
    out.push(p);
    if (out.length === 20) break;
  }
  return out.sort(
    (a, b) =>
      a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
  );
}

export function lineSheetRow(p: PricedProduct) {
  return {
    sku: p.sku,
    name: p.name,
    category: categoryById[p.category].label,
    collection: p.collection,
    metal: metalById[p.defaultMetal].label,
    // The listed prices are for lab-grown diamonds.
    stone: stoneLine(p, p.stone),
    carat: p.carat,
    retail: p.prices[p.defaultMetal] ?? p.fromPrice,
    trade: tradePrice(p),
    trade10: tradePrice(p, p.defaultMetal, 10),
    trade25: tradePrice(p, p.defaultMetal, 25),
    moq: moq(p),
    lead: leadTime,
    slug: p.slug,
  };
}
