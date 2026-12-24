import {
  categoryById,
  DELIVERY_DAYS,
  gemById,
  metalById,
  type Product,
  products,
  shapeLabel,
  typeLabel,
  type Variant,
} from "@/lib/catalog";
import { site } from "@/lib/site";

/**
 * Every design in plain text, for AI assistants answering shopping questions:
 * each carat weight (and stone) with its price in every metal. Designs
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
          `- ${gemById[v.stone].label}, ${v.carat} ct total: ${priceLine(p, v)}`,
      )
      .join("\n");
    const shapeText = p.shapeKnown
      ? `${p.shapes.map(shapeLabel).join(", ")}${p.also.length ? ` (set with ${p.also.map((x) => shapeLabel(x).toLowerCase()).join(", ")})` : ""}`
      : p.also.map(shapeLabel).join(", ");
    return `## ${p.name}
- URL: ${site.url}/product/${p.slug}
- SKU: ${p.sku} · Category: ${categoryById[p.category].label} (${typeLabel(p.category, p.type)}) · Collection: ${p.collection}
- Stones: ${p.stones.map((s) => gemById[s].label.toLowerCase()).join(", ")}
- Shape: ${shapeText}
- Complimentary certificate with every order
${p.closure ? `- ${p.closure.title}: ${p.closure.label.toLowerCase()}\n` : ""}- Availability: made to order, with the client in about ${DELIVERY_DAYS} days
${p.priced ? `- Indicative prices with lab-grown diamonds (other stones on request):\n${options}` : "- Price on request, in 10, 14 and 18KT gold, platinum or silver"}`;
  });
  const text = `# ${site.brand}: full catalog

> ${products.length} handcrafted designs in lab-grown and natural diamonds and gemstones, in 10, 14 and 18KT gold, platinum and silver. Prices are in US dollars, with US import duties included, before any sales tax, and confirmed on order. WhatsApp ${site.phone} · ${site.email}

${lines.join("\n\n")}
`;
  return new Response(text, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
