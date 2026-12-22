"use client";

import { useState } from "react";
import { gemNotes } from "@/lib/gem-guide";
import { gemById, type StoneGroupId, stoneGroups } from "@/lib/stones";
import { GemIcon } from "./ShapeIcon";

/**
 * The stones a piece can be set with, in the four families: diamonds,
 * precious, semi-precious and lab-created. Choosing one repaints every
 * picture of the piece.
 */
export function StonePicker({
  stones,
  value,
  onChange,
}: {
  stones: string[];
  value: string;
  onChange: (stone: string) => void;
}) {
  const [open, setOpen] = useState<StoneGroupId>(gemById[value].group);
  const groups = stoneGroups.filter((g) =>
    stones.some((s) => gemById[s].group === g.id),
  );
  const chosen = gemById[value];
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 flex w-full justify-between gap-4 text-sm">
        <span className="font-semibold">Stone</span>
        <span className="text-right text-muted">{chosen.label}</span>
      </legend>
      <div className="scrollbar-none -mx-4 flex overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={open === g.id}
            onClick={() => setOpen(g.id)}
            className={`-mb-px min-h-11 shrink-0 whitespace-nowrap border-b px-2.5 text-sm transition first:pl-0 sm:px-4 ${open === g.id ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-x-1 gap-y-2 sm:grid-cols-5">
        {stones
          .filter((s) => gemById[s].group === open)
          .map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={value === s}
              onClick={() => onChange(s)}
              className="swatch-tile text-center"
            >
              <GemIcon gem={s} className="h-10 w-10" />
              <span className="leading-tight">{gemById[s].label}</span>
            </button>
          ))}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted" aria-live="polite">
        {gemNotes[value].note}
      </p>
    </fieldset>
  );
}
