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
      <div className="relative overflow-hidden bg-champagne">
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
            className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleWish(p.slug)}
          aria-pressed={wished}
          aria-label={
            wished
              ? `Remove ${p.name} from wishlist`
              : `Save ${p.name} to wishlist`
          }
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center text-ink transition hover:text-maroon"
        >
          <Heart
            strokeWidth={1.3}
            className={`h-[18px] w-[18px] ${wished ? "fill-maroon text-maroon" : ""}`}
          />
        </button>
      </div>
      <Link href={href} className="mt-4 block text-center">
        <p className="text-[0.62rem] uppercase tracking-[0.22em] text-muted">
          {p.isNew ? "New · " : ""}
          {stoneLabel(p.stoneType)}
        </p>
        <h3 className="mt-2 font-display text-[1.02rem] leading-snug text-ink">
          {p.name}
        </h3>
        <p className="mt-1.5 text-[0.82rem] text-ink/80">
          {price(p.prices[p.defaultMetal] ?? p.fromPrice)}
        </p>
      </Link>
      <ul
        className="mt-2.5 flex items-center justify-center gap-1.5"
        aria-label="Available in"
      >
        {opts.map((o) => (
          <li
            key={o.id}
            title={o.label}
            className="h-2.5 w-2.5 rounded-full border border-black/10"
            style={{ background: o.swatch }}
          >
            <span className="sr-only">{o.label}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
