import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { LoopFilm } from "@/components/LoopFilm";
import { Photo } from "@/components/Photo";
import { films } from "@/lib/films";
import { photos, type SitePhoto } from "@/lib/photos";
import { directors, mission, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us: Third-Generation Jewelers",
  description:
    "Aurevane (say or-uh-VAHN) is a family house of third-generation jewelers. See how a ring is made, meet our directors and read about Aurevane Light.",
  alternates: { canonical: "/about" },
};

/** The same ring at three moments of its making, from the same place. */
const making: { photo: SitePhoto; title: string; text: string }[] = [
  {
    photo: photos.drawn,
    title: "Drawn",
    text: "It begins as lines on paper, drawn around one stone and measured to a tenth of a millimeter.",
  },
  {
    photo: photos.cast,
    title: "Cast",
    text: "The ring is cast in solid gold, platinum or silver, then filed and joined by hand.",
  },
  {
    photo: photos.finished,
    title: "Set",
    text: "Each stone is set under a loupe, prong by prong, and the piece is polished until it holds the light.",
  },
];

const values: [title: string, text: string][] = [
  [
    "Made by hand",
    "Every piece is cast, assembled, set and polished at the bench by our own craftsmen.",
  ],
  [
    "Honest about every stone",
    "Lab-grown or natural, diamond or gemstone, we tell you exactly what it is, and the certificate says so too.",
  ],
  [
    "Made to last",
    "A lifetime warranty against manufacturing defects, and a family you can call.",
  ],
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

      {/* Opening: at the bench */}
      <section className="relative h-[78svh] min-h-[520px] overflow-hidden bg-ink text-white lg:h-[calc(100svh-8.5rem)]">
        <LoopFilm film={films.bench} />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(12,10,10,0.78),rgba(12,10,10,0.12)_62%)]" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-12 lg:px-10 lg:pb-20">
          <h1 className="max-w-4xl font-display text-[2.7rem] leading-[1.04] sm:text-6xl xl:text-[5.2rem]">
            Three generations at the jeweler’s bench
          </h1>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto grid max-w-[1280px] gap-12 px-5 py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-24 lg:px-10 lg:py-32">
        <div>
          <p className="font-display text-4xl leading-none lg:text-5xl">
            Aurevane
          </p>
          <p className="mt-3 text-muted">
            say <span className="text-ink">or-uh-VAHN</span>
          </p>
          <p className="mt-5 max-w-xs leading-[1.8] text-muted">
            From <em>aurum</em>, gold, and <em>vane</em>, the turn of the light.
          </p>
        </div>
        <div className="space-y-6 text-[1.08rem] leading-[1.85] text-muted">
          <p className="font-display text-[1.7rem] leading-[1.45] text-ink lg:text-[2.1rem]">
            We are a family house of jewelers. The craft has passed from
            grandfather to father to the generation that leads the house today.
          </p>
          <p>
            We make fine jewelry by hand, in lab-grown and natural diamonds and
            gemstones, set in 10KT, 14KT and 18KT gold, platinum and sterling
            silver. Every piece leaves our workshop only when it is worthy of
            our own family.
          </p>
          <p>
            Our headquarters are in the United States. From there we look after
            private clients and fine jewelers around the world, from New York
            to London, Dubai and Sydney. Every piece is crafted to order and
            delivered within 15 days.
          </p>
        </div>
      </section>

      {/* How a ring is made */}
      <section className="bg-champagne py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <h2 className="max-w-3xl font-display text-4xl leading-tight lg:text-[3.4rem]">
            One ring, three moments
          </h2>
          <ol className="mt-12 grid gap-x-4 gap-y-14 md:grid-cols-3 lg:gap-x-6">
            {making.map((m) => (
              <li key={m.title}>
                <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                  <Photo
                    photo={m.photo}
                    sizes="(min-width: 1440px) 440px, (min-width: 768px) 32vw, 100vw"
                  />
                </div>
                <h3 className="mt-6 font-display text-3xl">{m.title}</h3>
                <p className="mt-2 max-w-sm leading-[1.8] text-muted">
                  {m.text}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-14">
            <Link href="/bespoke" className="link-cta">
              Have a ring made for you
            </Link>
          </div>
        </div>
      </section>

      {/* Our aim */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 lg:px-10 lg:py-32">
        <p className="max-w-4xl font-display text-[1.9rem] leading-[1.4] sm:text-[2.4rem] lg:text-[2.9rem]">
          {mission}
        </p>
        <dl className="mt-16 grid gap-10 border-t border-ink pt-10 md:grid-cols-3 lg:mt-20">
          {values.map(([title, text]) => (
            <div key={title}>
              <dt className="font-display text-2xl">{title}</dt>
              <dd className="mt-3 max-w-sm leading-[1.8] text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Directors */}
      <section
        id="directors"
        className="scroll-mt-24 bg-maroon-deep py-20 text-white lg:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
          <h2 className="font-display text-4xl lg:text-[3.4rem]">
            Our directors
          </h2>
          <ul className="mt-12 grid border-t border-white/20 sm:grid-cols-2 lg:grid-cols-4">
            {directors.map((d) => (
              <li
                key={d.name}
                className="flex min-h-[230px] flex-col justify-between border-b border-white/20 py-8 sm:px-7 sm:odd:border-r lg:min-h-[340px] lg:border-b-0 lg:border-r lg:last:border-r-0"
              >
                <p
                  aria-hidden
                  className="font-display text-7xl leading-none text-white/25 lg:text-[6.5rem]"
                >
                  {d.initials}
                </p>
                <div>
                  <p className="font-display text-[1.75rem] leading-tight">
                    {d.name}
                  </p>
                  <p className="mt-1.5 text-white/70">{d.role}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-12 max-w-2xl leading-[1.8] text-white/75">
            Together they lead the house in its third generation: at the bench,
            beside the client, and behind every piece we make.
          </p>
        </div>
      </section>

      {/* Aurevane Light */}
      <section
        id="aurevane-light"
        className="scroll-mt-24 bg-[radial-gradient(80%_120%_at_50%_0%,#fff7e4,#f4e6c8_55%,#ead3a4)] px-5 py-24 text-center lg:py-36"
      >
        <h2 className="font-display text-[2.8rem] leading-none sm:text-6xl lg:text-[5rem]">
          Aurevane Light
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-[1.08rem] leading-[1.8] text-ink/75">
          A jewel celebrates one life. We want it to help another begin. From
          2027, a share of every piece we sell will go to schooling, health and
          training for children and families in need.
        </p>
        <div className="mt-10">
          <Link href="/responsibility" className="btn btn-primary">
            Read about Aurevane Light
          </Link>
        </div>
      </section>

      {/* Contact */}
      <section className="mx-auto max-w-3xl px-6 pt-24 text-center lg:pt-32">
        <h2 className="font-display text-4xl lg:text-5xl">Speak with us</h2>
        <p className="mt-5 leading-[1.8] text-muted">
          By private video appointment, on WhatsApp, by telephone or by email.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-6 sm:flex-row">
          <Link href="/contact" className="btn btn-primary">
            Contact us
          </Link>
          <Link href="/contact#appointment" className="link-cta">
            Book a video appointment
          </Link>
        </div>
      </section>
    </>
  );
}
