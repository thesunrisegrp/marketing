import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { GuideNav } from "@/components/guide/GuideNav";
import { RingSizer } from "@/components/guide/RingSizer";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { StonePicture } from "@/components/ShapeIcon";
import { faqs } from "@/lib/faq";
import { ringDiameter, ringSizeTable } from "@/lib/markets";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Diamond, Gemstone & Metal Guides",
  description:
    "Three guides from third-generation jewellers: diamonds, gemstones and metals. With a ring size finder, certificates explained and answers to common questions.",
  alternates: { canonical: "/guide" },
};

/** The colours scattered on the gemstone panel: name, left, top, width in %. */
const scatter: [string, number, number, number][] = [
  ["colour-oval", 8, 12, 40],
  ["colour-emerald", 54, 6, 34],
  ["colour-round", 50, 37, 42],
  ["colour-pear", 14, 46, 30],
  ["colour-radiant", 40, 68, 26],
];

const certificates = [
  [
    "Lab-grown diamonds",
    "Graded for cut, colour, clarity and carat weight, and marked as lab-grown.",
  ],
  [
    "Natural diamonds",
    "Graded in the same way, marked as natural, and sourced in line with the Kimberley Process.",
  ],
  ["Lab-grown gemstones", "Identified by name and marked as lab-grown."],
  [
    "Natural gemstones",
    "Identified by name, with any treatment disclosed in full.",
  ],
];

export default function GuidePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Diamond, gemstone and metal guides",
          url: `${site.url}/guide`,
          hasPart: ["diamonds", "gemstones", "metals"].map((g) => ({
            "@type": "Article",
            url: `${site.url}/guide/${g}`,
          })),
        }}
      />
      <GuideNav current="/guide" />

      <section className="mx-auto max-w-3xl px-6 pb-14 pt-16 text-center lg:pb-20 lg:pt-24">
        <h1 className="font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
          Choose with a jeweller’s eye.
        </h1>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-muted">
          Everything we would tell you across the counter, in three short
          guides.
        </p>
      </section>

      <section className="grid lg:grid-cols-3">
        <Link
          href="/guide/diamonds"
          className="group relative block aspect-[4/5] overflow-hidden bg-[linear-gradient(180deg,#dce4ea,#f3f6f8)]"
        >
          <span className="absolute inset-x-[16%] top-[13%]">
            <StonePicture
              name="round"
              large
              sizes="(min-width: 1024px) 24vw, 68vw"
              className="w-full drop-shadow-[0_34px_28px_rgba(40,56,70,0.28)] transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
            />
          </span>
          <span className="absolute inset-x-0 bottom-0 p-8 lg:p-10">
            <span className="block font-display text-4xl">Diamonds</span>
            <span className="mt-2 block text-sm text-ink/70">
              Lab-grown or natural, the four Cs and twelve shapes
            </span>
          </span>
        </Link>
        <Link
          href="/guide/gemstones"
          className="group relative block aspect-[4/5] overflow-hidden bg-[radial-gradient(120%_90%_at_50%_30%,#5c1a2b,#2b0a13)] text-white"
        >
          {scatter.map(([name, left, top, width]) => (
            <span
              key={name}
              className="absolute"
              style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}
            >
              <StonePicture
                name={name}
                sizes="(min-width: 1024px) 14vw, 42vw"
                className="w-full drop-shadow-[0_22px_18px_rgba(0,0,0,0.45)] transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05]"
              />
            </span>
          ))}
          <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgba(28,6,12,0.85),transparent)] p-8 pt-24 lg:p-10 lg:pt-28">
            <span className="block font-display text-4xl">Gemstones</span>
            <span className="mt-2 block text-sm text-white/75">
              Colour, hardness, birthstones and how each stone is treated
            </span>
          </span>
        </Link>
        <Link
          href="/guide/metals"
          className="group relative block aspect-[4/5] overflow-hidden bg-[#efe0bd]"
        >
          <Photo
            photo={photos.metals}
            sizes="(min-width: 1024px) 34vw, 100vw"
            className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
          />
          <span className="absolute inset-x-0 bottom-0 p-8 lg:p-10">
            <span className="block font-display text-4xl">Metals</span>
            <span className="mt-2 block text-sm text-ink/70">
              Three golds, platinum and silver, side by side
            </span>
          </span>
        </Link>
      </section>

      {/* Ring size */}
      <section
        id="ring-size"
        className="mx-auto max-w-[1200px] scroll-mt-28 px-5 pt-24 lg:pt-32"
      >
        <h2 className="text-center font-display text-4xl lg:text-5xl">
          Find your ring size
        </h2>
        <div className="mt-12">
          <RingSizer />
        </div>
        <details className="group mt-8 border-b border-line pb-6">
          <summary className="cursor-pointer list-none text-center text-sm underline underline-offset-4 [&::-webkit-details-marker]:hidden">
            See the full size table
          </summary>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-center text-[0.95rem]">
              <thead>
                <tr className="border-b border-ink">
                  {[
                    "US & Canada",
                    "UK & Australia",
                    "Italy & Europe",
                    "Inside width",
                    "Inside length",
                  ].map((h) => (
                    <th
                      key={h}
                      className="py-4 text-[0.78rem] font-normal text-muted"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-muted">
                {ringSizeTable.map((r) => {
                  const mm = ringDiameter(r.us);
                  return (
                    <tr key={r.us}>
                      <td className="py-3 text-ink">{r.us}</td>
                      <td className="py-3">{r.uk}</td>
                      <td className="py-3">{r.eu}</td>
                      <td className="py-3">{mm.toFixed(1)} mm</td>
                      <td className="py-3">{(mm * Math.PI).toFixed(1)} mm</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm leading-relaxed text-muted">
          Fingers are smaller in the cold and larger in the evening, so measure
          at the end of a warm day. Your first resize is free within 30 days of
          delivery.
        </p>
      </section>

      {/* Certificates */}
      <section
        id="certification"
        className="mx-auto grid max-w-[1200px] scroll-mt-28 gap-10 px-5 pt-24 lg:grid-cols-2 lg:gap-20 lg:pt-32"
      >
        <div className="relative aspect-[3/2] overflow-hidden bg-champagne lg:aspect-auto lg:min-h-[480px]">
          <Photo
            photo={photos.certificate}
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
        <div className="flex flex-col justify-center">
          <h2 className="font-display text-4xl lg:text-5xl">
            A complimentary certificate, with every order
          </h2>
          <p className="mt-5 leading-relaxed text-muted">
            Your stones are examined by an independent laboratory. The
            certificate travels with your piece in its presentation box, at no
            extra cost.
          </p>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {certificates.map(([t, d]) => (
              <div key={t} className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr]">
                <dt className="font-display text-lg leading-snug">{t}</dt>
                <dd className="text-[0.95rem] leading-relaxed text-muted">
                  {d}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Questions */}
      <section
        id="faq"
        className="mx-auto max-w-3xl scroll-mt-28 px-6 pt-24 lg:pt-32"
      >
        <h2 className="text-center font-display text-4xl lg:text-5xl">
          Questions, answered
        </h2>
        <FaqList items={faqs} />
      </section>
    </>
  );
}
