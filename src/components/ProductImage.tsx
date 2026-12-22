"use client";

import { useState } from "react";
import {
  type MetalId,
  type Product,
  renderSrc,
  type ShapeId,
  type StoneColour,
} from "@/lib/catalog";

/**
 * The main image of a product: our studio render, on one shared background,
 * in the chosen metal, shape and stone colour.
 */
export function ProductImage({
  product: p,
  metal,
  shape,
  colour,
  priority = false,
  className = "",
}: {
  product: Product;
  metal?: MetalId;
  shape?: ShapeId;
  colour?: StoneColour;
  priority?: boolean;
  /** Kept for call sites that size photos; renders are served at one size. */
  sizes?: string;
  className?: string;
  inset?: boolean;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const m = metal ?? p.defaultMetal;
  const c = colour ?? p.colours?.[0];
  // Fall back gracefully if a shape or metal has not been rendered.
  const candidates = [
    renderSrc(p.render, m, shape, c),
    renderSrc(p.render, m, undefined, c),
    renderSrc(p.render, "14k-white", shape, c),
    p.image,
  ];
  const src = candidates.find((s) => !failed.includes(s)) ?? p.image;
  return (
    // biome-ignore lint/performance/noImgElement: static studio render that swaps with the metal
    <img
      key={src}
      src={src}
      alt={p.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed((f) => [...f, src])}
      className={`animate-fade-in absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}
