import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { HeroReel } from "@/components/HeroReel";
import { JsonLd } from "@/components/JsonLd";
import { ModelVideo } from "@/components/ModelVideo";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { type PromiseItem, PromiseStrip } from "@/components/PromiseStrip";
import { ShapeIcon } from "@/components/ShapeIcon";
import { WatchFilm } from "@/components/WatchFilm";
import { asset } from "@/lib/asset";
import { collectionList, onePerDesign, products, shapes } from "@/lib/catalog";
import { faqs } from "@/lib/faq";
import { films, HERO_SECONDS, heroReel, type ModelFilm } from "@/lib/films";
import { type EditorialPhoto, editorial } from "@/lib/photos";

/** Stills shown under the hero films until they start playing. */
const heroPosters: EditorialPhoto[] = [
  editorial.heroMain,
  editorial.faceJewels,
  editorial.diamondNecklaceModel,
];

const promises: PromiseItem[] = [
  {
    id: "certificate",
    title: "Complimentary certificate",
    detail:
      "Every order comes with a certificate from an independent laboratory, for diamonds and gemstones alike, at no extra cost. It travels with your piece in the presentation box.",
    href: "/guide#certification",
    cta: "How we certify",
    photo: editorial.labDiamond,
  },
  {
    id: "delivery",
    title: "Insured delivery",
    detail:
      "Complimentary delivery on orders over US$500, fully insured until it is signed for. Duties and taxes are shown before you pay, and we send photos or a video of your actual piece before it leaves the workshop.",
    href: "/policies/shipping",
    cta: "Delivery and duties",
    photo: editorial.ringBox,
    film: films.necklaceTouch,
  },
  {
    id: "returns",
    title: "30-day returns",
    detail:
      "If it is not quite right, return it within 30 days for a refund or an exchange. Bespoke pieces, and pieces changed at your request, are made just for you and cannot be returned.",
    href: "/policies/returns-and-refunds",
    cta: "Returns and refunds",
    photo: editorial.weddingHands,
  },
  {
    id: "warranty",
    title: "Lifetime warranty",
    detail:
      "A lifetime manufacturing warranty, one free resize within 30 days, and complimentary cleaning and inspections for life.",
    href: "/policies/warranty-and-care",
    cta: "Warranty and care",
    photo: editorial.craftBench,
  },
];

const categoryTiles: { href: string; label: string; photo: EditorialPhoto }[] =
  [
    {
      href: "/shop/engagement-rings",
      label: "Engagement rings",
      photo: editorial.ringOnHand,
    },
    {
      href: "/shop/wedding-bands",
      label: "Wedding bands",
      photo: editorial.weddingHands,
    },
    {
      href: "/shop/earrings",
      label: "Earrings",
      photo: editorial.heroEarrings,
    },
    {
      href: "/shop/necklaces",
      label: "Necklaces",
      photo: editorial.heroNecklace,
    },
    {
      href: "/shop/bracelets",
      label: "Bracelets",
      photo: editorial.braceletWrist,
    },
  ];

const studioRings = [
  "/rings/halo-white-oval.webp",
  "/rings/solitaire-yellow-round.webp",
  "/rings/three-stone-rose-pear.webp",
];
const studioAlts = [
  "Halo ring with an oval diamond in white gold",
  "Solitaire ring with a round diamond in yellow gold",
  "Three-stone ring with a pear diamond in rose gold",
];

const looks: {
  film: ModelFilm;
  poster: EditorialPhoto;
  title: string;
  cta: string;
  href: string;
}[] = [
  {
    film: films.modelPose,
    poster: editorial.earringSide,
    title: "Light at every turn",
    cta: "Shop earrings",
    href: "/shop/earrings",
  },
  {
    film: films.eveningPose,
    poster: editorial.diamondNecklaceModel,
    title: "Evening, unhurried",
    cta: "Shop necklaces",
    href: "/shop/necklaces",
  },
  {
    film: films.necklaceTouch,
    poster: editorial.neckAndRing,
    title: "Close to the heart",
    cta: "Shop pendants",
    href: "/shop/necklaces",
  },
  {
    film: films.bridalHands,
    poster: editorial.weddingHands,
    title: "The day itself",
    cta: "Shop engagement rings",
    href: "/shop/engagement-rings",
  },
];

const edit: { title: string; href: string; photo: EditorialPhoto }[] = [
  { title: "Ready to ship", href: "/shop?ready=1", photo: editorial.ringBox },
  {
    title: "Under US$1,000",
    href: "/shop?max=1000",
    photo: editorial.diamondEarrings,
  },
  {
    title: "Tennis & riviera",
    href: "/collections/riviera",
    photo: editorial.tennisLayers,
  },
  {
    title: "Coloured gemstones",
    href: "/collections/celeste",
    photo: editorial.emeraldSet,
  },
  {
    title: "For him",
    href: "/shop/wedding-bands",
    photo: editorial.weddingHands,
  },
];

const comparison: [string, string, string][] = [
  [
    "What it is",
    "Pure carbon crystal, grown in a laboratory over weeks",
    "Pure carbon crystal, formed in the earth over a billion years",
  ],
  [
    "Look and hardness",
    "Identical: 10 on the Mohs scale, the same fire and sparkle",
    "Identical: 10 on the Mohs scale, the same fire and sparkle",
  ],
  ["Certification", "Complimentary certificate", "Complimentary certificate"],
  [
    "Price",
    "Usually a fraction of a natural diamond of the same size",
    "Higher, reflecting rarity",
  ],
  [
    "Best for",
    "A larger or finer stone for the budget",
    "Heritage, rarity and tradition",
  ],
];

const popular: [string, string][] = [
  ["Oval engagement rings", "/shop/engagement-rings?shape=oval"],
  ["Emerald cut engagement rings", "/shop/engagement-rings?shape=emerald"],
  ["Halo engagement rings", "/collections/luna"],
  ["Solitaire engagement rings", "/collections/aurora"],
  ["Diamond tennis bracelets", "/collections/riviera"],
  ["Diamond stud earrings", "/shop/earrings"],
  ["Eternity rings", "/collections/eternity"],
  ["Sapphire rings", "/shop?gem=blue-sapphire"],
  ["Emerald jewellery", "/shop?gem=emerald"],
  ["Natural diamond rings", "/shop?stone=natural-diamond"],
  ["Lab-grown diamond necklaces", "/shop/necklaces?stone=lab-diamond"],
  ["Men's wedding bands", "/shop/wedding-bands"],
];

export default function Home() {
  const signature = onePerDesign(products.filter((p) => p.bestseller)).slice(
    0,
    8,
  );
  const homeFaqs = faqs.slice(0, 6);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      {/* Hero: a 30-second film of models wearing the jewellery */}
      <section className="relative h-[calc(100svh-6.25rem)] min-h-[560px] overflow-hidden bg-ink text-white lg:h-[calc(100svh-8.5rem)] lg:min-h-[640px]">
        <div className="absolute inset-0 grid lg:grid-cols-3">
          {heroPosters.map((poster, i) => (
            <div
              key={poster.id}
              className={`relative overflow-hidden ${i === 1 ? "" : "hidden lg:block"}`}
            >
              <Photo
                id={poster.id}
                alt=""
                priority={i === 1}
                sizes="(min-width: 1024px) 34vw, 100vw"
              />
              <HeroReel
                clips={heroReel}
                seconds={HERO_SECONDS}
                offset={i * 2}
                label="Aurevane film"
              />
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(12,10,10,0.6),rgba(12,10,10,0)_45%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-14 text-center lg:pb-20">
          <h1 className="font-display text-[2.1rem] uppercase leading-[1.08] tracking-[0.14em] sm:text-5xl xl:text-[4rem]">
            Handcrafted
          </h1>
          <p className="mt-4 text-[0.7rem] uppercase tracking-[0.34em] text-white/85">
            Fine jewellery by Aurevane
          </p>
        </div>
      </section>

      {/* Our promises, each said once, with a photo or film */}
      <PromiseStrip items={promises} />

      {/* Shop by category */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 lg:px-10 lg:py-28">
        <h2 className="text-center font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]">
          Shop by category
        </h2>
        <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
          {categoryTiles.map((c, i) => (
            <li
              key={c.href}
              className={i === 4 ? "col-span-2 sm:col-span-1" : ""}
            >
              <Link href={c.href} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
                  <Photo
                    id={c.photo.id}
                    alt={c.photo.alt}
                    sizes="(min-width: 1024px) 20vw, 50vw"
                    className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                  />
                </span>
                <span className="mt-4 block text-center text-[0.72rem] uppercase tracking-[0.22em]">
                  {c.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Design studio */}
      <section className="grid bg-champagne lg:grid-cols-[1.15fr_1fr]">
        <div className="relative grid aspect-[4/3] grid-cols-3 items-center gap-2 overflow-hidden px-6 lg:aspect-auto lg:min-h-[620px] lg:px-14">
          {studioRings.map((src, i) => (
            // biome-ignore lint/performance/noImgElement: our own static renders
            <img
              key={src}
              src={asset(src)}
              alt={studioAlts[i]}
              loading="lazy"
              className={`w-full object-contain mix-blend-multiply ${i === 1 ? "scale-110" : ""}`}
            />
          ))}
        </div>
        <div className="flex flex-col justify-center px-6 py-16 text-center lg:px-20 lg:text-left xl:px-24">
          <p className="eyebrow">Design studio</p>
          <h2 className="mt-5 font-display text-4xl leading-tight lg:text-[3rem]">
            Design a ring that feels like you.
          </h2>
          <p className="mx-auto mt-5 max-w-md leading-relaxed text-muted lg:mx-0">
            Choose a setting, a diamond shape and your metal, lab-grown or
            natural. A jeweller confirms every detail with you by video before
            we begin.
          </p>
          <div className="mt-9 flex flex-col items-center gap-5 sm:flex-row lg:items-start">
            <Link href="/customise" className="btn btn-primary">
              Start designing
            </Link>
            <Link href="/bespoke" className="link-cta">
              Fully bespoke
            </Link>
          </div>
        </div>
      </section>

      {/* Browse by shape */}
      <section className="py-20 lg:py-28">
        <h2 className="text-center font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]">
          Browse by shape
        </h2>
        <ul className="mx-auto mt-12 grid max-w-6xl grid-cols-5 gap-x-2 gap-y-8 px-4 lg:grid-cols-10">
          {shapes.map((s) => (
            <li key={s.id}>
              <Link
                href={`/shop/engagement-rings?shape=${s.id}`}
                className="group flex flex-col items-center gap-3 text-[0.66rem] uppercase tracking-[0.16em] text-muted hover:text-ink"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-champagne transition-colors group-hover:bg-sand lg:h-[5.5rem] lg:w-[5.5rem]">
                  <ShapeIcon
                    shape={s.id}
                    alt={`${s.label} diamond`}
                    className="h-12 w-12 transition-transform duration-500 group-hover:scale-110 lg:h-16 lg:w-16"
                  />
                </span>
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Worn by you: campaign films */}
      <section className="bg-ink py-20 text-white lg:py-28">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-10">
          <div className="text-center">
            <p className="text-[0.68rem] uppercase tracking-[0.3em] text-white/60">
              Worn by you
            </p>
            <h2 className="mt-4 font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]">
              Made to be lived in
            </h2>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {looks.map((l) => (
              <li key={l.film.id}>
                <Link href={l.href} className="group block">
                  <span className="relative block aspect-[9/16] overflow-hidden bg-[#1c1918]">
                    <Photo
                      id={l.poster.id}
                      alt=""
                      sizes="(min-width: 1024px) 25vw, 50vw"
                    />
                    <ModelVideo film={l.film} />
                  </span>
                  <span className="mt-4 block font-display text-xl">
                    {l.title}
                  </span>
                  <span className="mt-1 block text-[0.68rem] uppercase tracking-[0.22em] text-white/70 group-hover:text-white">
                    {l.cta}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Collections */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 lg:px-10 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]">
            Collections
          </h2>
          <Link href="/collections" className="link-cta">
            All collections
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4 lg:gap-x-5">
          {collectionList.map((c) => (
            <li key={c.slug}>
              <Link href={`/collections/${c.slug}`} className="group block">
                <span className="relative block aspect-square overflow-hidden bg-champagne">
                  {c.products[0] && (
                    <ProductImage
                      product={c.products[0]}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                    />
                  )}
                </span>
                <span className="mt-4 block font-display text-2xl">
                  {c.name}
                </span>
                <span className="mt-1 block text-sm text-muted first-letter:uppercase">
                  {c.meaning}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* The edit */}
      <section className="border-y border-line bg-champagne/60">
        <div className="mx-auto max-w-[1440px] px-4 py-20 lg:px-10 lg:py-24">
          <h2 className="text-center font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]">
            The Aurevane edit
          </h2>
          <ul className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
            {edit.map((e) => (
              <li key={e.title}>
                <Link href={e.href} className="group block">
                  <span className="relative block aspect-square overflow-hidden bg-white">
                    <Photo
                      id={e.photo.id}
                      alt={e.photo.alt}
                      sizes="(min-width: 1024px) 20vw, 50vw"
                      className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="mt-4 block text-center text-[0.72rem] uppercase tracking-[0.22em]">
                    {e.title}
                  </span>
                  <span className="mt-1 block text-center text-[0.66rem] uppercase tracking-[0.2em] text-muted underline-offset-4 group-hover:underline">
                    Shop now
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Best sellers */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 lg:px-10 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]">
            Most loved
          </h2>
          <Link href="/shop" className="link-cta">
            Shop all
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-12 lg:grid-cols-4 lg:gap-x-5">
          {signature.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Appointment and film */}
      <section className="grid lg:grid-cols-2">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[560px]">
          <Photo
            id={editorial.faceJewels.id}
            alt={editorial.faceJewels.alt}
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
        <div className="flex flex-col justify-center bg-maroon-deep px-6 py-16 text-center text-white lg:px-20 xl:px-24">
          <p className="text-[0.68rem] uppercase tracking-[0.3em] text-white/60">
            Private appointments
          </p>
          <h2 className="mt-5 font-display text-4xl leading-tight lg:text-[3rem]">
            A jeweller, wherever you are.
          </h2>
          <p className="mx-auto mt-5 max-w-md leading-relaxed text-white/75">
            See stones and settings live on a video call with one of our
            jewellers, at a time that suits you. No charge, no obligation.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <Link href="/contact#appointment" className="btn btn-light">
              Book a video appointment
            </Link>
            <WatchFilm src={asset("/film/film.mp4")} className="text-white" />
          </div>
        </div>
      </section>

      {/* Lab-grown and natural, explained */}
      <section className="mx-auto max-w-5xl px-6 py-20 lg:py-28">
        <div className="text-center">
          <p className="eyebrow">Our diamonds</p>
          <h2 className="mt-4 font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]">
            Lab-grown or natural?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-muted">
            Both are real diamonds: the same crystal, the same hardness and the
            same fire. The difference is where they were formed, and the price.
            We offer both, always clearly described, so the choice is yours.
          </p>
        </div>
        <div className="mt-12 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink">
                <th className="py-4 pr-4 font-normal" />
                <th className="py-4 pr-4 font-display text-xl font-normal">
                  Lab-grown diamond
                </th>
                <th className="py-4 font-display text-xl font-normal">
                  Natural diamond
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([k, lab, nat]) => (
                <tr key={k} className="border-b border-line align-top">
                  <th className="label-caps py-4 pr-4 font-normal text-muted">
                    {k}
                  </th>
                  <td className="py-4 pr-4 leading-relaxed">{lab}</td>
                  <td className="py-4 leading-relaxed">{nat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-6">
          <Link href="/shop?stone=lab-diamond" className="link-cta">
            Shop lab-grown
          </Link>
          <Link href="/shop?stone=natural-diamond" className="link-cta">
            Shop natural
          </Link>
          <Link href="/guide" className="link-cta">
            Diamond guide
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-champagne/40">
        <div className="mx-auto max-w-3xl px-6 py-20 lg:py-24">
          <h2 className="text-center font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]">
            Questions, answered
          </h2>
          <FaqList items={homeFaqs} />
          <div className="mt-8 text-center">
            <Link href="/guide#faq" className="link-cta">
              More answers
            </Link>
          </div>
        </div>
      </section>

      {/* Popular searches */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-10">
        <h2 className="eyebrow">Popular searches</h2>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
          {popular.map(([label, href]) => (
            <li key={label}>
              <Link href={href} className="hover:text-ink hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
