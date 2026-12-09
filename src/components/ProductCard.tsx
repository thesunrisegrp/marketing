"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  type MetalFamily,
  type MetalId,
  metalById,
  metalFamilies,
  type Product,
  stoneLabel,
} from "@/lib/catalog";
import { JewelArt } from "./JewelArt";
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
  const [metal, setMetal] = useState<MetalId>(p.defaultMetal);
  const wished = isWished(p.slug);
  const href = `/product/${p.slug}${metal !== p.defaultMetal ? `?metal=${metal}` : ""}`;

  return (
    <article className="group relative" data-priority={priority || undefined}>
      <div className="relative overflow-hidden rounded-2xl bg-sand">
        <Link href={href} aria-label={p.name}>
          <JewelArt
            category={p.category}
            style={p.style}
            shape={p.shape}
            gem={p.gem}
            metal={metal}
            seed={`c${p.id}`}
            className="aspect-square w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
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
      <div
        className="mt-3 flex items-center gap-1.5"
        role="radiogroup"
        aria-label="Metal colour"
      >
        {opts.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={metal === o.metal}
            aria-label={o.label}
            title={o.label}
            onClick={() => setMetal(o.metal)}
            className={`h-6 w-6 rounded-full border transition ${metal === o.metal ? "border-maroon ring-2 ring-maroon/25" : "border-line"}`}
            style={{ background: o.swatch }}
          />
        ))}
      </div>
      <Link href={href} className="mt-2 block">
        <h3 className="font-display text-[1.15rem] leading-snug text-ink group-hover:text-maroon">
          {p.name}
        </h3>
        <p className="mt-0.5 text-xs text-muted">
          {stoneLabel(p.stoneType)} · {p.carat.toFixed(2)} ct
        </p>
        <p className="mt-1 text-sm font-semibold">
          {p.prices[metal]
            ? price(p.prices[metal] as number)
            : `from ${price(p.fromPrice)}`}
        </p>
      </Link>
    </article>
  );
}
