"use client";

import { Award, Gem, RotateCcw, Truck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LoopFilm } from "@/components/LoopFilm";
import { Photo } from "@/components/Photo";
import type { Film } from "@/lib/films";
import type { SitePhoto } from "@/lib/photos";

export type PromiseItem = {
  id: "certificate" | "delivery" | "returns" | "warranty";
  title: string;
  detail: string;
  href: string;
  cta: string;
  /** One picture or one film, never both. */
  media: { photo: SitePhoto } | { film: Film };
};

const ICONS = {
  certificate: Award,
  delivery: Truck,
  returns: RotateCcw,
  warranty: Gem,
};

/**
 * Our four promises, each said once. Choosing one opens a short note beside a
 * picture or a film, so delivery, returns and the rest are explained in one
 * place instead of being repeated across the page.
 */
export function PromiseStrip({ items }: { items: PromiseItem[] }) {
  const [open, setOpen] = useState(items[0].id);
  return (
    <section className="border-b border-line bg-white">
      <div
        role="tablist"
        aria-label="Our promises"
        className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-4"
      >
        {items.map((p) => {
          const Icon = ICONS[p.id];
          const on = p.id === open;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              id={`promise-${p.id}`}
              aria-selected={on}
              aria-controls={`promise-panel-${p.id}`}
              onClick={() => setOpen(p.id)}
              onMouseEnter={() => setOpen(p.id)}
              className={`flex min-h-16 items-center justify-center gap-3 border-b-2 px-3 text-[0.66rem] uppercase tracking-[0.18em] transition-colors lg:min-h-20 lg:text-[0.7rem] ${on ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              <Icon
                className="h-[1.15rem] w-[1.15rem] shrink-0"
                strokeWidth={1.4}
                aria-hidden
              />
              {p.title}
            </button>
          );
        })}
      </div>
      {items.map((p) => (
        <div
          key={p.id}
          id={`promise-panel-${p.id}`}
          role="tabpanel"
          aria-labelledby={`promise-${p.id}`}
          hidden={p.id !== open}
          className="bg-champagne"
        >
          <div className="mx-auto grid max-w-[1440px] items-stretch md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            {/* The inner box sets the least height; longer text makes the
                picture taller, never wider. */}
            <div className="relative overflow-hidden bg-sand before:block before:aspect-[3/2]">
              {"film" in p.media ? (
                <LoopFilm film={p.media.film} />
              ) : (
                <Photo
                  photo={p.media.photo}
                  sizes="(min-width: 1440px) 840px, (min-width: 768px) 58vw, 100vw"
                />
              )}
            </div>
            <div className="flex flex-col items-start justify-center px-6 py-12 lg:px-16 xl:px-20">
              <p className="font-display text-3xl leading-tight lg:text-[2.6rem]">
                {p.title}
              </p>
              <p className="mt-5 max-w-md leading-relaxed text-muted">
                {p.detail}
              </p>
              <Link href={p.href} className="link-cta mt-8">
                {p.cta}
              </Link>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
