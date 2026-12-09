import {
  ArrowRight,
  Award,
  Gem,
  Globe2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { HeroCarousel, type Slide } from "@/components/HeroCarousel";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { ProductRail } from "@/components/ProductRail";
import { ShapeIcon } from "@/components/ShapeIcon";
import { categories, collectionList, products, shapes } from "@/lib/catalog";
import { faqs } from "@/lib/faq";
import { designPhotos, editorial } from "@/lib/photos";
import { mission } from "@/lib/site";

const slides: Slide[] = [
  {
    photo: editorial.heroNecklace,
    eyebrow: "Third-generation jewellers",
    title: "Handcrafted brilliance, made to be yours.",
    text: "Lab-grown and natural diamonds and gemstones, set by hand in gold, silver and platinum. Delivered insured to the USA, UK, Australia, the UAE and Italy.",
    cta: { href: "/shop", label: "Shop the collection" },
    cta2: { href: "/ring-builder", label: "Design your ring" },
    position: "center 30%",
  },
  {
    photo: editorial.heroRing,
    eyebrow: "Engagement",
    title: "The ring, exactly as you imagine it.",
    text: "Choose a setting, a diamond shape from ten cuts, lab-grown or natural, and your metal. We make it by hand in about three weeks.",
    cta: { href: "/ring-builder", label: "Start with a setting" },
    cta2: { href: "/shop/engagement-rings", label: "Shop ready designs" },
  },
  {
    photo: editorial.heroEarrings,
    eyebrow: "Everyday fine jewellery",
    title: "Diamonds for every day, not just one day.",
    text: "Studs, hoops and drops in 10KT to 18KT gold, from our workshop to your door.",
    cta: { href: "/shop/earrings", label: "Shop earrings" },
    cta2: { href: "/shop/necklaces", label: "Shop necklaces" },
    position: "center 35%",
  },
];

const trust = [
  {
    icon: Truck,
    title: "Free insured shipping",
    text: "On orders over US$500",
  },
  { icon: RotateCcw, title: "30-day returns", text: "On unworn pieces" },
  { icon: ShieldCheck, title: "Lifetime warranty", text: "On craftsmanship" },
  { icon: Award, title: "Grading reports", text: "For centre diamonds" },
];

const categoryPhoto = (id: string) =>
  designPhotos.find((d) => d.category === id) ?? designPhotos[0];

const spotlight = ["udaya", "chandni", "padmini"];

export default function Home() {
  const bestsellers = products
    .filter((p) => p.bestseller && p.stoneType.startsWith("lab"))
    .slice(0, 12);
  const newIn = products
    .filter((p) => p.isNew && !p.stoneType.startsWith("lab"))
    .slice(0, 12);
  const cols = collectionList.filter((c) => spotlight.includes(c.slug));
  const looks = [
    editorial.ringOnHand,
    editorial.hoopsEar,
    editorial.braceletWrist,
    editorial.butterfly,
    editorial.emeraldSet,
    editorial.ringOnHand2,
  ];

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

      <HeroCarousel slides={slides} />

      {/* Trust bar */}
      <section className="bg-ruby-gradient text-white">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-y-5 px-4 py-6 lg:grid-cols-4 lg:px-8">
          {trust.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3">
              <Icon className="h-6 w-6 shrink-0 text-gold-light" aria-hidden />
              <span>
                <span className="block text-sm font-medium">{title}</span>
                <span className="block text-xs text-white/70">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Shop by category */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">
        <div className="text-center">
          <p className="eyebrow">Shop by category</p>
          <h2 className="mt-3 font-display text-4xl text-maroon-deep lg:text-5xl">
            Find your forever piece
          </h2>
        </div>
        <ul className="mt-10 grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-6 lg:gap-x-8">
          {categories.map((c) => {
            const ph = categoryPhoto(c.id);
            return (
              <li key={c.id}>
                <Link
                  href={`/shop/${c.id}`}
                  className="group flex flex-col items-center text-center"
                >
                  <span className="relative block aspect-square w-full overflow-hidden rounded-full bg-champagne ring-1 ring-gold-light/60 transition group-hover:ring-4 group-hover:ring-maroon/25">
                    <Photo
                      id={ph.id}
                      alt={ph.alt}
                      sizes="(min-width: 1024px) 180px, 30vw"
                      className="transition-transform duration-700 group-hover:scale-110"
                    />
                  </span>
                  <span className="mt-3 text-sm font-medium tracking-wide group-hover:text-maroon">
                    {c.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Bestsellers rail */}
      <section className="bg-champagne py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Most loved</p>
              <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
                Bestsellers
              </h2>
            </div>
            <Link
              href="/shop"
              className="hidden items-center gap-2 text-sm font-medium text-maroon hover:underline sm:flex"
            >
              Shop all <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <ProductRail products={bestsellers} label="Bestsellers" />
        </div>
      </section>

      {/* Shop by shape */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">Shop diamonds by shape</p>
            <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
              Ten cuts, one you
            </h2>
          </div>
          <p className="max-w-md text-muted">
            Every engagement setting can be made with any of these centre-stone
            shapes, lab-grown or natural.
          </p>
        </div>
        <ul className="scrollbar-none -mx-4 mt-10 flex gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-10 lg:px-0">
          {shapes.map((s) => (
            <li key={s.id} className="shrink-0">
              <Link
                href={`/shop/engagement-rings?shape=${s.id}`}
                className="flex w-24 flex-col items-center gap-2 rounded-2xl border border-line bg-white px-2 py-5 text-sm transition hover:-translate-y-1 hover:border-maroon hover:text-maroon hover:shadow-lg lg:w-auto"
              >
                <ShapeIcon shape={s.id} className="h-10 w-10 text-gold" />
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Lab vs natural split */}
      <section className="mx-auto grid max-w-7xl gap-4 px-4 lg:grid-cols-2 lg:px-8">
        {[
          {
            photo: editorial.labDiamond,
            eyebrow: "Lab-grown diamonds",
            title: "Same sparkle. Smarter value.",
            text: "Physically and chemically diamond, grown above ground, typically a fraction of the price of a mined stone.",
            href: "/shop?stone=lab-diamond",
            cta: "Shop lab-grown",
          },
          {
            photo: editorial.emeraldCut,
            eyebrow: "Natural diamonds",
            title: "Formed over a billion years.",
            text: "Earth-mined diamonds, chosen one by one for their light, and sourced in line with the Kimberley Process.",
            href: "/shop?stone=natural-diamond",
            cta: "Shop natural",
          },
        ].map((b) => (
          <Link
            key={b.title}
            href={b.href}
            className="group relative flex min-h-[440px] items-end overflow-hidden rounded-[2rem] bg-maroon-deep p-8 text-white lg:min-h-[560px] lg:p-12"
          >
            <Photo
              id={b.photo.id}
              alt={b.photo.alt}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="transition-transform duration-[1200ms] group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-[#3a0616]/90 via-[#3a0616]/30 to-transparent" />
            <span className="relative max-w-sm">
              <span className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-gold-light">
                {b.eyebrow}
              </span>
              <span className="mt-3 block font-display text-4xl leading-tight lg:text-5xl">
                {b.title}
              </span>
              <span className="mt-3 block text-white/85">{b.text}</span>
              <span className="btn btn-light mt-6">{b.cta}</span>
            </span>
          </Link>
        ))}
      </section>

      {/* Ring builder */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">
        <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-blush lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[520px]">
            <Photo
              id={editorial.ringOnHand2.id}
              alt={editorial.ringOnHand2.alt}
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div className="px-6 pb-10 lg:px-4 lg:py-12 lg:pr-14">
            <p className="eyebrow">Design your own engagement ring</p>
            <h2 className="mt-3 font-display text-4xl leading-tight text-maroon-deep lg:text-5xl">
              Three steps to the one.
            </h2>
            <ol className="mt-8 space-y-5">
              {[
                [
                  "Choose a setting",
                  "Solitaire, halo, pavé, three-stone and more.",
                ],
                [
                  "Choose your diamond",
                  "Lab-grown or natural, ten shapes, 0.5 to 3 carats.",
                ],
                [
                  "Choose your metal",
                  "10KT, 14KT or 18KT gold in four colours, or platinum.",
                ],
              ].map(([t, d], n) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-maroon font-display text-lg text-white">
                    {n + 1}
                  </span>
                  <span>
                    <span className="block font-medium">{t}</span>
                    <span className="block text-sm text-muted">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/ring-builder" className="btn btn-primary">
                Start designing <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/bespoke" className="btn btn-outline">
                Fully bespoke
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className="bg-ruby-gradient py-16 text-white lg:py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-gold-light">
                Signature collections
              </p>
              <h2 className="mt-3 font-display text-4xl lg:text-5xl">
                Named for the things we love
              </h2>
            </div>
            <Link
              href="/collections"
              className="flex items-center gap-2 text-sm font-medium text-gold-light hover:underline"
            >
              All 50 collections <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {cols.map((c) => (
              <Link
                key={c.slug}
                href={`/collections/${c.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-maroon-deep"
              >
                <Photo
                  id={c.products[0].photo}
                  alt={c.products[0].alt}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="transition-transform duration-[1200ms] group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-6">
                  <span className="block font-display text-4xl">{c.name}</span>
                  <span className="mt-1 block text-sm text-white/80 first-letter:uppercase">
                    {c.meaning}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Just landed</p>
            <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
              New in natural diamonds &amp; gems
            </h2>
          </div>
          <Link
            href="/shop?sort=new"
            className="hidden items-center gap-2 text-sm font-medium text-maroon hover:underline sm:flex"
          >
            Shop new <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <ProductRail products={newIn} label="New arrivals" />
      </section>

      {/* Heritage */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div className="grid grid-cols-2 gap-4">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem]">
            <Photo
              id={editorial.craftBench.id}
              alt={editorial.craftBench.alt}
              sizes="(min-width: 1024px) 25vw, 50vw"
            />
          </div>
          <div className="relative mt-12 aspect-[3/4] overflow-hidden rounded-[1.5rem]">
            <Photo
              id={editorial.craftEmerald.id}
              alt={editorial.craftEmerald.alt}
              sizes="(min-width: 1024px) 25vw, 50vw"
            />
          </div>
        </div>
        <div>
          <p className="eyebrow">Our heritage</p>
          <h2 className="mt-3 font-display text-4xl leading-tight text-maroon-deep lg:text-5xl">
            Three generations at the jeweller&apos;s bench.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-muted">{mission}</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-3">
            {[
              {
                icon: Gem,
                t: "Hand-set",
                d: "Every stone set and checked by hand.",
              },
              {
                icon: Sparkles,
                t: "Honest",
                d: "Lab-grown or natural, always labelled.",
              },
              {
                icon: Globe2,
                t: "Worldwide",
                d: "Insured delivery to five markets.",
              },
            ].map(({ icon: Icon, t, d }) => (
              <li key={t}>
                <Icon className="h-6 w-6 text-gold" aria-hidden />
                <p className="mt-2 font-medium">{t}</p>
                <p className="text-sm text-muted">{d}</p>
              </li>
            ))}
          </ul>
          <Link href="/about" className="btn btn-outline mt-9">
            Our story
          </Link>
        </div>
      </section>

      {/* Shop the look */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">
        <div className="text-center">
          <p className="eyebrow">Worn &amp; loved</p>
          <h2 className="mt-3 font-display text-4xl text-maroon-deep lg:text-5xl">
            Styled by you
          </h2>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {looks.map((l) => (
            <li
              key={l.id}
              className="relative aspect-square overflow-hidden rounded-2xl bg-champagne"
            >
              <Photo
                id={l.id}
                alt={l.alt}
                sizes="(min-width: 1024px) 16vw, 50vw"
                className="transition-transform duration-700 hover:scale-110"
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Trade */}
      <section className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-white lg:p-14">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 lg:block">
            <Photo
              id={editorial.emeraldSet.id}
              alt={editorial.emeraldSet.alt}
              sizes="50vw"
              className="opacity-70"
            />
            <span className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent" />
          </div>
          <div className="relative max-w-xl">
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-gold-light">
              For retailers &amp; designers
            </p>
            <h2 className="mt-3 font-display text-4xl leading-tight lg:text-5xl">
              Trade with Sunrise Jewels
            </h2>
            <p className="mt-4 text-white/80">
              Wholesale pricing, private-label manufacturing, CAD to finished
              piece, and export paperwork handled for the USA, UK, Australia,
              the UAE and Italy.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/trade" className="btn btn-gold">
                Open a trade account
              </Link>
              <Link
                href="/contact"
                className="btn border border-white/60 text-white hover:bg-white hover:text-ink"
              >
                Talk to us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 lg:px-8 lg:py-24">
        <div className="text-center">
          <p className="eyebrow">Questions</p>
          <h2 className="mt-2 font-display text-4xl text-maroon-deep">
            Good to know
          </h2>
        </div>
        <div className="mt-8">
          <FaqList items={faqs} />
        </div>
      </section>
    </>
  );
}
