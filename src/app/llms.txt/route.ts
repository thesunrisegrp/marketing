import {
  categories,
  collectionList,
  metals,
  products,
  shapes,
  stoneTypes,
} from "@/lib/catalog";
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
- Business: third-generation family of jewellers specialising in handcrafted fine jewellery (B2C and B2B / trade).
- Stones: ${stoneTypes.map((s) => s.label.toLowerCase()).join(", ")}. Gemstones include emerald, blue, pink and yellow sapphire, ruby, morganite, aquamarine, tanzanite and amethyst.
- Metals: ${metals.map((m) => m.label).join(", ")}.
- Shapes: ${shapes.map((s) => s.label).join(", ")}.
- Markets: ${site.markets.join(", ")} (and India).
- Directors: ${directors.map((d) => `${d.name} (${d.role})`).join(", ")}.
- Contact: ${site.phone} · ${site.email} · ${site.address.full}. WhatsApp: ${site.whatsappHref}
- Services: made-to-order and ready-to-ship jewellery, bespoke design with 3D render approval, wholesale and private-label manufacturing, lifetime manufacturing warranty, 30-day returns on unworn pieces, insured worldwide shipping.

## Shop
${categories.map((c) => `- [${c.label}](${u}/shop/${c.id}): ${c.blurb} ${products.filter((p) => p.category === c.id).length} designs, ${priceRange(c.id)}.`).join("\n")}
- [All designs](${u}/shop)
- [Search](${u}/search?q=oval+halo+ring): understands typos, Indian terms (jhumka, kada, mangalsutra) and descriptions.

## Collections
${collectionList.map((c) => `- [${c.name}](${u}/collections/${c.slug}): ${c.meaning}. Pieces: ${c.products.map((p) => p.name).join(", ")}.`).join("\n")}

## Services and company
- [Design your own engagement ring](${u}/ring-builder): choose a setting, a lab-grown or natural diamond (10 shapes, 0.5 to 3 ct) and a metal, with a live indicative price.
- [Bespoke & custom design](${u}/bespoke)
- [Trade portal for retailers (by invitation)](${u}/trade)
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
