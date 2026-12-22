import Link from "next/link";
import {
  byFeatured,
  type CategoryId,
  categoryById,
  gems,
  products,
  shapes,
} from "@/lib/catalog";
import { ProductImage } from "./ProductImage";
import { GemIcon, ShapeIcon } from "./ShapeIcon";

/** The stones most people ask for first. */
const GEM_ORDER = [
  "pink-diamond",
  "yellow-diamond",
  "blue-diamond",
  "blue-sapphire",
  "ruby",
  "emerald",
  "morganite",
];

/**
 * The wide menu under a category: its kinds of piece, white diamonds or
 * colour, the shapes it comes in, and one piece of each tone.
 */
export function CategoryPanel({ id }: { id: CategoryId }) {
  const c = categoryById[id];
  const all = products.filter((p) => p.category === id).sort(byFeatured);
  const href = `/shop/${id}`;
  const inColour = GEM_ORDER.filter((g) =>
    all.some((p) => p.gems.includes(g)),
  ).slice(0, 5);
  const cut = shapes.filter((s) => all.some((p) => p.shapes.includes(s.id)));
  const white = all.find((p) => p.tone === "white");
  const colour = all.find((p) => p.tone === "colour");
  return (
    <div className="mx-auto grid max-w-[1440px] grid-cols-[0.8fr_0.9fr_1.5fr_1.5fr] gap-12 px-10 py-10">
      <div>
        <p className="eyebrow mb-5">{c.label}</p>
        <ul className="space-y-3 text-[0.92rem]">
          <li>
            <Link href={href} className="hover:text-maroon">
              All {c.label.toLowerCase()}
            </Link>
          </li>
          {c.types.map((t) => (
            <li key={t.id}>
              <Link href={`${href}?type=${t.id}`} className="hover:text-maroon">
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="eyebrow mb-5">By stone</p>
        <ul className="space-y-3 text-[0.92rem]">
          {[
            ["White diamonds", `${href}?tone=white`, "diamond"],
            ...inColour.map((g) => [
              gems
                .find((x) => x.id === g)
                ?.label.replace(" Diamond", " diamond")
                .replace(" Sapphire", " sapphire") ?? g,
              `${href}?gem=${g}`,
              g,
            ]),
          ].map(([label, to, gem]) => (
            <li key={to}>
              <Link
                href={to}
                className="flex items-center gap-3 hover:text-maroon"
              >
                <GemIcon gem={gem} className="h-5 w-5" />
                {label}
              </Link>
            </li>
          ))}
          <li>
            <Link href={`${href}?tone=colour`} className="hover:text-maroon">
              All colour
            </Link>
          </li>
        </ul>
      </div>
      <div>
        <p className="eyebrow mb-5">By shape</p>
        <ul className="grid grid-cols-5 gap-x-2 gap-y-3">
          {cut.map((s) => (
            <li key={s.id}>
              <Link
                href={`${href}?shape=${s.id}`}
                className="swatch-tile"
                title={s.label}
              >
                <ShapeIcon shape={s.id} className="h-11 w-11" />
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[
          { p: white, label: "White diamonds", to: `${href}?tone=white` },
          { p: colour, label: "Colour", to: `${href}?tone=colour` },
        ].map(
          ({ p, label, to }) =>
            p && (
              <Link key={label} href={to} className="group block">
                <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
                  <ProductImage
                    product={p}
                    sizes="240px"
                    className="transition-transform duration-700 group-hover:scale-105"
                  />
                </span>
                <span className="mt-3 block text-center text-[0.68rem] uppercase tracking-[0.18em]">
                  {label}
                </span>
              </Link>
            ),
        )}
      </div>
    </div>
  );
}
