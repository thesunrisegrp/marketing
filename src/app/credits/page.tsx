import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { designPhotos, editorial, pexelsPage } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Photo Credits",
  description: "Credits for the photography used on this website.",
  alternates: { canonical: "/credits" },
  robots: { index: false },
};

export default function CreditsPage() {
  const all = [
    ...new Map(
      [...Object.values(editorial), ...designPhotos].map((p) => [
        p.id,
        { id: p.id, alt: p.alt },
      ]),
    ).values(),
  ];
  return (
    <>
      <PageHero
        crumbs={[{ label: "Photo credits" }]}
        eyebrow="Credits"
        title="Photography"
        intro="Until our own studio photography is ready, this site uses photographs published on Pexels under the Pexels Licence, which allows free commercial use. Most product photographs are by The Glorious Studio, a jewellery studio in Surat, India. Photographs show comparable handcrafted pieces; your piece is photographed for your approval before dispatch."
      />
      <div className="mx-auto max-w-4xl px-4 py-12 lg:px-8">
        <p className="text-sm text-muted">
          Licence:{" "}
          <a
            className="text-maroon underline"
            href="https://www.pexels.com/license/"
            rel="noopener noreferrer"
            target="_blank"
          >
            pexels.com/license
          </a>
          . Studio:{" "}
          <a
            className="text-maroon underline"
            href="https://www.pexels.com/@the-glorious-studio-3584518/"
            rel="noopener noreferrer"
            target="_blank"
          >
            The Glorious Studio on Pexels
          </a>
          .
        </p>
        <ul className="mt-8 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
          {all.map((p) => (
            <li key={p.id}>
              <a
                href={pexelsPage(p.id)}
                className="hover:text-maroon hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                {p.alt}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
