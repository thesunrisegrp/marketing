import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { collectionList } from "@/lib/catalog";

export function generateStaticParams() {
  return collectionList.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = collectionList.find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: `${c.name} Collection`,
    description: `The ${c.name} collection, named for ${c.meaning}. ${c.products.map((p) => p.name).join(", ")}. Handcrafted fine jewellery by The Sunrise Group.`,
    alternates: { canonical: `/collections/${c.slug}` },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const i = collectionList.findIndex((x) => x.slug === slug);
  const c = collectionList[i];
  if (!c) notFound();
  const next = collectionList[(i + 1) % collectionList.length];

  return (
    <>
      <PageHero
        crumbs={[
          { href: "/collections", label: "Collections" },
          { label: c.name },
        ]}
        eyebrow={c.mood.join(" · ")}
        title={`The ${c.name} collection`}
        intro={`Named for ${c.meaning}. ${c.products.length} pieces, each handcrafted to order in your choice of metal.`}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {c.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="mt-16 flex justify-center">
          <Link href={`/collections/${next.slug}`} className="btn btn-outline">
            Next: {next.name} →
          </Link>
        </div>
      </div>
    </>
  );
}
