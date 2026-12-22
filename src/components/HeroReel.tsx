"use client";

import { useEffect, useState } from "react";
import type { ModelFilm } from "@/lib/films";

/**
 * The homepage film: a 30-second reel of models wearing the jewellery. Each
 * clip plays for `seconds`, then cross-fades to the next, and the reel loops.
 * Several panels can run the same reel with an offset, so the wide screen
 * shows three different moments at once. Still for reduced-motion visitors.
 */
export function HeroReel({
  clips,
  seconds = 6,
  offset = 0,
  label,
}: {
  clips: ModelFilm[];
  seconds?: number;
  offset?: number;
  label: string;
}) {
  const [index, setIndex] = useState(offset % clips.length);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: restart the timer for every clip
  useEffect(() => {
    if (reduced) return;
    const t = window.setTimeout(() => {
      setShown(false);
      window.setTimeout(() => setIndex((i) => (i + 1) % clips.length), 600);
    }, seconds * 1000);
    return () => window.clearTimeout(t);
  }, [index, seconds, clips.length, reduced]);

  const clip = clips[index];
  return (
    <video
      key={clip.id}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${shown ? "opacity-100" : "opacity-0"}`}
      src={clip.src}
      muted
      playsInline
      autoPlay={!reduced}
      preload="auto"
      aria-label={`${label}: ${clip.label}`}
      onPlaying={() => setShown(true)}
    />
  );
}
