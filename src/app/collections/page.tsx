import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { collectionList } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Fifty original jewellery collections, from Udaya (sunrise) to Chandni (moonlight), each handcrafted by Sunrise Jewels.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Collections" }]}
        eyebrow="50 collections"
        title="Stories told in gold"
        intro="Each collection is named for something we love: a flower, a piece of sky, a family memory. Every design inside it is an original from our workshop."
      />
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-12 md:grid-cols-3 lg:grid-cols-5 lg:px-8">
        {collectionList.map((c) => {
          const p = c.products[0];
          return (
            <Link
              key={c.slug}
              href={`/collections/${c.slug}`}
              className="group rounded-2xl bg-white p-3 ring-1 ring-line transition hover:ring-maroon/40"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl bg-champagne">
                <Photo
                  id={p.photo}
                  alt={p.alt}
                  sizes="(min-width: 1024px) 18vw, 45vw"
                  className="transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <p className="mt-3 font-display text-2xl text-maroon-deep">
                {c.name}
              </p>
              <p className="line-clamp-2 text-xs text-muted first-letter:uppercase">
                {c.meaning}
              </p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
