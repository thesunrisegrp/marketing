import {
  categoryById,
  colourLabel,
  gemById,
  metalById,
  type Product,
  products,
  shapeLabel,
  type Variant,
} from "@/lib/catalog";
import { certificationFor } from "@/lib/certification";
import { site } from "@/lib/site";

/**
 * Every design in plain text, for AI assistants answering shopping questions:
 * each carat weight (and stone colour) with its price in every metal.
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
    return `## ${p.name}
- URL: ${site.url}/product/${p.slug}
- SKU: ${p.sku} · Category: ${categoryById[p.category].label} · Collection: ${p.collection}
- Stone: lab-grown ${p.colours ? `fancy-colour diamonds (${p.colours.map(colourLabel).join(", ")})` : (gemById[p.gem]?.label ?? "diamond").toLowerCase()}, ${p.shapes.length > 1 ? `in ${p.shapes.map(shapeLabel).join(", ")}` : p.shapeKnown ? `${shapeLabel(p.shape)} cut` : "mixed shapes"}
- ${certificationFor(p.stoneType, p.carat).label} with every order
- Availability: ${p.readyToShip ? "ready to ship" : `made to order in about ${p.leadDays} working days`}
- Indicative prices:
${options}`;
  });
  const text = `# ${site.brand}: full catalogue

> ${products.length} handcrafted designs in lab-grown diamonds, each in several carat weights, in 10, 14 and 18KT gold, platinum and silver. Prices are indicative in USD before local taxes and confirmed on order. WhatsApp ${site.phone} · ${site.email}

${lines.join("\n\n")}
`;
  return new Response(text, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
