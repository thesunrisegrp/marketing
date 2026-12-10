"use client";

import Image from "next/image";
import { useState } from "react";
import { photoSrc } from "@/lib/photo-src";

/**
 * A real photograph that fills its (relatively positioned) parent.
 * Give the parent a size or aspect ratio. If a photo fails to load, the
 * parent's background shows instead of a broken image.
 */
export function Photo({
  id,
  alt,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className = "",
  priority = false,
  position,
}: {
  id: number | string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  position?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Image
      src={photoSrc(id)}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}
