import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { ShopView } from "@/components/ShopView";
import { editorial } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Shop Fine Jewellery",
  description:
    "Sixty signature designs: engagement rings, wedding bands, earrings, necklaces and bracelets in certified lab-grown and natural diamonds and gemstones.",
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
        intro="Sixty signature designs in eight collections, each in lab-grown or natural stones. Our workshop crafts every piece to order."
      />
      <div className="pt-8">
        <Suspense>
          <ShopView />
        </Suspense>
      </div>
    </>
  );
}
