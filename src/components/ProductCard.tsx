"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import {
  type MetalFamily,
  type MetalId,
  metalById,
  metalFamilies,
  type Product,
  stoneLabel,
} from "@/lib/catalog";
import { Photo } from "./Photo";
import { useStore } from "./StoreProvider";

/** One representative metal per colour family, so cards show simple swatches. */
function familyOptions(p: Product) {
  const map = new Map<MetalFamily, MetalId>();
  for (const m of p.metals) {
    const fam = metalById[m].family;
    const current = map.get(fam);
    if (!current || m.startsWith("14k")) map.set(fam, m);
  }
  return metalFamilies
    .filter((f) => map.has(f.id))
    .map((f) => ({ ...f, metal: map.get(f.id) as MetalId }));
}

export function ProductCard({
  product: p,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { price, toggleWish, isWished } = useStore();
  const opts = familyOptions(p);
  const wished = isWished(p.slug);
  const href = `/product/${p.slug}`;

  return (
    <article className="group relative" data-priority={priority || undefined}>
      <div className="relative overflow-hidden rounded-[1.25rem] bg-champagne">
        <Link
          href={href}
          aria-label={p.name}
          className="relative block aspect-[4/5] w-full"
        >
          <Photo
            id={p.photo}
            alt={p.alt}
            priority={priority}
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
            className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
          />
          <span className="absolute inset-x-3 bottom-3 translate-y-2 rounded-full bg-white/95 py-2 text-center text-[0.68rem] font-medium uppercase tracking-[0.18em] text-maroon opacity-0 shadow-sm transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            {p.shapes.length > 1
              ? `${p.shapes.length} shapes · ${opts.length} metals`
              : "View details"}
          </span>
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {p.isNew && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-maroon">
              New
            </span>
          )}
          {p.bestseller && (
            <span className="rounded-full bg-maroon px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white">
              Bestseller
            </span>
          )}
          {p.readyToShip && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink">
              Ships in 48h
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => toggleWish(p.slug)}
          aria-pressed={wished}
          aria-label={
            wished
              ? `Remove ${p.name} from wishlist`
              : `Save ${p.name} to wishlist`
          }
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-105"
        >
          <Heart
            className={`h-[18px] w-[18px] ${wished ? "fill-maroon text-maroon" : "text-ink"}`}
          />
        </button>
      </div>
      <ul className="mt-3 flex items-center gap-1.5" aria-label="Available in">
        {opts.map((o) => (
          <li
            key={o.id}
            title={o.label}
            className={`h-4 w-4 rounded-full border border-black/10 ${o.id === p.shownMetal ? "ring-2 ring-maroon/40 ring-offset-1" : ""}`}
            style={{ background: o.swatch }}
          >
            <span className="sr-only">{o.label}</span>
          </li>
        ))}
      </ul>
      <Link href={href} className="mt-2 block">
        <h3 className="font-display text-[1.05rem] leading-snug text-ink group-hover:text-maroon">
          {p.name}
        </h3>
        <p className="mt-0.5 text-xs text-muted">
          {stoneLabel(p.stoneType)} · {p.carat.toFixed(2)} ct
        </p>
        <p className="mt-1 text-sm font-medium text-maroon-deep">
          {price(p.prices[p.defaultMetal] ?? p.fromPrice)}
        </p>
      </Link>
    </article>
  );
}
