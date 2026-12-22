import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { byFeatured, categories, products } from "@/lib/catalog";

/** Shown when an address leads nowhere: the way back to the jewellery. */
export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 text-center lg:px-10 lg:py-24">
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-5 font-display text-[2.2rem] uppercase leading-[1.1] tracking-[0.06em] sm:text-5xl">
        This page has moved
      </h1>
      <p className="mx-auto mt-6 max-w-md text-[0.98rem] leading-relaxed text-muted">
        Every piece we make is in one of these five categories.
      </p>
      <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
        {categories.map((c) => {
          const [face] = products
            .filter((p) => p.category === c.id)
            .sort(byFeatured);
          return (
            <li key={c.id}>
              <Link href={`/shop/${c.id}`} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
                  <ProductImage
                    product={face}
                    sizes="(min-width: 1440px) 270px, (min-width: 1024px) 19vw, (min-width: 640px) 33vw, 50vw"
                    className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                  />
                </span>
                <span className="mt-5 block font-display text-2xl leading-none">
                  {c.label}
                </span>
              </Link>
            </li>
          );
        })}
        <li className="lg:hidden">
          <Link
            href="/shop"
            className="flex aspect-[4/5] flex-col items-center justify-center bg-champagne px-4"
          >
            <span className="font-display text-2xl leading-tight">
              All jewellery
            </span>
            <span className="link-cta mt-5">Shop all</span>
          </Link>
        </li>
      </ul>
      <div className="mt-14 flex flex-wrap justify-center gap-3">
        <Link href="/search" className="btn btn-outline">
          Search
        </Link>
        <Link href="/contact" className="btn btn-primary">
          Contact us
        </Link>
      </div>
    </section>
  );
}
