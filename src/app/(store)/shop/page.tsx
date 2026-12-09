import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { ShopView } from "@/components/ShopView";

export const metadata: Metadata = {
  title: "Shop Fine Jewellery",
  description:
    "Shop 200 handcrafted designs: engagement rings, wedding bands, earrings, necklaces and bracelets in lab-grown and natural diamonds and gemstones, in 10KT, 14KT and 18KT gold, silver and platinum.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Shop" }]}
        eyebrow="The collection"
        title="Every piece, made by hand"
        intro="Two hundred designs across fifty collections. Choose your stone, shape and metal, and our workshop crafts it to order."
      />
      <div className="pt-8">
        <Suspense>
          <ShopView />
        </Suspense>
      </div>
    </>
  );
}
