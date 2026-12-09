export function SunMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sun-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3dc9a" />
          <stop offset="100%" stopColor="#b8862b" />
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
      <SunMark className="h-8 w-8 shrink-0 sm:h-10 sm:w-10" />
      <span className="flex flex-col items-start leading-none">
        <span
          className={`whitespace-nowrap font-display text-[1.25rem] font-medium uppercase tracking-[0.14em] sm:text-[1.55rem] ${light ? "text-white" : "text-maroon"}`}
        >
          Sunrise
        </span>
        <span
          className={`mt-1 whitespace-nowrap text-[0.55rem] font-medium uppercase tracking-[0.62em] sm:text-[0.62rem] ${light ? "text-gold-light" : "text-gold"}`}
        >
          Jewels
        </span>
      </span>
    </span>
  );
}
