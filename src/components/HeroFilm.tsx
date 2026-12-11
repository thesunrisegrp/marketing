"use client";

import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type FilmChapter = {
  /** Short name shown with the chapter number. */
  name: string;
  title: string;
  text: string;
  href: string;
  cta: string;
};

/**
 * The homepage film: one silent loop in eight chapters, rendered from our own
 * 3D models. Each chapter doubles as a slide with its own headline and link.
 * The progress lines show where the film is and jump to a chapter; arrows and
 * swipes move between chapters. Portrait screens show a square crop. With reduced motion
 * the chapters show as still frames and only move when asked.
 */
export function HeroFilm({
  chapters,
  seconds,
  base,
  label,
}: {
  chapters: FilmChapter[];
  /** Length of each chapter in the film. */
  seconds: number;
  /** Folder holding film.mp4 and a still per chapter (01.jpg to 08.jpg). */
  base: string;
  label: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [mounted, setMounted] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const [full, setFull] = useState(false);
  const touch = useRef<number | null>(null);
  const n = chapters.length;

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setMounted(true);
  }, []);

  // Keep the chapter and the progress lines in step with the film.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v && !Number.isNaN(v.duration)) {
        const t = v.currentTime;
        const c = Math.min(n - 1, Math.floor(t / seconds));
        setChapter((old) => (old === c ? old : c));
        bars.current.forEach((b, i) => {
          if (!b) return;
          const f = i < c ? 1 : i > c ? 0 : (t - c * seconds) / seconds;
          b.style.transform = `scaleX(${Math.max(0, Math.min(1, f))})`;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, seconds]);

  const go = useCallback(
    (i: number) => {
      const c = (i + n) % n;
      const v = video.current;
      if (v) v.currentTime = c * seconds + 0.05;
      setChapter(c);
    },
    [n, seconds],
  );

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  const c = chapters[chapter];
  const num = (i: number) => String(i + 1).padStart(2, "0");
  const still = `${base}/${num(chapter)}.jpg`;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="relative h-[calc(100svh-6.25rem)] min-h-[560px] overflow-hidden bg-[#151313] text-white lg:h-[calc(100svh-8.5rem)]"
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(chapter + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}
    >
      {/* Landscape screens: the film fills the hero, fading in from the
          left behind the copy. Portrait screens: a square crop at the top. */}
      <div className="absolute inset-0 portrait:bottom-auto portrait:aspect-square portrait:max-h-[62%] portrait:[mask-image:linear-gradient(to_bottom,black_75%,transparent)] lg:landscape:left-[26%] lg:landscape:[mask-image:linear-gradient(to_right,transparent,black_22%)]">
        {mounted && (
          // biome-ignore lint/performance/noImgElement: a fixed still from the film, shown under the video
          <img
            src={still}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        {mounted && (
          <video
            ref={video}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
            src={`${base}/film.mp4`}
            poster={`${base}/01.jpg`}
            muted
            loop
            playsInline
            autoPlay={!reduced}
            preload={reduced ? "none" : "auto"}
            aria-label={label}
            onLoadedData={() => {
              if (!reduced) setReady(true);
            }}
            onPlaying={() => {
              setPlaying(true);
              setReady(true);
            }}
            onPause={() => setPlaying(false)}
          />
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(10,8,8,0.72),rgba(10,8,8,0.08)_55%,rgba(10,8,8,0.25))]" />

      <h1 className="sr-only">{label}</h1>

      {/* Chapter copy */}
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-[1440px] px-6 pb-24 lg:px-10 lg:pb-28">
        <div
          key={chapter}
          className="max-w-xl animate-fade-up"
          aria-live="polite"
        >
          <p className="text-[0.66rem] uppercase tracking-[0.3em] text-white/75">
            {num(chapter)} / {num(n - 1)} · {c.name}
          </p>
          <p className="mt-4 font-display text-[2.5rem] leading-[1.05] sm:text-6xl xl:text-7xl">
            {c.title}
          </p>
          <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-white/85">
            {c.text}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href={c.href}
              className="btn border border-white bg-white text-ink hover:bg-transparent hover:text-white"
            >
              {c.cta}
            </Link>
            <button
              type="button"
              onClick={() => setFull(true)}
              className="flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] underline-offset-8 hover:underline"
            >
              <Play className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />{" "}
              Watch the film
            </button>
            <Link
              href="/contact#appointment"
              className="hidden text-[0.7rem] uppercase tracking-[0.2em] underline-offset-8 hover:underline sm:inline"
            >
              Video appointment
            </Link>
          </div>
        </div>
      </div>

      {/* Progress lines, arrows and pause */}
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1440px] items-center gap-4 px-6 pb-8 lg:px-10">
        <div className="flex flex-1 gap-1.5">
          {chapters.map((ch, i) => (
            <button
              key={ch.name}
              type="button"
              onClick={() => go(i)}
              className="group relative h-6 flex-1"
              aria-label={`Chapter ${i + 1}: ${ch.name}`}
              aria-current={i === chapter ? "true" : undefined}
            >
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/30 group-hover:bg-white/60" />
              <span
                ref={(el) => {
                  bars.current[i] = el;
                }}
                className="absolute inset-x-0 top-1/2 h-px origin-left -translate-y-1/2 bg-white"
                style={{
                  transform: `scaleX(${i < chapter ? 1 : 0})`,
                }}
              />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => go(chapter - 1)}
            className="flex h-9 w-9 items-center justify-center hover:bg-white/10"
            aria-label="Previous chapter"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={toggle}
            className="flex h-9 w-9 items-center justify-center hover:bg-white/10"
            aria-label={playing ? "Pause film" : "Play film"}
          >
            {playing ? (
              <Pause className="h-4 w-4" strokeWidth={1.4} />
            ) : (
              <Play className="h-4 w-4" strokeWidth={1.4} />
            )}
          </button>
          <button
            type="button"
            onClick={() => go(chapter + 1)}
            className="flex h-9 w-9 items-center justify-center hover:bg-white/10"
            aria-label="Next chapter"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.4} />
          </button>
        </div>
      </div>

      {full && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="The Aurevane film"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
        >
          {/* biome-ignore lint/a11y/useMediaCaption: the film is silent */}
          <video
            className="max-h-full w-full"
            src={`${base}/film.mp4`}
            controls
            autoPlay
            playsInline
          />
          <button
            type="button"
            onClick={() => setFull(false)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center border border-white/40 text-white hover:bg-white/10"
            aria-label="Close the film"
          >
            <X className="h-5 w-5" strokeWidth={1.4} />
          </button>
        </div>
      )}
    </section>
  );
}
