"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import type { Film } from "@/lib/films";
import { AV1, FilmSources } from "./LoopFilm";

/** The shapes upright, duo and trio of globals.css, for the choice of films. */
const PHONE = "(max-aspect-ratio: 7/10)";
const TWO = "(min-aspect-ratio: 19/20)";
const THREE = "(min-aspect-ratio: 7/5)";

/** The place of the film that the music and the progress line follow. */
const LEAD = 1;
const LOUD = 0.85;
/** One transparent dot, for a panel that this window does not show. */
const NOTHING =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const FILL =
  "absolute inset-0 h-full w-full object-cover object-[50%_20%] upright:object-[50%_10%]";
const ROUND =
  "flex h-11 items-center justify-center rounded-full border border-white/50 text-white transition-colors hover:bg-white hover:text-ink";

/**
 * True where a chip in the device plays AV1. Software plays it too, but three
 * films at once are too much for an older laptop.
 */
async function chipPlaysAv1() {
  try {
    const { powerEfficient } = await navigator.mediaCapabilities.decodingInfo({
      type: "file",
      video: {
        contentType: AV1,
        width: 1080,
        height: 1350,
        bitrate: 1_600_000,
        framerate: 30,
      },
    });
    return powerEfficient;
  } catch {
    return false;
  }
}

/**
 * The homepage film. Every cut is upright, with the model's whole face in it,
 * so a laptop shows three films side by side, a square window two, a tablet
 * one, and a phone its own taller cut: no screen crops a face. They start by
 * themselves, run together for 44 seconds and loop without a break. The line
 * at the bottom shows how far they have run, and the button pauses them. They
 * rest while they are out of sight. Visitors who prefer reduced motion see the
 * first pictures and can start the films themselves.
 *
 * The music is as long as the films. Browsers let a page play sound only
 * after a tap, so it waits behind its own button. It fades in and out and
 * stops with the films.
 *
 * The title (children) stands between the two buttons in a wide window and
 * above them in the others, always below the faces.
 */
export function HomeFilm({
  tall,
  left,
  center,
  right,
  music,
  children,
}: {
  tall: Film;
  left: Film;
  center: Film;
  right: Film;
  /** File name in /public/film, without its ending. */
  music: string;
  children: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const audio = useRef<HTMLAudioElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const fade = useRef(0);
  const last = useRef(0);
  /** False once the visitor pauses the films, or prefers reduced motion. */
  const wanted = useRef(true);
  /** The films this window plays, by place; null before the page is ready. */
  const [cuts, setCuts] = useState<(Film | null)[] | null>(null);
  const [av1, setAv1] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [inView, setInView] = useState(true);

  // Choose the cuts that fit the window, and change them when it changes.
  useEffect(() => {
    const queries = [PHONE, TWO, THREE].map((q) => window.matchMedia(q));
    const pick = () => {
      const [phone, two, three] = queries.map((q) => q.matches);
      setCuts([three ? left : null, phone ? tall : center, two ? right : null]);
    };
    wanted.current = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    pick();
    for (const q of queries) q.addEventListener("change", pick);
    return () => {
      for (const q of queries) q.removeEventListener("change", pick);
    };
  }, [tall, left, center, right]);

  useEffect(() => {
    chipPlaysAv1().then(setAv1);
  }, []);

  // The films are in sight while part of them is on a visible page.
  useEffect(() => {
    if (!box.current) return;
    let near = true;
    const tell = () => setInView(near && !document.hidden);
    const seen = new IntersectionObserver(
      (entries) => {
        near = entries[entries.length - 1].isIntersecting;
        tell();
      },
      { threshold: 0.15 },
    );
    seen.observe(box.current);
    document.addEventListener("visibilitychange", tell);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", tell);
    };
  }, []);

  const play = useCallback(() => {
    for (const v of videos.current) v?.play().catch(() => {});
  }, []);
  const pause = useCallback(() => {
    for (const v of videos.current) v?.pause();
  }, []);

  useEffect(() => {
    if (!cuts || av1 === null) return;
    if (!inView) pause();
    else if (wanted.current) play();
  }, [cuts, av1, inView, play, pause]);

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
    const v = videos.current[LEAD];
    const a = audio.current;
    if (!a || !v) return;
    if (sound) {
      setSound(false);
      return;
    }
    // Start inside the tap itself, at the same place as the films.
    a.volume = 0;
    a.currentTime = v.currentTime;
    a.play()
      .then(() => glide(LOUD))
      .catch(() => setSound(false));
    wanted.current = true;
    play();
    setSound(true);
  };

  /** Moves the line; each time the lead starts again, so do the others. */
  const follow = (lead: HTMLVideoElement) => {
    const { currentTime: now, duration } = lead;
    if (!duration) return;
    if (line.current) {
      line.current.style.transform = `scaleX(${now / duration})`;
    }
    if (now < last.current) {
      for (const v of videos.current) {
        if (!v || v === lead) continue;
        const gap = Math.abs(v.currentTime - now);
        if (Math.min(gap, duration - gap) > 0.3) v.currentTime = now;
      }
    }
    last.current = now;
  };

  const panels = [
    {
      film: left,
      media: THREE,
      className: "hidden trio:block",
    },
    { film: center, media: "", className: "" },
    {
      film: right,
      media: TWO,
      className: "hidden duo:block",
    },
  ];
  return (
    <>
      <div
        ref={box}
        className="mx-auto grid h-full max-w-[calc(var(--film-h)*3.6)] auto-cols-fr grid-flow-col gap-[3px] bg-white"
      >
        {panels.map(({ film, media, className }, i) => {
          const cut = cuts?.[i];
          return (
            <div
              key={film.file}
              className={`relative overflow-hidden ${className}`}
            >
              <picture>
                <source
                  media={media || PHONE}
                  srcSet={asset(`/film/${(media ? film : tall).file}.webp`)}
                />
                <img
                  src={media ? NOTHING : asset(`/film/${film.file}.webp`)}
                  alt={media ? "" : film.label}
                  fetchPriority="high"
                  className={FILL}
                />
              </picture>
              {cut && av1 !== null && (
                <Cut
                  key={cut.file}
                  film={cut}
                  av1={av1}
                  hold={(v) => {
                    videos.current[i] = v;
                  }}
                  start={() => videos.current[LEAD]?.currentTime ?? 0}
                  lead={i === LEAD ? { follow, setPlaying } : undefined}
                />
              )}
            </div>
          );
        })}
      </div>
      {/* biome-ignore lint/a11y/useMediaCaption: music without words */}
      <audio ref={audio} loop preload="none">
        <source src={asset(`/film/${music}.m4a`)} type="audio/mp4" />
        <source src={asset(`/film/${music}.ogg`)} type="audio/ogg" />
      </audio>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(12,10,10,0.68),rgba(12,10,10,0.3)_20%,rgba(12,10,10,0)_42%)]" />
      <div className="absolute inset-x-4 bottom-6 z-10 lg:inset-x-10 lg:bottom-9 low:bottom-5">
        <div className="pointer-events-none mb-5 flex items-center justify-center broad:absolute broad:inset-0 broad:mb-0">
          {children}
        </div>
        <div className="flex justify-between">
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
              wanted.current = !playing;
              if (playing) pause();
              else play();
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

/** One film in its panel, above its first picture until it moves. */
function Cut({
  film,
  av1,
  hold,
  start,
  lead,
}: {
  film: Film;
  av1: boolean;
  hold: (v: HTMLVideoElement | null) => void;
  /** Where the others are by now, for a film that joins them. */
  start: () => number;
  lead?: {
    follow: (v: HTMLVideoElement) => void;
    setPlaying: (on: boolean) => void;
  };
}) {
  const [shown, setShown] = useState(false);
  return (
    <video
      ref={hold}
      className={`${FILL} transition-opacity duration-500 ${shown ? "opacity-100" : "opacity-0"}`}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
      onLoadedMetadata={(e) => {
        const at = start();
        if (!lead && at > 0.5) e.currentTarget.currentTime = at;
      }}
      onPlaying={() => {
        setShown(true);
        lead?.setPlaying(true);
      }}
      onPause={() => lead?.setPlaying(false)}
      onTimeUpdate={(e) => lead?.follow(e.currentTarget)}
    >
      <FilmSources file={film.file} av1First={av1} />
    </video>
  );
}
