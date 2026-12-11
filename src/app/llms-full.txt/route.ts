import {
  categoryById,
  gemById,
  metalById,
  type Product,
  products,
  shapeLabel,
  stoneLabel,
} from "@/lib/catalog";
import { certificationFor } from "@/lib/certification";
import { site } from "@/lib/site";

/**
 * Every design in plain text, for AI assistants answering shopping questions.
 * One entry per design: lab-grown and natural versions are listed together.
 */
export const dynamic = "force-static";

function priceLine(p: Product) {
  return p.metals
    .map(
      (m) =>
        `${metalById[m].label} US$${(p.prices[m] ?? 0).toLocaleString("en-US")}`,
    )
    .join("; ");
}

export function GET() {
  const designs = new Map<string, Product[]>();
  for (const p of products) {
    designs.set(p.designId, [...(designs.get(p.designId) ?? []), p]);
  }
  const lines = [...designs.values()].map((versions) => {
    const p = versions[0];
    const options = versions
      .map(
        (v) => `### ${stoneLabel(v.stoneType)}
- URL: ${site.url}/product/${v.slug}
- SKU: ${v.sku} · ${v.carat.toFixed(2)} ct total · ${certificationFor(v.stoneType, v.carat).label}
- Indicative prices: ${priceLine(v)}`,
      )
      .join("\n");
    return `## ${p.name}
- Category: ${categoryById[p.category].label} · Style: ${p.style} · Collection: ${p.collection}
- Stone: ${gemById[p.gem]?.label}, ${p.shapes.length > 1 ? `any of ${p.shapes.length} shapes` : `${shapeLabel(p.shape)} cut`}
- Availability: ${p.readyToShip ? "ready to ship" : `made to order in about ${p.leadDays} working days`}
${options}`;
  });
  const text = `# ${site.brand}: full catalogue

> ${designs.size} handcrafted designs (${products.length} listings, lab-grown and natural). Made in India. Prices are indicative in USD before local taxes and confirmed on order. WhatsApp ${site.phone} · ${site.email}

${lines.join("\n\n")}
`;
  return new Response(text, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
