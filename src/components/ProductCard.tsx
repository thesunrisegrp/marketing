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
import { type Market, metalsFor, pickMetal } from "@/lib/markets";
import { ProductImage } from "./ProductImage";
import { useStore } from "./StoreProvider";

/** One representative metal per colour family, so cards show simple swatches. */
function familyOptions(p: Product, market: Market) {
  const map = new Map<MetalFamily, MetalId>();
  for (const m of metalsFor(market, p.metals)) {
    const fam = metalById[m].family;
    if (!map.has(fam)) map.set(fam, pickMetal(market, p.metals, m));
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
  const { price, toggleWish, isWished, market } = useStore();
  const opts = familyOptions(p, market);
  const wished = isWished(p.slug);
  const [picked, setMetal] = useState<MetalId>(p.defaultMetal);
  const metal = pickMetal(market, p.metals, picked);
  const href = `/product/${p.slug}`;

  return (
    <article className="group relative" data-priority={priority || undefined}>
      <div className="relative overflow-hidden bg-[#f7f4ef]">
        <Link
          href={href}
          aria-label={p.name}
          className="relative block aspect-[4/5] w-full"
        >
          <ProductImage
            product={p}
            metal={metal}
            priority={priority}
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
          {p.colours ? "Pink, yellow or blue diamond" : stoneLabel(p.stoneType)}
        </p>
        <h3 className="mt-2 font-display text-[1.02rem] leading-snug text-ink">
          {p.name}
        </h3>
        <p className="mt-1.5 text-[0.82rem] text-ink/80">
          {price(p.prices[metal] ?? p.fromPrice)}
        </p>
      </Link>
      <ul
        className="mt-2.5 flex items-center justify-center gap-1.5"
        aria-label="Available in"
      >
        {opts.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              title={o.label}
              aria-label={`${o.label}`}
              aria-pressed={metalById[metal].family === o.id}
              onClick={() => setMetal(o.metal)}
              onMouseEnter={() => p.render && setMetal(o.metal)}
              className={`block h-3 w-3 rounded-full border border-black/10 outline-offset-2 transition ${metalById[metal].family === o.id ? "outline outline-1 outline-ink/60" : ""}`}
              style={{ background: o.swatch }}
            />
          </li>
        ))}
      </ul>
    </article>
  );
}
