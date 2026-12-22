import { asset } from "@/lib/asset";
import type { ShapeId } from "@/lib/catalog";

/**
 * Pictures of loose stones: our own studio renders on a transparent ground
 * (scripts/render/studio/stones.py). Names are a shape for a white diamond,
 * "gem-<id>" for a gem, or "color-<shape>" for a gemstone in that shape.
 */
export function StonePicture({
  name,
  className = "h-10 w-10",
  alt = "",
  sizes = "48px",
  large = false,
}: {
  name: string;
  className?: string;
  alt?: string;
  /** How wide the stone is shown, so large stones load the large file. */
  sizes?: string;
  /** For the few stones that also have a 1200 pixel picture. */
  large?: boolean;
}) {
  const src = (w: number) => asset(`/stones/${w}/${name}.webp`);
  const widths = large ? [96, 480, 1200] : [96, 480];
  return (
    // biome-ignore lint/performance/noImgElement: small static renders, no optimization needed
    <img
      src={src(96)}
      srcSet={widths.map((w) => `${src(w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={480}
      height={480}
      loading="lazy"
      decoding="async"
      className={`object-contain ${className}`}
    />
  );
}

type IconProps = { className?: string; alt?: string; sizes?: string };

/** A white diamond in a shape, or a gemstone in that shape. */
export function ShapeIcon({
  shape,
  color = false,
  ...rest
}: IconProps & { shape: ShapeId; color?: boolean }) {
  return <StonePicture name={color ? `color-${shape}` : shape} {...rest} />;
}

/** A gem by its id in lib/stones.ts. */
export function GemIcon({ gem, ...rest }: IconProps & { gem: string }) {
  return (
    <StonePicture name={gem === "diamond" ? "round" : `gem-${gem}`} {...rest} />
  );
}
