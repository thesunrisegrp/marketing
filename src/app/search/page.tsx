import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { SearchBox } from "@/components/SearchBox";
import { ShopView } from "@/components/ShopView";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search 200 handcrafted designs by name, stone, shape, metal, mood or simply by describing what you have in mind.",
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Search" }]}
        eyebrow="Smart search"
        title="Find the one"
      >
        <Suspense>
          <SearchBox />
        </Suspense>
      </PageHero>
      <div className="pt-8">
        <Suspense>
          <ShopView withQuery />
        </Suspense>
      </div>
    </>
  );
}
