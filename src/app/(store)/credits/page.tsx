import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { type Film, films } from "@/lib/films";
import { models, photos, type SitePhoto } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Photo & Music Credits",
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

type Credit = { label: string; name: string; urls: string[] };

/** One line for each picture and maker, with a link to every clip it uses. */
function byLabel(list: { label: string; name: string; url: string }[]) {
  const lines = new Map<string, Credit>();
  for (const { label, name, url } of list) {
    const line = lines.get(label + name) ?? { label, name, urls: [] };
    if (!line.urls.includes(url)) line.urls.push(url);
    lines.set(label + name, line);
  }
  return [...lines.values()];
}

function CreditList({ lines }: { lines: Credit[] }) {
  return (
    <ul className="mt-6 divide-y divide-line border-y border-line text-sm">
      {lines.map(({ label, name, urls: [first, ...more] }) => (
        <li
          key={first}
          className="grid grid-cols-[1fr_auto] items-baseline gap-6 py-3"
        >
          <span className="text-muted">{label}</span>
          <span className="max-w-[11rem] text-right">
            <a href={first} {...out}>
              {name}
            </a>
            {more.map((url, i) => (
              <a
                key={url}
                href={url}
                aria-label={`${name}, clip ${i + 2}`}
                {...out}
                className={`ml-2 ${out.className}`}
              >
                {i + 2}
              </a>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function CreditsPage() {
  const clips = byLabel(
    (Object.values(films) as Film[]).flatMap((f) =>
      f.credits.map((c) => ({ ...c, label: f.label })),
    ),
  );
  const pictures = byLabel(
    [
      ...(Object.values(photos) as SitePhoto[]).map((p) => ({
        label: p.alt,
        credit: p.credit,
      })),
      ...models,
    ].flatMap(({ label, credit }) =>
      credit
        ? [
            {
              label,
              name: `${credit.name} / ${credit.source}`,
              url: credit.url,
            },
          ]
        : [],
    ),
  );
  return (
    <>
      <PageHero
        crumbs={[{ label: "Credits" }]}
        title="Credits"
        intro="Pictures of our pieces, loose stones, certificate and presentation box are our own studio images. The people on this site come from photographers who share their work for free commercial use. On product pages we place our own piece in their photograph; elsewhere the jewelry they wear is similar to ours. Your own piece is photographed for your approval before it ships."
      />
      <div className="mx-auto grid max-w-5xl gap-14 px-6 py-16 md:grid-cols-2 lg:py-20">
        <section>
          <h2 className="font-display text-3xl">Films</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Cut, slowed and color-graded by us from clips on Pexels, under the{" "}
            <a href="https://www.pexels.com/license/" {...out}>
              Pexels license
            </a>
            .
          </p>
          <CreditList lines={clips} />
          <h2 className="mt-14 font-display text-3xl">Music</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The film on the homepage plays Erik Satie’s Gymnopédie No. 1, from
            1888, in our own setting for piano, harp and strings. The work is in
            the public domain. The instruments are the free MuseScore General
            sounds.
          </p>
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
            licenses.
          </p>
          <CreditList lines={pictures} />
        </section>
      </div>
    </>
  );
}
