import type { Metadata } from "next";
import { BagView } from "@/components/BagView";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Your bag",
  robots: { index: false, follow: false },
};

export default function BagPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Bag" }]} title="Your bag" />
      <BagView />
    </>
  );
}
