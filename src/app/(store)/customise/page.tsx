import type { Metadata } from "next";
import { Atelier } from "@/components/Atelier";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Personalise an Engagement Ring",
  description:
    "Make an Aurevane engagement ring yours: five styles, six diamond shapes, lab-grown or natural, in gold or platinum, confirmed with a jeweller by video.",
  alternates: { canonical: "/customise" },
};

export default function CustomisePage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Made yours" }]}
        eyebrow="Made yours"
        title="A signature ring, made yours"
        intro="Five signature styles, six classic diamond shapes and the metal of your choice. Make your selection, and a jeweller will find your diamond and walk you through it on a private video call."
      />
      <div className="pt-12 lg:pt-16">
        <Atelier />
      </div>
    </>
  );
}
