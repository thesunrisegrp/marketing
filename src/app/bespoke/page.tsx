import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { FaqList } from "@/components/FaqList";
import { JewelArt } from "@/components/JewelArt";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Bespoke & Custom Jewellery",
  description:
    "Design a custom engagement ring or fine jewellery piece with our third-generation jewellers: free consultation, certified stone shortlist, 3D render approval, handcrafted in our workshop.",
  alternates: { canonical: "/bespoke" },
};

const steps = [
  [
    "A conversation",
    "Tell us about the person, the moment and the budget, in person, by phone or by video call. It is free and there is no obligation.",
  ],
  [
    "Your stone",
    "We shortlist certified lab-grown or natural stones that fit your priorities, with videos so you can see them move in the light.",
  ],
  [
    "Your design",
    "Start from one of our designs, adapt it, or create something entirely new. Our designers sketch and refine it with you.",
  ],
  [
    "3D render",
    "Approve a detailed 3D render, with measurements and stone layout, before any metal is cast.",
  ],
  [
    "Handcrafted",
    "Our karigars cast, set and polish your piece by hand. We send photos and a video before it ships.",
  ],
  [
    "Delivered & cared for",
    "Fully insured delivery, then lifetime care: cleaning, prong checks and resizing whenever you need them.",
  ],
];

const bespokeFaqs = [
  {
    q: "How long does a bespoke piece take?",
    a: "Usually three to five weeks from approving your render, depending on the stone and complexity. Tell us your date and we will plan backwards from it.",
  },
  {
    q: "Is there a minimum budget?",
    a: "Bespoke engagement rings typically start from around US$1,200 with a lab-grown centre stone. We will always be honest about what your budget can achieve.",
  },
  {
    q: "Can you reuse stones or gold from an heirloom?",
    a: "Yes. We can assess your stones and metal, and reset or remodel them into a new design while keeping the story.",
  },
  {
    q: "Can I return a bespoke piece?",
    a: "Because it is made for you, a bespoke piece is final sale. You approve every detail before production, and it is covered by our lifetime manufacturing warranty.",
  },
];

export default function BespokePage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Bespoke" }]}
        eyebrow="Bespoke & custom"
        title="Designed with you, made by our hands"
        intro="One dedicated jeweller follows your piece from the first conversation to the final polish."
      />
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 lg:grid-cols-[1.2fr_1fr] lg:px-8">
        <ol className="space-y-4">
          {steps.map(([t, d], i) => (
            <li
              key={t}
              className="flex gap-5 rounded-3xl bg-white p-6 ring-1 ring-line"
            >
              <span className="font-display text-4xl text-gold">0{i + 1}</span>
              <div>
                <p className="font-display text-2xl text-maroon-deep">{t}</p>
                <p className="mt-1 text-muted">{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl">
            <JewelArt
              category="engagement-rings"
              style="Toi et Moi"
              shape="oval"
              gem="diamond"
              metal="18k-rose"
              seed="bsp"
              view={2}
              className="aspect-[4/3] w-full"
            />
          </div>
          <div className="rounded-3xl bg-white p-6 ring-1 ring-line">
            <p className="font-display text-2xl">Start your piece</p>
            <p className="mt-1 text-sm text-muted">
              Share a few details and a jeweller will reply within one business
              day.
            </p>
            <EnquiryForm kind="Bespoke" />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-4 pb-10 lg:px-8">
        <h2 className="text-center font-display text-4xl text-maroon-deep">
          Bespoke questions
        </h2>
        <FaqList items={bespokeFaqs} />
      </section>
    </>
  );
}
