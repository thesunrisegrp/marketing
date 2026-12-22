"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import { loadMap, paintStones } from "@/lib/paint";

/** Studio pictures are measured in this frame, whatever size they are shown at. */
export const FRAME = [1600, 2000] as const;

export type Box = readonly [
  left: number,
  top: number,
  width: number,
  height: number,
];

/** Places something over a studio picture that fills its parent. */
export const placed = ([x, y, w, h]: Box) => ({
  left: `${(x / FRAME[0]) * 100}%`,
  top: `${(y / FRAME[1]) * 100}%`,
  width: `${(w / FRAME[0]) * 100}%`,
  height: `${(h / FRAME[1]) * 100}%`,
});

/**
 * The stones of a piece in a chosen gem, painted over its studio picture (see
 * lib/paint.ts). It covers only the stones; the metal and the diamonds beside
 * them stay as they are in the picture.
 */
export function StoneLayer({
  map,
  box,
  stone,
  run,
}: {
  /** The map of the stones, under public/studio. */
  map: string;
  box: Box;
  stone: string;
  run?: "x" | "y" | "loop";
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let live = true;
    // Only the pictures near the screen are painted.
    const near = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        near.disconnect();
        loadMap(asset(`/studio/${map}.webp`))
          .then((m) => {
            if (!live) return;
            const picture = paintStones(m, stone, run);
            c.width = m.width;
            c.height = m.height;
            c.getContext("2d")?.putImageData(picture, 0, 0);
            c.style.opacity = "1";
          })
          .catch(() => {});
      },
      { rootMargin: "300px" },
    );
    near.observe(c);
    return () => {
      live = false;
      near.disconnect();
    };
  }, [map, stone, run]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="absolute opacity-0 transition-opacity duration-500"
      style={placed(box)}
    />
  );
}
