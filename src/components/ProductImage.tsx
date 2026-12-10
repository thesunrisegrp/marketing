"use client";

import { useState } from "react";
import {
  type MetalId,
  type Product,
  renderSrc,
  type ShapeId,
} from "@/lib/catalog";
import { Photo } from "./Photo";

/**
 * The main image of a product. Engagement rings and wedding bands use our
 * studio renders, which share one background and follow the chosen metal.
 * Other pieces show their photograph inset on the same champagne ground, so
 * every tile in a grid reads as one set.
 */
export function ProductImage({
  product: p,
  metal,
  shape,
  priority = false,
  sizes = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw",
  className = "",
  inset = true,
}: {
  product: Product;
  metal?: MetalId;
  shape?: ShapeId;
  priority?: boolean;
  sizes?: string;
  className?: string;
  inset?: boolean;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  if (p.render) {
    const m = metal ?? p.defaultMetal;
    // Not every shape is rendered in every metal: fall back gracefully.
    const candidates = [
      renderSrc({ ...p.render, shape: shape ?? p.render.shape }, m),
      renderSrc(p.render, m),
      renderSrc({ ...p.render, shape: shape ?? p.render.shape }, "platinum"),
      renderSrc(p.render, "14k-white"),
    ];
    const src = candidates.find((c) => !failed.includes(c)) ?? candidates[0];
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
  return (
    <span
      className={`absolute bg-champagne ${inset ? "inset-[9%] shadow-[0_18px_40px_-24px_rgba(60,40,20,0.35)]" : "inset-0"}`}
    >
      <Photo
        id={p.photo}
        alt={p.alt}
        priority={priority}
        sizes={sizes}
        className={className}
      />
    </span>
  );
}
