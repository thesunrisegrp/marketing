import Link from "next/link";
import { HeroVideo } from "@/components/HeroVideo";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { ShapeIcon } from "@/components/ShapeIcon";
import { products, shapes } from "@/lib/catalog";
import { faqs } from "@/lib/faq";
import { type EditorialPhoto, editorial } from "@/lib/photos";

const categoryTiles: { href: string; label: string; photo: EditorialPhoto }[] =
  [
    {
      href: "/shop/engagement-rings",
      label: "Engagement rings",
      photo: editorial.ringOnHand,
    },
    {
      href: "/shop/necklaces",
      label: "Necklaces",
      photo: editorial.heroNecklace,
    },
    {
      href: "/shop/earrings",
      label: "Earrings",
      photo: editorial.heroEarrings,
    },
    {
      href: "/shop/bracelets",
      label: "Bracelets",
      photo: editorial.braceletWrist,
    },
    { href: "/shop/rings", label: "Rings", photo: editorial.ringOnHand2 },
    {
      href: "/shop/wedding-bands",
      label: "Wedding bands",
      photo: editorial.weddingHands,
    },
  ];

const services = [
  {
    title: "Complimentary delivery",
    text: "Fully insured, signed-for delivery to the United States, United Kingdom, Canada, Australia, the UAE, Italy and India.",
    href: "/policies/shipping",
  },
  {
    title: "Private video appointments",
    text: "Time with a jeweller, wherever you are: we show you stones and designs live, by video call.",
    href: "/contact#appointment",
  },
  {
    title: "Presentation box",
    text: "Every piece arrives in our signature presentation box, ready to give, with its certificate where applicable.",
    href: "/policies/shipping",
  },
  {
    title: "Lifetime care",
    text: "Complimentary cleaning and inspection for life, a lifetime warranty, and one free resize within 30 days.",
    href: "/policies/warranty-and-care",
  },
];

/** Campaign film (Pexels licence, free for commercial use; credited on /credits). */
const heroFilm =
  "https://videos.pexels.com/video-files/31291145/13361148_1440_2560_60fps.mp4";

export default function Home() {
  const signature = products
    .filter((p) => p.bestseller && p.stoneType === "lab-diamond")
    .slice(0, 4);
  const natural = products
    .filter((p) => p.stoneType === "natural-diamond" && p.isNew)
    .slice(0, 4);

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

      {/* Hero: campaign film with the message on a white panel */}
      <section className="grid lg:min-h-[calc(100svh-9rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="order-2 flex flex-col justify-center px-6 py-14 text-center lg:order-1 lg:px-16 lg:py-0 lg:text-left xl:px-24">
          <p className="eyebrow animate-fade-up">Aurevane · Fine jewellery</p>
          <h1 className="animate-fade-up mt-6 font-display text-[2.6rem] leading-[1.08] sm:text-5xl xl:text-[4.25rem]">
            The first light,
            <br />
            held forever.
          </h1>
          <p className="animate-fade-up mx-auto mt-7 max-w-md text-[0.98rem] leading-relaxed text-muted lg:mx-0">
            Diamonds and precious gemstones, set by hand by a family of
            jewellers, for the moments that become your story.
          </p>
          <div className="animate-fade-up mt-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-center lg:justify-start">
            <Link href="/shop" className="btn btn-primary">
              Discover the collection
            </Link>
            <Link href="/shop/engagement-rings" className="link-cta">
              Engagement rings
            </Link>
          </div>
        </div>
        <div className="relative order-1 aspect-[4/5] bg-champagne sm:aspect-[16/11] lg:order-2 lg:aspect-auto">
          <HeroVideo
            src={heroFilm}
            poster={editorial.heroMain}
            label="Aurevane campaign film: diamond jewellery worn in soft light"
            position="center 35%"
          />
        </div>
      </section>

      {/* House statement */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center lg:py-32">
        <p className="eyebrow">The house</p>
        <p className="mt-8 font-display text-[1.7rem] leading-[1.45] sm:text-[2.1rem]">
          Aurevane takes its name from the dawn: the moment light returns and
          everything begins again. For three generations our family has shaped
          that light into jewels, by hand, one stone at a time, to be worn every
          day and treasured for a lifetime.
        </p>
        <Link href="/about" className="link-cta mt-10">
          About us
        </Link>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-[1440px] px-4 pb-24 lg:px-10 lg:pb-32">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="font-display text-3xl lg:text-[2.6rem]">
            Shop by category
          </h2>
          <Link href="/shop" className="link-cta hidden sm:inline-flex">
            View all
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
          {categoryTiles.map((c) => (
            <li key={c.href}>
              <Link href={c.href} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
                  <Photo
                    id={c.photo.id}
                    alt={c.photo.alt}
                    sizes="(min-width: 1024px) 30vw, 50vw"
                    className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                  />
                </span>
                <span className="mt-4 block text-center text-[0.74rem] uppercase tracking-[0.22em]">
                  {c.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Engagement split */}
      <section className="grid bg-champagne lg:grid-cols-2">
        <div className="relative aspect-[4/5] lg:aspect-auto lg:min-h-[760px]">
          <Photo
            id={editorial.heroRing.id}
            alt={editorial.heroRing.alt}
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
        <div className="flex flex-col justify-center px-6 py-16 text-center lg:px-20 xl:px-28">
          <p className="eyebrow">Engagement</p>
          <h2 className="mt-6 font-display text-4xl leading-tight lg:text-[3.1rem]">
            The promise,
            <br />
            in its purest form.
          </h2>
          <p className="mx-auto mt-6 max-w-md leading-relaxed text-muted">
            Exceptional diamonds, lab-grown or natural, raised on settings
            shaped by hand. Each ring is made for one hand only, and made to
            outlast every one of our promises.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <Link href="/shop/engagement-rings" className="btn btn-primary">
              Discover engagement rings
            </Link>
            <Link href="/customise" className="link-cta">
              Make it yours
            </Link>
          </div>
        </div>
      </section>

      {/* By shape */}
      <section className="border-b border-line py-20 lg:py-24">
        <div className="text-center">
          <p className="eyebrow">Engagement rings</p>
          <h2 className="mt-4 font-display text-3xl lg:text-[2.6rem]">
            Find your shape
          </h2>
        </div>
        <ul className="mx-auto mt-12 grid max-w-6xl grid-cols-5 gap-y-8 px-4 lg:grid-cols-10">
          {shapes.map((s) => (
            <li key={s.id}>
              <Link
                href={`/shop/engagement-rings?shape=${s.id}`}
                className="swatch-tile text-[0.7rem] uppercase tracking-[0.16em]"
              >
                <ShapeIcon
                  shape={s.id}
                  alt={`${s.label} diamond`}
                  className="h-14 w-14 lg:h-20 lg:w-20"
                />
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Signature pieces */}
      <section className="mx-auto max-w-[1440px] px-4 py-24 lg:px-10 lg:py-32">
        <div className="text-center">
          <p className="eyebrow">Signature pieces</p>
          <h2 className="mt-4 font-display text-3xl lg:text-[2.6rem]">
            Lab-grown diamonds
          </h2>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
          {signature.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link href="/shop?stone=lab-diamond" className="btn btn-outline">
            View all lab-grown diamonds
          </Link>
        </div>
      </section>

      {/* Lab-grown and natural */}
      <section className="grid lg:grid-cols-2">
        <div className="order-2 flex flex-col justify-center px-6 py-16 text-center lg:order-1 lg:px-20 xl:px-28">
          <p className="eyebrow">Our diamonds</p>
          <h2 className="mt-6 font-display text-4xl leading-tight lg:text-[3.1rem]">
            Two origins,
            <br />
            one brilliance.
          </h2>
          <p className="mx-auto mt-6 max-w-md leading-relaxed text-muted">
            A natural diamond carries a billion years within it. A lab-grown
            diamond is the same crystal, created with modern artistry. We offer
            both, chosen by the same exacting eye and always clearly described,
            so the choice is yours alone.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <Link href="/shop?stone=lab-diamond" className="link-cta">
              Lab-grown diamonds
            </Link>
            <Link href="/shop?stone=natural-diamond" className="link-cta">
              Natural diamonds
            </Link>
            <Link href="/guide" className="link-cta">
              Diamond guide
            </Link>
          </div>
        </div>
        <div className="relative order-1 aspect-[4/5] bg-champagne lg:order-2 lg:aspect-auto lg:min-h-[760px]">
          <Photo
            id={editorial.neckAndRing.id}
            alt={editorial.neckAndRing.alt}
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
      </section>

      {/* Natural diamonds */}
      <section className="mx-auto max-w-[1440px] px-4 py-24 lg:px-10 lg:py-32">
        <div className="text-center">
          <p className="eyebrow">New in</p>
          <h2 className="mt-4 font-display text-3xl lg:text-[2.6rem]">
            Natural diamonds
          </h2>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
          {natural.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link href="/shop?stone=natural-diamond" className="btn btn-outline">
            View all natural diamonds
          </Link>
        </div>
      </section>

      {/* Craft */}
      <section className="bg-maroon-deep text-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[680px]">
            <Photo
              id={editorial.craftBench.id}
              alt={editorial.craftBench.alt}
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div className="flex flex-col justify-center px-6 py-16 text-center lg:px-20 xl:px-28">
            <p className="text-[0.68rem] uppercase tracking-[0.24em] text-white/70">
              Savoir-faire
            </p>
            <h2 className="mt-6 font-display text-4xl leading-tight lg:text-[3.1rem]">
              Three generations
              <br />
              at the bench.
            </h2>
            <p className="mx-auto mt-6 max-w-md leading-relaxed text-white/75">
              The patience of our grandfathers lives in every claw and every
              polished edge. And for a jewel that exists only once, our bespoke
              commissions begin with a conversation and end with an heirloom.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
              <Link href="/bespoke" className="btn btn-ghost-light">
                Bespoke commissions
              </Link>
              <Link href="/about" className="link-cta">
                Our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Aurevane Light */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center lg:py-32">
        <p className="eyebrow">Aurevane Light</p>
        <p className="mt-8 font-display text-[1.7rem] leading-[1.45] sm:text-[2.1rem]">
          Every jewel we make carries a promise beyond its owner: a share of its
          light returns to the children and families who need it most.
        </p>
        <Link href="/responsibility" className="link-cta mt-10">
          Our commitment
        </Link>
      </section>

      {/* Campaign pair */}
      <section className="mx-auto grid max-w-[1440px] gap-4 px-4 py-24 sm:grid-cols-2 lg:gap-8 lg:px-10 lg:py-32">
        {[
          {
            photo: editorial.diamondNecklaceModel,
            title: "Necklaces",
            href: "/shop/necklaces",
          },
          {
            photo: editorial.heroEarrings,
            title: "Earrings",
            href: "/shop/earrings",
          },
        ].map((b) => (
          <Link key={b.href} href={b.href} className="group block">
            <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
              <Photo
                id={b.photo.id}
                alt={b.photo.alt}
                sizes="(min-width: 640px) 50vw, 100vw"
                className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
              />
            </span>
            <span className="mt-6 block text-center">
              <span className="block font-display text-3xl">{b.title}</span>
              <span className="link-cta mt-4">Discover</span>
            </span>
          </Link>
        ))}
      </section>

      {/* Services */}
      <section className="border-t border-line">
        <ul className="mx-auto grid max-w-[1440px] gap-12 px-6 py-20 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {services.map((s) => (
            <li key={s.title} className="text-center">
              <p className="font-display text-xl">{s.title}</p>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted">
                {s.text}
              </p>
              <Link href={s.href} className="link-cta mt-5">
                Learn more
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
