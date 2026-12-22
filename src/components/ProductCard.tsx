"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  gemById,
  type MetalFamily,
  type MetalId,
  metalById,
  metalFamilies,
  metalWith,
  type Product,
  priceFor,
  productHref,
  stoneLine,
} from "@/lib/catalog";
import { type Market, metalsFor, pickMetal } from "@/lib/markets";
import { ProductImage } from "./ProductImage";
import { useStore } from "./StoreProvider";

/** One representative metal per color family, so cards show simple swatches. */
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

/** A few stones to try on a card, from every side of the color wheel. */
const TRY = ["ruby", "sapphire", "emerald", "lab-pink-diamond"];

export function ProductCard({
  product: p,
  stone: first = p.stone,
  priority = false,
}: {
  product: Product;
  /** The stone to show the piece in; the one it was drawn with by default. */
  stone?: string;
  priority?: boolean;
}) {
  const { price, toggleWish, isWished, market } = useStore();
  const opts = familyOptions(p, market);
  const wished = isWished(p.slug);
  const [stone, setStone] = useState(first);
  const [picked, setMetal] = useState<MetalId>(metalWith(p, stone));
  const metal = pickMetal(market, p.metals, picked);
  const amount = priceFor(p, metal, undefined, stone);
  const href = productHref(p, stone, metal);
  const tries = [
    ...new Set([first, ...TRY.filter((s) => p.stones.includes(s)), p.stone]),
  ].slice(0, 5);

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
            stone={stone}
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
        {p.isNew && (
          <span className="pointer-events-none absolute left-2 top-2.5 bg-[#f7f4ef]/90 px-1.5 py-1 text-[0.62rem] uppercase leading-none tracking-[0.2em] text-ink/75">
            New
          </span>
        )}
      </div>
      <Link href={href} className="mt-4 block text-center">
        <h3 className="font-display text-[1.02rem] leading-snug text-ink">
          {p.name}
        </h3>
        <p className="mt-1.5 text-[0.78rem] leading-snug text-muted">
          {stoneLine(p, stone === p.stone ? undefined : stone)}
        </p>
        <p className="mt-1.5 text-[0.82rem] text-ink/80">
          {amount === null ? "Price on request" : price(amount)}
        </p>
      </Link>
      <ul
        className="mt-3 flex items-center justify-center gap-2"
        aria-label="Stones"
      >
        {tries.map((s) => (
          <li key={s}>
            <button
              type="button"
              title={gemById[s].label}
              aria-label={gemById[s].label}
              aria-pressed={stone === s}
              onClick={() => {
                setStone(s);
                setMetal(metalWith(p, s));
              }}
              className={`block h-[11px] w-[11px] rotate-45 rounded-[1.5px] border border-black/15 outline-offset-2 transition ${stone === s ? "outline outline-1 outline-ink/60" : ""}`}
              style={{ background: gemById[s].color }}
            />
          </li>
        ))}
        {p.stones.length > tries.length && (
          <li>
            <Link
              href={href}
              className="ml-0.5 text-[0.7rem] text-muted hover:text-ink"
              aria-label={`${p.stones.length - tries.length} more stones`}
            >
              +{p.stones.length - tries.length}
            </Link>
          </li>
        )}
      </ul>
      <ul
        className="mt-2.5 flex items-center justify-center gap-1.5"
        aria-label="Metals"
      >
        {opts.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              title={o.label}
              aria-label={`${o.label}`}
              aria-pressed={metalById[metal].family === o.id}
              onClick={() => setMetal(o.metal)}
              onMouseEnter={() => setMetal(o.metal)}
              className={`block h-3 w-3 rounded-full border border-black/10 outline-offset-2 transition ${metalById[metal].family === o.id ? "outline outline-1 outline-ink/60" : ""}`}
              style={{ background: o.swatch }}
            />
          </li>
        ))}
      </ul>
    </article>
  );
}
