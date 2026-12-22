"use client";

import { useState } from "react";
import { ShapeIcon } from "@/components/ShapeIcon";
import { type ShapeId, shapes, stoneSize } from "@/lib/stones";

const CARATS = [0.5, 1, 1.5, 2, 3];
/** Pixels for each millimeter, so that the sizes compare fairly. */
const SCALE = 11;

/** One shape at five weights, all drawn to the same scale. */
export function CaratScale() {
  const [id, setId] = useState<ShapeId>("round");
  const shape = shapes.find((s) => s.id === id) ?? shapes[0];
  return (
    <div>
      <ul className="scrollbar-none -mx-5 flex gap-x-6 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {shapes.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className="chip"
              aria-pressed={s.id === id}
              onClick={() => setId(s.id)}
            >
              {s.label}
            </button>
          </li>
        ))}
      </ul>
      <ul className="scrollbar-none mt-8 flex items-end justify-between gap-6 overflow-x-auto pb-2">
        {CARATS.map((ct) => {
          // Pictures are square with a small margin around the long side.
          const px = (shape.mm[0] * Math.cbrt(ct) * SCALE) / 0.97;
          return (
            <li key={ct} className="shrink-0 text-center">
              <span
                className="mx-auto flex items-center justify-center"
                style={{ width: px, height: px }}
              >
                <ShapeIcon
                  shape={id}
                  sizes="160px"
                  className="h-full w-full drop-shadow-[0_10px_10px_rgba(40,56,70,0.22)]"
                />
              </span>
              <span className="mt-4 block font-display text-xl">{ct} ct</span>
              <span className="mt-1 block text-[0.78rem] text-muted">
                {stoneSize(id, ct)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
