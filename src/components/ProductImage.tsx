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
 * The main image of a product: our studio picture in the chosen metal, shape
 * and stone colour. Every picture in a category is taken from the same place,
 * so pieces sit at the same size and position from tile to tile.
 */
export function ProductImage({
  product: p,
  metal,
  shape,
  colour,
  priority = false,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className = "",
  alt = p.alt,
}: {
  product: Product;
  metal?: MetalId;
  shape?: ShapeId;
  colour?: StoneColour;
  priority?: boolean;
  /** How wide the picture is shown, so that sharp screens get the large file. */
  sizes?: string;
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const m = metal ?? p.defaultMetal;
  const c = colour ?? p.defaultColour;
  // Fall back gracefully if a combination has no picture.
  const wanted = `${m}|${shape ?? ""}|${c ?? ""}`;
  const missing = failed.includes(wanted);
  const src = (size: 720 | 1600) =>
    missing
      ? renderSrc(p.render, p.defaultMetal, undefined, p.defaultColour, size)
      : renderSrc(p.render, m, shape, c, size);
  return (
    // biome-ignore lint/performance/noImgElement: static studio picture that swaps with the metal
    <img
      key={src(720)}
      src={src(720)}
      srcSet={`${src(720)} 720w, ${src(1600)} 1600w`}
      sizes={sizes}
      width={720}
      height={900}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onError={() => !missing && setFailed((f) => [...f, wanted])}
      className={`animate-fade-in absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}
