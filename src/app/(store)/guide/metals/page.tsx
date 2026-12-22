import type { Metadata } from "next";
import Link from "next/link";
import { GuideNav } from "@/components/guide/GuideNav";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { type MetalId, renderSrc } from "@/lib/catalog";
import { markets } from "@/lib/markets";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Metal Guide: 10KT, 14KT & 18KT Gold, Platinum, Silver",
  description:
    "Yellow, rose and white gold, platinum and silver on the same ring, what karat numbers mean, the stamps inside a ring, and which metal suits which stone.",
  alternates: { canonical: "/guide/metals" },
};

/** The same ring in each metal, with what to know about it. */
const metals: {
  id: MetalId;
  name: string;
  line: string;
  care: string;
}[] = [
  {
    id: "14k-yellow",
    name: "Yellow gold",
    line: "Warm and classic. It flatters every skin tone and hides small scratches well.",
    care: "Wipe with a soft cloth; a polish every few years.",
  },
  {
    id: "14k-rose",
    name: "Rose gold",
    line: "Copper gives it the blush, and makes it a little tougher too.",
    care: "Wipe with a soft cloth; the colour never wears off.",
  },
  {
    id: "14k-white",
    name: "White gold",
    line: "Gold mixed with white metals and finished in bright rhodium.",
    care: "A new rhodium finish every couple of years keeps it bright.",
  },
  {
    id: "platinum",
    name: "Platinum",
    line: "White all the way through, dense and kind to sensitive skin.",
    care: "Grows a soft patina; a polish brings back the shine.",
  },
  {
    id: "silver",
    name: "Sterling silver",
    line: "Bright and light on the budget, and the softest of the five.",
    care: "Darkens with time; a silver cloth restores it in seconds.",
  },
];

const karats: { karat: string; share: number; text: string }[] = [
  {
    karat: "10KT",
    share: 41.7,
    text: "The toughest and the lightest on the budget, a shade paler.",
  },
  {
    karat: "14KT",
    share: 58.5,
    text: "The balance most people choose: rich colour that wears well.",
  },
  {
    karat: "18KT",
    share: 75,
    text: "Deeper colour and a heavier feel. The standard in Europe and the Gulf.",
  },
];

const stamps: [stamp: string, meaning: string][] = [
  ["417", "10KT gold"],
  ["585", "14KT gold"],
  ["750", "18KT gold"],
  ["950", "Platinum"],
  ["925", "Sterling silver"],
];

const pairs: [stone: string, metal: string, why: string][] = [
  [
    "Icy white diamonds, D to F",
    "Platinum or white gold",
    "Nothing warm nearby, so the stone stays crisp.",
  ],
  [
    "White diamonds, G to J",
    "Yellow or rose gold",
    "The gold lends its warmth and the stone looks whiter.",
  ],
  [
    "Emerald and ruby",
    "Yellow gold",
    "Rich colour against rich colour, the way old jewels were made.",
  ],
  [
    "Sapphire, aquamarine and tanzanite",
    "Platinum or white gold",
    "Cool stones look deeper in a cool metal.",
  ],
  [
    "Morganite and pink diamonds",
    "Rose gold",
    "The metal repeats the blush of the stone.",
  ],
];

export default function MetalGuide() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Metal guide: gold karats, platinum and silver compared",
          author: { "@type": "Organization", name: site.brand },
          url: `${site.url}/guide/metals`,
          about: ["10KT gold", "14KT gold", "18KT gold", "Platinum", "Silver"],
        }}
      />
      <GuideNav current="/guide/metals" />

      {/* Opening: the five metals together */}
      <section className="relative min-h-[620px] overflow-hidden bg-[#e9d6ac] sm:min-h-[560px] lg:min-h-[700px]">
        <Photo
          photo={photos.metalsWide}
          small={photos.metals}
          priority
          sizes="100vw"
        />
        <div className="relative mx-auto flex min-h-[620px] max-w-[1440px] flex-col justify-end px-5 pb-8 sm:min-h-[560px] sm:justify-center sm:pb-0 lg:min-h-[700px] lg:px-20">
          <h1 className="font-display text-[3.4rem] leading-[0.98] sm:text-7xl xl:text-[6.4rem]">
            Metals
          </h1>
          <p className="mt-3 max-w-sm text-[1.05rem] leading-[1.75] sm:mt-5 sm:max-w-[18rem] lg:max-w-sm">
            Three golds, platinum and silver: how they look, how they wear, and
            what the numbers mean.
          </p>
        </div>
      </section>

      {/* One ring, five metals */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-28">
        <h2 className="font-display text-4xl lg:text-[3.4rem]">
          One ring, five metals
        </h2>
        <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-12 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
          {metals.map((m) => {
            const src = (size: 720 | 1600) =>
              renderSrc(
                { kind: "solitaire", file: "round" },
                m.id,
                "round",
                undefined,
                size,
              );
            return (
              <li
                key={m.id}
                className="max-sm:last:col-span-2 max-sm:last:grid max-sm:last:grid-cols-2 max-sm:last:items-center max-sm:last:gap-x-3"
              >
                <span className="block aspect-[4/5] overflow-hidden bg-champagne">
                  {/* biome-ignore lint/performance/noImgElement: static studio picture */}
                  <img
                    src={src(720)}
                    srcSet={`${src(720)} 720w, ${src(1600)} 1600w`}
                    sizes="(min-width: 1440px) 270px, (min-width: 1024px) 19vw, 50vw"
                    alt={`A round solitaire ring in ${m.name.toLowerCase()}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </span>
                <div>
                  <h3 className="mt-5 font-display text-2xl">{m.name}</h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">
                    {m.line}
                  </p>
                  <p className="mt-3 border-t border-line pt-3 text-[0.92rem] leading-relaxed">
                    {m.care}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Karats */}
      <section className="bg-[linear-gradient(180deg,#f8efdb,#f2e2bd)] py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1280px] gap-14 px-5 lg:grid-cols-[1fr_1.35fr] lg:gap-24 lg:px-10">
          <div>
            <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
              What the karat number means
            </h2>
            <p className="mt-5 max-w-lg leading-[1.8] text-ink/75">
              Pure gold is 24 karat, and too soft for a ring you wear every day.
              So gold is mixed with other metals for strength. The karat number
              tells you how much of the piece is gold.
            </p>
            <p className="mt-4 max-w-lg leading-[1.8] text-ink/75">
              More gold means a deeper colour and a heavier feel. Less gold
              means a tougher piece at a gentler price.
            </p>
          </div>
          <ul className="space-y-9">
            {karats.map((k) => (
              <li key={k.karat}>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-3xl lg:text-4xl">
                    {k.karat}
                  </h3>
                  <span className="text-[0.95rem] tabular-nums">
                    {k.share}% gold
                  </span>
                </div>
                <div className="mt-3 flex h-12">
                  <span
                    className="block bg-[linear-gradient(100deg,#c99a3c,#f1d68c_35%,#d9ae52_60%,#b98727)]"
                    style={{ width: `${k.share}%` }}
                  />
                  <span className="block flex-1 bg-[linear-gradient(100deg,#d9d6d0,#f3f1ec_40%,#c9c5bd)]" />
                </div>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/75">
                  {k.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Stamps */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 lg:px-10 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-24">
          <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
            The number inside your ring
          </h2>
          <p className="max-w-xl leading-[1.8] text-muted lg:pt-4">
            Look inside a ring and you will find a tiny stamp. It gives the
            precious metal in parts per thousand, so 750 is 75% gold. In the
            United Kingdom, gold above 1 gram, platinum above half a gram and
            silver above 7.78 grams must also carry the mark of an assay office.
          </p>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {stamps.map(([stamp, meaning], i) => (
            <li
              key={stamp}
              className={`flex aspect-[5/4] flex-col items-center justify-center max-sm:last:col-span-2 max-sm:last:aspect-[5/2] ${
                i < 3
                  ? "bg-[linear-gradient(120deg,#c99a3c,#f3da94_38%,#dcb35a_62%,#b98727)]"
                  : "bg-[linear-gradient(120deg,#b4b8bd,#f1f2f3_38%,#cfd2d6_62%,#9da2a8)]"
              }`}
            >
              <span className="font-display text-[2.6rem] leading-none tracking-[0.06em] text-black/55 [text-shadow:0_1px_0_rgba(255,255,255,0.55),0_-1px_0_rgba(0,0,0,0.25)]">
                {stamp}
              </span>
              <span className="mt-3 text-[0.85rem] text-black/75">
                {meaning}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Stone and metal */}
      <section className="bg-champagne py-20 lg:py-28">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
            Which metal for which stone
          </h2>
          <dl className="mt-10 divide-y divide-[#ddd3c3] border-y border-[#ddd3c3]">
            {pairs.map(([stone, metal, why]) => (
              <div
                key={stone}
                className="grid gap-x-10 gap-y-1.5 py-6 md:grid-cols-[1.15fr_1fr_1.35fr] md:items-baseline"
              >
                <dt className="font-display text-[1.45rem] leading-snug">
                  {stone}
                </dt>
                <dd className="text-[1.02rem]">{metal}</dd>
                <dd className="leading-relaxed text-muted">{why}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Karats by country */}
      <section className="mx-auto grid max-w-[1280px] gap-12 px-5 py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-24 lg:px-10 lg:py-28">
        <div>
          <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
            Gold, country by country
          </h2>
          <p className="mt-5 max-w-lg leading-[1.8] text-muted">
            Each country has its favourite karats. We show you the ones made for
            yours; platinum and silver are available everywhere.
          </p>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {markets.map((m) => (
            <div
              key={m.id}
              className="flex items-baseline justify-between gap-6 py-5"
            >
              <dt className="font-display text-xl">{m.name}</dt>
              <dd className="text-right tabular-nums">
                {m.karats.map((k) => `${k}KT`).join(", ")}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-[#2b2113] px-5 py-20 text-center text-white lg:py-28">
        <h2 className="font-display text-4xl leading-tight lg:text-5xl">
          See your ring in every metal
        </h2>
        <p className="mx-auto mt-4 max-w-lg leading-[1.8] text-white/75">
          Open any piece and change the metal; the picture changes with it.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
          <Link href="/shop/rings" className="btn btn-light">
            Shop rings
          </Link>
          <Link href="/guide#ring-size" className="link-cta">
            Next: your ring size
          </Link>
        </div>
      </section>
    </>
  );
}
