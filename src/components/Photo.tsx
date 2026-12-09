import Image from "next/image";

export const photoSrc = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`;

/**
 * A real photograph that fills its (relatively positioned) parent.
 * Give the parent a size or aspect ratio.
 */
export function Photo({
  id,
  alt,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className = "",
  priority = false,
  position,
}: {
  id: number;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  position?: string;
}) {
  return (
    <Image
      src={photoSrc(id)}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}
