import type { Metadata } from "next";
import { FaqList } from "@/components/FaqList";
import { InquiryForm } from "@/components/InquiryForm";
import { Breadcrumbs } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Bespoke & Custom Jewelry",
  description:
    "Commission a one-of-a-kind ring or jewel from third-generation jewelers: a video consultation, a hand-picked stone and a drawing made for you.",
  alternates: { canonical: "/bespoke" },
};

const bespokeFaqs = [
  {
    q: "How long does a bespoke piece take?",
    a: "About fifteen days from the day you approve the final design and the stone, and pay, to the day it reaches you. Tell us your date and we will plan backward from it.",
  },
  {
    q: "When do I pay?",
    a: "When you have approved the drawing, the stone and the price. You pay in full online, and then we begin. The consultation is free.",
  },
  {
    q: "Is there a minimum budget?",
    a: "Bespoke engagement rings typically start from around US$1,200 with a lab-grown center stone. We will always be honest about what your budget can achieve.",
  },
  {
    q: "Can you reuse stones or gold from an heirloom?",
    a: "Yes. We can assess your stones and metal, and reset or remodel them into a new design while keeping the story.",
  },
  {
    q: "Can I return a bespoke piece?",
    a: "Because it is made for you, a bespoke piece is final sale. You approve every detail before we begin, and it is covered by our limited lifetime warranty against manufacturing defects.",
  },
];

const chapters = [
  {
    photo: photos.conversation,
    eyebrow: "Chapter one",
    title: "The conversation",
    text: "Every commission begins with a conversation, never a form. Over a private video call, your jeweler listens: to the person it is for, the moment it will mark, the way they dress and move and laugh. There is no charge and no obligation, only time and attention.",
  },
  {
    photo: photos.stone,
    eyebrow: "Chapter two",
    title: "The stone",
    text: "Then we search for the stone. Not the largest, but the one with life: a diamond, lab-grown or natural, or a colored gem of rare depth. We film each candidate turning in daylight so you can choose the one that speaks to you.",
  },
  {
    photo: photos.drawing,
    eyebrow: "Chapter three",
    title: "The design",
    text: "Your piece is drawn by hand around that stone, then refined in a precise render down to the width of a prong. It will exist only once. Nothing is made until it is exactly as you imagined it, and often a little more.",
  },
  {
    photo: photos.bench,
    eyebrow: "Chapter four",
    title: "The making",
    text: "At the bench, three generations of knowledge meet your design. It is cast, its stones are set by hand, and it is polished and inspected under the loupe. Then it travels to your door in our presentation box, fully insured.",
  },
];

export default function BespokePage() {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-10">
        <Breadcrumbs items={[{ label: "Bespoke" }]} />
      </div>

      <section className="grid lg:min-h-[78vh] lg:grid-cols-2">
        <div className="order-2 flex flex-col justify-center px-6 py-16 text-center lg:order-1 lg:px-20 xl:px-28">
          <p className="eyebrow">Bespoke commissions</p>
          <h1 className="mt-6 font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
            Imagined by you.
            <br />
            Made only once.
          </h1>
          <p className="mx-auto mt-7 max-w-md leading-relaxed text-muted">
            A bespoke Aurevane piece is the rarest thing we make: a jewel with a
            single owner and a single story. One jeweler stays with you from the
            first conversation to the final polish.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <a href="#begin" className="btn btn-primary">
              Begin your commission
            </a>
          </div>
        </div>
        <div className="relative order-1 aspect-[4/5] bg-champagne lg:order-2 lg:aspect-auto">
          <Photo
            photo={photos.bespoke}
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
                  photo={c.photo}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
              </div>
              <div className="mx-auto max-w-md text-center lg:mx-0 lg:text-left">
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
              Begin the conversation
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-muted">
              Share as much or as little as you wish: a sketch, a photograph, a
              family stone, or simply a feeling. A jeweler will write to you
              personally within one business day to arrange a video call.
            </p>
          </div>
          <div>
            <InquiryForm kind="Bespoke" />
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
