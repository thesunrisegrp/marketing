import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { policies } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Client Care & Policies",
  description:
    "How to order and pay, shipping and US duties, 30-day returns, the limited lifetime warranty, privacy and terms of sale at Aurevane.",
  alternates: { canonical: "/policies" },
};

export default function PoliciesIndex() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Policies" }]}
        eyebrow="Client care"
        title="Our promises to you"
      />
      <div className="mx-auto grid max-w-5xl gap-4 px-4 py-12 sm:grid-cols-2 lg:px-8">
        {policies.map((p) => (
          <Link
            key={p.slug}
            href={`/policies/${p.slug}`}
            className="border border-line bg-white p-7 transition-colors hover:border-ink sm:last:odd:col-span-2"
          >
            <p className="font-display text-2xl text-ink">{p.title}</p>
            <p className="mt-2 text-sm text-muted">{p.summary}</p>
            <p className="mt-5">
              <span className="link-cta">Read</span>
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
