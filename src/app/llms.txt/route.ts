import {
  categories,
  collectionList,
  DELIVERY_DAYS,
  products,
  shapes,
} from "@/lib/catalog";
import { certificationSummary } from "@/lib/certification";
import { faqs } from "@/lib/faq";
import { policies } from "@/lib/policies";
import { directors, mission, site } from "@/lib/site";
import { gemsIn, stoneGroups } from "@/lib/stones";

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
  const text = `# ${site.brand}

> ${site.description}

${mission}

## Key facts
- Brand: ${site.brand}, operated by ${site.legalName}.
- Business: third-generation family of jewelers specializing in handcrafted fine jewelry (B2C, and B2B for retailers).
- Ordering: clients pay online in full, then the piece is made to order. They can cancel free of charge within 24 hours of paying.
- Delivery: about ${DELIVERY_DAYS} days from payment to the door, as a target. For bespoke pieces the ${DELIVERY_DAYS} days begin when the client has approved the final design and stone, and paid.
- Shipping: insured express courier with signature, complimentary on orders above US$500. US import duties are included in the price.
- Stones: every design can be set with the stones that suit it, chosen on its page. ${stoneGroups
    .map(
      (g) =>
        `${g.label}: ${gemsIn(g.id)
          .map((x) => x.label.toLowerCase())
          .join(", ")}.`,
    )
    .join(" ")}
- Prices: in US dollars. Listed prices are for lab-grown diamonds. Carat weight and price differ by stone, so other stones and the newest designs are quoted on request, within one business day.
- Metals: 10, 14 and 18KT yellow, rose and white gold, 950 platinum and 925 sterling silver.
- Shapes: ${shapes.map((s) => s.label).join(", ")}.
- Ships to: ${site.markets.join(", ")} and most other countries.
- Certification: ${certificationSummary}
- Made to order in the family's own workshop, with every stone set by hand.
- Ring sizes: US 3 to 12, in whole and half sizes.
- Earrings: screw backs or push backs, depending on the design; hoops, leverbacks and ear wires close in their own way.
- Directors: ${directors.map((d) => `${d.name} (${d.role})`).join(", ")}.
- Contact: WhatsApp ${site.whatsappHref} · ${site.email} · private video appointments at ${u}/contact#appointment.
- Services: jewelry made to order, bespoke design with 3D render approval, private video appointments, wholesale and private-label manufacturing, limited lifetime warranty against manufacturing defects, 30-day returns on unworn pieces with a prepaid label in the United States.

## Shop
${categories.map((c) => `- [${c.label}](${u}/shop/${c.id}): ${c.blurb} ${products.filter((p) => p.category === c.id).length} designs, ${priceRange(c.id)}. Kinds: ${c.types.map((t) => `[${t.label}](${u}/shop/${c.id}?type=${t.id})`).join(", ")}. Shown in [diamonds](${u}/shop/${c.id}?tone=diamond) or in [color](${u}/shop/${c.id}?tone=color).`).join("\n")}
- [All designs](${u}/shop)
- [Search](${u}/search?q=oval+halo+ring): understands typos and descriptions.

## Collections
${collectionList.map((c) => `- [${c.name}](${u}/collections/${c.slug}): ${c.meaning}. Pieces: ${[...new Set(c.products.map((p) => p.name))].join(", ")}.`).join("\n")}

## Services and company
- [Aurevane Light](${u}/responsibility): our giving program for children's education and health, launching in 2027.
- [Bespoke & custom design](${u}/bespoke)
- [Become a stockist: terms and application](${u}/stockists)
- [For Retailers: wholesale portal (by invitation)](${u}/retailers)
- [Our story and directors](${u}/about)
- [Diamond guide](${u}/guide/diamonds): lab-grown and natural diamonds, the four Cs, shapes and fancy colors.
- [Gemstone guide](${u}/guide/gemstones): lab-grown and natural gemstones, hardness, color, birthstones and treatments of every stone we set.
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
