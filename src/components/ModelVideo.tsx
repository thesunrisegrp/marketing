"use client";

import { useEffect, useRef, useState } from "react";
import type { ModelFilm } from "@/lib/films";

/**
 * A silent, looping campaign film that fills its (relatively positioned)
 * parent. It only loads and plays while on screen, fades in once it is
 * playing, and stays still for visitors who prefer reduced motion.
 */
export function ModelVideo({
  film,
  className = "",
  priority = false,
  position = "center",
}: {
  film: ModelFilm;
  className?: string;
  priority?: boolean;
  position?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(priority);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || reduced) return;
    if (visible) v.play().catch(() => {});
    else v.pause();
  }, [visible, reduced]);

  return (
    <video
      ref={ref}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? "opacity-100" : "opacity-0"} ${className}`}
      style={{ objectPosition: position }}
      src={visible || playing ? film.src : undefined}
      muted
      loop
      playsInline
      autoPlay={!reduced}
      preload={priority ? "auto" : "none"}
      aria-label={film.label}
      onPlaying={() => setPlaying(true)}
    />
  );
}
