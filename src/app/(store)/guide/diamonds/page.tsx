import type { Metadata } from "next";
import Link from "next/link";
import { CaratScale } from "@/components/guide/CaratScale";
import { ClarityScale } from "@/components/guide/ClarityScale";
import { ColorScale } from "@/components/guide/ColorScale";
import { GuideNav } from "@/components/guide/GuideNav";
import { JsonLd } from "@/components/JsonLd";
import { OriginCompare } from "@/components/OriginCompare";
import { ShapeIcon, StonePicture } from "@/components/ShapeIcon";
import { originGuides } from "@/lib/origin-facts";
import { site } from "@/lib/site";
import { shapes } from "@/lib/stones";

export const metadata: Metadata = {
  title: "Diamond Guide: Lab-Grown & Natural, the 4 Cs, Shapes",
  description:
    "How to choose a diamond: lab-grown or natural, cut, color, clarity and carat shown on real sizes, and twelve shapes with their measurements.",
  alternates: { canonical: "/guide/diamonds" },
};

const chapters: [string, string][] = [
  ["#lab-or-natural", "Lab-grown or natural"],
  ["#cut", "Cut"],
  ["#color", "Color"],
  ["#clarity", "Clarity"],
  ["#carat", "Carat"],
  ["#shapes", "Shapes"],
];

const cuts: [picture: string, title: string, text: string][] = [
  [
    "cut-shallow",
    "Too shallow",
    "Light slips out of the bottom, and the stone looks flat and glassy.",
  ],
  [
    "cut-ideal",
    "Well cut",
    "Light turns inside the stone and comes back to your eye as sparkle.",
  ],
  [
    "cut-deep",
    "Too deep",
    "Light is lost at the sides, and the center of the stone goes dark.",
  ],
];

/** One of the four Cs: its title and advice beside its picture. */
function Facet({
  id,
  title,
  text,
  advice,
  wide = false,
  children,
}: {
  id: string;
  title: string;
  text: string;
  advice: string;
  /** The picture runs under the text instead of beside it. */
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-28 border-t border-[#cfd8de] py-20 lg:py-28"
    >
      <div
        className={`mx-auto grid max-w-[1280px] gap-12 px-5 lg:px-10 ${wide ? "" : "items-center lg:grid-cols-[1fr_1.35fr] lg:gap-24"}`}
      >
        <div
          className={
            wide ? "grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-24" : ""
          }
        >
          <h2 className="font-display text-5xl leading-none lg:text-7xl">
            {title}
          </h2>
          <div className={wide ? "" : "mt-6"}>
            <p className="max-w-lg leading-[1.8] text-[#4b565e]">{text}</p>
            <p className="mt-4 max-w-lg leading-[1.8]">{advice}</p>
          </div>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

export default function DiamondGuide() {
  return (
    <div className="bg-[#f3f6f8]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Diamond guide: lab-grown and natural, the four Cs, shapes",
          author: { "@type": "Organization", name: site.brand },
          url: `${site.url}/guide/diamonds`,
          about: [
            "Lab-grown diamonds",
            "Natural diamonds",
            "Diamond cut",
            "Diamond color",
            "Diamond clarity",
            "Carat weight",
            "Diamond shapes",
          ],
        }}
      />
      <GuideNav current="/guide/diamonds" />

      {/* Opening: one stone, very large */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#dde5eb,#f3f6f8)]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-6 px-5 pb-16 pt-14 lg:min-h-[640px] lg:grid-cols-2 lg:px-10 lg:py-10">
          <div className="order-2 text-center lg:order-1 lg:pl-10 lg:text-left">
            <h1 className="font-display text-[3.4rem] leading-[0.98] sm:text-7xl xl:text-[6.4rem]">
              Diamonds
            </h1>
            <p className="mx-auto mt-6 max-w-md text-[1.05rem] leading-[1.8] text-[#4b565e] lg:mx-0">
              How to choose one: where it comes from, the four things that
              decide its beauty, and the shape that feels like you.
            </p>
            <ul className="mx-auto mt-9 flex max-w-md flex-wrap justify-center gap-x-6 gap-y-3 text-sm lg:mx-0 lg:justify-start">
              {chapters.map(([href, label]) => (
                <li key={href}>
                  <a
                    href={href}
                    className="underline decoration-[#a9b7c1] underline-offset-[6px] hover:decoration-ink"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="order-1 mx-auto w-[82%] max-w-[600px] lg:order-2 lg:w-full">
            <StonePicture
              name="round"
              large
              alt="A round brilliant diamond seen from above"
              sizes="(min-width: 1024px) 600px, 82vw"
              className="w-full drop-shadow-[0_46px_38px_rgba(40,56,70,0.30)]"
            />
          </div>
        </div>
      </section>

      {/* Lab-grown or natural */}
      <section
        id="lab-or-natural"
        className="scroll-mt-28 bg-white py-20 lg:py-28"
      >
        <div className="mx-auto grid max-w-[1280px] gap-14 px-5 lg:grid-cols-[1fr_1.35fr] lg:gap-24 lg:px-10">
          <div>
            <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
              Lab-grown or natural
            </h2>
            <div className="mt-6 max-w-lg space-y-4 leading-[1.8] text-muted">
              <p>
                Put the two side by side and you will not see a difference. Even
                a jeweler needs an instrument to tell them apart, because both
                are the same crystal.
              </p>
              <p>
                So choose by what matters to you. A lab-grown diamond gives you
                more size and quality for your budget. A natural diamond gives
                you something the earth made once, long before us.
              </p>
              <p>
                Color comes both ways too: natural black, blue and brown
                diamonds, and lab-created pink, yellow and blue. In nature a
                vivid color is very rare; grown above ground, it becomes
                possible for far more people.
              </p>
            </div>
          </div>
          <OriginCompare
            guide={originGuides[0]}
            links={[
              ["/shop?tone=diamond", "Shop diamonds"],
              [
                "/shop?gem=lab-pink-diamond,lab-yellow-diamond,lab-blue-diamond,blue-diamond,brown-diamond,black-diamond",
                "Shop colored diamonds",
              ],
            ]}
            bare
          />
        </div>
      </section>

      {/* The four Cs */}
      <Facet
        id="cut"
        title="Cut"
        text="Cut is how well the facets handle light, and it does more for beauty than any other quality. These three stones have the same width and the same light; only their depth differs."
        advice="Spend here first. For a round diamond, look for Excellent or Ideal."
      >
        <ul className="grid grid-cols-3 gap-3 sm:gap-8">
          {cuts.map(([picture, title, text]) => (
            <li key={picture} className="text-center">
              <StonePicture
                name={picture}
                sizes="(min-width: 1024px) 210px, 30vw"
                className="mx-auto w-full max-w-[210px] drop-shadow-[0_18px_16px_rgba(40,56,70,0.24)]"
              />
              <p className="mt-6 font-display text-xl sm:text-2xl">{title}</p>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-[#4b565e] sm:text-sm">
                {text}
              </p>
            </li>
          ))}
        </ul>
      </Facet>
      <Facet
        id="color"
        title="Color"
        text="Diamonds are graded from D, with no color at all, to Z. The steps are small. Move the slider and watch the same stone turn warmer."
        advice="D to F look icy, and suit white gold and platinum. G and H look white once set, and are fine value."
      >
        <ColorScale />
      </Facet>
      <Facet
        id="clarity"
        title="Clarity"
        text="Almost every diamond holds tiny marks from the way it grew, whether in the earth or in a laboratory. Clarity counts how many there are and how easily they are seen under a loupe that magnifies ten times."
        advice="Look for VS2 or better and you will see nothing with the naked eye. Step cuts such as emerald and asscher show more, so go one grade higher."
        wide
      >
        <ClarityScale />
      </Facet>
      <Facet
        id="carat"
        title="Carat"
        text="Carat is weight, not size: one carat is a fifth of a gram. A stone twice the weight is only about a quarter wider. Long shapes such as oval, pear and marquise look larger for the same weight."
        advice="Pick a shape to see five weights drawn to the same scale."
        wide
      >
        <CaratScale />
      </Facet>

      {/* Shapes */}
      <section id="shapes" className="scroll-mt-28 bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <h2 className="font-display text-4xl lg:text-[3.4rem]">
            Twelve shapes
          </h2>
          <p className="mt-4 max-w-xl leading-[1.8] text-muted">
            Each with the size of a one carat stone in our proportions. A
            hand-cut stone may differ by a few tenths of a millimeter.
          </p>
          <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-16">
            {shapes.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/shop?tone=white&shape=${s.id}`}
                  className="group flex flex-col"
                >
                  <ShapeIcon
                    shape={s.id}
                    sizes="150px"
                    className="h-32 w-32 drop-shadow-[0_14px_12px_rgba(40,56,70,0.22)] transition-transform duration-700 group-hover:-translate-y-1 lg:h-[150px] lg:w-[150px]"
                  />
                  <span className="mt-6 flex flex-wrap items-baseline justify-between gap-x-3 border-t border-line pt-4">
                    <span className="font-display text-2xl">{s.label}</span>
                    <span className="text-[0.8rem] tabular-nums text-muted">
                      {s.mm[0] === s.mm[1]
                        ? `${s.mm[0]} mm`
                        : `${s.mm[0]} × ${s.mm[1]} mm`}
                    </span>
                  </span>
                  <span className="mt-2 text-sm leading-relaxed text-muted">
                    {s.note}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-5 py-20 text-center lg:py-28">
        <h2 className="font-display text-4xl leading-tight lg:text-5xl">
          See a few stones, live
        </h2>
        <p className="mx-auto mt-4 max-w-lg leading-[1.8] text-[#4b565e]">
          Tell us your budget and we will show you stones side by side on a
          video call.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
          <Link href="/contact#appointment" className="btn btn-primary">
            Book a video appointment
          </Link>
          <Link href="/guide/gemstones" className="link-cta">
            Next: gemstones
          </Link>
        </div>
      </section>
    </div>
  );
}
