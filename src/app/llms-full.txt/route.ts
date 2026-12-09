import {
  categoryById,
  gemById,
  metalById,
  products,
  shapeLabel,
  stoneLabel,
} from "@/lib/catalog";
import { site } from "@/lib/site";

/** Every product in plain text, for AI assistants answering shopping questions. */
export const dynamic = "force-static";

export function GET() {
  const lines = products.map((p) => {
    const prices = p.metals
      .map(
        (m) =>
          `${metalById[m].label} US$${(p.prices[m] ?? 0).toLocaleString("en-US")}`,
      )
      .join("; ");
    return `## ${p.name}
- URL: ${site.url}/product/${p.slug}
- SKU: ${p.sku} · Category: ${categoryById[p.category].label} · Style: ${p.style} · Collection: ${p.collection} (${p.collectionMeaning})
- Stone: ${stoneLabel(p.stoneType)}, ${gemById[p.gem]?.label}, ${p.shapes.length > 1 ? `any of ${p.shapes.length} shapes` : `${shapeLabel(p.shape)} cut`}, ${p.carat.toFixed(2)} ct total
- Availability: ${p.readyToShip ? "ready to ship" : `made to order in about ${p.leadDays} working days`}
- Indicative prices: ${prices}`;
  });
  const text = `# ${site.brand}: full catalogue

> ${products.length} handcrafted designs. Prices are indicative in USD and confirmed on order. ${site.email} · ${site.phone}

${lines.join("\n\n")}
`;
  return new Response(text, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
