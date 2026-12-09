import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { policies } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Client Care & Policies",
  description:
    "Returns and refunds, shipping and duties, warranty and resizing, privacy and terms of sale at The Sunrise Group · Jewellers.",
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
            className="rounded-3xl bg-white p-7 ring-1 ring-line transition hover:ring-maroon/40"
          >
            <p className="font-display text-2xl text-maroon-deep">{p.title}</p>
            <p className="mt-2 text-sm text-muted">{p.summary}</p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-maroon">
              Read →
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
