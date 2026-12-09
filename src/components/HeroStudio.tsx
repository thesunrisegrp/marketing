"use client";

import Link from "next/link";
import { useState } from "react";
import {
  type MetalId,
  metalFamilies,
  type ShapeId,
  shapes,
} from "@/lib/catalog";
import { JewelArt } from "./JewelArt";
import { ShapeIcon } from "./ShapeIcon";

const metalFor: Record<string, MetalId> = {
  yellow: "18k-yellow",
  rose: "18k-rose",
  white: "18k-white",
  black: "18k-black",
  platinum: "platinum",
};

const styles = ["Solitaire", "Halo", "Three-Stone", "Hidden Halo"];

/** Interactive ring studio for the homepage hero. */
export function HeroStudio() {
  const [shape, setShape] = useState<ShapeId>("oval");
  const [family, setFamily] = useState("yellow");
  const [style, setStyle] = useState("Halo");

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_80px_-40px_rgba(92,20,38,0.45)] ring-1 ring-line">
        <JewelArt
          category="engagement-rings"
          style={style}
          shape={shape}
          gem="diamond"
          metal={metalFor[family]}
          seed="hero"
          className="aspect-square w-full"
          title={`${style} engagement ring, ${shape} cut`}
        />
        <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-maroon backdrop-blur">
          Ring studio · try it
        </div>
      </div>
      <div className="relative -mt-10 mx-3 rounded-2xl border border-line bg-white/95 p-4 shadow-xl backdrop-blur sm:mx-6">
        <div
          className="flex gap-1.5 overflow-x-auto scrollbar-none"
          role="radiogroup"
          aria-label="Diamond shape"
        >
          {shapes.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={shape === s.id}
              aria-label={s.label}
              onClick={() => setShape(s.id)}
              className={`flex min-w-[52px] flex-col items-center gap-0.5 rounded-lg px-1.5 py-1.5 text-[0.6rem] transition ${shape === s.id ? "bg-maroon-soft text-maroon-deep" : "text-muted hover:text-ink"}`}
            >
              <ShapeIcon shape={s.id} className="h-6 w-6" />
              {s.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5" role="radiogroup" aria-label="Metal">
            {metalFamilies
              .filter((m) => m.id !== "silver")
              .map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={family === m.id}
                  aria-label={m.label}
                  title={m.label}
                  onClick={() => setFamily(m.id)}
                  className={`h-7 w-7 rounded-full border ${family === m.id ? "border-maroon ring-2 ring-maroon/30" : "border-line"}`}
                  style={{ background: m.swatch }}
                />
              ))}
          </div>
          <div className="flex gap-1" role="radiogroup" aria-label="Setting">
            {styles.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={style === s}
                onClick={() => setStyle(s)}
                className={`rounded-full px-2.5 py-1 text-[0.68rem] font-medium ${style === s ? "bg-ink text-white" : "bg-sand text-ink"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <Link
          href={`/shop/engagement-rings?shape=${shape}&metal=${family}`}
          className="mt-3 block text-center text-xs font-semibold uppercase tracking-[0.16em] text-maroon hover:underline"
        >
          See {shapes.find((s) => s.id === shape)?.label.toLowerCase()}{" "}
          engagement rings →
        </Link>
      </div>
    </div>
  );
}
