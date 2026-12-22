import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { type Film, films } from "@/lib/films";
import { photos, type SitePhoto } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Photography Credits",
  description:
    "Credits for the films and photographs on the Aurevane website, with the maker of each one.",
  alternates: { canonical: "/credits" },
  robots: { index: false },
};

const out = {
  rel: "noopener noreferrer",
  target: "_blank",
  className: "underline underline-offset-4 hover:text-maroon",
};

/** Each credited clip or photo once, even where two crops of it are used. */
const once = <T extends { url: string }>(list: T[]) => [
  ...new Map(list.map((x) => [x.url, x])).values(),
];

export default function CreditsPage() {
  const clips = once(
    (Object.values(films) as Film[]).flatMap((f) =>
      f.credits.map((c) => ({ ...c, label: f.label })),
    ),
  );
  const pictures = once(
    (Object.values(photos) as SitePhoto[]).flatMap((p) =>
      p.credit ? [{ ...p.credit, label: p.alt }] : [],
    ),
  );
  return (
    <>
      <PageHero
        crumbs={[{ label: "Photography credits" }]}
        title="Photography"
        intro="Pictures of our pieces, loose stones, certificate and presentation box are our own studio images. Until our own campaign is photographed, the people on this site come from photographers who share their work for free commercial use. The jewellery they wear is similar to ours; your own piece is photographed for your approval before dispatch."
      />
      <div className="mx-auto grid max-w-5xl gap-14 px-6 py-16 md:grid-cols-2 lg:py-20">
        <section>
          <h2 className="font-display text-3xl">Films</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Cut, slowed and colour-graded by us from clips on Pexels, under the{" "}
            <a href="https://www.pexels.com/license/" {...out}>
              Pexels licence
            </a>
            .
          </p>
          <ul className="mt-6 divide-y divide-line border-y border-line text-sm">
            {clips.map((c) => (
              <li key={c.url} className="flex justify-between gap-6 py-3">
                <span className="text-muted">{c.label}</span>
                <a href={c.url} {...out}>
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-3xl">Photographs</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Under the{" "}
            <a href="https://www.pexels.com/license/" {...out}>
              Pexels
            </a>{" "}
            and{" "}
            <a href="https://unsplash.com/license" {...out}>
              Unsplash
            </a>{" "}
            licences.
          </p>
          <ul className="mt-6 divide-y divide-line border-y border-line text-sm">
            {pictures.map((c) => (
              <li key={c.url} className="flex justify-between gap-6 py-3">
                <span className="text-muted">{c.label}</span>
                <a href={c.url} {...out}>
                  {c.name} / {c.source}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
