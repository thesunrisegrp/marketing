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
    description:
      `${c.name} by Aurevane: ${c.meaning}. ${c.products.length} handcrafted designs in lab-grown or natural stones.`.slice(
        0,
        158,
      ),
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
        intro={`${c.story} ${c.products.length} designs, each handcrafted to order.`}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <h2 className="sr-only">Designs</h2>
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
