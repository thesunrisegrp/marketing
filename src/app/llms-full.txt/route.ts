import {
  categoryById,
  colourLabel,
  metalById,
  type Product,
  products,
  shapeLabel,
  stoneLine,
  typeLabel,
  type Variant,
} from "@/lib/catalog";
import { certificationFor } from "@/lib/certification";
import { site } from "@/lib/site";

/**
 * Every design in plain text, for AI assistants answering shopping questions:
 * each carat weight (and stone colour) with its price in every metal. Designs
 * without a price yet say "price on request".
 */
export const dynamic = "force-static";

function priceLine(p: Product, v: Variant) {
  return p.metals
    .map(
      (m) =>
        `${metalById[m].label} US$${(v.prices[m] ?? 0).toLocaleString("en-US")}`,
    )
    .join("; ");
}

export function GET() {
  const lines = products.map((p) => {
    const options = p.variants
      .map(
        (v) =>
          `- ${v.colour ? `${colourLabel(v.colour)}, ` : ""}${v.carat} ct total: ${priceLine(p, v)}`,
      )
      .join("\n");
    const shapeText = p.shapeKnown
      ? `${p.shapes.map(shapeLabel).join(", ")}${p.also.length ? ` (set with ${p.also.map((x) => shapeLabel(x).toLowerCase()).join(", ")})` : ""}`
      : p.also.map(shapeLabel).join(", ");
    return `## ${p.name}
- URL: ${site.url}/product/${p.slug}
- SKU: ${p.sku} · Category: ${categoryById[p.category].label} (${typeLabel(p.category, p.type)}) · Collection: ${p.collection}
- Stone: ${stoneLine(p)}
- Shape: ${shapeText}
- ${certificationFor(p.stoneTypes[0]).label} with every order
- Availability: ${p.readyToShip ? "ready to ship" : `made to order in about ${p.leadDays} working days`}
${p.priced ? `- Indicative prices with lab-grown diamonds (natural on request):\n${options}` : "- Price on request, in 10, 14 and 18KT gold, platinum or silver"}`;
  });
  const text = `# ${site.brand}: full catalogue

> ${products.length} handcrafted designs in lab-grown and natural diamonds and gemstones, in 10, 14 and 18KT gold, platinum and silver. Prices are indicative in USD before local taxes and confirmed on order. WhatsApp ${site.phone} · ${site.email}

${lines.join("\n\n")}
`;
  return new Response(text, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
