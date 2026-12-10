"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Photo } from "./Photo";

/**
 * A muted, looping campaign film that fills its (relatively positioned)
 * parent. The poster photograph shows first, and stays if the film cannot
 * play or the visitor prefers reduced motion.
 */
export function HeroVideo({
  src,
  poster,
  label,
  position = "center",
}: {
  src: string;
  poster: { id: number | string; alt: string };
  label: string;
  position?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (!mq.matches) ref.current?.play().catch(() => setPlaying(false));
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <>
      <Photo
        id={poster.id}
        alt={poster.alt}
        priority
        sizes="(min-width: 1024px) 60vw, 100vw"
        position={position}
      />
      {!failed && !reduced && (
        <video
          ref={ref}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${started ? "opacity-100" : "opacity-0"}`}
          style={{ objectPosition: position }}
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-label={label}
          onPlaying={() => {
            setPlaying(true);
            setStarted(true);
          }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
        />
      )}
      {!failed && !reduced && (
        <button
          type="button"
          onClick={toggle}
          className="absolute bottom-4 right-4 z-10 flex h-10 w-10 items-center justify-center border border-white/60 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/40"
          aria-label={playing ? "Pause film" : "Play film"}
        >
          {playing ? (
            <Pause className="h-4 w-4" strokeWidth={1.4} />
          ) : (
            <Play className="h-4 w-4" strokeWidth={1.4} />
          )}
        </button>
      )}
    </>
  );
}
