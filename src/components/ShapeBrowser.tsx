"use client";

import Link from "next/link";
import { useState } from "react";
import { ShapeIcon } from "@/components/ShapeIcon";
import { asset } from "@/lib/asset";
import type { ShapeId } from "@/lib/catalog";

type Mode = "diamond" | "gemstone";

/** The colour each shape is shown in on the gemstone side, and its tile tint. */
export const GEM_SHAPES: Record<
  ShapeId,
  { gem: string; tint: string; ring: string }
> = {
  round: { gem: "Blue", tint: "#e4efff", ring: "#9cc0ff" },
  oval: { gem: "Pink", tint: "#ffe6f0", ring: "#ffa8c9" },
  cushion: { gem: "Ruby red", tint: "#ffe3e6", ring: "#ff9aa6" },
  emerald: { gem: "Emerald green", tint: "#e0f6ec", ring: "#8fdcb8" },
  princess: { gem: "Canary yellow", tint: "#fff5d6", ring: "#ffd96b" },
  pear: { gem: "Aqua", tint: "#e0f7fb", ring: "#8ddcec" },
  marquise: { gem: "Violet", tint: "#f0e8ff", ring: "#c6a8ff" },
  radiant: { gem: "Yellow", tint: "#fff3d1", ring: "#ffd25e" },
  asscher: { gem: "Sapphire blue", tint: "#e6ebff", ring: "#a3b2ff" },
  heart: { gem: "Pink", tint: "#ffe6ef", ring: "#ff9fc2" },
};

/** Coloured stones in the collection, used for the gemstone links. */
const COLOUR_GEMS = "pink-diamond,yellow-diamond,blue-diamond";

/**
 * Browse by shape, with a switch between diamonds and gemstones. Each shape
 * sits on a bright tile; on the gemstone side the same ten shapes are shown
 * as coloured stones and lead to the coloured pieces in that shape.
 */
export function ShapeBrowser({
  shapes,
}: {
  shapes: { id: ShapeId; label: string }[];
}) {
  const [mode, setMode] = useState<Mode>("diamond");
  return (
    <div>
      <div
        role="tablist"
        aria-label="Diamonds or gemstones"
        className="mx-auto mt-8 flex w-fit border border-ink/80 p-1"
      >
        {(
          [
            ["diamond", "Diamonds"],
            ["gemstone", "Gemstones"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={`px-6 py-2.5 text-[0.68rem] uppercase tracking-[0.22em] transition-colors ${mode === id ? "bg-ink text-white" : "text-ink hover:bg-champagne"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <ul className="mx-auto mt-12 grid max-w-6xl grid-cols-5 gap-x-2 gap-y-8 px-4 lg:grid-cols-10">
        {shapes.map((s) => {
          const g = GEM_SHAPES[s.id];
          const gem = mode === "gemstone";
          return (
            <li key={s.id}>
              <Link
                href={
                  gem
                    ? `/shop?shape=${s.id}&gem=${COLOUR_GEMS}`
                    : `/shop?shape=${s.id}`
                }
                className="group flex flex-col items-center gap-3 text-[0.66rem] uppercase tracking-[0.16em] text-ink/70 hover:text-ink"
              >
                <span
                  className="flex h-16 w-16 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.9),0_6px_18px_-8px_rgba(20,20,40,0.25)] transition-transform duration-500 group-hover:-translate-y-1 lg:h-[5.5rem] lg:w-[5.5rem]"
                  style={{
                    background: gem
                      ? `radial-gradient(circle at 35% 30%, #ffffff 0%, ${g.tint} 55%, ${g.ring} 140%)`
                      : "radial-gradient(circle at 35% 30%, #ffffff 0%, #f4f7ff 45%, #e6e9ff 70%, #ffeef6 100%)",
                  }}
                >
                  {gem ? (
                    // biome-ignore lint/performance/noImgElement: our own small static renders
                    <img
                      src={asset(`/gems/shapes/${s.id}.webp`)}
                      alt={`${s.label} ${g.gem.toLowerCase()} gemstone`}
                      width={160}
                      height={160}
                      loading="lazy"
                      className="h-12 w-12 object-contain transition-transform duration-500 group-hover:scale-110 lg:h-16 lg:w-16"
                    />
                  ) : (
                    <ShapeIcon
                      shape={s.id}
                      alt={`${s.label} diamond`}
                      className="h-12 w-12 transition-transform duration-500 group-hover:scale-110 lg:h-16 lg:w-16"
                    />
                  )}
                </span>
                {s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
