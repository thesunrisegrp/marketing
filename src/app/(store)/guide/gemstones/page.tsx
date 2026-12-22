import type { Metadata } from "next";
import Link from "next/link";
import { GuideNav } from "@/components/guide/GuideNav";
import { JsonLd } from "@/components/JsonLd";
import { OriginCompare } from "@/components/OriginCompare";
import { Photo } from "@/components/Photo";
import { GemIcon } from "@/components/ShapeIcon";
import { gemNotes } from "@/lib/gem-guide";
import { originGuides } from "@/lib/origin-facts";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";
import { gemById } from "@/lib/stones";

export const metadata: Metadata = {
  title: "Gemstone Guide: Sapphire, Ruby, Emerald & More",
  description:
    "Twelve gemstones by colour, with hardness, birthstone months and treatments, lab-grown and natural stones compared, and how to wear and care for each.",
  alternates: { canonical: "/guide/gemstones" },
};

/** The stones in the order of the colour wheel, for the opening picture. */
const wheel = [
  "ruby",
  "garnet",
  "citrine",
  "morganite",
  "pink-sapphire",
  "tourmaline",
  "amethyst",
  "tanzanite",
  "blue-sapphire",
  "blue-topaz",
  "aquamarine",
  "emerald",
];

/** A pale wash of a gem's colour. */
function wash(hex: string, strength: number) {
  const mix = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16);
    return Math.round(255 - (255 - c) * strength);
  });
  return `rgb(${mix.join(" ")})`;
}

const originsText = (id: string) =>
  gemById[id].origins.length > 1 ? "Lab-grown or natural" : "Natural";

/** Every stone on one scale, with diamond for comparison. */
const scale = [
  { id: "diamond", hardness: "10", at: 10 },
  ...[...gemNotes].sort((a, b) => b.at - a.at),
];

const wear = [
  [
    "9 and above",
    "Diamond, sapphire and ruby are happy on the hand every day, for a lifetime.",
  ],
  [
    "7.5 to 8",
    "Emerald, aquamarine, morganite and topaz suit rings for most days. Take them off for sport and housework.",
  ],
  [
    "7.5 and below",
    "Amethyst, citrine, garnet, tourmaline and tanzanite are at their best in earrings and pendants, or in rings for special days.",
  ],
];

const fancy: [id: string, text: string][] = [
  ["pink-diamond", "From blush to bubble-gum; our most asked-for colour."],
  ["yellow-diamond", "Lemon to canary, and brighter still in yellow gold."],
  ["blue-diamond", "Ice to deep ocean blue, crisp in platinum."],
  ["orange-diamond", "A rare, warm glow between apricot and fire."],
];

export default function GemstoneGuide() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Gemstone guide: colour, hardness, birthstones and care",
          author: { "@type": "Organization", name: site.brand },
          url: `${site.url}/guide/gemstones`,
          about: gemNotes.map((g) => gemById[g.id].label),
        }}
      />

      {/* Opening: the colour wheel of gems */}
      <div className="bg-[radial-gradient(90%_110%_at_72%_40%,#5c1a2b,#2a0a13_70%)] text-white">
        <GuideNav current="/guide/gemstones" dark />
        <section className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-20 pt-14 lg:min-h-[680px] lg:grid-cols-[1fr_1.1fr] lg:px-10 lg:py-14">
          <div className="text-center lg:pl-10 lg:text-left">
            <h1 className="font-display text-[3.4rem] leading-[0.98] sm:text-7xl xl:text-[6.4rem]">
              Gemstones
            </h1>
            <p className="mx-auto mt-6 max-w-md text-[1.05rem] leading-[1.8] text-white/75 lg:mx-0">
              Start with the colour that moves you. Then see how hard the stone
              is, how it is treated, and whether to choose it lab-grown or
              natural.
            </p>
            <div className="mt-9">
              <a href="#gems" className="btn btn-light">
                Meet the twelve stones
              </a>
            </div>
          </div>
          <ul className="relative mx-auto aspect-square w-full max-w-[560px]">
            {wheel.map((id, i) => {
              const a = (i / wheel.length) * 2 * Math.PI - Math.PI / 2;
              return (
                <li
                  key={id}
                  className="absolute w-[19%] -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${(50 + 40 * Math.cos(a)).toFixed(2)}%`,
                    top: `${(50 + 40 * Math.sin(a)).toFixed(2)}%`,
                  }}
                >
                  <a href={`#${id}`} aria-label={gemById[id].label}>
                    <GemIcon
                      gem={id}
                      sizes="110px"
                      className="w-full drop-shadow-[0_14px_14px_rgba(0,0,0,0.5)] transition-transform duration-500 hover:scale-110"
                    />
                  </a>
                </li>
              );
            })}
            <li
              aria-hidden
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="text-center font-display text-3xl leading-tight text-white/90 sm:text-4xl">
                Every
                <br />
                colour
              </span>
            </li>
          </ul>
        </section>
      </div>

      {/* Twelve stones */}
      <section id="gems" className="scroll-mt-20">
        <h2 className="sr-only">Twelve gemstones</h2>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
          {gemNotes.map((g) => {
            const gem = gemById[g.id];
            return (
              <li
                key={g.id}
                id={g.id}
                className="scroll-mt-24"
                style={{ backgroundColor: wash(gem.color, 0.13) }}
              >
                <Link
                  href={`/shop?gem=${g.id}`}
                  className="group flex h-full flex-col px-7 pb-10 pt-12 lg:px-12 lg:pb-14 lg:pt-16"
                >
                  <GemIcon
                    gem={g.id}
                    alt={`${gem.label}, loose stone`}
                    sizes="220px"
                    className="mx-auto h-44 w-44 drop-shadow-[0_24px_20px_rgba(30,20,20,0.25)] transition-transform duration-700 group-hover:-translate-y-1.5 lg:h-[220px] lg:w-[220px]"
                  />
                  <span className="mt-10 block font-display text-[2rem] leading-none">
                    {gem.label}
                  </span>
                  <span className="mt-3 block min-h-[3.2em] leading-relaxed">
                    {g.colour}
                  </span>
                  <dl
                    className="mt-6 grid grid-cols-[6.2rem_1fr] gap-x-4 gap-y-2.5 border-t pt-6 text-[0.9rem] leading-relaxed"
                    style={{ borderColor: wash(gem.color, 0.45) }}
                  >
                    <dt className="text-ink/70">Hardness</dt>
                    <dd>{g.hardness}</dd>
                    {g.month && (
                      <>
                        <dt className="text-ink/70">Birthstone</dt>
                        <dd>{g.month}</dd>
                      </>
                    )}
                    <dt className="text-ink/70">We offer it</dt>
                    <dd>{originsText(g.id)}</dd>
                    <dt className="text-ink/70">Treatment</dt>
                    <dd>{g.treatment}</dd>
                  </dl>
                  <span className="link-cta mt-8 self-start">
                    Shop {gem.label.toLowerCase()}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Lab-grown or natural */}
      <section
        id="lab-or-natural"
        className="mx-auto grid max-w-[1280px] scroll-mt-28 gap-14 px-5 py-20 lg:grid-cols-[1.35fr_1fr] lg:gap-24 lg:px-10 lg:py-28"
      >
        <div className="order-2 lg:order-1">
          <OriginCompare guide={originGuides[1]} bare />
        </div>
        <div className="order-1 lg:order-2">
          <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
            Lab-grown or natural
          </h2>
          <div className="mt-6 max-w-lg space-y-4 leading-[1.8] text-muted">
            <p>
              A lab-grown gemstone is not glass and not an imitation. It is the
              same mineral as the natural stone, grown from the same
              ingredients, so it has the same colour, hardness and sparkle.
            </p>
            <p>
              We offer emerald, blue sapphire, ruby and pink sapphire both ways.
              Every other gemstone in our collection is natural.
            </p>
            <p>
              Whichever you choose, your certificate says so, and natural stones
              list any treatment in full.
            </p>
          </div>
          <div className="mt-9">
            <Link href="/shop?tone=colour" className="link-cta">
              Shop gemstones and colour
            </Link>
          </div>
        </div>
      </section>

      {/* Hardness */}
      <section className="bg-champagne py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1280px] gap-14 px-5 lg:grid-cols-[1fr_1.35fr] lg:gap-24 lg:px-10">
          <div>
            <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
              How hard is it?
            </h2>
            <p className="mt-5 max-w-lg leading-[1.8] text-muted">
              Hardness, on the Mohs scale of 1 to 10, tells you how well a stone
              resists scratches. It is the best guide to where to wear it.
            </p>
            <dl className="mt-8 max-w-lg divide-y divide-line border-y border-line">
              {wear.map(([k, v]) => (
                <div key={k} className="py-5">
                  <dt className="font-display text-xl">{k}</dt>
                  <dd className="mt-1.5 leading-relaxed text-muted">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ul className="space-y-3.5">
            {scale.map((g) => (
              <li
                key={g.id}
                className="grid grid-cols-[2.25rem_6.8rem_1fr_4.4rem] items-center gap-3 text-[0.92rem] sm:grid-cols-[2.5rem_8.5rem_1fr_5.4rem]"
              >
                <GemIcon gem={g.id} sizes="40px" className="h-9 w-9" />
                <span>{gemById[g.id].label.replace("White ", "")}</span>
                <span className="block h-2 bg-white">
                  <span
                    className="block h-full"
                    style={{
                      width: `${((g.at - 4) / 6) * 100}%`,
                      background:
                        g.id === "diamond"
                          ? "linear-gradient(90deg,#cfd8de,#9fb0bb)"
                          : gemById[g.id].color,
                    }}
                  />
                </span>
                <span className="text-right tabular-nums">{g.hardness}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Coloured diamonds */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 lg:px-10 lg:py-28">
        <h2 className="max-w-2xl font-display text-4xl leading-tight lg:text-[3.4rem]">
          Colour, with the hardness of diamond
        </h2>
        <p className="mt-5 max-w-xl leading-[1.8] text-muted">
          Diamonds have colours of their own. They wear like any diamond, and
          come lab-grown or natural.
        </p>
        <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-10">
          {fancy.map(([id, text]) => (
            <li key={id}>
              <Link href={`/shop?gem=${id}`} className="group block">
                <GemIcon
                  gem={id}
                  sizes="(min-width: 1024px) 200px, 40vw"
                  className="w-full max-w-[200px] drop-shadow-[0_22px_18px_rgba(48,38,28,0.22)] transition-transform duration-700 group-hover:-translate-y-1.5"
                />
                <span className="mt-7 block font-display text-2xl">
                  {gemById[id].label}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-muted">
                  {text}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid bg-[#2a0a13] text-white lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:min-h-[720px]">
          <Photo
            photo={photos.gemsWorn}
            position="50% 70%"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
        <div className="flex flex-col items-start justify-center px-6 py-16 lg:px-20 lg:py-24 xl:px-28">
          <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
            Looking for one particular colour?
          </h2>
          <p className="mt-5 max-w-md leading-[1.8] text-white/75">
            Send us a photo or describe it, and we will film matching stones for
            you in daylight.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Link href="/contact" className="btn btn-light">
              Ask for a stone
            </Link>
            <Link href="/guide/metals" className="link-cta">
              Next: metals
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
