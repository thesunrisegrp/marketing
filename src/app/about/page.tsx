import { Gem, Globe2, Hammer, HeartHandshake } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { JewelArt } from "@/components/JewelArt";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { directors, mission, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Story · Third-Generation Jewellers",
  description:
    "The Sunrise Group is a third-generation family of jewellers specialising in handcrafted fine jewellery. Meet our directors Abhishek Waghela, Krish Parekh, Mitali Patel and Mr. Harry.",
  alternates: { canonical: "/about" },
};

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
      <PageHero
        crumbs={[{ label: "Our story" }]}
        eyebrow="Our story"
        title="Three generations at the jeweller’s bench"
        intro="We are a third-generation family of jewellers. What began as a small workshop is now a house that handcrafts fine jewellery for clients and retailers around the world, with the same care it always had."
      />

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:px-8">
        <div className="space-y-5 text-lg leading-relaxed text-muted">
          <p>
            Jewellery has been our family’s craft for three generations. Each
            generation has handed down the same lessons: how to read a stone,
            how to make a setting that lasts, and why a piece should never leave
            the workshop until it is worthy of our own family. Today the third
            generation carries that craft to clients around the world.
          </p>
          <p>
            We specialise in{" "}
            <strong className="text-ink">handcrafted jewellery</strong>: every
            piece is cast, assembled, stone-set and polished by hand. We work
            with{" "}
            <strong className="text-ink">lab-grown and natural diamonds</strong>{" "}
            and{" "}
            <strong className="text-ink">
              lab-grown and natural gemstones
            </strong>
            , set in 10KT, 14KT and 18KT yellow, rose, white and black gold,
            sterling silver and platinum.
          </p>
          <p>
            Lab-grown diamonds let more people own a beautiful, certified
            diamond. Natural diamonds and gemstones carry the romance of
            something formed over billions of years. We are proud to offer both,
            honestly described, so you can choose what feels right.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="overflow-hidden rounded-3xl">
            <JewelArt
              category="engagement-rings"
              style="Vintage Milgrain"
              shape="cushion"
              gem="diamond"
              metal="18k-yellow"
              seed="ab1"
              view={2}
              className="aspect-[3/4] w-full"
            />
          </div>
          <div className="mt-10 overflow-hidden rounded-3xl">
            <JewelArt
              category="necklaces"
              style="Halo Pendant"
              shape="pear"
              gem="emerald"
              metal="18k-rose"
              seed="ab2"
              className="aspect-[3/4] w-full"
            />
          </div>
        </div>
      </section>

      <section className="bg-maroon-deep py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-gold-light">
            Our aim
          </p>
          <p className="mt-6 font-display text-3xl leading-snug sm:text-4xl">
            {mission}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <h2 className="text-center font-display text-4xl text-maroon-deep">
          What we stand for
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [
              Hammer,
              "Made by hand",
              "Skilled karigars in our own workshop, not an anonymous factory line.",
            ],
            [
              Gem,
              "Honest stones",
              "Every stone disclosed as lab-grown or natural, with certificates for centre stones.",
            ],
            [
              HeartHandshake,
              "For life",
              "Lifetime manufacturing warranty, free cleaning and checks, and a family you can call.",
            ],
            [
              Globe2,
              "Export-ready",
              "Insured delivery and paperwork for the USA, UK, Australia, the UAE and Italy.",
            ],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Hammer;
            return (
              <div
                key={t as string}
                className="rounded-3xl bg-white p-7 ring-1 ring-line"
              >
                <I className="h-7 w-7 text-maroon" aria-hidden />
                <p className="mt-4 font-display text-2xl">{t as string}</p>
                <p className="mt-2 text-sm text-muted">{d as string}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="directors" className="scroll-mt-24 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="text-center">
            <p className="eyebrow">Leadership</p>
            <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
              Our directors
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted">
              The Sunrise Group is led by four directors. Abhishek Waghela,
              Krish Parekh and Mitali Patel founded the company, and Mr. Harry
              serves alongside them as a director.
            </p>
          </div>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {directors.map((d) => (
              <li
                key={d.name}
                className="rounded-3xl bg-ivory p-8 text-center ring-1 ring-line"
              >
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-maroon to-maroon-deep font-display text-4xl text-gold-light shadow-lg ring-4 ring-white">
                  {d.initials}
                </div>
                <p className="mt-6 font-display text-2xl">{d.name}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                  {d.role}
                </p>
                <p className="mt-3 text-sm text-muted">{d.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 text-center lg:px-8">
        <h2 className="font-display text-4xl text-maroon-deep">
          Visit or call us
        </h2>
        <p className="mt-3 text-muted">
          {site.address.full} · {site.phone} · {site.email}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/contact" className="btn btn-primary">
            Book a consultation
          </Link>
          <Link href="/shop" className="btn btn-outline">
            Shop the collection
          </Link>
        </div>
      </section>
    </>
  );
}
