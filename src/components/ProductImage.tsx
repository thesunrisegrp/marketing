"use client";

import { useState } from "react";
import {
  type MetalId,
  metalName,
  type Product,
  renderSrc,
  type ShapeId,
  shapeWith,
  stoneText,
  viewName,
} from "@/lib/catalog";
import { isPainted } from "@/lib/paint";
import { ownRender, studioView } from "@/lib/studio";
import { StoneLayer } from "./StoneLayer";

/**
 * The main image of a product: our studio picture in the chosen metal and
 * shape, with the chosen stone. Every picture in a category is taken from the
 * same place, so pieces sit at the same size and position from tile to tile.
 */
export function ProductImage({
  product: p,
  metal = p.defaultMetal,
  stone = p.stone,
  shape = p.shapeKnown ? shapeWith(p, stone) : undefined,
  priority = false,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  detail = false,
  className = "",
  alt = `${p.name} in ${metalName(metal)} with ${stoneText(p, stone)}`,
}: {
  product: Product;
  metal?: MetalId;
  shape?: ShapeId;
  stone?: string;
  priority?: boolean;
  /** How wide the picture is shown, so that sharp screens get the large file. */
  sizes?: string;
  /** Shown large: paint the stones in full detail. */
  detail?: boolean;
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const name = viewName(p.render, shape);
  // Fall back gracefully if a combination has no picture.
  const wanted = `${metal}|${name}|${stone}`;
  const missing = failed.includes(wanted);
  const src = (size: 720 | 1600) =>
    missing
      ? renderSrc(p.render, p.defaultMetal, undefined, p.stone, size)
      : renderSrc(p.render, metal, shape, stone, size);
  const view = studioView(name);
  const painted = !missing && isPainted(stone) && !ownRender(name, stone);
  return (
    <span
      className={`absolute left-0 top-1/2 block aspect-[4/5] w-full -translate-y-1/2 ${className}`}
    >
      {/* biome-ignore lint/performance/noImgElement: static studio picture that swaps with the metal */}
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
        className="animate-fade-in absolute inset-0 h-full w-full object-cover"
      />
      {painted && (
        <StoneLayer
          key={name}
          map={`stones/${detail ? 1600 : 720}/${name}`}
          box={view.box}
          stone={stone}
          run={view.run}
        />
      )}
    </span>
  );
}
