import { asset } from "@/lib/asset";
import type { ShapeId } from "@/lib/catalog";

/**
 * A rendered image of a cut stone, used wherever a shape or gemstone is
 * chosen. The images are our own renders (public/stones, public/gems) on a
 * transparent background, so they sit on any tile colour.
 */
export function ShapeIcon({
  shape,
  className = "h-10 w-10",
  alt = "",
}: {
  shape: ShapeId;
  className?: string;
  alt?: string;
}) {
  return (
    // biome-ignore lint/performance/noImgElement: tiny static renders, no optimisation needed
    <img
      src={asset(`/stones/${shape}.webp`)}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={160}
      height={160}
      loading="lazy"
      decoding="async"
      className={`object-contain ${className}`}
    />
  );
}

/** A rendered coloured gemstone; diamonds use the round brilliant render. */
export function GemIcon({
  gem,
  className = "h-10 w-10",
  alt = "",
}: {
  gem: string;
  className?: string;
  alt?: string;
}) {
  const src = asset(
    gem === "diamond" ? "/stones/round.webp" : `/gems/${gem}.webp`,
  );
  return (
    // biome-ignore lint/performance/noImgElement: tiny static renders, no optimisation needed
    <img
      src={src}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={160}
      height={160}
      loading="lazy"
      decoding="async"
      className={`object-contain ${className}`}
    />
  );
}
