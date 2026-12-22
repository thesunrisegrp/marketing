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
import { type Gem, gemById, gems, gemsIn } from "@/lib/stones";

export const metadata: Metadata = {
  title: "Gemstone Guide: Sapphire, Ruby, Emerald & More",
  description:
    "Every gemstone we set, precious, semi-precious and lab-created, with its color, hardness, birthstone month and treatment, and how to wear it.",
  alternates: { canonical: "/guide/gemstones" },
};

/** Twelve stones in the order of the color wheel, for the opening picture. */
const wheel = [
  "ruby",
  "garnet",
  "citrine",
  "morganite",
  "pink-sapphire",
  "pink-tourmaline",
  "amethyst",
  "tanzanite",
  "sapphire",
  "blue-topaz",
  "aquamarine",
  "emerald",
];

const gemstones = gems.filter((g) => g.kind === "gemstone");

const families: { id: string; title: string; text: string; gems: Gem[] }[] = [
  {
    id: "precious",
    title: "Precious",
    text: "Ruby, emerald and sapphire in all its colors: the stones that crowns were made for.",
    gems: gemsIn("precious"),
  },
  {
    id: "semi-precious",
    title: "Semi-precious",
    text: "Eighteen natural stones, from the palest rose quartz to solid black onyx. The widest choice of color we have.",
    gems: gemsIn("semi-precious"),
  },
  {
    id: "lab",
    title: "Lab-created",
    text: "Grown rather than mined, with vivid color and very few marks, for less than a natural stone of the same quality.",
    gems: gemsIn("lab").filter((g) => g.kind === "gemstone"),
  },
];

/** A pale wash of a gem's color (its first shade, where it has several). */
function wash(color: string, strength: number) {
  const hex = color.match(/#[0-9a-f]{6}/i)?.[0] ?? "#dddddd";
  const mix = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16);
    return Math.round(255 - (255 - c) * strength);
  });
  return `rgb(${mix.join(" ")})`;
}

/** Hardness, birthstone month and treatment of one stone. */
function Facts({ gem }: { gem: Gem }) {
  const n = gemNotes[gem.id];
  return (
    <dl
      className="mt-4 grid grid-cols-[5.4rem_1fr] gap-x-3 gap-y-1.5 border-t pt-4 text-[0.86rem] leading-relaxed"
      style={{ borderColor: wash(gem.color, 0.45) }}
    >
      <dt className="text-ink/70">Hardness</dt>
      <dd>{n.hardness}</dd>
      {n.month && (
        <>
          <dt className="text-ink/70">Birthstone</dt>
          <dd>{n.month}</dd>
        </>
      )}
      <dt className="text-ink/70">Treatment</dt>
      <dd>{n.treatment}</dd>
    </dl>
  );
}

/**
 * One stone. On a phone the picture stands beside the words; the precious
 * stones open up into tall cards on a wide screen.
 */
function StoneCard({ gem, tall }: { gem: Gem; tall?: boolean }) {
  return (
    <li
      id={gem.id}
      className="scroll-mt-24"
      style={{ backgroundColor: wash(gem.color, 0.12) }}
    >
      <Link
        href={`/shop?gem=${gem.id}`}
        className={`group grid h-full grid-cols-[96px_1fr] gap-5 px-5 py-8 sm:grid-cols-[120px_1fr] ${
          tall
            ? "lg:flex lg:flex-col lg:gap-0 lg:px-9 lg:pb-12 lg:pt-12"
            : "lg:px-8 lg:py-10"
        }`}
      >
        <GemIcon
          gem={gem.id}
          alt={`${gem.label}, loose stone`}
          sizes={tall ? "(min-width: 1024px) 190px, 120px" : "120px"}
          className={`h-24 w-24 drop-shadow-[0_18px_16px_rgba(30,20,20,0.24)] transition-transform duration-700 group-hover:-translate-y-1 sm:h-[120px] sm:w-[120px] ${
            tall ? "lg:mx-auto lg:h-[190px] lg:w-[190px]" : ""
          }`}
        />
        <span className={`block ${tall ? "lg:mt-9" : ""}`}>
          <span className="block font-display text-[1.65rem] leading-none">
            {gem.label}
          </span>
          <span
            className={`mt-2.5 block text-[0.95rem] leading-relaxed ${
              tall ? "lg:min-h-[4.9em]" : ""
            }`}
          >
            {gemNotes[gem.id].note}
          </span>
          <Facts gem={gem} />
        </span>
      </Link>
    </li>
  );
}

/** Every stone on one scale, the hardest first. */
const scale = [...new Set(Object.values(gemNotes).map((n) => n.at))]
  .sort((a, b) => b - a)
  .map((at) => {
    const ids = Object.keys(gemNotes).filter((id) => gemNotes[id].at === at);
    return {
      at,
      hardness: gemNotes[ids[0]].hardness,
      // A lab-created stone is as hard as the natural one beside it.
      ids: ids.filter(
        (id) =>
          !ids.includes(id.replace(/^lab-/, "")) || !id.startsWith("lab-"),
      ),
    };
  });

/** The stones of one hardness, in words: all the sapphires as one. */
function scaleNames(ids: string[]) {
  const words = ids.map((id) =>
    id.endsWith("diamond")
      ? "Diamond"
      : id.endsWith("sapphire")
        ? "Sapphire"
        : gemById[id].label,
  );
  return [...new Set(words)];
}

const wear = [
  [
    "8.5 and above",
    "Diamond, moissanite, sapphire, ruby and alexandrite are happy on the hand every day, for a lifetime.",
  ],
  [
    "7.5 to 8",
    "Emerald, aquamarine, morganite and topaz suit rings for most days. Take them off for sport and housework.",
  ],
  [
    "7.5 and below",
    "Quartz, garnet, tourmaline, peridot and tanzanite are at their best in earrings and pendants, or in rings for special days. Turquoise and moonstone like the gentlest wear.",
  ],
];

const fancy = gems.filter(
  (g) => g.kind === "diamond" && !["diamond", "lab-diamond"].includes(g.id),
);

export default function GemstoneGuide() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Gemstone guide: color, hardness, birthstones and care",
          author: { "@type": "Organization", name: site.brand },
          url: `${site.url}/guide/gemstones`,
          about: gemstones.map((g) => g.label),
        }}
      />

      {/* Opening: the color wheel of gems */}
      <div className="bg-[radial-gradient(90%_110%_at_72%_40%,#5c1a2b,#2a0a13_70%)] text-white">
        <GuideNav current="/guide/gemstones" dark />
        <section className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-20 pt-14 lg:min-h-[680px] lg:grid-cols-[1fr_1.1fr] lg:px-10 lg:py-14">
          <div className="text-center lg:pl-10 lg:text-left">
            <h1 className="font-display text-[3.4rem] leading-[0.98] sm:text-7xl xl:text-[6.4rem]">
              Gemstones
            </h1>
            <p className="mx-auto mt-6 max-w-md text-[1.05rem] leading-[1.8] text-white/75 lg:mx-0">
              Start with the color that moves you. Then see how hard the stone
              is, how it is treated, and whether to choose it natural or
              lab-created.
            </p>
            <div className="mt-9">
              <a href="#gems" className="btn btn-light">
                Meet the stones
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
                color
              </span>
            </li>
          </ul>
        </section>
      </div>

      {/* The stones, family by family */}
      <div id="gems" className="scroll-mt-20">
        {families.map((f) => (
          <section key={f.id} id={f.id} className="scroll-mt-20">
            <div className="mx-auto max-w-[1280px] px-5 pb-12 pt-20 text-center lg:pb-14 lg:pt-28">
              <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
                {f.title}
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-[1.8] text-muted">
                {f.text}
              </p>
            </div>
            <ul
              className={`grid gap-px bg-white sm:grid-cols-2 ${
                f.id === "precious" ? "lg:grid-cols-4" : "lg:grid-cols-3"
              }`}
            >
              {f.gems.map((g) => (
                <StoneCard key={g.id} gem={g} tall={f.id === "precious"} />
              ))}
            </ul>
          </section>
        ))}
      </div>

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
            Lab-created or natural
          </h2>
          <div className="mt-6 max-w-lg space-y-4 leading-[1.8] text-muted">
            <p>
              A lab-created ruby, sapphire or emerald is not glass and not an
              imitation. It is the same mineral as the natural stone, grown from
              the same ingredients, so it has the same color, hardness and
              sparkle.
            </p>
            <p>
              We set ruby, emerald, blue sapphire and yellow sapphire both ways.
              Moissanite and our alexandrite are lab-created; every other
              gemstone we set is natural.
            </p>
            <p>
              Whichever you choose, your report says so, and it lists any
              treatment in full.
            </p>
          </div>
          <div className="mt-9">
            <Link href="/shop?tone=color" className="link-cta">
              Shop gemstones and color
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
          <ul className="space-y-5">
            {scale.map((row) => (
              <li
                key={row.at}
                className="grid grid-cols-[4.2rem_1fr] items-center gap-x-4 sm:grid-cols-[5rem_1fr]"
              >
                <span className="font-display text-xl tabular-nums">
                  {row.hardness}
                </span>
                <span className="block">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {row.ids.map((id) => (
                      <GemIcon
                        key={id}
                        gem={id}
                        sizes="34px"
                        className="h-8 w-8"
                      />
                    ))}
                  </span>
                  <span className="mt-1.5 block text-[0.92rem] leading-snug">
                    {scaleNames(row.ids).join(", ")}
                  </span>
                  <span className="mt-2 block h-1 bg-white">
                    <span
                      className="block h-full bg-gold"
                      style={{ width: `${((row.at - 4) / 6) * 100}%` }}
                    />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Colored diamonds */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 lg:px-10 lg:py-28">
        <h2 className="max-w-2xl font-display text-4xl leading-tight lg:text-[3.4rem]">
          Color, with the hardness of diamond
        </h2>
        <p className="mt-5 max-w-xl leading-[1.8] text-muted">
          Diamonds have colors of their own, and wear like any diamond. Black,
          blue and brown come natural; yellow, blue and pink are lab-created.
        </p>
        <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:gap-x-10 lg:gap-y-16">
          {fancy.map((g) => (
            <li key={g.id} id={g.id} className="scroll-mt-28">
              <Link href={`/shop?gem=${g.id}`} className="group block">
                <GemIcon
                  gem={g.id}
                  sizes="(min-width: 1024px) 200px, 40vw"
                  className="w-full max-w-[200px] drop-shadow-[0_22px_18px_rgba(48,38,28,0.22)] transition-transform duration-700 group-hover:-translate-y-1.5"
                />
                <span className="mt-7 block font-display text-2xl">
                  {g.label}
                </span>
                <span className="mt-2 block max-w-xs text-sm leading-relaxed text-muted">
                  {gemNotes[g.id].note}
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
            Looking for one particular color?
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
