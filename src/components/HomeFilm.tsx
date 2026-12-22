"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import type { Film } from "@/lib/films";
import { FilmSources } from "./LoopFilm";

const UPRIGHT = "(max-aspect-ratio: 1/1)";

/**
 * The homepage film: one continuous film, in a wide cut and in an upright cut
 * for phones. It starts by itself, runs its full length and loops without a
 * break. The line at the bottom shows how far it has run, and the button
 * pauses it. Visitors who prefer reduced motion see the first picture and can
 * start the film themselves.
 */
export function HomeFilm({ wide, tall }: { wide: Film; tall: Film }) {
  const video = useRef<HTMLVideoElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const [upright, setUpright] = useState<boolean | null>(null);
  const [shown, setShown] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Choose the cut that fits the screen, and change it when a phone is turned.
  useEffect(() => {
    const query = window.matchMedia(UPRIGHT);
    const pick = () => {
      setShown(false);
      setUpright(query.matches);
    };
    pick();
    query.addEventListener("change", pick);
    return () => query.removeEventListener("change", pick);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (upright === null || !v) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.play().catch(() => {});
    }
  }, [upright]);

  const film = upright ? tall : wide;
  const fill = "absolute inset-0 h-full w-full object-cover";
  return (
    <>
      <picture>
        <source media={UPRIGHT} srcSet={asset(`/film/${tall.file}.webp`)} />
        <img
          src={asset(`/film/${wide.file}.webp`)}
          alt={wide.label}
          fetchPriority="high"
          className={fill}
        />
      </picture>
      {upright !== null && (
        <video
          key={film.file}
          ref={video}
          className={`${fill} transition-opacity duration-500 ${shown ? "opacity-100" : "opacity-0"}`}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          onPlaying={() => {
            setShown(true);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (line.current && v.duration) {
              line.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
            }
          }}
        >
          <FilmSources file={film.file} />
        </video>
      )}
      <button
        type="button"
        onClick={() => {
          const v = video.current;
          if (!v) return;
          if (v.paused) v.play().catch(() => {});
          else v.pause();
        }}
        aria-label={playing ? "Pause the film" : "Play the film"}
        className="absolute bottom-6 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 text-white transition-colors hover:bg-white hover:text-ink lg:bottom-9 lg:right-10"
      >
        {playing ? (
          <Pause className="h-4 w-4" strokeWidth={1.4} />
        ) : (
          <Play className="h-4 w-4 translate-x-px" strokeWidth={1.4} />
        )}
      </button>
      <span className="absolute inset-x-0 bottom-0 z-10 h-[2px] bg-white/20">
        <span
          ref={line}
          className="block h-full origin-left scale-x-0 bg-white/80 transition-transform duration-300 ease-linear"
        />
      </span>
    </>
  );
}
