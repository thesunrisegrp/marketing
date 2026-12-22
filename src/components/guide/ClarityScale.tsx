import { asset } from "@/lib/asset";

/** A mark inside a stone, in the 100 by 100 view of the loupe. */
type Mark = { d: string; w?: number; fill?: string };

const dot = (x: number, y: number, r: number): Mark => ({
  d: `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
  fill: "#5d5a57",
});

const GRADES: { grade: string; note: string; marks: Mark[] }[] = [
  { grade: "FL, IF", note: "Nothing to see, even at 10×", marks: [] },
  {
    grade: "VVS",
    note: "Pinpoints that are hard to find at 10×",
    marks: [dot(58, 41, 0.55)],
  },
  {
    grade: "VS",
    note: "Small marks at 10×, none to the naked eye",
    marks: [
      dot(39, 46, 0.7),
      dot(61, 57, 0.6),
      { d: "M55 34l3.4 1.6", w: 0.45 },
    ],
  },
  {
    grade: "SI",
    note: "Easy to see at 10×, at times by eye",
    marks: [
      dot(41, 40, 1.15),
      dot(63, 52, 0.95),
      { d: "M52 60c3 1.4 5 3.8 7.4 4.4", w: 0.7 },
      { d: "M36 57l3.6 2.8", w: 0.6 },
    ],
  },
  {
    grade: "I",
    note: "Marks you can see without a loupe",
    marks: [
      dot(44, 38, 1.9),
      dot(60, 48, 1.5),
      dot(38, 55, 1.2),
      { d: "M47 57c4 1 8.4 5 13 5.6c2 .4 3.6 2 5 3.4", w: 1.15 },
      { d: "M57 33c2.6 1.6 5.4 2 7.6 4.6", w: 0.95 },
      { d: "M33 46c1.6 2.4 1.8 4.4 4 6.2", w: 0.8 },
    ],
  },
];

/** Five clarity grades as a jeweller sees them through a loupe. */
export function ClarityScale() {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-7">
      {GRADES.map(({ grade, note, marks }, n) => (
        <li key={grade} className="text-center">
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label={`${grade}: ${note}`}
            className="mx-auto w-full max-w-[210px]"
          >
            <defs>
              <clipPath id={`loupe-${n}`}>
                <circle cx="50" cy="50" r="46" />
              </clipPath>
              <filter id={`soft-${n}`}>
                <feGaussianBlur stdDeviation="0.28" />
              </filter>
            </defs>
            <circle cx="50" cy="50" r="46" fill="#fff" />
            <g clipPath={`url(#loupe-${n})`}>
              <image
                href={asset("/stones/1200/round.webp")}
                x="-22"
                y="-22"
                width="144"
                height="144"
              />
              <g
                filter={`url(#soft-${n})`}
                fill="none"
                stroke="#6b6764"
                strokeLinecap="round"
                opacity="0.85"
              >
                {marks.map((m) => (
                  <path
                    key={m.d}
                    d={m.d}
                    fill={m.fill ?? "none"}
                    strokeWidth={m.w ?? 0}
                  />
                ))}
              </g>
            </g>
            <circle
              cx="50"
              cy="50"
              r="47"
              fill="none"
              stroke="#151313"
              strokeWidth="2.4"
            />
          </svg>
          <p className="mt-5 font-display text-2xl">{grade}</p>
          <p className="mx-auto mt-1 max-w-[15rem] text-sm leading-relaxed text-muted">
            {note}
          </p>
        </li>
      ))}
    </ul>
  );
}
