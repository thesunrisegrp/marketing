"use client";

import { useId, useState } from "react";
import { StonePicture } from "@/components/ShapeIcon";
import { asset } from "@/lib/asset";

/** Colour grades with the tint they lend the stone, and what they look like. */
const GRADES: [grade: string, tint: string, note: string][] = [
  ["D", "#ffffff", "Colourless: the rarest and whitest grade."],
  ["E", "#fffefb", "Colourless. Only a trained eye tells it from D."],
  ["F", "#fffdf5", "Colourless, even beside a whiter stone."],
  ["G", "#fffaeb", "Near colourless: looks white once it is set."],
  [
    "H",
    "#fff7e0",
    "Near colourless: looks white, above all in yellow or rose gold.",
  ],
  ["I", "#fff2d0", "A first hint of warmth, seen from the side."],
  ["J", "#ffedbf", "Gently warm; lovely in yellow gold."],
  ["K", "#fee6ab", "Faint warmth, visible from above."],
  ["L", "#fddf99", "Warm, with a candle-lit glow."],
  ["M", "#fcd887", "Clearly warm, a vintage look."],
];

/** Slide from D to M and watch the same stone turn warmer. */
export function ColourScale() {
  const id = useId();
  const [i, setI] = useState(1);
  const [grade, tint, note] = GRADES[i];
  const mask = `url(${asset("/stones/480/round.webp")})`;
  return (
    <div className="grid items-center gap-8 sm:grid-cols-[1fr_1.1fr] lg:gap-14">
      <span className="relative mx-auto block aspect-square w-full max-w-[300px]">
        <StonePicture
          name="round"
          sizes="300px"
          className="absolute inset-0 h-full w-full"
        />
        <span
          aria-hidden
          className="absolute inset-0 mix-blend-multiply transition-colors duration-300"
          style={{
            backgroundColor: tint,
            maskImage: mask,
            WebkitMaskImage: mask,
            maskSize: "contain",
            WebkitMaskSize: "contain",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskPosition: "center",
            WebkitMaskPosition: "center",
          }}
        />
      </span>
      <div>
        <p className="font-display text-6xl leading-none">{grade}</p>
        <p className="mt-4 min-h-[3.2em] leading-relaxed text-muted">{note}</p>
        <label htmlFor={id} className="sr-only">
          Colour grade, from D to M
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={GRADES.length - 1}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          aria-valuetext={`Grade ${grade}`}
          className="mt-4 h-11 w-full cursor-pointer accent-ink"
        />
        <div className="flex justify-between text-[0.78rem] text-muted">
          {GRADES.map(([g], n) => (
            <button
              key={g}
              type="button"
              tabIndex={-1}
              onClick={() => setI(n)}
              className={`w-6 text-center ${n === i ? "text-ink" : ""}`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
