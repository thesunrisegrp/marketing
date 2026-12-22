"use client";

import { Award, Gem, RotateCcw, Truck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ModelVideo } from "@/components/ModelVideo";
import { Photo } from "@/components/Photo";
import type { ModelFilm } from "@/lib/films";
import type { EditorialPhoto } from "@/lib/photos";

export type PromiseItem = {
  id: string;
  title: string;
  detail: string;
  href: string;
  cta: string;
  photo: EditorialPhoto;
  film?: ModelFilm;
};

const ICONS = {
  certificate: Award,
  delivery: Truck,
  returns: RotateCcw,
  warranty: Gem,
} as const;

/**
 * Our four promises, each said once. Choosing one opens a short note with a
 * photograph or film, so delivery, returns and the rest are explained in one
 * place instead of being repeated across the page.
 */
export function PromiseStrip({ items }: { items: PromiseItem[] }) {
  const [open, setOpen] = useState(items[0].id);
  const active = items.find((p) => p.id === open) ?? items[0];
  return (
    <section className="border-b border-line bg-white">
      <div
        role="tablist"
        aria-label="Our promises"
        className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-4"
      >
        {items.map((p) => {
          const Icon = ICONS[p.id as keyof typeof ICONS] ?? Award;
          const on = p.id === open;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="promise-panel"
              onClick={() => setOpen(p.id)}
              onMouseEnter={() => setOpen(p.id)}
              className={`flex items-center justify-center gap-3 border-b-2 px-3 py-5 text-[0.66rem] uppercase tracking-[0.2em] transition-colors ${on ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              {p.title}
            </button>
          );
        })}
      </div>
      <div
        id="promise-panel"
        role="tabpanel"
        className="mx-auto grid max-w-[1440px] items-center gap-8 px-4 pb-10 pt-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:px-10"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-champagne">
          <Photo
            key={active.photo.id}
            id={active.photo.id}
            alt={active.photo.alt}
            sizes="(min-width: 768px) 40vw, 100vw"
          />
          {active.film ? (
            <ModelVideo key={active.film.id} film={active.film} />
          ) : null}
        </div>
        <div className="max-w-xl">
          <p className="font-display text-2xl uppercase tracking-[0.06em] lg:text-3xl">
            {active.title}
          </p>
          <p className="mt-4 leading-relaxed text-muted">{active.detail}</p>
          <Link href={active.href} className="btn btn-outline mt-7">
            {active.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
