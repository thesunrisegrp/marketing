import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/PageHero";
import { asset } from "@/lib/asset";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aurevane Light · Our Commitment",
  description:
    "Aurevane Light, launching in 2027: a share of every piece we sell will fund education and health for children who need it most, with a named partner and a yearly report.",
  alternates: { canonical: "/responsibility" },
};

// The programme details below are a draft for the directors to confirm
// (share of proceeds, partner charities and reporting) before launch.
const pillars = [
  {
    n: "I",
    title: "Education",
    text: "School fees, books and uniforms for children, above all girls, in places where a year of schooling can change the course of a family. A child who learns carries that light for life.",
  },
  {
    n: "II",
    title: "Health and clean water",
    text: "Support for community health camps, nutrition for mothers and young children, and safe drinking water, so that the simplest foundations of a good life are within reach.",
  },
  {
    n: "III",
    title: "A craft for the future",
    text: "Training for young people in the jewellery and gem-cutting crafts our family has practised for three generations, giving them a skill, a trade and a livelihood of dignity.",
  },
];

const principles = [
  [
    "Given quietly",
    "Through registered charities that work in the communities themselves. Until a partner is named, we do not use Aurevane Light to sell.",
  ],
  [
    "Given with every piece",
    "A fixed share of every Aurevane sale, retail and wholesale. We will publish the exact figure with our first partner.",
  ],
  [
    "Reported openly",
    "A short public report every year: how much was given, to whom, and what it paid for.",
  ],
];

const timeline: [string, string, boolean][] = [
  ["2026", "Programme designed with our three pillars.", true],
  [
    "Early 2027",
    "First partner charity named here, with the share of every sale.",
    false,
  ],
  [
    "End of 2027",
    "First yearly report: what was given, to whom, and what it paid for.",
    false,
  ],
];

export default function ResponsibilityPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Aurevane Light",
          url: `${site.url}/responsibility`,
          about: { "@id": `${site.url}/#organization` },
          description: metadata.description,
        }}
      />
      <div className="mx-auto max-w-[1440px] px-4 pt-6 lg:px-10">
        <Breadcrumbs
          items={[
            { href: "/about", label: "About us" },
            { label: "Aurevane Light" },
          ]}
        />
      </div>

      <section className="mx-auto max-w-4xl px-6 pb-24 pt-14 text-center lg:pb-32 lg:pt-20">
        <p className="eyebrow">Aurevane Light · Launching in 2027</p>
        <h1 className="mt-6 font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
          A share of the light,
          <br />
          returned.
        </h1>
        <p className="mx-auto mt-8 max-w-2xl text-[1.05rem] leading-[1.85] text-muted">
          A jewel is made to celebrate a life. We believe it should also help
          another life begin. From 2027, Aurevane Light will set aside a fixed
          share of every piece we sell for children and families who need it
          most, through a registered charity we name here before the first gift
          is made.
        </p>
      </section>

      <section className="overflow-hidden bg-maroon-deep text-white">
        <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-6 py-20 text-center md:grid-cols-[1fr_1.25fr] md:text-left lg:gap-24 lg:px-10 lg:py-28">
          <div className="relative mx-auto w-[min(62vw,21rem)] lg:w-[25rem]">
            <span
              aria-hidden
              className="absolute -inset-[45%] bg-[radial-gradient(closest-side,rgba(255,232,206,0.34),transparent)]"
            />
            {/* biome-ignore lint/performance/noImgElement: static studio picture */}
            <img
              src={asset("/stones/1200/round.webp")}
              alt="A round diamond giving back the light around it"
              loading="lazy"
              decoding="async"
              className="relative w-full"
            />
          </div>
          <div>
            <p className="font-display text-[1.8rem] leading-[1.4] sm:text-[2.3rem] lg:text-[2.7rem]">
              Our family has always measured a jewel by the joy it brings.
              Aurevane Light lets that joy travel further than we ever could
              alone.
            </p>
            <p className="mt-8 leading-relaxed text-white/70">
              A diamond makes no light of its own. It takes what it is given and
              returns it, brighter.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-24 lg:px-10 lg:py-32">
        <div className="text-center">
          <p className="eyebrow">Where the light goes</p>
          <h2 className="mt-5 font-display text-4xl lg:text-5xl">
            Three commitments
          </h2>
        </div>
        <ul className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
          {pillars.map((p) => (
            <li key={p.title} className="border-t border-ink pt-8">
              <p className="font-display text-xl text-muted">{p.n}</p>
              <p className="mt-4 font-display text-[1.8rem]">{p.title}</p>
              <p className="mt-4 max-w-sm leading-[1.85] text-muted">
                {p.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="text-center">
          <p className="eyebrow">Where we are</p>
          <h2 className="mt-5 font-display text-4xl">The road to launch</h2>
        </div>
        <ol className="mx-auto mt-14 grid max-w-5xl gap-10 md:grid-cols-3">
          {timeline.map(([when, what, done]) => (
            <li
              key={when}
              className={`border-t-2 pt-6 ${done ? "border-maroon" : "border-line"}`}
            >
              <p className="label-caps text-muted">{when}</p>
              <p className="mt-3 leading-relaxed">{what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-champagne">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-24 lg:grid-cols-[1fr_2fr] lg:gap-24 lg:px-10 lg:py-28">
          <div>
            <p className="eyebrow">How we give</p>
            <h2 className="mt-5 font-display text-4xl leading-tight">
              With care,
              <br />
              and in the open.
            </h2>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {principles.map(([t, d]) => (
              <div key={t} className="grid gap-2 py-7 sm:grid-cols-[14rem_1fr]">
                <dt className="font-display text-[1.35rem]">{t}</dt>
                <dd className="leading-relaxed text-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-24 text-center lg:py-32">
        <h2 className="font-display text-4xl">Walk with us</h2>
        <p className="mt-6 leading-relaxed text-muted">
          If you lead a charity working with children and families in need, or
          would like to know more about Aurevane Light, we would be glad to hear
          from you.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
          <a
            href={`mailto:${site.email}?subject=Aurevane%20Light`}
            className="btn btn-primary"
          >
            Write to us
          </a>
          <Link href="/about" className="link-cta">
            About Aurevane
          </Link>
        </div>
      </section>
    </>
  );
}
