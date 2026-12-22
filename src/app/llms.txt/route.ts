import {
  categories,
  collectionList,
  gems,
  products,
  shapes,
  stoneTypes,
} from "@/lib/catalog";
import { certificationSummary } from "@/lib/certification";
import { faqs } from "@/lib/faq";
import { policies } from "@/lib/policies";
import { directors, mission, site } from "@/lib/site";

/**
 * /llms.txt: a plain-language map of the site for AI assistants
 * (see https://llmstxt.org). Generated from the same data as the site.
 */
export const dynamic = "force-static";

export function GET() {
  const u = site.url;
  const priceRange = (cat: string) => {
    const list = products
      .filter((p) => p.category === cat)
      .flatMap((p) => p.fromPrice ?? []);
    return `from US$${Math.min(...list).toLocaleString("en-US")} to US$${Math.max(...list).toLocaleString("en-US")}, newer designs priced on request`;
  };
  const gemNames = (kind: string) =>
    gems
      .filter((g) => g.kind === kind)
      .map((g) => g.label.toLowerCase())
      .join(", ");
  const text = `# ${site.brand}

> ${site.description}

${mission}

## Key facts
- Brand: ${site.brand}, operated by ${site.legalName}.
- Business: third-generation family of jewellers specialising in handcrafted fine jewellery (B2C, and B2B for retailers).
- Stones: ${stoneTypes.map((s) => s.label.toLowerCase()).join(", ")}. Every diamond piece can be made with lab-grown or natural diamonds. Emerald, sapphire, ruby and pink sapphire come lab-grown or natural; the other gemstones are natural.
- Diamond colours: ${gemNames("diamond")}. Gemstones: ${gemNames("gemstone")}.
- Prices: listed prices are for lab-grown diamonds. Natural stones and the newest designs are priced on request, within one business day.
- Metals: 10, 14 and 18KT yellow, rose and white gold, 950 platinum and 925 sterling silver.
- Shapes: ${shapes.map((s) => s.label).join(", ")}.
- Markets: ${site.markets.join(", ")}.
- Certification: ${certificationSummary}
- Made by hand in the family's own workshop.
- Directors: ${directors.map((d) => `${d.name} (${d.role})`).join(", ")}.
- Contact: WhatsApp ${site.whatsappHref} · ${site.email} · private video appointments at ${u}/contact#appointment.
- Services: made-to-order and ready-to-ship jewellery, bespoke design with 3D render approval, private video appointments, wholesale and private-label manufacturing, lifetime warranty against manufacturing defects, 30-day returns on unworn pieces, insured worldwide shipping.

## Shop
${categories.map((c) => `- [${c.label}](${u}/shop/${c.id}): ${c.blurb} ${products.filter((p) => p.category === c.id).length} designs, ${priceRange(c.id)}. Kinds: ${c.types.map((t) => `[${t.label}](${u}/shop/${c.id}?type=${t.id})`).join(", ")}. Also split into [white diamonds](${u}/shop/${c.id}?tone=white) and [colour](${u}/shop/${c.id}?tone=colour).`).join("\n")}
- [All designs](${u}/shop)
- [Search](${u}/search?q=oval+halo+ring): understands typos, regional terms (jhumka, kada, mangalsutra) and descriptions.

## Collections
${collectionList.map((c) => `- [${c.name}](${u}/collections/${c.slug}): ${c.meaning}. Pieces: ${[...new Set(c.products.map((p) => p.name))].join(", ")}.`).join("\n")}

## Services and company
- [Aurevane Light](${u}/responsibility): our giving programme for children's education and health, launching in 2027.
- [Bespoke & custom design](${u}/bespoke)
- [Become a stockist: terms, sample line sheet and application](${u}/stockists)
- [For Retailers: wholesale portal (by invitation)](${u}/retailers)
- [Our story and directors](${u}/about)
- [Diamond guide](${u}/guide/diamonds): lab-grown and natural diamonds, the four Cs, shapes and fancy colours.
- [Gemstone guide](${u}/guide/gemstones): lab-grown and natural gemstones, hardness, colour and birthstones.
- [Metal guide](${u}/guide/metals): 10, 14 and 18KT gold, platinum and silver compared.
- [Ring sizes, certificates and questions](${u}/guide)
- [Contact](${u}/contact)

## Policies
${policies.map((p) => `- [${p.title}](${u}/policies/${p.slug}): ${p.summary}`).join("\n")}

## FAQ
${faqs.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}

## Optional
- [Full product list](${u}/llms-full.txt)
- [Sitemap](${u}/sitemap.xml)
`;
  return new Response(text, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
