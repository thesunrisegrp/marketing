"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import type { Film } from "@/lib/films";
import { FilmSources } from "./LoopFilm";

const UPRIGHT = "(max-aspect-ratio: 1/1)";
const LOUD = 0.85;
const ROUND =
  "flex h-11 items-center justify-center rounded-full border border-white/50 text-white transition-colors hover:bg-white hover:text-ink";

/**
 * The homepage film: one continuous film, in a wide cut and in an upright cut
 * for phones. It starts by itself, runs its full length and loops without a
 * break. The line at the bottom shows how far it has run, and the button
 * pauses it. Visitors who prefer reduced motion see the first picture and can
 * start the film themselves.
 *
 * The music is as long as the film. Browsers let a page play sound only after
 * a tap, so it waits behind its own button. It fades in and out, stops with
 * the film, and rests while the film is out of sight.
 */
export function HomeFilm({
  wide,
  tall,
  music,
}: {
  wide: Film;
  tall: Film;
  /** File name in /public/film, without its ending. */
  music: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const fade = useRef(0);
  const [upright, setUpright] = useState<boolean | null>(null);
  const [shown, setShown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [inView, setInView] = useState(true);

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

  // The film is in sight while part of it is on a visible page.
  useEffect(() => {
    const v = video.current;
    if (upright === null || !v) return;
    let near = true;
    const tell = () => setInView(near && !document.hidden);
    const seen = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        tell();
      },
      { threshold: 0.15 },
    );
    seen.observe(v);
    document.addEventListener("visibilitychange", tell);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", tell);
    };
  }, [upright]);

  /** Glides the music to a loudness; at zero it pauses. */
  const glide = useCallback((to: number) => {
    const a = audio.current;
    if (!a) return;
    cancelAnimationFrame(fade.current);
    const from = a.paused ? 0 : a.volume;
    const start = performance.now();
    const time = to > from ? 1600 : 500;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / time);
      a.volume = from + (to - from) * t;
      if (t < 1) fade.current = requestAnimationFrame(step);
      else if (to === 0) a.pause();
    };
    fade.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    if (sound && playing && inView) {
      if (a.paused) {
        a.volume = 0;
        a.play()
          .then(() => glide(LOUD))
          .catch(() => setSound(false));
      } else glide(LOUD);
    } else if (!a.paused) glide(0);
  }, [sound, playing, inView, glide]);

  const toggleSound = () => {
    const v = video.current;
    const a = audio.current;
    if (!a || !v) return;
    if (sound) {
      setSound(false);
      return;
    }
    // Start inside the tap itself, at the same place as the film.
    a.volume = 0;
    a.currentTime = v.currentTime;
    a.play()
      .then(() => glide(LOUD))
      .catch(() => setSound(false));
    if (v.paused) v.play().catch(() => {});
    setSound(true);
  };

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
      {/* biome-ignore lint/a11y/useMediaCaption: music without words */}
      <audio ref={audio} loop preload="none">
        <source src={asset(`/film/${music}.m4a`)} type="audio/mp4" />
        <source src={asset(`/film/${music}.ogg`)} type="audio/ogg" />
      </audio>
      <div className="absolute inset-x-4 bottom-6 z-10 flex justify-between gap-3 lg:inset-x-10 lg:bottom-9 lg:justify-end">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          className={`${ROUND} gap-2.5 px-4 text-[0.64rem] uppercase tracking-[0.2em]`}
        >
          {sound ? (
            <Volume2 className="h-4 w-4" strokeWidth={1.4} aria-hidden />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={1.4} aria-hidden />
          )}
          {sound ? "Music on" : "Play music"}
        </button>
        <button
          type="button"
          onClick={() => {
            const v = video.current;
            if (!v) return;
            if (v.paused) v.play().catch(() => {});
            else v.pause();
          }}
          aria-label={playing ? "Pause the film" : "Play the film"}
          className={`${ROUND} w-11`}
        >
          {playing ? (
            <Pause className="h-4 w-4" strokeWidth={1.4} />
          ) : (
            <Play className="h-4 w-4 translate-x-px" strokeWidth={1.4} />
          )}
        </button>
      </div>
      <span className="absolute inset-x-0 bottom-0 z-10 h-[2px] bg-white/20">
        <span
          ref={line}
          className="block h-full origin-left scale-x-0 bg-white/80 transition-transform duration-300 ease-linear"
        />
      </span>
    </>
  );
}
