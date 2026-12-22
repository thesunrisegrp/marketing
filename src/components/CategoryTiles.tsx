"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductImage } from "@/components/ProductImage";
import { ToneSwitch } from "@/components/ToneSwitch";
import type { CategoryId, Product, Tone } from "@/lib/catalog";

export type CategoryTile = {
  id: CategoryId;
  label: string;
  /** The piece that stands for the category, in white diamonds and in colour. */
  piece: Record<Tone, Product>;
  count: Record<Tone, number>;
};

/**
 * The five categories as five equal tiles: every piece is photographed at the
 * same size and in the same place, and one switch changes them all from white
 * diamonds to colour.
 */
export function CategoryTiles({ tiles }: { tiles: CategoryTile[] }) {
  const [tone, setTone] = useState<Tone>("white");
  return (
    <>
      <ToneSwitch
        value={tone}
        onChange={(v) => v !== "all" && setTone(v)}
        withAll={false}
        className="mx-auto mt-8"
      />
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 lg:mt-12 lg:grid-cols-5 lg:gap-x-5">
        {tiles.map((c) => (
          <li key={c.id}>
            <Link
              href={`/shop/${c.id}?tone=${tone}`}
              className="group block text-center"
            >
              <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
                {(["white", "colour"] as const).map((t) => (
                  <span
                    key={t}
                    className={`absolute inset-0 transition-opacity duration-700 ${tone === t ? "opacity-100" : "opacity-0"}`}
                  >
                    <ProductImage
                      product={c.piece[t]}
                      sizes="(min-width: 1440px) 270px, (min-width: 1024px) 19vw, (min-width: 640px) 33vw, 50vw"
                      className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                    />
                  </span>
                ))}
              </span>
              <span className="mt-5 block font-display text-2xl leading-none">
                {c.label}
              </span>
              <span className="mt-2 block text-[0.78rem] text-muted">
                {c.count[tone]} designs
              </span>
            </Link>
          </li>
        ))}
        <li className="lg:hidden">
          <Link
            href={`/shop?tone=${tone}`}
            className="flex aspect-[4/5] flex-col items-center justify-center bg-champagne px-4 text-center"
          >
            <span className="font-display text-2xl leading-tight">
              All jewellery
            </span>
            <span className="link-cta mt-5">Shop all</span>
          </Link>
        </li>
      </ul>
    </>
  );
}
