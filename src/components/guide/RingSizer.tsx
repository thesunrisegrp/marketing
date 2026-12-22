"use client";

import { useId, useState } from "react";
import { ringDiameter, ringSizeTable } from "@/lib/markets";

const LAST = ringSizeTable.length - 1;

/**
 * Finds a ring size from the inside diameter of a ring that fits: move the
 * slider until the number matches the ruler, and read the size for each
 * country.
 */
export function RingSizer() {
  const id = useId();
  const [i, setI] = useState(ringSizeTable.findIndex((r) => r.us === "6.5"));
  const row = ringSizeTable[i];
  const mm = ringDiameter(row.us);
  return (
    <div className="grid items-center gap-10 bg-champagne px-6 py-12 sm:grid-cols-[1fr_1.2fr] lg:px-14 lg:py-16">
      <div className="flex h-60 items-center justify-center">
        <span
          className="flex items-center justify-center rounded-full border-[10px] border-[#d9bd7c] bg-white shadow-[inset_0_0_0_1px_#b9975044,0_18px_30px_-12px_rgba(60,40,10,0.35)] transition-[width,height] duration-300"
          style={{ width: mm * 9 + 20, height: mm * 9 + 20 }}
        >
          <span className="text-center leading-tight">
            <span className="block font-display text-3xl">{mm.toFixed(1)}</span>
            <span className="text-[0.72rem] text-muted">mm inside</span>
          </span>
        </span>
      </div>
      <div>
        <label htmlFor={id} className="block leading-relaxed">
          Measure across the inside of a ring that fits, then move the slider to
          that number.
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={LAST}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          aria-valuetext={`${mm.toFixed(1)} millimetres, US size ${row.us}`}
          className="mt-7 h-11 w-full cursor-pointer accent-ink"
        />
        <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-ink pt-6">
          {[
            ["US & Canada", row.us],
            ["UK & Australia", row.uk],
            ["Italy & Europe", row.eu],
          ].map(([where, size]) => (
            <div key={where}>
              <dt className="text-[0.78rem] text-muted">{where}</dt>
              <dd className="mt-1 font-display text-3xl">{size}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
