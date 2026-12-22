import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { ShopView } from "@/components/ShopView";
import { editorial } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Shop Fine Jewellery",
  description:
    "Our signature designs: engagement rings, wedding bands, coloured diamond rings, earrings, necklaces and bracelets in lab-grown diamonds, in gold, platinum or silver.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Shop" }]}
        eyebrow="The collection"
        title="Every piece, made by hand"
        photo={editorial.heroMain}
        intro="Our signature designs in eight collections, in lab-grown white and coloured diamonds. Every piece is handcrafted to order in 10, 14 or 18KT gold, platinum or silver."
      />
      <div className="pt-8">
        <Suspense>
          <ShopView />
        </Suspense>
      </div>
    </>
  );
}
