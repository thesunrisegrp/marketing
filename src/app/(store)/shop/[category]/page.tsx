import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ShopView } from "@/components/ShopView";
import {
  type CategoryId,
  categories,
  categoryById,
  onePerDesign,
  products,
} from "@/lib/catalog";
import { site } from "@/lib/site";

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
    title: `${cat.label} in Lab-Grown & Natural Diamonds`,
    description: `${cat.blurb} Handcrafted ${cat.label.toLowerCase()} in 10KT, 14KT and 18KT yellow, rose, white and black gold, sterling silver and platinum. Shipping to the USA, UK, Australia, UAE and Italy.`,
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
  const items = onePerDesign(products.filter((p) => p.category === cat.id));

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
      />
      <div className="pt-8">
        <Suspense>
          <ShopView fixedCategory={cat.id} />
        </Suspense>
      </div>
    </>
  );
}
