import {
  categoryById,
  gemById,
  metalById,
  onePerDesign,
  type Product,
  products,
  stoneLabel,
} from "./catalog";
import { leadTime, moq, tradePrice } from "./trade";

/**
 * Public stockist programme: what a store sees before it has a login.
 * Every figure here is indicative and still to be confirmed by Aurevane.
 */

export const whyStock = [
  {
    title: "Made in our own workshop",
    text: "Every piece is cast, set and finished by hand in our family workshop in India. No middlemen between your order and the bench.",
  },
  {
    title: "Lab-grown and natural",
    text: "One design, two stone choices. Stock lab-grown for value and natural for heritage buyers, from the same line sheet.",
  },
  {
    title: "Sixteen metals",
    text: "10, 14 and 18KT yellow, rose, white and black gold, 21 and 22KT yellow gold for the Gulf and India, plus platinum and silver.",
  },
  {
    title: "Private label",
    text: "Your hallmark, your packaging and your certificates, on runs from a single design.",
  },
  {
    title: "Certified, every piece",
    text: "IGI or GIA certificates on diamonds of 1 ct and above, a GIA-gemologist report below that, and a gemologist report on every gemstone.",
  },
  {
    title: "Typical lead time",
    text: "Ready stock ships in 3 working days. Made-to-order runs take 17 to 25 working days.",
  },
];

export const termsAtAGlance = [
  ["First order", "From US$3,000, mixed designs allowed"],
  ["Re-orders", "From US$1,000, or a single piece for special orders"],
  ["Minimum per design", "1 to 6 pieces, shown on the line sheet"],
  ["Volume breaks", "5% off at 10 pieces, 10% off at 25 pieces"],
  ["Payment", "50% with order, 50% before dispatch. Net 30 after three orders"],
  ["Shipping", "Insured door to door. DAP by default, DDP on request"],
  ["Samples", "Memo samples for approved stores, returned within 30 days"],
] as const;

/**
 * US duty: since 2026 jewellery made in India attracts an additional US
 * tariff on top of the normal duty rate. Under DAP the US importer of record
 * pays it; under DDP we quote it on the pro forma.
 */
export const usDutyNote =
  "For US stores: jewellery made in India currently carries an additional US import tariff on top of the normal duty. On our default DAP terms the importer of record pays it on arrival. Ask for DDP and we quote the full duty on the pro forma, so the landed cost is fixed before you pay.";

export const termsNote =
  "Indicative terms for this preview. Final terms are confirmed in writing with each approved partner.";

/** The twenty designs shown on the sample line sheet and in the lookbook. */
export function lineSheet(): Product[] {
  const list = onePerDesign(products);
  const ranked = [...list].sort(
    (a, b) =>
      Number(b.bestseller) - Number(a.bestseller) ||
      Number(b.isNew) - Number(a.isNew) ||
      a.fromPrice - b.fromPrice,
  );
  // Keep the sheet balanced: at most four designs from one category.
  const per = new Map<string, number>();
  const out: Product[] = [];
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

export function lineSheetRow(p: Product) {
  const retail = p.prices[p.defaultMetal] ?? p.fromPrice;
  return {
    sku: p.sku,
    name: p.name,
    category: categoryById[p.category].label,
    collection: p.collection,
    metal: metalById[p.defaultMetal].label,
    stone:
      p.gem === "diamond"
        ? stoneLabel(p.stoneType)
        : `${p.stoneType.startsWith("lab") ? "Lab-grown" : "Natural"} ${gemById[p.gem]?.label.toLowerCase() ?? p.gem}`,
    carat: p.carat,
    retail,
    trade: tradePrice(p),
    trade10: tradePrice(p, p.defaultMetal, 10),
    trade25: tradePrice(p, p.defaultMetal, 25),
    moq: moq(p),
    lead: leadTime(p),
    slug: p.slug,
  };
}
