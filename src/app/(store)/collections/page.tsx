import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { ProductImage } from "@/components/ProductImage";
import { collectionList } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Ten signature collections, from Aurora solitaires to Celeste colored stones, each handcrafted by Aurevane.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Collections" }]}
        eyebrow={`${collectionList.length} collections`}
        title="Stories told in gold"
        intro="Each collection is named for something we love: a flower, a piece of sky, a family memory. Every design inside it is handcrafted to order, in the stone and metal you choose."
      />
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-3 gap-y-10 px-4 py-14 md:grid-cols-5 lg:gap-x-5 lg:px-10">
        {collectionList.map((c) => {
          return (
            <Link
              key={c.slug}
              href={`/collections/${c.slug}`}
              className="group block"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-champagne">
                <ProductImage
                  product={c.cover}
                  sizes="(min-width: 1440px) 270px, (min-width: 768px) 19vw, 50vw"
                  className="transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <p className="mt-4 font-display text-2xl text-ink md:text-xl lg:text-2xl">
                {c.name}
              </p>
              <p className="mt-1 text-sm leading-snug text-muted first-letter:uppercase md:text-[0.8rem] lg:text-sm">
                {c.meaning}
              </p>
              <p className="mt-2 text-[0.66rem] uppercase tracking-[0.2em] text-muted">
                {c.products.length} designs
              </p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
