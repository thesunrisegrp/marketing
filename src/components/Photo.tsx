import { asset } from "@/lib/asset";
import type { SitePhoto } from "@/lib/photos";

/**
 * A photograph that fills its (relatively positioned) parent. Give the parent
 * a size or an aspect ratio. The browser picks the copy that is sharp at the
 * size it is shown.
 */
export function Photo({
  photo,
  alt = photo.alt,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className = "",
  priority = false,
  position = photo.position,
}: {
  photo: SitePhoto;
  /** Pass "" where the photo only decorates. */
  alt?: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  position?: string;
}) {
  const src = (w: number) => asset(`/photos/${photo.file}-${w}.webp`);
  const [first] = photo.widths;
  return (
    // biome-ignore lint/performance/noImgElement: our own copies at fixed widths, no optimiser needed
    <img
      src={src(first)}
      srcSet={photo.widths.map((w) => `${src(w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}
