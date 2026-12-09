import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { FaqList } from "@/components/FaqList";
import { Breadcrumbs } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { editorial } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Bespoke & Custom Jewellery",
  description:
    "Design a custom engagement ring or fine jewellery piece with our third-generation jewellers: free consultation, certified stone shortlist, 3D render approval, handcrafted in our workshop.",
  alternates: { canonical: "/bespoke" },
};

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

const chapters = [
  {
    photo: editorial.faceJewels,
    eyebrow: "Chapter one",
    title: "The conversation",
    text: "It begins with you: the person, the moment and what you would love them to feel. Meet one of our jewellers in person or by video call. There is no charge and no obligation.",
  },
  {
    photo: editorial.ringBox,
    eyebrow: "Chapter two",
    title: "The stone",
    text: "We shortlist lab-grown or natural diamonds and gemstones that suit your priorities, and send you videos of each so you can see them move in the light before you choose.",
  },
  {
    photo: editorial.craftDesign,
    eyebrow: "Chapter three",
    title: "The design",
    text: "Our designers sketch your piece, then prepare a detailed 3D render with exact measurements and stone layout. Nothing is cast until you have approved every detail.",
  },
  {
    photo: editorial.craftBench,
    eyebrow: "Chapter four",
    title: "The making",
    text: "Your piece is cast, set and polished by hand in our workshop, then photographed and filmed for your approval before it is delivered, insured, to your door.",
  },
];

export default function BespokePage() {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-6 lg:px-10">
        <Breadcrumbs items={[{ label: "Bespoke" }]} />
      </div>

      <section className="grid lg:min-h-[78vh] lg:grid-cols-2">
        <div className="order-2 flex flex-col justify-center px-6 py-16 text-center lg:order-1 lg:px-20 xl:px-28">
          <p className="eyebrow">Bespoke commissions</p>
          <h1 className="mt-6 font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
            A piece that exists
            <br />
            only for you.
          </h1>
          <p className="mx-auto mt-7 max-w-md leading-relaxed text-muted">
            From an engagement ring to a remodelled heirloom, one dedicated
            jeweller guides your commission from the first sketch to the final
            polish.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <a href="#begin" className="btn btn-primary">
              Begin your commission
            </a>
            <Link href="/ring-builder" className="link-cta">
              Or design a ring online
            </Link>
          </div>
        </div>
        <div className="relative order-1 aspect-[4/5] bg-champagne lg:order-2 lg:aspect-auto">
          <Photo
            id={editorial.pinkRing.id}
            alt={editorial.pinkRing.alt}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-24 lg:px-10 lg:py-32">
        <div className="text-center">
          <p className="eyebrow">The journey</p>
          <h2 className="mt-5 font-display text-4xl lg:text-5xl">
            Four chapters
          </h2>
        </div>
        <ol className="mt-16 space-y-20 lg:space-y-28">
          {chapters.map((c, i) => (
            <li
              key={c.title}
              className="grid items-center gap-10 lg:grid-cols-2 lg:gap-24"
            >
              <div
                className={`relative aspect-[4/3] bg-champagne ${i % 2 ? "lg:order-2" : ""}`}
              >
                <Photo
                  id={c.photo.id}
                  alt={c.photo.alt}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
              </div>
              <div className="max-w-md text-center lg:text-left">
                <p className="eyebrow">{c.eyebrow}</p>
                <h3 className="mt-5 font-display text-[2.2rem]">{c.title}</h3>
                <p className="mt-5 leading-[1.85] text-muted">{c.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="begin"
        className="scroll-mt-32 border-t border-line bg-champagne"
      >
        <div className="mx-auto grid max-w-[1440px] gap-14 px-6 py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-24 lg:px-10 lg:py-28">
          <div>
            <p className="eyebrow">Begin</p>
            <h2 className="mt-5 font-display text-4xl lg:text-5xl">
              Tell us about your piece
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-muted">
              Share as much or as little as you like: a sketch, a photograph, a
              stone you already own, or simply a feeling. A jeweller will reply
              within one business day.
            </p>
          </div>
          <div>
            <EnquiryForm kind="Bespoke" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-24">
        <h2 className="text-center font-display text-4xl">
          Questions about bespoke
        </h2>
        <FaqList items={bespokeFaqs} />
      </section>
    </>
  );
}
