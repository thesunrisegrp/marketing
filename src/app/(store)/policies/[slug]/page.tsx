import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import {
  POLICY_STATUS,
  POLICY_UPDATED,
  policies,
  policyBySlug,
} from "@/lib/policies";
import { metaClip, site } from "@/lib/site";

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = policyBySlug.get(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: metaClip(p.summary),
    alternates: { canonical: `/policies/${p.slug}` },
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = policyBySlug.get(slug);
  if (!p) notFound();

  return (
    <>
      <PageHero
        crumbs={[{ href: "/policies", label: "Policies" }, { label: p.title }]}
        eyebrow="Client care"
        title={p.title}
        intro={p.summary}
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 lg:grid-cols-[220px_1fr] lg:px-8">
        <nav aria-label="Policies" className="hidden lg:block">
          <ul className="sticky top-24 space-y-2 text-sm">
            {policies.map((x) => (
              <li key={x.slug}>
                <Link
                  href={`/policies/${x.slug}`}
                  className={
                    x.slug === p.slug
                      ? "font-semibold text-maroon"
                      : "text-muted hover:text-ink"
                  }
                >
                  {x.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="prose-policy max-w-3xl">
          {POLICY_STATUS === "draft" && (
            <p className="mb-6 bg-sand px-4 py-3 text-sm">
              Draft policy, pending final review. Last updated {POLICY_UPDATED}.
            </p>
          )}
          {p.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((b) => {
                if (typeof b === "string") return <p key={b}>{b}</p>;
                const List = Array.isArray(b) ? "ul" : "ol";
                const items = Array.isArray(b) ? b : b.steps;
                return (
                  <List key={items[0]}>
                    {items.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </List>
                );
              })}
              {s.more && (
                <p>
                  <Link
                    href={s.more[0]}
                    className="text-maroon underline underline-offset-4"
                  >
                    {s.more[1]}
                  </Link>
                </p>
              )}
            </section>
          ))}
          <p className="mt-10 text-sm text-muted">
            Questions? Email{" "}
            <a href={`mailto:${site.email}`} className="text-maroon underline">
              {site.email}
            </a>{" "}
            or{" "}
            <Link href="/contact" className="text-maroon underline">
              contact us
            </Link>
            .
          </p>
        </article>
      </div>
    </>
  );
}
