import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { GuideNav } from "@/components/guide/GuideNav";
import { RingSizer } from "@/components/guide/RingSizer";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { StonePicture } from "@/components/ShapeIcon";
import {
  certificateNote,
  certificates,
  gemstoneOnRequest,
  reportNote,
} from "@/lib/certification";
import { faqs } from "@/lib/faq";
import { ringDiameter, ringSizeTable } from "@/lib/markets";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Diamond, Gemstone & Metal Guides",
  description:
    "Three guides from third-generation jewelers: diamonds, gemstones and metals. With a ring size finder, certificates explained and answers to common questions.",
  alternates: { canonical: "/guide" },
};

/** The colors scattered on the gemstone panel: name, left, top, width in %. */
const scatter: [string, number, number, number][] = [
  ["color-oval", 8, 12, 40],
  ["color-emerald", 54, 6, 34],
  ["color-round", 50, 37, 42],
  ["color-pear", 14, 46, 30],
  ["color-radiant", 40, 68, 26],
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
          Choose with a jeweler’s eye.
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
              Color, hardness, birthstones and how each stone is treated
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
        className="mt-24 scroll-mt-20 bg-maroon-deep text-white lg:mt-32"
      >
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[1fr_1.1fr]">
          <div className="relative aspect-[4/5] overflow-hidden lg:sticky lg:top-36 lg:my-28 lg:ml-10 lg:self-start">
            <Photo
              photo={photos.certificateBox}
              sizes="(min-width: 1024px) 48vw, 100vw"
            />
          </div>
          <div className="px-5 py-20 lg:px-20 lg:py-28">
            <h2 className="font-display text-4xl leading-tight lg:text-[3.4rem]">
              Every stone, with its papers in order
            </h2>
            <p className="mt-6 max-w-xl leading-[1.8] text-white/75">
              No Aurevane piece leaves without its certificate.{" "}
              {certificateNote} It travels with your piece in the presentation
              box.
            </p>
            <dl className="mt-12 divide-y divide-white/20 border-y border-white/20">
              {certificates.map((c) => (
                <div
                  key={c.stones}
                  className="grid gap-3 py-8 sm:grid-cols-[12rem_1fr] sm:gap-8"
                >
                  <dt>
                    <span className="block font-display text-xl leading-snug">
                      {c.stones}
                    </span>
                    <span className="mt-1 block text-sm text-white/60">
                      {c.detail}
                    </span>
                  </dt>
                  <dd>
                    <span className="block font-display text-xl leading-snug text-[#ecd3a6]">
                      {c.name}
                    </span>
                    <span className="mt-2 block text-[0.95rem] leading-relaxed text-white/75">
                      {c.text}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 max-w-xl text-[0.95rem] leading-relaxed text-white/75">
              {gemstoneOnRequest}
            </p>
            <div className="mt-6">
              <Link href="/contact" className="link-cta">
                Ask about a gemstone certificate
              </Link>
            </div>
            <p className="mt-10 max-w-xl text-[0.82rem] leading-relaxed text-white/55">
              {reportNote}
            </p>
          </div>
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
