import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ShapeIcon } from "@/components/ShapeIcon";
import { shapes } from "@/lib/catalog";
import { faqs } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Diamond, Gemstone & Metal Guide",
  description:
    "Lab-grown vs natural diamonds, the 4Cs, diamond shapes, 10KT vs 14KT vs 18KT gold, black gold, silver and platinum, and a ring size chart, from third-generation jewellers.",
  alternates: { canonical: "/guide" },
};

const metalsTable = [
  [
    "10KT gold",
    "41.7% gold",
    "Most durable and most affordable; slightly paler colour. Popular in the USA.",
  ],
  [
    "14KT gold",
    "58.5% gold",
    "The best balance of colour, durability and value. Our most chosen option.",
  ],
  [
    "18KT gold",
    "75% gold",
    "Richer colour and a luxurious weight; slightly softer. Preferred in Europe, the UAE and India.",
  ],
  [
    "Black gold",
    "10, 14 or 18KT",
    "Gold finished with black rhodium for a dramatic, modern look. May need re-plating over the years.",
  ],
  [
    "925 silver",
    "92.5% silver",
    "Bright and accessible, ideal for fashion pieces. Tarnishes naturally; polishes back easily.",
  ],
  [
    "950 platinum",
    "95% platinum",
    "Naturally white, dense and hypoallergenic. The most durable choice for engagement rings.",
  ],
];

const sizes = [
  ["3", "14.1", "44.2", "F", "F"],
  ["4", "14.9", "46.8", "H", "H"],
  ["5", "15.7", "49.3", "J½", "J½"],
  ["6", "16.5", "51.9", "L½", "L½"],
  ["7", "17.3", "54.4", "N½", "N½"],
  ["8", "18.1", "57.0", "P½", "P½"],
  ["9", "19.0", "59.5", "R½", "R½"],
  ["10", "19.8", "62.1", "T½", "T½"],
  ["11", "20.6", "64.6", "V½", "V½"],
  ["12", "21.4", "67.2", "Y", "Y"],
];

export default function GuidePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Diamond, Gemstone & Metal Guide",
          author: {
            "@type": "Organization",
            name: "The Sunrise Group · Jewellers",
          },
          about: [
            "Lab-grown diamonds",
            "Natural diamonds",
            "4Cs",
            "Gold karats",
            "Ring sizes",
          ],
        }}
      />
      <PageHero
        crumbs={[{ label: "Guide" }]}
        eyebrow="Learn"
        title="The jeweller’s guide"
        intro="Everything we would tell you across the counter: how to choose a diamond, a shape and a metal, and how to find your ring size."
      >
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="On this page">
          {[
            ["#lab-vs-natural", "Lab vs natural"],
            ["#4cs", "The 4Cs"],
            ["#shapes", "Shapes"],
            ["#metals", "Metals"],
            ["#ring-size", "Ring size"],
            ["#faq", "FAQ"],
          ].map(([h, l]) => (
            <a key={h} href={h} className="chip">
              {l}
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="mx-auto max-w-5xl space-y-20 px-4 py-16 lg:px-8">
        <section id="lab-vs-natural" className="scroll-mt-24">
          <h2 className="font-display text-4xl text-maroon-deep">
            Lab-grown or natural?
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-7 ring-1 ring-line">
              <p className="eyebrow">Lab-grown diamonds & gemstones</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
                <li>
                  Chemically, physically and optically identical to mined
                  stones.
                </li>
                <li>
                  Grown by CVD or HPHT methods in weeks rather than formed over
                  billions of years.
                </li>
                <li>
                  Typically 60–85% less than a natural stone of the same size
                  and quality.
                </li>
                <li>
                  Graded by IGI and other laboratories, and laser-inscribed as
                  lab-grown.
                </li>
              </ul>
            </div>
            <div className="rounded-3xl bg-white p-7 ring-1 ring-line">
              <p className="eyebrow">Natural diamonds & gemstones</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
                <li>
                  Formed deep in the earth over one to three billion years.
                </li>
                <li>
                  Each has a unique geological story and is genuinely rare.
                </li>
                <li>
                  Hold their value better over time than lab-grown stones.
                </li>
                <li>
                  Graded by GIA or IGI, with Kimberley Process compliance for
                  diamonds.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section id="4cs" className="scroll-mt-24">
          <h2 className="font-display text-4xl text-maroon-deep">The 4Cs</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              [
                "Cut",
                "How well the facets return light. It matters most for sparkle; we choose Excellent or Ideal cuts for round centre stones.",
              ],
              [
                "Colour",
                "From D (colourless) down the alphabet. D–F are icy white; G–H look white face-up, especially in yellow or rose gold.",
              ],
              [
                "Clarity",
                "Natural inclusions graded from FL to I. VS2 and above are eye-clean, which is our standard for centre stones.",
              ],
              [
                "Carat",
                "Weight, not size: 1 ct = 0.2 g. Shapes such as oval, pear and marquise look larger per carat than round.",
              ],
            ].map(([t, d]) => (
              <div
                key={t}
                className="rounded-3xl bg-white p-7 ring-1 ring-line"
              >
                <p className="font-display text-3xl text-gold">{t}</p>
                <p className="mt-2 text-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="shapes" className="scroll-mt-24">
          <h2 className="font-display text-4xl text-maroon-deep">Shapes</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {shapes.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/shop?shape=${s.id}`}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-line hover:ring-maroon/40"
                >
                  <ShapeIcon
                    shape={s.id}
                    className="h-10 w-10 shrink-0 text-maroon"
                  />
                  <span>
                    <span className="block font-semibold">{s.label}</span>
                    <span className="text-sm text-muted">{s.note}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="metals" className="scroll-mt-24">
          <h2 className="font-display text-4xl text-maroon-deep">
            Metals & karats
          </h2>
          <div className="mt-6 overflow-x-auto rounded-3xl bg-white ring-1 ring-line">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-sand">
                <tr>
                  <th className="p-4 font-semibold">Metal</th>
                  <th className="p-4 font-semibold">Purity</th>
                  <th className="p-4 font-semibold">Good to know</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {metalsTable.map(([m, p, n]) => (
                  <tr key={m}>
                    <td className="p-4 font-medium">{m}</td>
                    <td className="p-4 text-muted">{p}</td>
                    <td className="p-4 text-muted">{n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted">
            Every gold colour (yellow, rose, white and black) is available in
            10KT, 14KT and 18KT.
          </p>
        </section>

        <section id="ring-size" className="scroll-mt-24">
          <h2 className="font-display text-4xl text-maroon-deep">
            Ring size chart
          </h2>
          <p className="mt-3 text-muted">
            Not sure? Choose “send me a free ring sizer” on any ring, or measure
            a ring that fits the right finger and match its inside diameter
            below.
          </p>
          <div className="mt-6 overflow-x-auto rounded-3xl bg-white ring-1 ring-line">
            <table className="w-full min-w-[520px] text-center text-sm">
              <thead className="bg-sand">
                <tr>
                  {[
                    "US / CA",
                    "Diameter (mm)",
                    "Circumference (mm)",
                    "UK / AU",
                    "Ireland",
                  ].map((h) => (
                    <th key={h} className="p-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {sizes.map((r) => (
                  <tr key={r[0]}>
                    {r.map((c, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: fixed table columns
                      <td key={i} className="p-3 text-muted">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">
            Italian sizes are roughly the circumference in mm minus 40 (for
            example 54.4 mm ≈ IT 14). UAE stores commonly use US sizes.
          </p>
        </section>

        <section id="faq" className="scroll-mt-24">
          <h2 className="font-display text-4xl text-maroon-deep">
            Frequently asked questions
          </h2>
          <FaqList items={faqs} />
        </section>
      </div>
    </>
  );
}
