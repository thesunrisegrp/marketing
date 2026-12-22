import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { ShapeIcon } from "@/components/ShapeIcon";
import { shapes } from "@/lib/catalog";
import { faqs } from "@/lib/faq";
import { editorial } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Diamond, Gemstone & Metal Guide",
  description:
    "Lab-grown vs natural diamonds, the 4Cs, shapes, gold karats by country, certification and ring sizes, explained by third-generation jewellers.",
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
    "Richer colour and a luxurious weight; slightly softer. Preferred in Europe and the UAE.",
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

const toc = [
  ["#lab-vs-natural", "Lab-grown, natural or gemstone"],
  ["#4cs", "The four Cs"],
  ["#shapes", "Shapes"],
  ["#metals", "Metals & karats"],
  ["#ring-size", "Ring size"],
  ["#certification", "Certification"],
  ["#faq", "Questions"],
];

const labNatural = [
  [
    "Origin",
    "Grown above ground by CVD or HPHT in a matter of weeks.",
    "Formed deep in the earth over one to three billion years.",
    "Mined, or grown in a laboratory with the same chemistry as the natural stone.",
  ],
  [
    "Composition",
    "Pure carbon: chemically, physically and optically diamond.",
    "Pure carbon, with a unique geological history.",
    "Corundum (sapphire, ruby), beryl (emerald, aquamarine, morganite) and more.",
  ],
  [
    "Colour",
    "Colourless, or fancy pink, yellow and blue.",
    "Colourless, with fancy colours rare and prized.",
    "Colour is the point: blue, pink, red, green, violet and yellow.",
  ],
  [
    "Hardness",
    "10 on the Mohs scale.",
    "10 on the Mohs scale.",
    "9 for sapphire and ruby; 7.5 to 8 for emerald and aquamarine.",
  ],
  [
    "Price",
    "Typically 60–85% less than a natural stone of the same quality.",
    "Priced for rarity; holds its value better over time.",
    "Set by species, colour and origin; often less than a diamond.",
  ],
  [
    "Grading",
    "Complimentary certificate with every order.",
    "Complimentary certificate with every order; Kimberley Process compliant.",
    "Complimentary certificate with every order; treatments disclosed in full.",
  ],
];

const metalSwatches = [
  "linear-gradient(135deg,#f6e3a8,#d6b25e)",
  "linear-gradient(135deg,#f3dc9c,#c9a14d)",
  "linear-gradient(135deg,#f0d38a,#b98b2d)",
  "linear-gradient(135deg,#6b6b70,#1f1f23)",
  "linear-gradient(135deg,#ffffff,#c5c9cf)",
  "linear-gradient(135deg,#f4f4f2,#b9bbbd)",
];

function Chapter({
  id,
  n,
  title,
  children,
}: {
  id: string;
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-40">
      <p className="eyebrow">{n}</p>
      <h2 className="mt-4 font-display text-4xl lg:text-[2.8rem]">{title}</h2>
      <div className="mt-10">{children}</div>
    </section>
  );
}

function FourC({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col bg-white p-8 lg:p-10">
      <p className="font-display text-3xl">{title}</p>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{text}</p>
      <div className="mt-8">{children}</div>
    </div>
  );
}

function Scale({ items, from }: { items: string[]; from: number }) {
  return (
    <div>
      <div className="flex gap-1">
        {items.map((it, i) => (
          <span
            key={it}
            className={`h-1.5 flex-1 ${i >= from ? "bg-ink" : "bg-line"}`}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between gap-1 text-[0.68rem] text-muted">
        {items.map((it) => (
          <span key={it}>{it}</span>
        ))}
      </div>
      <p className="mt-3 text-[0.68rem] uppercase tracking-[0.18em]">
        Our standard: {items[from]} and above
      </p>
    </div>
  );
}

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
            name: "Aurevane",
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
      <div className="mx-auto max-w-[1440px] px-4 pt-6 lg:px-10">
        <Breadcrumbs items={[{ label: "Diamond & metal guide" }]} />
      </div>

      <section className="grid lg:min-h-[70vh] lg:grid-cols-2">
        <div className="order-2 flex flex-col justify-center px-6 py-16 text-center lg:order-1 lg:px-20 lg:text-left xl:px-28">
          <p className="eyebrow">The jeweller’s guide</p>
          <h1 className="mt-6 font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
            Choosing with
            <br />
            confidence.
          </h1>
          <p className="mx-auto mt-7 max-w-md leading-relaxed text-muted lg:mx-0">
            Everything we would tell you across the counter: lab-grown or
            natural, the four Cs, shapes, metals and how to find your ring size.
          </p>
        </div>
        <div className="relative order-1 aspect-[4/3] bg-champagne lg:order-2 lg:aspect-auto">
          <Photo
            id={editorial.diamondEarrings.id}
            alt={editorial.diamondEarrings.alt}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
      </section>

      <div className="mx-auto grid max-w-[1440px] gap-14 px-6 py-20 lg:grid-cols-[220px_1fr] lg:gap-20 lg:px-10 lg:py-28">
        <nav
          aria-label="On this page"
          className="lg:sticky lg:top-44 lg:self-start"
        >
          <p className="eyebrow mb-5">Contents</p>
          <ol className="flex flex-wrap gap-x-6 gap-y-3 text-sm lg:block lg:space-y-4">
            {toc.map(([h, l], n) => (
              <li key={h}>
                <a href={h} className="group flex gap-3 hover:text-maroon">
                  <span className="text-muted">0{n + 1}</span>
                  <span>{l}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 space-y-28">
          <Chapter
            id="lab-vs-natural"
            n="01"
            title="Lab-grown, natural or gemstone?"
          >
            <p className="max-w-2xl leading-[1.85] text-muted">
              Lab-grown and natural diamonds are both real diamonds; the
              difference is their origin, their rarity and their price.
              Gemstones bring colour. We offer all three, and every stone is
              clearly disclosed.
            </p>
            <div className="mt-10 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[0.95rem]">
                <thead>
                  <tr className="border-b border-ink">
                    <th className="w-1/4 py-4 font-normal" />
                    <th className="py-4 font-display text-xl font-normal">
                      Lab-grown
                    </th>
                    <th className="py-4 font-display text-xl font-normal">
                      Natural
                    </th>
                    <th className="py-4 font-display text-xl font-normal">
                      Gemstone
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {labNatural.map(([k, a, b, c]) => (
                    <tr key={k}>
                      <td className="py-5 pr-4 text-[0.68rem] uppercase tracking-[0.2em] text-muted">
                        {k}
                      </td>
                      <td className="py-5 pr-6 text-muted">{a}</td>
                      <td className="py-5 pr-6 text-muted">{b}</td>
                      <td className="py-5 text-muted">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Chapter>

          <Chapter id="4cs" n="02" title="The four Cs">
            <div className="grid gap-px bg-line sm:grid-cols-2">
              <FourC
                title="Cut"
                text="How well the facets return light, and the biggest influence on sparkle. We choose Excellent or Ideal cuts for round centre stones."
              >
                <Scale
                  items={["Fair", "Good", "Very good", "Excellent", "Ideal"]}
                  from={3}
                />
              </FourC>
              <FourC
                title="Colour"
                text="Graded from D (colourless) down the alphabet. D to F look icy white; G and H look white face-up, especially in yellow or rose gold."
              >
                <div
                  className="h-3 w-full"
                  style={{
                    background:
                      "linear-gradient(90deg,#ffffff,#fbf8ef 40%,#f3e9c8 75%,#e9d9a4)",
                    boxShadow: "inset 0 0 0 1px #e5dfd7",
                  }}
                />
                <div className="mt-2 flex justify-between text-[0.7rem] text-muted">
                  {["D", "E", "F", "G", "H", "I", "J", "K"].map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
              </FourC>
              <FourC
                title="Clarity"
                text="Tiny natural inclusions, graded from Flawless to Included. VS2 and above are eye-clean, which is our standard for centre stones."
              >
                <Scale items={["I", "SI", "VS", "VVS", "IF", "FL"]} from={2} />
              </FourC>
              <FourC
                title="Carat"
                text="A measure of weight, not size: one carat is 0.2 grams. Ovals, pears and marquises look larger per carat than rounds."
              >
                <div className="flex items-end gap-5">
                  {[
                    [0.5, 5.1],
                    [1, 6.4],
                    [1.5, 7.4],
                    [2, 8.1],
                    [3, 9.3],
                  ].map(([ct, mm]) => (
                    <div key={ct} className="text-center">
                      <span
                        className="mx-auto block rounded-full border border-ink/60"
                        style={{ width: mm * 4, height: mm * 4 }}
                      />
                      <span className="mt-2 block text-[0.7rem] text-muted">
                        {ct} ct
                      </span>
                    </div>
                  ))}
                </div>
              </FourC>
            </div>
          </Chapter>

          <Chapter id="shapes" n="03" title="Ten shapes">
            <ul className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 xl:grid-cols-5">
              {shapes.map((s) => (
                <li key={s.id} className="bg-white">
                  <Link
                    href={`/shop/engagement-rings?shape=${s.id}`}
                    className="group flex h-full flex-col items-center px-4 py-8 text-center transition hover:bg-champagne"
                  >
                    <ShapeIcon
                      shape={s.id}
                      className="h-14 w-14 text-ink/80 transition group-hover:text-maroon"
                    />
                    <span className="mt-5 font-display text-xl">{s.label}</span>
                    <span className="mt-2 text-xs leading-relaxed text-muted">
                      {s.note}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Chapter>

          <Chapter id="metals" n="04" title="Metals & karats">
            <ul className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-3">
              {metalsTable.map(([m, p, n], i) => (
                <li key={m} className="bg-white p-8">
                  <span
                    className="block h-14 w-14 rounded-full border border-black/10"
                    style={{ background: metalSwatches[i] }}
                    aria-hidden
                  />
                  <p className="mt-6 font-display text-2xl">{m}</p>
                  <p className="mt-1 text-[0.68rem] uppercase tracking-[0.2em] text-muted">
                    {p}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted">{n}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted">
              We offer the karats each market expects: 10KT, 14KT and 18KT in
              the United States and Canada; 14KT and 18KT in the United Kingdom
              and Australia; 18KT in Italy and Europe; 18KT and 21KT yellow gold
              in the UAE. Gold for the UK is hallmarked by a UK assay office.
            </p>
          </Chapter>

          <Chapter id="ring-size" n="05" title="Ring size">
            <p className="max-w-2xl leading-[1.85] text-muted">
              Measure the inside diameter of a ring that fits the right finger
              and match it below. Not sure? Choose “send me a free ring sizer”
              on any ring.
            </p>
            <div className="mt-10 overflow-x-auto">
              <table className="w-full min-w-[520px] text-center text-[0.95rem]">
                <thead>
                  <tr className="border-b border-ink">
                    {[
                      "US / CA",
                      "Diameter (mm)",
                      "Circumference (mm)",
                      "UK / AU",
                      "Ireland",
                    ].map((h) => (
                      <th
                        key={h}
                        className="py-4 text-[0.68rem] font-normal uppercase tracking-[0.18em] text-muted"
                      >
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
                        <td key={i} className="py-4 text-muted">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-muted">
              Italian sizes are roughly the circumference in mm minus 40 (for
              example 54.4 mm ≈ IT 14). Stores in the UAE commonly use US sizes.
            </p>
          </Chapter>

          <Chapter id="certification" n="06" title="Certification">
            <ul className="grid gap-px bg-line sm:grid-cols-3">
              {[
                [
                  "Lab-grown diamonds",
                  "Complimentary certificate",
                  "Graded by an independent laboratory for cut, colour, clarity and carat weight.",
                ],
                [
                  "Natural diamonds",
                  "Complimentary certificate",
                  "Graded by an independent laboratory, and sourced in line with the Kimberley Process.",
                ],
                [
                  "Coloured gemstones",
                  "Complimentary certificate",
                  "Identified by an independent laboratory, with any treatment disclosed in full.",
                ],
              ].map(([t, c, d]) => (
                <li key={t} className="bg-white p-8">
                  <p className="text-[0.68rem] uppercase tracking-[0.2em] text-muted">
                    {t}
                  </p>
                  <p className="mt-4 font-display text-2xl">{c}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{d}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted">
              Every order comes with a complimentary certificate, which travels
              with your piece in the presentation box.
            </p>
          </Chapter>
          <Chapter id="faq" n="07" title="Questions">
            <FaqList items={faqs} />
          </Chapter>
        </div>
      </div>
    </>
  );
}
