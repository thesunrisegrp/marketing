"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductImage } from "@/components/ProductImage";
import { ToneSwitch } from "@/components/ToneSwitch";
import type { CategoryId, Product, Tone } from "@/lib/catalog";
import { gemById, gemsIn, type StoneGroupId } from "@/lib/stones";
import { GemIcon } from "./ShapeIcon";

export type CategoryTile = {
  id: CategoryId;
  label: string;
  /** The piece that stands for the category, in any stone. */
  piece: Product;
  /** Designs that can be set with each stone. */
  count: Record<string, number>;
};

/** The families of colored stones; diamonds have their own side. */
const FAMILIES: { id: StoneGroupId; label: string }[] = [
  { id: "precious", label: "Precious" },
  { id: "semi-precious", label: "Semi-precious" },
  { id: "lab", label: "Lab-created" },
];

/**
 * The five categories as five equal tiles: every piece is photographed at the
 * same size and in the same place. The switch goes from diamonds to color,
 * and any stone picked under it is set in all five pieces at once.
 */
export function CategoryTiles({ tiles }: { tiles: CategoryTile[] }) {
  const [tone, setTone] = useState<Tone>("diamond");
  const [family, setFamily] = useState<StoneGroupId>("precious");
  const [picked, setPicked] = useState<Record<Tone, string>>({
    diamond: "diamond",
    color: "ruby",
  });
  const stone = picked[tone];
  const stones = gemsIn(tone === "diamond" ? "diamonds" : family);
  const pick = (id: string) => setPicked((p) => ({ ...p, [tone]: id }));
  const openFamily = (id: StoneGroupId) => {
    setFamily(id);
    setPicked((p) => ({ ...p, color: gemsIn(id)[0].id }));
  };
  return (
    <>
      <ToneSwitch
        value={tone}
        onChange={(v) => v !== "all" && setTone(v)}
        withAll={false}
        className="mx-auto mt-8"
      />
      {tone === "color" && (
        <div className="mt-7 flex justify-center gap-6 sm:gap-9">
          {FAMILIES.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={family === f.id}
              onClick={() => openFamily(f.id)}
              className={`min-h-10 border-b text-[0.82rem] transition-colors sm:text-sm ${family === f.id ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
      <ul
        aria-label="Stones"
        className="scrollbar-none -mx-4 mt-6 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-auto lg:max-w-[1080px] lg:flex-wrap lg:justify-center lg:gap-y-3 lg:px-0 [&>li:first-child]:ml-auto [&>li:last-child]:mr-auto lg:[&>li:first-child]:ml-0 lg:[&>li:last-child]:mr-0"
      >
        {stones.map((g) => (
          <li key={g.id} className="shrink-0">
            <button
              type="button"
              aria-pressed={stone === g.id}
              onClick={() => pick(g.id)}
              className="swatch-tile w-[5.4rem]"
            >
              <GemIcon gem={g.id} sizes="52px" className="h-12 w-12" />
              <span className="leading-tight">{g.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:mt-12 lg:grid-cols-5 lg:gap-x-5">
        {tiles.map((c) => (
          <li key={c.id}>
            <Link
              href={`/shop/${c.id}?gem=${stone}`}
              className="group block text-center"
            >
              <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
                <ProductImage
                  product={c.piece}
                  stone={stone}
                  sizes="(min-width: 1440px) 270px, (min-width: 1024px) 19vw, (min-width: 640px) 33vw, 50vw"
                  className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                />
              </span>
              <span className="mt-5 block font-display text-2xl leading-none">
                {c.label}
              </span>
              <span className="mt-2 block text-[0.78rem] text-muted">
                {c.count[stone]} designs in {gemById[stone].label.toLowerCase()}
              </span>
            </Link>
          </li>
        ))}
        <li className="lg:hidden">
          <Link
            href={`/shop?gem=${stone}`}
            className="flex aspect-[4/5] flex-col items-center justify-center bg-champagne px-4 text-center"
          >
            <span className="font-display text-2xl leading-tight">
              All jewelry
            </span>
            <span className="link-cta mt-5">Shop all</span>
          </Link>
        </li>
      </ul>
    </>
  );
}
