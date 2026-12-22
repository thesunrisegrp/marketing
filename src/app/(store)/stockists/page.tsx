import { FileText, LogIn } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InquiryForm } from "@/components/InquiryForm";
import { Breadcrumbs } from "@/components/PageHero";
import { formatPrice } from "@/lib/currency";
import {
  dutyNote,
  starterRow,
  starters,
  termsAtAGlance,
  termsNote,
  whyStock,
} from "@/lib/stockists";

export const metadata: Metadata = {
  title: "Become a Stockist",
  description:
    "Stock Aurevane fine jewelry: made in our own workshop, lab-grown and natural diamonds, private label, low first orders. Apply in two minutes.",
  alternates: { canonical: "/stockists" },
};

export default function StockistsPage() {
  const rows = starters().map(starterRow);
  return (
    <>
      <section className="border-b border-line bg-sand">
        <div className="mx-auto max-w-[1440px] px-6 pb-16 pt-8 lg:px-10 lg:pb-24">
          <Breadcrumbs items={[{ label: "Become a stockist" }]} />
          <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow">For retailers and designers</p>
              <h1 className="mt-5 max-w-2xl font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
                Fine jewelry for your store, straight from our bench.
              </h1>
              <p className="mt-6 max-w-xl leading-relaxed text-muted">
                Aurevane is the jewelry house of The Sunrise Group, three
                generations of jewelers. We make for independent stores,
                designers and private-label partners in the US, UK, Canada,
                Australia, the UAE and Italy.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <a href="#apply" className="btn btn-primary">
                Apply to stock
              </a>
              <Link href="/stockists/lookbook" className="btn btn-outline">
                <FileText className="h-4 w-4" aria-hidden /> Lookbook
              </Link>
              <Link href="/retailers" className="btn btn-outline">
                <LogIn className="h-4 w-4" aria-hidden /> Partner sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10">
        <p className="eyebrow">Why stock Aurevane</p>
        <ul className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {whyStock.map((w) => (
            <li key={w.title} className="border-t border-line pt-6">
              <h2 className="font-display text-2xl">{w.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {w.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-champagne/40">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-24 lg:px-10">
          <div>
            <p className="eyebrow">Terms at a glance</p>
            <h2 className="mt-5 font-display text-4xl">
              Simple terms, in writing.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
              {termsNote}
            </p>
            <p className="mt-8 max-w-md border-l-2 border-maroon pl-5 text-sm leading-relaxed">
              {dutyNote}
            </p>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {termsAtAGlance.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
                <dt className="label-caps text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">A first look</p>
            <h2 className="mt-5 font-display text-4xl">Twenty to start with</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              Twenty designs from across the house, with their retail prices in
              US dollars. Trade prices are private: you see yours in your own
              catalog, after you sign in with the login we issue to your store.
            </p>
          </div>
          <Link href="/stockists/lookbook" className="btn btn-outline">
            <FileText className="h-4 w-4" aria-hidden /> Lookbook (print or PDF)
          </Link>
        </div>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="label-caps border-b border-ink text-muted">
                <th className="py-3 pr-4 font-normal">Design</th>
                <th className="py-3 pr-4 font-normal">Metal</th>
                <th className="py-3 pr-4 text-right font-normal">Retail</th>
                <th className="py-3 pr-10 text-right font-normal">Min.</th>
                <th className="py-3 font-normal">Lead time</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.sku} className="border-b border-line">
                  <td className="py-3 pr-4">
                    <Link
                      href={`/product/${r.slug}`}
                      className="hover:underline"
                    >
                      {r.name}
                    </Link>
                    <span className="block text-xs text-muted">
                      {r.sku} · {r.category}
                    </span>
                  </td>
                  <td className="py-3 pr-4">{r.metal}</td>
                  <td className="py-3 pr-4 text-right">
                    {formatPrice(r.retail)}
                  </td>
                  <td className="py-3 pr-10 text-right">{r.moq}</td>
                  <td className="py-3 text-muted">{r.lead}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="apply" className="scroll-mt-28 border-t border-line bg-sand">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-24 lg:px-10">
          <div>
            <p className="eyebrow">Apply</p>
            <h2 className="mt-5 font-display text-4xl">Apply to stock</h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              Tell us about your store. We answer every application within two
              business days. Approved partners receive a personal login, with a
              catalog, prices and order sheet of their own.
            </p>
            <p className="mt-6 text-sm text-muted">
              Already a partner?{" "}
              <Link href="/retailers" className="text-ink underline">
                Sign in to the portal
              </Link>
              .
            </p>
          </div>
          <InquiryForm kind="Trade" />
        </div>
      </section>
    </>
  );
}
