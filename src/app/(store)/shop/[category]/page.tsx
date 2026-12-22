import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ShopShelf, ShopView } from "@/components/ShopView";
import {
  byFeatured,
  type CategoryId,
  categories,
  categoryById,
  products,
} from "@/lib/catalog";
import { photos } from "@/lib/photos";
import { metaClip, site } from "@/lib/site";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = categoryById[category as CategoryId];
  if (!cat) return {};
  return {
    title: `${cat.label}: Lab-Grown & Natural Diamonds and Gemstones`,
    description: metaClip(
      `${cat.blurb} Handcrafted in gold, platinum and silver, in white diamonds or in colour, with a complimentary certificate.`,
    ),
    alternates: { canonical: `/shop/${cat.id}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = categoryById[category as CategoryId];
  if (!cat) notFound();
  const items = products.filter((p) => p.category === cat.id).sort(byFeatured);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: cat.label,
          url: `${site.url}/shop/${cat.id}`,
          description: cat.blurb,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.slice(0, 30).map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${site.url}/product/${p.slug}`,
              name: p.name,
            })),
          },
        }}
      />
      <PageHero
        crumbs={[{ href: "/shop", label: "Shop" }, { label: cat.label }]}
        eyebrow={`${items.length} designs`}
        title={cat.label}
        intro={cat.blurb}
        photo={photos[cat.id]}
      />
      <div className="pt-8">
        <Suspense fallback={<ShopShelf fixedCategory={cat.id} />}>
          <ShopView fixedCategory={cat.id} />
        </Suspense>
      </div>
    </>
  );
}
