import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { designPhotos, editorial, pexelsPage } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Photo Credits",
  description:
    "Credits for the photography and 3D renders used on the Aurevane website, with the photographers and licences for each image.",
  alternates: { canonical: "/credits" },
  robots: { index: false },
};

export default function CreditsPage() {
  const all = [
    ...new Map(
      [
        ...Object.values(editorial).map((e) => ({
          id: e.id,
          alt: e.alt,
          credit: e.credit,
        })),
        ...designPhotos.map((d) => ({
          id: d.id as number | string,
          alt: d.alt,
          credit: "Pexels",
        })),
      ].map((p) => [p.id, p]),
    ).values(),
  ];
  return (
    <>
      <PageHero
        crumbs={[{ label: "Photo credits" }]}
        eyebrow="Credits"
        title="Photography"
        intro="Diamond, gemstone and ring studio images are Aurevane's own renders. Until our own campaign photography is ready, this site also uses photographs and film published on Unsplash and Pexels under licences that allow free commercial use. They show comparable pieces; your own piece is photographed for your approval before dispatch."
      />
      <div className="mx-auto max-w-4xl px-4 py-12 lg:px-8">
        <p className="mb-6 text-sm text-muted">
          Homepage film: “Close-up of elegant woman showcasing stunning jewelry”
          by Ali Usman,{" "}
          <a
            href="https://www.pexels.com/video/31291145/"
            className="underline underline-offset-4"
          >
            Pexels
          </a>
          .
        </p>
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
                href={
                  typeof p.id === "number"
                    ? pexelsPage(p.id)
                    : "https://unsplash.com/license"
                }
                className="hover:text-maroon hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                {p.alt}
              </a>
              <span className="text-muted">
                {" "}
                · {p.credit === "Pexels" ? "Pexels" : `${p.credit} / Unsplash`}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
