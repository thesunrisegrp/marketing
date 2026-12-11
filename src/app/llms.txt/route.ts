import {
  categories,
  collectionList,
  metals,
  onePerDesign,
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
      .map((p) => p.fromPrice);
    return `US$${Math.min(...list).toLocaleString("en-US")}–${Math.max(...list).toLocaleString("en-US")}`;
  };
  const text = `# ${site.brand}

> ${site.description}

${mission}

## Key facts
- Brand: ${site.brand}, operated by ${site.legalName}.
- Business: third-generation family of jewellers specialising in handcrafted fine jewellery (B2C, and B2B for retailers).
- Stones: ${stoneTypes.map((s) => s.label.toLowerCase()).join(", ")}. Gemstones include emerald, blue, pink and yellow sapphire, ruby, morganite, aquamarine, tanzanite and amethyst.
- Metals: ${metals.map((m) => m.label).join(", ")}.
- Shapes: ${shapes.map((s) => s.label).join(", ")}.
- Markets: ${site.markets.join(", ")}.
- Certification: ${certificationSummary}
- Made in: handcrafted in the family workshop in India.
- Directors: ${directors.map((d) => `${d.name} (${d.role})`).join(", ")}.
- Contact: WhatsApp ${site.whatsappHref} · ${site.email} · private video appointments at ${u}/contact#appointment.
- Services: made-to-order and ready-to-ship jewellery, bespoke design with 3D render approval, private video appointments, wholesale and private-label manufacturing, lifetime manufacturing warranty, 30-day returns on unworn pieces, insured worldwide shipping.

## Shop
${categories.map((c) => `- [${c.label}](${u}/shop/${c.id}): ${c.blurb} ${onePerDesign(products.filter((p) => p.category === c.id)).length} designs, ${priceRange(c.id)}.`).join("\n")}
- [All designs](${u}/shop)
- [Search](${u}/search?q=oval+halo+ring): understands typos, Indian terms (jhumka, kada, mangalsutra) and descriptions.

## Collections
${collectionList.map((c) => `- [${c.name}](${u}/collections/${c.slug}): ${c.meaning}. Pieces: ${[...new Set(c.products.map((p) => p.name))].join(", ")}.`).join("\n")}

## Services and company
- [Personalise a signature ring](${u}/customise): choose one of five signature styles, a diamond shape, a carat range and a gold colour; a jeweller confirms by video call.
- [Aurevane Light](${u}/responsibility): our giving programme for children's education and health, launching in 2027.
- [Bespoke & custom design](${u}/bespoke)
- [Become a stockist: terms, sample line sheet and application](${u}/stockists)
- [For Retailers: wholesale portal (by invitation)](${u}/retailers)
- [Our story and directors](${u}/about)
- [Diamond, gemstone & metal guide](${u}/guide)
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
