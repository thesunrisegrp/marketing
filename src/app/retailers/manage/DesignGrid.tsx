"use client";

import { useState } from "react";
import { categories, collections, slugify } from "@/lib/catalog";
import type { DeskDesign } from "./RetailerDesk";

/** One more way to narrow the list, e.g. "Shown to them". */
export type DeskView = { label: string; test: (d: DeskDesign) => boolean };

const tones = [
  ["diamond", "Diamonds"],
  ["color", "With color"],
] as const;

/** Every design of the house as a picture, with the ways to find one. */
export function DesignGrid({
  designs,
  views,
  actions,
  card,
}: {
  designs: DeskDesign[];
  views: DeskView[];
  /** Buttons for all the designs listed at the moment. */
  actions?: (listed: DeskDesign[]) => React.ReactNode;
  card: (d: DeskDesign) => React.ReactNode;
}) {
  const [cat, setCat] = useState("");
  const [type, setType] = useState("");
  const [col, setCol] = useState("");
  const [tone, setTone] = useState("");
  const [view, setView] = useState("");
  const [q, setQ] = useState("");

  const words = q.trim().toLowerCase().split(/\s+/);
  const picked = views.find((v) => v.label === view);
  const list = designs.filter((d) => {
    // By the start of a word, so that "ring" does not find every earring.
    const text = ` ${d.name} ${d.sku} ${d.type} ${d.category}`.toLowerCase();
    return (
      (!cat || d.category === cat) &&
      (!type || d.type === type) &&
      (!col || d.collectionSlug === col) &&
      (!tone || d.tone === tone) &&
      (!picked || picked.test(d)) &&
      words.every((w) => text.includes(` ${w}`))
    );
  });
  const types = [
    ...new Set(designs.filter((d) => d.category === cat).map((d) => d.type)),
  ];
  const narrowed = cat || col || tone || view || q;

  return (
    <div>
      <fieldset className="flex flex-wrap gap-x-7 gap-y-1 border-b border-line">
        <legend className="sr-only">Category</legend>
        {[{ id: "", label: "All" }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cat === c.id}
            onClick={() => {
              setCat(c.id);
              setType("");
            }}
            className={`-mb-px min-h-11 border-b ${cat === c.id ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {c.label}{" "}
            <span className="text-sm text-muted">
              {c.id
                ? designs.filter((d) => d.category === c.id).length
                : designs.length}
            </span>
          </button>
        ))}
      </fieldset>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          // Enter searches; it must not save the form around the grid.
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          placeholder="Name or number"
          aria-label="Search the designs by name or number"
          className="field col-span-2 lg:col-span-1"
        />
        <Choose
          label="Kind"
          all="Every kind"
          value={type}
          change={setType}
          options={types.map((t) => [t, t])}
          disabled={!cat}
        />
        <Choose
          label="Collection"
          all="Every collection"
          value={col}
          change={setCol}
          options={collections.map((c) => [slugify(c.name), c.name])}
        />
        <Choose
          label="Stones"
          all="All stones"
          value={tone}
          change={setTone}
          options={tones}
        />
        <Choose
          label="List"
          all="Every design"
          value={view}
          change={setView}
          options={views.map((v) => [v.label, v.label])}
        />
      </div>
      <div className="mt-5 flex min-h-11 flex-wrap items-center gap-x-7 gap-y-2">
        <p aria-live="polite" className="mr-auto text-muted">
          {list.length} {list.length === 1 ? "design" : "designs"}
          {narrowed ? " listed" : ""}
        </p>
        {list.length > 0 && actions?.(list)}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {list.map((d) => (
          <li key={d.slug}>{card(d)}</li>
        ))}
      </ul>
      {!list.length && (
        <p className="py-14 text-center text-muted">
          Nothing matches. Try another word, or fewer choices.
        </p>
      )}
    </div>
  );
}

function Choose({
  label,
  all,
  value,
  change,
  options,
  disabled,
}: {
  label: string;
  all: string;
  value: string;
  change: (v: string) => void;
  options: readonly (readonly [string, string])[];
  disabled?: boolean;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(e) => change(e.target.value)}
      className="field disabled:opacity-50"
    >
      <option value="">{all}</option>
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
}
