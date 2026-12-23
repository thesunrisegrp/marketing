import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { ShopShelf, ShopView } from "@/components/ShopView";
import { products } from "@/lib/catalog";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Shop Fine Jewelry",
  description:
    "Rings, earrings, necklaces, bracelets and pendants in lab-grown and natural diamonds and gemstones, handcrafted in gold, platinum or silver.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Shop" }]}
        eyebrow="The collection"
        title="Every piece, made to order"
        photo={photos.shop}
        intro={`${products.length} designs in diamonds and in color, set with the stone you choose, natural or lab-grown. Every piece is handcrafted to order in 10, 14 or 18KT gold, platinum or silver.`}
      />
      <div className="pt-8">
        <Suspense fallback={<ShopShelf />}>
          <ShopView />
        </Suspense>
      </div>
    </>
  );
}
