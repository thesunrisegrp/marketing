import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { ShopShelf, ShopView } from "@/components/ShopView";
import { products } from "@/lib/catalog";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Shop Fine Jewellery",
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
        title="Every piece, made by hand"
        photo={photos.shop}
        intro={`${products.length} designs in white diamonds and in colour, with lab-grown or natural stones. Every piece is handcrafted to order in 10, 14 or 18KT gold, platinum or silver.`}
      />
      <div className="pt-8">
        <Suspense fallback={<ShopShelf />}>
          <ShopView />
        </Suspense>
      </div>
    </>
  );
}
