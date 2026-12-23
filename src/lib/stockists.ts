import { byFeatured, categoryById, metalById, products } from "./catalog";
import { isPriced, leadTime, moq, type PricedProduct } from "./trade";

/**
 * Public stockist program: what a store sees before it has a login. Trade
 * prices are never shown here, only in the catalog of a signed-in retailer.
 * Every figure is indicative and still to be confirmed by Aurevane.
 */

export const whyStock = [
  {
    title: "Made in our own workshop",
    text: "Every piece is cast, set and finished in our own family workshop in India, with each stone set by hand. No middlemen between your order and the bench.",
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
    title: "With you in about 15 days",
    text: "That is our target for single pieces and first orders, from payment to your door. For larger runs we agree the date with you before we begin.",
  },
];

export const termsAtAGlance = [
  ["First order", "From US$3,000, mixed designs allowed"],
  ["Re-orders", "From US$1,000, or a single piece for special orders"],
  ["Minimum per design", "1 to 6 pieces, shown beside each design"],
  ["Volume breaks", "5% off at 10 pieces, 10% off at 25 pieces"],
  ["Payment", "In full with each order, before we begin"],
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

/** Twenty priced designs for a first look, also in the printable lookbook. */
export function starters(): PricedProduct[] {
  const ranked = products.filter(isPriced).sort(byFeatured);
  // Keep the list balanced: four designs from each category first, then the
  // next best where a category has fewer.
  const per = new Map<string, number>();
  const first = ranked.filter((p) => {
    const n = (per.get(p.category) ?? 0) + 1;
    per.set(p.category, n);
    return n <= 4;
  });
  const rest = ranked.filter((p) => !first.includes(p));
  return [...first, ...rest]
    .slice(0, 20)
    .sort(
      (a, b) =>
        a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
    );
}

export function starterRow(p: PricedProduct) {
  return {
    sku: p.sku,
    name: p.name,
    metal: metalById[p.defaultMetal].label,
    /** "Earrings, screw backs" */
    kind: [categoryById[p.category].label, p.closure?.label.toLowerCase()]
      .filter(Boolean)
      .join(", "),
    retail: p.prices[p.defaultMetal] ?? p.fromPrice,
    moq: moq(p),
    lead: leadTime,
    slug: p.slug,
  };
}
