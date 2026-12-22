"use client";

import type { Tone } from "@/lib/catalog";
import { GemIcon } from "./ShapeIcon";

const OPTIONS: { id: Tone | "all"; label: string; gems: string[] }[] = [
  { id: "all", label: "All", gems: [] },
  { id: "white", label: "White diamonds", gems: ["diamond"] },
  {
    id: "colour",
    label: "Colour",
    gems: ["ruby", "blue-sapphire", "emerald"],
  },
];

/**
 * The switch between white diamonds and coloured stones, used on every
 * category page and above the category tiles on the homepage.
 */
export function ToneSwitch({
  value,
  onChange,
  withAll = true,
  className = "",
}: {
  value: Tone | "all";
  onChange: (v: Tone | "all") => void;
  /** Leave out "All" where one of the two is always shown. */
  withAll?: boolean;
  className?: string;
}) {
  return (
    <fieldset
      className={`flex w-fit max-w-full border border-ink/80 p-1 ${className}`}
    >
      <legend className="sr-only">White diamonds or coloured stones</legend>
      {OPTIONS.filter((o) => withAll || o.id !== "all").map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`flex min-h-10 items-center gap-2 whitespace-nowrap px-3.5 text-[0.64rem] uppercase tracking-[0.16em] transition-colors sm:px-6 sm:text-[0.68rem] sm:tracking-[0.2em] ${value === o.id ? "bg-ink text-white" : "text-ink hover:bg-champagne"}`}
        >
          {o.gems.length > 0 && (
            <span className="flex -space-x-1.5">
              {o.gems.map((g) => (
                <GemIcon key={g} gem={g} className="h-5 w-5" />
              ))}
            </span>
          )}
          {o.label}
        </button>
      ))}
    </fieldset>
  );
}
