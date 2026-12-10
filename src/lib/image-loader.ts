/**
 * next/image loader. Pexels photos are resized and compressed by the Pexels
 * CDN itself, so no Vercel image optimisation quota is used.
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (src.startsWith("https://images.pexels.com/")) {
    const base = src.split("?")[0];
    return `${base}?auto=compress&cs=tinysrgb&w=${width}&dpr=1${quality ? `&q=${quality}` : ""}`;
  }
  if (src.startsWith("https://images.unsplash.com/")) {
    return `${src.split("?")[0]}?auto=format&fit=crop&w=${width}&q=${quality ?? 75}`;
  }
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
