import Link from "next/link";
import {
  byFeatured,
  type CategoryId,
  categoryById,
  gemById,
  products,
  shapes,
  stoneInTone,
  tones,
} from "@/lib/catalog";
import { ProductImage } from "./ProductImage";
import { GemIcon, ShapeIcon } from "./ShapeIcon";

/** The stones most people ask for first. */
const ASKED_FOR = [
  "ruby",
  "sapphire",
  "emerald",
  "tanzanite",
  "lab-pink-diamond",
];

/**
 * The wide menu under a category: its kinds of piece, diamonds or color, the
 * shapes it comes in, and one piece in each.
 */
export function CategoryPanel({ id }: { id: CategoryId }) {
  const c = categoryById[id];
  const all = products.filter((p) => p.category === id).sort(byFeatured);
  const href = `/shop/${id}`;
  const cut = shapes.filter((s) => all.some((p) => p.shapes.includes(s.id)));
  const faces = [all[0], all.find((p) => p.tone === "color") ?? all[1]];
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
            ["Diamonds", `${href}?tone=diamond`, "diamond"],
            ...ASKED_FOR.map((g) => [gemById[g].label, `${href}?gem=${g}`, g]),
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
            <Link href={`${href}?tone=color`} className="hover:text-maroon">
              All color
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
        {tones.map((t, i) => (
          <Link
            key={t.id}
            href={`${href}?tone=${t.id}`}
            className="group block"
          >
            <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
              <ProductImage
                product={faces[i]}
                stone={stoneInTone(faces[i], t.id)}
                sizes="240px"
                className="transition-transform duration-700 group-hover:scale-105"
              />
            </span>
            <span className="mt-3 block text-center text-[0.68rem] uppercase tracking-[0.18em]">
              {t.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
