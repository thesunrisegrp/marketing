import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { RingBuilder } from "@/components/RingBuilder";
import { products } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Design Your Own Engagement Ring",
  description:
    "Build your engagement ring in three steps: choose a handcrafted setting, a lab-grown or natural diamond in one of ten shapes, and your metal.",
  alternates: { canonical: "/ring-builder" },
};

export default function RingBuilderPage() {
  const settings = products.filter(
    (p) =>
      p.category === "engagement-rings" &&
      p.stoneType === "lab-diamond" &&
      p.shapes.length > 1,
  );
  return (
    <>
      <PageHero
        crumbs={[{ label: "Design your ring" }]}
        eyebrow="Ring builder"
        title="Design your own engagement ring"
        intro="Pick a setting, then a diamond and a metal. Your price updates as you go, and a jeweller confirms every detail before we begin."
      />
      <RingBuilder settings={settings} />
    </>
  );
}
