import { asset } from "@/lib/asset";
import type { SitePhoto } from "@/lib/photos";

const src = (photo: SitePhoto, w: number) =>
  asset(`/photos/${photo.file}-${w}.webp`);

const srcSet = (photo: SitePhoto) =>
  photo.widths.map((w) => `${src(photo, w)} ${w}w`).join(", ");

/**
 * A photograph that fills its (relatively positioned) parent. Give the parent
 * a size or an aspect ratio. The browser picks the copy that is sharp at the
 * size it is shown.
 */
export function Photo({
  photo,
  small,
  alt = photo.alt,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className = "",
  priority = false,
  position = photo.position,
}: {
  photo: SitePhoto;
  /** Another picture for phones, where the wide one is too wide. */
  small?: SitePhoto;
  /** Pass "" where the photo only decorates. */
  alt?: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  position?: string;
}) {
  const [first] = photo.widths;
  const img = (
    // biome-ignore lint/performance/noImgElement: our own copies at fixed widths, no optimiser needed
    <img
      src={src(photo, first)}
      srcSet={srcSet(photo)}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
  if (!small) return img;
  return (
    <picture>
      <source
        media="(max-width: 639px)"
        srcSet={srcSet(small)}
        sizes={sizes}
      />
      {img}
    </picture>
  );
}
