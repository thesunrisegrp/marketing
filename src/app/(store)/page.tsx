import Link from "next/link";
import { CategoryTiles } from "@/components/CategoryTiles";
import { FaqList } from "@/components/FaqList";
import { HomeFilm } from "@/components/HomeFilm";
import { JsonLd } from "@/components/JsonLd";
import { LoopFilm } from "@/components/LoopFilm";
import { OriginCompare } from "@/components/OriginCompare";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { type PromiseItem, PromiseStrip } from "@/components/PromiseStrip";
import { ShapeBrowser } from "@/components/ShapeBrowser";
import {
  byFeatured,
  type CategoryId,
  categories,
  collectionList,
  metalWith,
  type Product,
  productBySlug,
  products,
  type ShapeId,
  type StoneColour,
  shapes,
  type Tone,
} from "@/lib/catalog";
import { faqs } from "@/lib/faq";
import { type Film, films } from "@/lib/films";
import { originGuides } from "@/lib/origin-facts";
import { photos } from "@/lib/photos";
import { gemById } from "@/lib/stones";

const promises: PromiseItem[] = [
  {
    id: "certificate",
    title: "Complimentary certificate",
    detail:
      "Every order comes with a certificate from an independent laboratory, for diamonds and gemstones alike, at no extra cost. It travels with your piece in the presentation box.",
    href: "/guide#certification",
    cta: "How we certify",
    media: { photo: photos.certificate },
  },
  {
    id: "delivery",
    title: "Insured delivery",
    detail:
      "Your piece travels in our presentation box, fully insured until you sign for it, and delivery is complimentary on orders over US$500. Before it leaves the workshop we send you photos or a video of the piece itself.",
    href: "/policies/shipping",
    cta: "Delivery and duties",
    media: { film: films.delivery },
  },
  {
    id: "returns",
    title: "30-day returns",
    detail:
      "If it is not quite right, return it within 30 days for a refund or an exchange. Bespoke pieces, and pieces changed at your request, are made just for you and cannot be returned.",
    href: "/policies/returns-and-refunds",
    cta: "Returns and refunds",
    media: { photo: photos.returns },
  },
  {
    id: "warranty",
    title: "Lifetime warranty",
    detail:
      "Every piece is covered for life against manufacturing defects. If a fault in the metal, the setting or the workmanship ever shows, we repair or replace the piece free of charge.",
    href: "/policies/warranty-and-care",
    cta: "What the warranty covers",
    media: { photo: photos.warranty },
  },
];

/** The piece that stands for each category, in white diamonds and in colour. */
const faces: Record<CategoryId, Record<Tone, string>> = {
  rings: {
    white: "aurora-solitaire-ring",
    colour: "celeste-oval-halo-ring-with-pear-sides",
  },
  earrings: {
    white: "stella-round-studs",
    colour: "celeste-heart-double-halo-studs",
  },
  necklaces: {
    white: "riviera-tennis-necklace",
    colour: "celeste-colour-centre-necklace",
  },
  bracelets: {
    white: "riviera-tennis-bracelet",
    colour: "celeste-colour-line-bracelet",
  },
  pendants: {
    white: "luna-halo-pendant",
    colour: "celeste-colour-bezel-pendant",
  },
};

const piece = (slug: string): Product => {
  const p = productBySlug.get(slug);
  if (!p) throw new Error(`No piece called ${slug}`);
  return p;
};

const inCategory = (id: CategoryId, tone: Tone) =>
  products.filter((p) => p.category === id && p.tone === tone).length;

const inShape = (id: ShapeId, tone: Tone) =>
  products.filter(
    (p) => p.tone === tone && (p.shapes.includes(id) || p.also.includes(id)),
  ).length;

/** The gemstone each shape is photographed in (scripts/render/studio/stones.py). */
const shapeGem: Record<ShapeId, string> = {
  round: "ruby",
  oval: "blue-sapphire",
  emerald: "emerald",
  cushion: "pink-sapphire",
  pear: "aquamarine",
  radiant: "citrine",
  princess: "amethyst",
  marquise: "tanzanite",
  heart: "tourmaline",
  asscher: "blue-topaz",
  trillion: "garnet",
  baguette: "morganite",
};

const looks: { film: Film; title: string; cta: string; href: string }[] = [
  {
    film: films.lookRings,
    title: "Yours, every day",
    cta: "Shop rings",
    href: "/shop/rings",
  },
  {
    film: films.lookEarrings,
    title: "Light at every turn",
    cta: "Shop earrings",
    href: "/shop/earrings",
  },
  {
    film: films.lookNecklaces,
    title: "Close to the heart",
    cta: "Shop necklaces",
    href: "/shop/necklaces",
  },
  {
    film: films.lookBracelets,
    title: "From desk to dinner",
    cta: "Shop bracelets",
    href: "/shop/bracelets",
  },
  {
    film: films.lookPendants,
    title: "One small light",
    cta: "Shop pendants",
    href: "/shop/pendants",
  },
];

const edit: {
  title: string;
  href: string;
  slug: string;
  colour?: StoneColour;
}[] = [
  {
    title: "Ready to ship",
    href: "/shop?ready=1",
    slug: "stella-huggie-hoops",
  },
  {
    title: "Under US$1,000",
    href: "/shop?max=1000",
    slug: "stella-solitaire-pendant",
  },
  {
    title: "Tennis & riviera",
    href: "/collections/riviera",
    slug: "riviera-oval-tennis-bracelet",
  },
  {
    title: "Toi et moi rings",
    href: "/shop/rings?type=two-stone",
    slug: "duetto-oval-and-pear-ring",
  },
  {
    title: "Wedding bands",
    href: "/shop/rings?type=band",
    slug: "round-eternity-band",
  },
  {
    title: "In colour",
    href: "/shop?tone=colour",
    slug: "celeste-colour-bezel-pendant",
    colour: "emerald",
  },
];

const popular: [string, string][] = [
  ["Oval diamond rings", "/shop/rings?tone=white&shape=oval"],
  ["Emerald cut rings", "/shop/rings?shape=emerald"],
  ["Solitaire rings", "/shop/rings?type=solitaire"],
  ["Halo rings", "/shop/rings?type=halo"],
  ["Two-stone rings", "/shop/rings?type=two-stone"],
  ["Eternity bands", "/shop/rings?type=band"],
  ["Diamond studs", "/shop/earrings?type=studs"],
  ["Diamond hoops", "/shop/earrings?type=hoops"],
  ["Tennis necklaces", "/shop/necklaces?type=tennis"],
  ["Tennis bracelets", "/shop/bracelets?type=tennis"],
  ["Pink diamond jewellery", "/shop?gem=pink-diamond"],
  ["Blue sapphire jewellery", "/shop?gem=blue-sapphire"],
  ["Emerald jewellery", "/shop?gem=emerald"],
  ["Ruby jewellery", "/shop?gem=ruby"],
];

const H2 = "font-display text-3xl uppercase tracking-[0.08em] lg:text-[2.4rem]";

export default function Home() {
  const mostLoved = products
    .filter((p) => p.bestseller)
    .sort(byFeatured)
    .slice(0, 8);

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

      {/* One film of a model wearing the jewellery, 44 seconds long. With the
          bars above it, it fills the first screen exactly. */}
      <section className="relative h-[calc(100svh-6.25rem)] min-h-[440px] overflow-hidden bg-ink text-white lg:h-[calc(100svh-181px)] lg:min-h-[480px]">
        <HomeFilm wide={films.homeWide} tall={films.homeTall} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(12,10,10,0.55),rgba(12,10,10,0)_38%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-8 lg:px-10 lg:pb-11">
          <h1 className="font-display text-[2.3rem] leading-none sm:text-5xl xl:text-[4rem]">
            Handcrafted
            <span className="sr-only"> fine jewellery by Aurevane</span>
          </h1>
        </div>
      </section>

      {/* Our promises, each said once, with one picture or one film */}
      <PromiseStrip items={promises} />

      {/* Five categories, in white diamonds or in colour */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 lg:px-10 lg:py-28">
        <h2 className={`text-center ${H2}`}>Shop by category</h2>
        <CategoryTiles
          tiles={categories.map((c) => ({
            id: c.id,
            label: c.label,
            piece: {
              white: piece(faces[c.id].white),
              colour: piece(faces[c.id].colour),
            },
            count: {
              white: inCategory(c.id, "white"),
              colour: inCategory(c.id, "colour"),
            },
          }))}
        />
      </section>

      {/* Browse by shape */}
      <section className="bg-champagne py-20 lg:py-28">
        <h2 className={`text-center ${H2}`}>Browse by shape</h2>
        <ShapeBrowser
          shapes={shapes.map((s) => ({
            id: s.id,
            label: s.label,
            gem: gemById[shapeGem[s.id]].label,
            count: {
              white: inShape(s.id, "white"),
              colour: inShape(s.id, "colour"),
            },
          }))}
        />
      </section>

      {/* Worn by you: one film for each category */}
      <section className="bg-ink py-20 text-white lg:py-28">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-10">
          <h2 className={`text-center ${H2}`}>Made to be lived in</h2>
          <ul className="scrollbar-none -mx-4 mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:px-0">
            {looks.map((l) => (
              <li
                key={l.film.file}
                className="w-[64vw] shrink-0 snap-center sm:w-[36vw] lg:w-auto"
              >
                <Link href={l.href} className="group block">
                  <span className="relative block aspect-[9/16] overflow-hidden bg-[#1c1918]">
                    <LoopFilm film={l.film} />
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
          <h2 className={H2}>Collections</h2>
          <Link href="/collections" className="link-cta">
            All collections
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-5 lg:gap-x-5">
          {collectionList.map((c) => (
            <li key={c.slug}>
              <Link href={`/collections/${c.slug}`} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
                  <ProductImage
                    product={c.cover}
                    sizes="(min-width: 1440px) 270px, (min-width: 768px) 19vw, 50vw"
                    className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                  />
                </span>
                <span className="mt-4 block font-display text-2xl md:text-xl lg:text-2xl">
                  {c.name}
                </span>
                <span className="mt-1 block text-sm leading-snug text-muted first-letter:uppercase md:text-[0.8rem] lg:text-sm">
                  {c.meaning}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* The edit */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1440px] px-4 py-20 lg:px-10 lg:py-28">
          <h2 className={`text-center ${H2}`}>The Aurevane edit</h2>
          <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-5">
            {edit.map((e) => (
              <li key={e.title}>
                <Link href={e.href} className="group block text-center">
                  <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
                    <ProductImage
                      product={piece(e.slug)}
                      colour={e.colour}
                      metal={metalWith(piece(e.slug), e.colour)}
                      sizes="(min-width: 1440px) 230px, (min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                      className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="mt-4 block text-[0.72rem] uppercase tracking-[0.2em]">
                    {e.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Best sellers */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1440px] px-4 py-20 lg:px-10 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={H2}>Most loved</h2>
            <Link href="/shop" className="link-cta">
              Shop all
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-12 lg:grid-cols-4 lg:gap-x-5">
            {mostLoved.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Private appointments */}
      <section className="grid lg:grid-cols-2">
        <div className="relative aspect-[4/3] bg-black lg:aspect-auto lg:min-h-[620px]">
          <LoopFilm film={films.turning} />
        </div>
        <div className="flex flex-col justify-center bg-maroon-deep px-6 py-20 text-center text-white lg:px-20 xl:px-24">
          <h2 className="font-display text-4xl leading-tight lg:text-[3rem]">
            A jeweller, wherever you are.
          </h2>
          <p className="mx-auto mt-5 max-w-md leading-relaxed text-white/75">
            See stones and settings live on a private video call with one of our
            jewellers, at a time that suits you. No charge, no obligation.
          </p>
          <div className="mt-9">
            <Link href="/contact#appointment" className="btn btn-light">
              Book a video appointment
            </Link>
          </div>
        </div>
      </section>

      {/* Lab-grown and natural, for diamonds and for gemstones */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10 lg:py-28">
        <div className="text-center">
          <h2 className={H2}>Lab-grown or natural?</h2>
          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-muted">
            We offer both, in diamonds and in gemstones, and always tell you
            which is which. You choose on the page of each piece.
          </p>
        </div>
        <div className="mt-14 grid gap-20 lg:grid-cols-2 lg:gap-x-20 xl:gap-x-28">
          <OriginCompare
            guide={originGuides[0]}
            links={[
              ["/shop?tone=white", "Shop diamonds"],
              ["/guide/diamonds", "Diamond guide"],
            ]}
          />
          <OriginCompare
            guide={originGuides[1]}
            links={[
              ["/shop?tone=colour", "Shop gemstones and colour"],
              ["/guide/gemstones", "Gemstone guide"],
            ]}
          />
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-champagne">
        <div className="mx-auto max-w-3xl px-6 py-20 lg:py-24">
          <h2 className={`text-center ${H2}`}>Questions, answered</h2>
          <FaqList items={faqs.slice(0, 6)} />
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
