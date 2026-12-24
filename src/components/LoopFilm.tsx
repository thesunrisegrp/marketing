"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import type { Film } from "@/lib/films";

export const AV1 = 'video/mp4; codecs="av01.0.08M.10"';
const H264 = 'video/mp4; codecs="avc1.640028"';

/**
 * The two files of a film. The browser takes the first it can play: AV1,
 * which is smaller, or H.264, which is lighter on a device without AV1.
 */
export function FilmSources({
  file,
  av1First = true,
}: {
  file: string;
  av1First?: boolean;
}) {
  const files = [
    { src: `/film/${file}.av1.mp4`, type: AV1 },
    { src: `/film/${file}.mp4`, type: H264 },
  ];
  return (av1First ? files : files.reverse()).map(({ src, type }) => (
    <source key={type} src={asset(src)} type={type} />
  ));
}

/**
 * A silent, looping film that fills its (relatively positioned) parent. Its
 * first picture shows at once; the film loads when it is about to be seen,
 * plays while it is on screen, and stays still for visitors who prefer
 * reduced motion.
 */
export function LoopFilm({
  film,
  className = "",
  position = "center",
}: {
  film: Film;
  className?: string;
  position?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        // Several can arrive at once after a quick scroll; the last one counts.
        if (entries[entries.length - 1].isIntersecting) {
          setLoad(true);
          video.current?.play().catch(() => {});
        } else video.current?.pause();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fill = "absolute inset-0 h-full w-full object-cover";
  return (
    <div ref={box} className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* biome-ignore lint/performance/noImgElement: static first picture of the film */}
      <img
        src={asset(`/film/${film.file}.webp`)}
        alt={film.label}
        loading="lazy"
        decoding="async"
        className={fill}
        style={{ objectPosition: position }}
      />
      {load && (
        <video
          ref={video}
          className={`${fill} transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`}
          style={{ objectPosition: position }}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          aria-hidden
          onPlaying={() => setPlaying(true)}
        >
          <FilmSources file={film.file} />
        </video>
      )}
    </div>
  );
}
