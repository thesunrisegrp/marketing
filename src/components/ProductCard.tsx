"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  colourGem,
  colourLabel,
  firstMetal,
  type MetalFamily,
  type MetalId,
  metalById,
  metalFamilies,
  originText,
  type Product,
  priceFor,
  type StoneColour,
  stoneLine,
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

/** The metal that suits a stone colour best, for a first look. */
const metalWith = (p: Product, colour?: StoneColour) =>
  colour && colour !== p.defaultColour
    ? firstMetal(p.collection, colour)
    : p.defaultMetal;

export function ProductCard({
  product: p,
  colour: fixed,
  priority = false,
}: {
  product: Product;
  /** Show the piece in this stone colour (a grid with one card per colour). */
  colour?: StoneColour;
  priority?: boolean;
}) {
  const { price, toggleWish, isWished, market } = useStore();
  const opts = familyOptions(p, market);
  const wished = isWished(p.slug);
  const [colour, setColour] = useState(fixed ?? p.defaultColour);
  const [picked, setMetal] = useState<MetalId>(metalWith(p, colour));
  const metal = pickMetal(market, p.metals, picked);
  const amount = priceFor(p, metal, undefined, colour);
  const query = new URLSearchParams();
  if (colour && colour !== p.defaultColour) query.set("stone", colour);
  if (metal !== p.defaultMetal) query.set("metal", metal);
  const href = `/product/${p.slug}${query.size ? `?${query}` : ""}`;
  const stones = fixed ? [] : (p.colours ?? []);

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
            colour={colour}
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
          {fixed ? originText(fixed) : stoneLine(p)}
        </p>
        <p className="mt-1.5 text-[0.82rem] text-ink/80">
          {amount === null ? "Price on request" : price(amount)}
        </p>
      </Link>
      {stones.length > 1 && (
        <ul
          className="mt-3 flex items-center justify-center gap-2"
          aria-label="Stones"
        >
          {stones.map((c) => (
            <li key={c}>
              <button
                type="button"
                title={colourLabel(c)}
                aria-label={colourLabel(c)}
                aria-pressed={colour === c}
                onClick={() => {
                  setColour(c);
                  setMetal(metalWith(p, c));
                }}
                className={`block h-[11px] w-[11px] rotate-45 rounded-[1.5px] outline-offset-2 transition ${colour === c ? "outline outline-1 outline-ink/60" : ""}`}
                style={{ background: colourGem(c).color }}
              />
            </li>
          ))}
        </ul>
      )}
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
