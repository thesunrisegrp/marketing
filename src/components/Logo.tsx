import { site } from "@/lib/site";

/**
 * Brand wordmark: classic capitals with generous letter-spacing,
 * in the manner of the great jewellery houses. No icon, no colour.
 */
export function Logo({
  light = false,
  size = "md",
}: {
  light?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "text-[0.95rem] tracking-[0.3em]",
    md: "text-[1.05rem] tracking-[0.32em] sm:text-[1.45rem] sm:tracking-[0.36em]",
    lg: "text-[1.6rem] tracking-[0.36em] sm:text-[2.2rem]",
  };
  return (
    <span
      className={`inline-block whitespace-nowrap font-display leading-none ${sizes[size]} ${light ? "text-white" : "text-ink"}`}
      style={{ marginRight: "-0.32em" }}
    >
      {site.name.toUpperCase()}
    </span>
  );
}

/** Square monogram for favicons and small marks. */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" fill="#151313" />
      <text
        x="32"
        y="41"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="24"
        letterSpacing="2"
        fill="#ffffff"
      >
        {site.name.slice(0, 1)}
      </text>
    </svg>
  );
}
