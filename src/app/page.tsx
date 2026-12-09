import {
  ArrowRight,
  Gem,
  Globe2,
  Hammer,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { HeroStudio } from "@/components/HeroStudio";
import { JewelArt } from "@/components/JewelArt";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { ShapeIcon } from "@/components/ShapeIcon";
import { categories, collectionList, products, shapes } from "@/lib/catalog";
import { faqs } from "@/lib/faq";
import { mission } from "@/lib/site";

const categoryArt: Record<
  string,
  {
    style: string;
    shape: "oval" | "round" | "pear" | "emerald" | "cushion";
    gem: string;
    metal: "18k-yellow" | "14k-rose" | "platinum" | "18k-white";
  }
> = {
  "engagement-rings": {
    style: "Halo",
    shape: "oval",
    gem: "diamond",
    metal: "18k-yellow",
  },
  "wedding-bands": {
    style: "Eternity Band",
    shape: "round",
    gem: "diamond",
    metal: "platinum",
  },
  rings: {
    style: "Cocktail Ring",
    shape: "cushion",
    gem: "emerald",
    metal: "18k-yellow",
  },
  earrings: {
    style: "Drop Earrings",
    shape: "pear",
    gem: "diamond",
    metal: "14k-rose",
  },
  necklaces: {
    style: "Halo Pendant",
    shape: "pear",
    gem: "blue-sapphire",
    metal: "18k-white",
  },
  bracelets: {
    style: "Tennis Bracelet",
    shape: "round",
    gem: "diamond",
    metal: "18k-yellow",
  },
};

const spotlight = ["udaya", "chandni", "padmini"];

export default function Home() {
  const bestsellers = products.filter((p) => p.bestseller).slice(0, 8);
  const newIn = products.filter((p) => p.isNew).slice(0, 4);
  const cols = collectionList.filter((c) => spotlight.includes(c.slug));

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

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blush via-ivory to-sand">
        <div
          className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-maroon/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-[28rem] w-[28rem] rounded-full bg-gold-light/30 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-16">
          <div className="animate-fade-up min-w-0">
            <p className="eyebrow">Third-generation jewellers</p>
            <h1 className="mt-4 font-display text-[2.9rem] leading-[0.98] text-maroon-deep sm:text-6xl lg:text-[5.2rem]">
              Handcrafted{" "}
              <em className="text-gold-sheen not-italic">brilliance</em>,{" "}
              <br className="hidden sm:block" />
              made to be <span className="italic">yours</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Fine jewellery in lab-grown and natural diamonds and gemstones,
              set by hand in 10KT to 18KT gold, silver and platinum. For private
              clients and trade partners in the USA, UK, Australia, the UAE and
              Italy.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop/engagement-rings" className="btn btn-primary">
                Shop engagement rings{" "}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/bespoke" className="btn btn-outline">
                Design your own
              </Link>
            </div>
            <ul className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6 text-center sm:text-left">
              {[
                ["3", "generations at the bench"],
                ["200+", "handcrafted designs"],
                ["14", "metal choices"],
              ].map(([n, l]) => (
                <li key={l}>
                  <p className="font-display text-4xl text-maroon">{n}</p>
                  <p className="mt-1 text-xs leading-snug text-muted">{l}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="animate-fade-up min-w-0 [animation-delay:150ms]">
            <HeroStudio />
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-y border-line bg-white">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-sm lg:grid-cols-4 lg:px-8">
          {[
            [Hammer, "Handcrafted in our family workshop"],
            [Gem, "IGI & GIA certified centre stones"],
            [Truck, "Free insured shipping, 30-day returns"],
            [ShieldCheck, "Lifetime manufacturing warranty"],
          ].map(([Icon, label]) => {
            const I = Icon as typeof Hammer;
            return (
              <li key={label as string} className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-maroon-soft text-maroon">
                  <I className="h-5 w-5" aria-hidden />
                </span>
                <span className="font-medium">{label as string}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
              Find your piece
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden text-sm font-semibold uppercase tracking-[0.14em] text-maroon hover:underline sm:block"
          >
            Shop all
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => {
            const a = categoryArt[c.id];
            return (
              <Link key={c.id} href={`/shop/${c.id}`} className="group">
                <div className="overflow-hidden rounded-2xl bg-sand ring-1 ring-line transition group-hover:ring-maroon/40">
                  <JewelArt
                    category={c.id}
                    style={a.style}
                    shape={a.shape}
                    gem={a.gem}
                    metal={a.metal}
                    seed={`cat${c.id}`}
                    className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    title={c.label}
                  />
                </div>
                <p className="mt-3 font-display text-xl group-hover:text-maroon">
                  {c.label}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Shapes */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="text-center">
            <p className="eyebrow">Shop by shape</p>
            <h2 className="mt-2 font-display text-4xl text-maroon-deep">
              Ten cuts, cut to perfection
            </h2>
          </div>
          <div className="mt-10 flex gap-3 overflow-x-auto pb-2 scrollbar-none lg:justify-center">
            {shapes.map((s) => (
              <Link
                key={s.id}
                href={`/shop?shape=${s.id}`}
                className="group flex min-w-[96px] flex-col items-center gap-2 rounded-2xl border border-line bg-ivory px-4 py-5 transition hover:-translate-y-1 hover:border-maroon hover:bg-maroon-soft"
                title={s.note}
              >
                <ShapeIcon shape={s.id} className="h-11 w-11 text-maroon" />
                <span className="text-sm font-medium">{s.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Most loved</p>
            <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
              Bestsellers
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold uppercase tracking-[0.14em] text-maroon hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {bestsellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Lab vs natural */}
      <section className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-maroon to-maroon-deep p-10 text-white lg:p-14">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"
              aria-hidden
            />
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-gold-light">
              Lab-grown
            </p>
            <h3 className="mt-3 font-display text-4xl">
              More diamond, more wonder
            </h3>
            <p className="mt-4 max-w-md text-white/80">
              Identical to mined diamonds in every way that matters, grown with
              care, and typically 60–85% less than a natural stone of the same
              size and quality.
            </p>
            <Link href="/shop?stone=lab-diamond" className="btn btn-light mt-8">
              Shop lab-grown
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] bg-sand p-10 lg:p-14">
            <p className="eyebrow">Natural</p>
            <h3 className="mt-3 font-display text-4xl text-maroon-deep">
              Billions of years in the making
            </h3>
            <p className="mt-4 max-w-md text-muted">
              Earth-mined diamonds and gemstones, hand-selected for colour and
              life, certified, and set in heirloom designs to pass down.
            </p>
            <Link
              href="/shop?stone=natural-diamond,natural-gemstone"
              className="btn btn-outline mt-8"
            >
              Shop natural
            </Link>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">Our collections</p>
          <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
            Fifty stories, each told in gold
          </h2>
          <p className="mt-4 text-muted">
            Every collection is named for a memory, a flower or a piece of sky,
            and every design within it is ours alone.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {cols.map((c) => {
            const hero = c.products[0];
            return (
              <Link
                key={c.slug}
                href={`/collections/${c.slug}`}
                className="group overflow-hidden rounded-3xl bg-white ring-1 ring-line"
              >
                <div className="overflow-hidden">
                  <JewelArt
                    category={hero.category}
                    style={hero.style}
                    shape={hero.shape}
                    gem={hero.gem}
                    metal={hero.defaultMetal}
                    seed={`col${c.slug}`}
                    view={2}
                    className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="font-display text-3xl text-maroon-deep">
                    {c.name}
                  </p>
                  <p className="mt-1 text-sm text-muted first-letter:uppercase">
                    {c.meaning}.
                  </p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-maroon">
                    Explore {c.products.length} pieces →
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
        <div className="mt-8 text-center">
          <Link href="/collections" className="btn btn-outline">
            All 50 collections
          </Link>
        </div>
      </section>

      {/* Bespoke */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[1fr_1.2fr] lg:px-8">
          <div>
            <p className="eyebrow">Bespoke</p>
            <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
              Your idea, our hands
            </h2>
            <p className="mt-4 text-muted">
              Bring a sketch, a photo, or a feeling. One dedicated jeweller
              guides you from the first conversation to the final polish.
            </p>
            <Link href="/bespoke" className="btn btn-primary mt-8">
              Start a bespoke piece
            </Link>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2">
            {[
              [
                "Consult",
                "A free call or visit to talk about style, stones and budget.",
              ],
              [
                "Choose",
                "We shortlist certified stones and send videos so you can compare.",
              ],
              [
                "Approve",
                "See a detailed 3D render of your design before anything is made.",
              ],
              [
                "Handcraft",
                "Cast, set and polished in our workshop, then insured to your door.",
              ],
            ].map(([t, d], i) => (
              <li
                key={t}
                className="rounded-2xl border border-line bg-ivory p-6"
              >
                <p className="font-display text-5xl text-gold">0{i + 1}</p>
                <p className="mt-2 font-display text-2xl">{t}</p>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Heritage band */}
      <section className="relative overflow-hidden bg-maroon-deep py-20 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-20 [background:radial-gradient(circle_at_20%_20%,#dcc391_0,transparent_40%),radial-gradient(circle_at_80%_70%,#b08d57_0,transparent_35%)]"
          aria-hidden
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-gold-light" aria-hidden />
          <p className="mt-6 font-display text-3xl leading-snug sm:text-4xl lg:text-[2.6rem]">
            “{mission}”
          </p>
          <p className="mt-6 text-sm uppercase tracking-[0.24em] text-gold-light">
            The Sunrise Group · Three generations of craft
          </p>
          <Link href="/about" className="btn btn-light mt-10">
            Read our story
          </Link>
        </div>
      </section>

      {/* New in */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Just landed</p>
            <h2 className="mt-2 font-display text-4xl text-maroon-deep lg:text-5xl">
              New arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=new"
            className="text-sm font-semibold uppercase tracking-[0.14em] text-maroon hover:underline"
          >
            Shop new
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {newIn.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Trade */}
      <section className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-gradient-to-r from-sand to-blush p-10 lg:grid-cols-[1.4fr_1fr] lg:p-14">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <Globe2 className="h-4 w-4" aria-hidden /> For retailers & brands
            </p>
            <h2 className="mt-3 font-display text-4xl text-maroon-deep">
              Trade with The Sunrise Group
            </h2>
            <p className="mt-3 max-w-xl text-muted">
              Wholesale collections, private-label manufacturing and calibrated
              stones, with export documentation handled for the USA, UK,
              Australia, the UAE and the EU.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link href="/trade" className="btn btn-primary">
              Open a trade account
            </Link>
            <Link href="/contact" className="btn btn-outline">
              Talk to us
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-20 lg:px-8">
        <div className="text-center">
          <p className="eyebrow">Good to know</p>
          <h2 className="mt-2 font-display text-4xl text-maroon-deep">
            Questions, answered
          </h2>
        </div>
        <FaqList items={faqs} />
      </section>
    </>
  );
}
