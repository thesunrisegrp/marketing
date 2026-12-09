import type { Metadata } from "next";
import Link from "next/link";
import { JewelArt } from "@/components/JewelArt";
import { PageHero } from "@/components/PageHero";
import { collectionList } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Fifty original jewellery collections, from Udaya (sunrise) to Chandni (moonlight), each handcrafted by The Sunrise Group.",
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
              <div className="overflow-hidden rounded-xl">
                <JewelArt
                  category={p.category}
                  style={p.style}
                  shape={p.shape}
                  gem={p.gem}
                  metal={p.defaultMetal}
                  seed={`cl${c.slug}`}
                  className="aspect-square w-full transition-transform duration-700 group-hover:scale-105"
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
