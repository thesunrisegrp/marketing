export function SunMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sun-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e7cf98" />
          <stop offset="100%" stopColor="#a47c3f" />
        </linearGradient>
      </defs>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = Math.PI + (i / 8) * Math.PI;
        return (
          <line
            // biome-ignore lint/suspicious/noArrayIndexKey: static rays
            key={i}
            x1={24 + Math.cos(a) * 14}
            y1={30 + Math.sin(a) * 14}
            x2={24 + Math.cos(a) * 21}
            y2={30 + Math.sin(a) * 21}
            stroke="url(#sun-g)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        );
      })}
      <path d="M12 30 A12 12 0 0 1 36 30 Z" fill="url(#sun-g)" />
      <path d="M24 21 l4 4 -4 5 -4 -5 Z" fill="#fff" opacity="0.9" />
      <line
        x1="6"
        y1="33"
        x2="42"
        y2="33"
        stroke="url(#sun-g)"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <SunMark className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
      <span className="flex flex-col leading-none">
        <span
          className={`whitespace-nowrap font-display text-[1.12rem] font-semibold tracking-tight sm:text-[1.35rem] ${light ? "text-white" : "text-maroon-deep"}`}
        >
          The Sunrise Group
        </span>
        <span
          className={`mt-1 whitespace-nowrap text-[0.52rem] font-semibold uppercase tracking-[0.32em] sm:text-[0.58rem] sm:tracking-[0.42em] ${light ? "text-gold-light" : "text-gold"}`}
        >
          Fine Jewellers
        </span>
      </span>
    </span>
  );
}
