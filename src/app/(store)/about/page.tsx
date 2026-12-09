import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { editorial } from "@/lib/photos";
import { directors, mission, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us · Third-Generation Jewellers",
  description:
    "Sunrise Jewels is a third-generation family of jewellers handcrafting fine jewellery in lab-grown and natural diamonds and gemstones. Meet our directors: Abhishek Waghela, Krish Parekh, Mitali Patel and Mr. Harry.",
  alternates: { canonical: "/about" },
};

const values = [
  {
    n: "I",
    t: "Made by hand",
    d: "Every setting is cast, assembled, stone-set and polished at the bench by our own craftsmen.",
  },
  {
    n: "II",
    t: "Honest stones",
    d: "Lab-grown or natural, every stone is disclosed as what it is, and centre diamonds come with a grading report.",
  },
  {
    n: "III",
    t: "Made to last",
    d: "A lifetime manufacturing warranty, complimentary cleaning and inspection, and a family you can call.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: `${site.url}/about`,
          about: { "@id": `${site.url}/#organization` },
          mainEntity: directors.map((d) => ({
            "@type": "Person",
            name: d.name,
            jobTitle: d.role,
            worksFor: { "@id": `${site.url}/#organization` },
          })),
        }}
      />

      <div className="mx-auto max-w-[1440px] px-4 pt-6 lg:px-10">
        <Breadcrumbs items={[{ label: "About us" }]} />
      </div>

      {/* Opening */}
      <section className="mx-auto max-w-4xl px-6 pb-20 pt-14 text-center lg:pb-28 lg:pt-20">
        <p className="eyebrow">About us</p>
        <h1 className="mt-6 font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
          Three generations
          <br />
          at the jeweller’s bench.
        </h1>
        <p className="mx-auto mt-8 max-w-2xl text-[1.02rem] leading-relaxed text-muted">
          Sunrise Jewels is a family house of jewellers. The craft has passed
          from grandfather to father to the generation that leads the house
          today, and every piece still leaves our workshop only when it is
          worthy of our own family.
        </p>
      </section>

      <section className="relative aspect-[16/9] w-full bg-champagne lg:aspect-[21/9]">
        <Photo
          id={editorial.craftBench.id}
          alt={editorial.craftBench.alt}
          sizes="100vw"
          priority
        />
      </section>

      {/* Story */}
      <section className="mx-auto grid max-w-[1440px] gap-14 px-6 py-24 lg:grid-cols-2 lg:gap-24 lg:px-10 lg:py-32">
        <div>
          <p className="eyebrow">Our craft</p>
          <h2 className="mt-6 font-display text-4xl leading-tight lg:text-5xl">
            Handcrafted, stone by stone.
          </h2>
        </div>
        <div className="space-y-6 text-[1.02rem] leading-[1.85] text-muted">
          <p>
            We specialise in handcrafted fine jewellery. Each design begins as a
            drawing at the bench, and each piece is cast, assembled, set and
            polished by hand. We work with lab-grown and natural diamonds and
            gemstones, set in 10KT, 14KT and 18KT yellow, rose, white and black
            gold, sterling silver and platinum.
          </p>
          <p>
            Lab-grown diamonds let more people own a beautiful diamond. Natural
            diamonds and gemstones carry the romance of something formed over a
            billion years. We are proud to offer both, honestly described, so
            that you can choose what feels right for you.
          </p>
          <p>
            Today we make jewellery for private clients and for retailers in the
            United States, the United Kingdom, Australia, the United Arab
            Emirates, Italy and India.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-maroon-deep px-6 py-24 text-center text-white lg:py-32">
        <p className="text-[0.68rem] uppercase tracking-[0.24em] text-white/60">
          Our aim
        </p>
        <p className="mx-auto mt-8 max-w-3xl font-display text-[1.8rem] leading-[1.45] sm:text-[2.3rem]">
          “{mission}”
        </p>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-[1440px] px-6 py-24 lg:px-10 lg:py-32">
        <ul className="grid gap-14 md:grid-cols-3 md:gap-10">
          {values.map((v) => (
            <li key={v.t} className="border-t border-ink pt-8">
              <p className="font-display text-xl text-muted">{v.n}</p>
              <p className="mt-4 font-display text-[1.7rem]">{v.t}</p>
              <p className="mt-3 max-w-sm leading-relaxed text-muted">{v.d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Directors */}
      <section
        id="directors"
        className="scroll-mt-32 border-t border-line bg-champagne py-24 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="text-center">
            <p className="eyebrow">The people behind the house</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl">
              Our directors
            </h2>
          </div>
          <ul className="mt-16 grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4 lg:gap-x-10">
            {directors.map((d) => (
              <li key={d.name} className="text-center">
                <div className="mx-auto flex aspect-[4/5] w-full items-center justify-center bg-white">
                  <span className="font-display text-5xl tracking-[0.12em] text-ink/80 lg:text-6xl">
                    {d.initials}
                  </span>
                </div>
                <p className="mt-6 font-display text-[1.45rem]">{d.name}</p>
                <p className="mt-2 text-[0.68rem] uppercase tracking-[0.22em] text-muted">
                  {d.role}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center lg:py-32">
        <p className="eyebrow">Visit us</p>
        <h2 className="mt-5 font-display text-4xl">Meet the family</h2>
        <p className="mt-6 leading-relaxed text-muted">
          {site.address.full}
          <br />
          {site.phone} · {site.email}
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
          <Link href="/contact" className="btn btn-primary">
            Contact us
          </Link>
          <Link href="/bespoke" className="link-cta">
            Bespoke commissions
          </Link>
        </div>
      </section>
    </>
  );
}
