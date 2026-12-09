import {
  Boxes,
  FileCheck2,
  Gem,
  Globe2,
  PackageCheck,
  PenTool,
} from "lucide-react";
import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Trade & Wholesale Jewellery",
  description:
    "Wholesale fine jewellery, private-label manufacturing and calibrated lab-grown and natural diamonds and gemstones from a third-generation jewellery manufacturer. Export to the USA, UK, Australia, UAE and EU.",
  alternates: { canonical: "/trade" },
};

const offers = [
  [
    Boxes,
    "Wholesale collections",
    "All 200 catalogue designs available to retailers, with tiered pricing and low minimums for first orders.",
  ],
  [
    PenTool,
    "Private label & OEM",
    "Your designs, your hallmark and packaging. CAD, samples and production handled in our workshop.",
  ],
  [
    Gem,
    "Stones",
    "Calibrated melee and certified centre stones, lab-grown and natural, matched to your specifications.",
  ],
  [
    FileCheck2,
    "Quality & paperwork",
    "Hallmarking, IGI / GIA reports, detailed invoices and export documents prepared for customs.",
  ],
  [
    Globe2,
    "Export logistics",
    "Insured shipping to the USA, UK, Australia, the UAE and the EU, with clear incoterms.",
  ],
  [
    PackageCheck,
    "Reliable lead times",
    "Agreed production calendars and photo updates on every order.",
  ],
];

export default function TradePage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Trade" }]}
        eyebrow="B2B · Trade partners"
        title="A manufacturing partner with three generations of craft"
        intro="We supply jewellery stores, designers and brands with handcrafted fine jewellery, private-label production and stones, from our workshop to your counter."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map(([Icon, t, d]) => {
            const I = Icon as typeof Boxes;
            return (
              <div
                key={t as string}
                className="rounded-3xl bg-white p-7 ring-1 ring-line"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-maroon-soft text-maroon">
                  <I className="h-6 w-6" aria-hidden />
                </span>
                <p className="mt-5 font-display text-2xl">{t as string}</p>
                <p className="mt-2 text-sm text-muted">{d as string}</p>
              </div>
            );
          })}
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-10 lg:grid-cols-[1fr_1.2fr] lg:px-8">
        <div>
          <h2 className="font-display text-4xl text-maroon-deep">
            How trade works
          </h2>
          <ol className="mt-6 space-y-5">
            {[
              [
                "Apply",
                "Send your company details. We reply within one business day with our trade catalogue and price list.",
              ],
              [
                "Sample",
                "Order samples or a starter assortment to check quality in person.",
              ],
              [
                "Order",
                "Confirm designs, metals and quantities. We share a production calendar and proforma invoice.",
              ],
              [
                "Deliver",
                "Pieces are hallmarked, certified where applicable, packed and shipped insured to your door.",
              ],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-line lg:p-8">
          <p className="font-display text-3xl">Open a trade account</p>
          <p className="mt-1 text-sm text-muted">
            Trade pricing is shared after we verify your business.
          </p>
          <EnquiryForm kind="Trade" />
        </div>
      </section>
    </>
  );
}
