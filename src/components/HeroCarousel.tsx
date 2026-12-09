"use client";

import { ArrowRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Photo } from "./Photo";

export type Slide = {
  photo: { id: number; alt: string };
  eyebrow: string;
  title: string;
  text: string;
  cta: { href: string; label: string };
  cta2?: { href: string; label: string };
  position?: string;
};

export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, [playing, slides.length]);

  return (
    <section
      className="relative h-[78svh] min-h-[520px] overflow-hidden bg-maroon-deep lg:h-[86vh]"
      aria-roledescription="carousel"
      aria-label="Featured jewellery"
    >
      {slides.map((s, n) => (
        <div
          key={s.title}
          className={`absolute inset-0 transition-opacity duration-[1200ms] ${n === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={n !== i}
        >
          <div
            className={`absolute inset-0 transition-transform duration-[7000ms] ease-out ${n === i ? "scale-105" : "scale-100"}`}
          >
            <Photo
              id={s.photo.id}
              alt={s.photo.alt}
              priority={n === 0}
              sizes="100vw"
              position={s.position}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#3a0616]/85 via-[#5e0b24]/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <div className="relative mx-auto flex h-full max-w-7xl items-end px-4 pb-20 lg:items-center lg:px-8 lg:pb-0">
            <div className="max-w-xl text-white">
              <p className="text-[0.72rem] font-medium uppercase tracking-[0.34em] text-gold-light">
                {s.eyebrow}
              </p>
              {n === 0 ? (
                <h1 className="mt-4 font-display text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl">
                  {s.title}
                </h1>
              ) : (
                <h2 className="mt-4 font-display text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl">
                  {s.title}
                </h2>
              )}
              <p className="mt-5 max-w-md text-base leading-relaxed text-white/85 lg:text-lg">
                {s.text}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={s.cta.href} className="btn btn-gold">
                  {s.cta.label} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                {s.cta2 && (
                  <Link
                    href={s.cta2.href}
                    className="btn border border-white/70 text-white hover:bg-white hover:text-maroon"
                  >
                    {s.cta2.label}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-6 mx-auto flex max-w-7xl items-center gap-3 px-4 lg:px-8">
        {slides.map((s, n) => (
          <button
            key={s.title}
            type="button"
            onClick={() => setI(n)}
            aria-label={`Show slide ${n + 1}: ${s.title}`}
            aria-current={n === i}
            className="group flex h-8 items-center"
          >
            <span
              className={`block h-[3px] rounded-full transition-all ${n === i ? "w-12 bg-gold-light" : "w-6 bg-white/50 group-hover:bg-white"}`}
            />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
          className="ml-2 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 text-white"
        >
          {playing ? (
            <Pause className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden />
          )}
        </button>
      </div>
    </section>
  );
}
