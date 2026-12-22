"use client";

import Link from "next/link";
import { useState } from "react";
import { ShapeIcon } from "@/components/ShapeIcon";
import type { ShapeId, Tone } from "@/lib/catalog";

export type ShapeTile = {
  id: ShapeId;
  label: string;
  /** Designs in white diamonds and in colour. */
  count: Record<Tone, number>;
  /** The gemstone this shape is shown in. */
  gem: string;
};

/**
 * Browse by shape: twelve loose stones on the page itself, with a switch
 * between diamonds and gemstones.
 */
export function ShapeBrowser({ shapes }: { shapes: ShapeTile[] }) {
  const [tone, setTone] = useState<Tone>("white");
  return (
    <div className="mx-auto max-w-[1200px] px-4">
      <fieldset className="mx-auto mt-8 flex w-fit border border-ink/80 p-1">
        <legend className="sr-only">Diamonds or gemstones</legend>
        {(
          [
            ["white", "Diamonds"],
            ["colour", "Gemstones"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tone === id}
            onClick={() => setTone(id)}
            className={`min-h-10 px-6 text-[0.68rem] uppercase tracking-[0.22em] transition-colors sm:px-8 ${tone === id ? "bg-ink text-white" : "text-ink hover:bg-white"}`}
          >
            {label}
          </button>
        ))}
      </fieldset>
      <ul className="mt-12 grid grid-cols-3 gap-x-4 gap-y-10 sm:grid-cols-4 lg:grid-cols-6 lg:gap-x-10 lg:gap-y-14">
        {shapes.map((s) => (
          <li key={s.id}>
            <Link
              href={`/shop?tone=${tone}&shape=${s.id}`}
              className="group block text-center"
            >
              <span className="relative mx-auto block aspect-square w-full max-w-[148px]">
                {(["white", "colour"] as const).map((t) => (
                  <ShapeIcon
                    key={t}
                    shape={s.id}
                    colour={t === "colour"}
                    alt={
                      t === tone
                        ? `${s.label} cut ${t === "white" ? "diamond" : s.gem.toLowerCase()}`
                        : ""
                    }
                    sizes="(min-width: 640px) 148px, 30vw"
                    className={`absolute inset-0 h-full w-full drop-shadow-[0_16px_14px_rgba(48,38,28,0.20)] transition duration-700 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] ${tone === t ? "opacity-100" : "opacity-0"}`}
                  />
                ))}
              </span>
              <span className="mt-5 block font-display text-lg leading-tight lg:text-xl">
                {s.label}
              </span>
              <span className="mt-1 block text-[0.75rem] text-muted leading-relaxed">
                {s.count[tone]} {s.count[tone] === 1 ? "design" : "designs"}
                {tone === "colour" && (
                  <span className="block">Shown in {s.gem.toLowerCase()}</span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-14 text-center">
        <Link href={`/shop?tone=${tone}`} className="link-cta">
          {tone === "white" ? "All white diamonds" : "All coloured stones"}
        </Link>
      </div>
    </div>
  );
}
