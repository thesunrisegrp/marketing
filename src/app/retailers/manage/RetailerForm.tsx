"use client";

import { useMemo, useState } from "react";
import { categories, collections, slugify } from "@/lib/catalog";
import { canSee, type Retailer } from "@/lib/retailers";
import { TRADE_SHARE } from "@/lib/trade";
import type { DeskDesign } from "./RetailerDesk";

const allCategories: [string, string][] = categories.map((c) => [
  c.id,
  c.label,
]);
const allCollections: [string, string][] = collections.map((c) => [
  slugify(c.name),
  c.name,
]);

const without = (xs: string[], x: string) => xs.filter((y) => y !== x);

/** Issue a login, or change what one opens. */
export function RetailerForm({
  draft,
  designs,
  busy,
  error,
  save,
  cancel,
}: {
  draft: Retailer;
  designs: DeskDesign[];
  busy: boolean;
  error: string;
  save: (r: Retailer) => void;
  cancel: () => void;
}) {
  const [company, setCompany] = useState(draft.company);
  const [by, setBy] = useState(draft.sees.by);
  const [cats, setCats] = useState(
    draft.sees.by === "groups"
      ? draft.sees.categories
      : allCategories.map(([id]) => id),
  );
  const [cols, setCols] = useState(
    draft.sees.by === "groups"
      ? draft.sees.collections
      : allCollections.map(([id]) => id),
  );
  const [picked, setPicked] = useState(
    draft.sees.by === "designs" ? draft.sees.designs : [],
  );
  const [priced, setPriced] = useState(draft.share !== null || !draft.id);
  const [percent, setPercent] = useState(
    String(Math.round((draft.share ?? TRADE_SHARE) * 100)),
  );
  const [until, setUntil] = useState(draft.until);

  const sees: Retailer["sees"] =
    by === "designs"
      ? { by, designs: picked }
      : { by, categories: cats, collections: cols };
  const visible = designs.filter((d) => canSee({ sees }, d));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save({
          ...draft,
          company,
          sees,
          share: priced ? Number(percent) / 100 : null,
          until,
        });
      }}
      className="grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-20"
    >
      <div className="min-w-0">
        <h1 className="font-display text-4xl lg:text-5xl">
          {draft.id ? `Change ${draft.company}` : "Issue a login"}
        </h1>

        <label className="mt-10 block max-w-md">
          <span className="mb-2 block">Name of the store</span>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            required
            maxLength={80}
            className="field"
          />
        </label>

        <fieldset className="mt-10 min-w-0">
          <legend className="font-display text-2xl">What they may see</legend>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            <Radio
              name="by"
              checked={by === "groups"}
              onChange={() => setBy("groups")}
            >
              Whole categories and collections
            </Radio>
            <Radio
              name="by"
              checked={by === "designs"}
              onChange={() => setBy("designs")}
            >
              Only designs I pick
            </Radio>
          </div>
          {by === "groups" ? (
            <>
              <Boxes
                title="Categories"
                all={allCategories}
                on={cats}
                change={setCats}
              />
              <Boxes
                title="Collections"
                all={allCollections}
                on={cols}
                change={setCols}
              />
            </>
          ) : (
            <Picker designs={designs} on={picked} change={setPicked} />
          )}
        </fieldset>

        <fieldset className="mt-12">
          <legend className="font-display text-2xl">Prices</legend>
          <div className="mt-4 space-y-3">
            <Radio
              name="priced"
              checked={priced}
              onChange={() => setPriced(true)}
            >
              <span className="flex flex-wrap items-center gap-2.5">
                Show their price, at
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={percent}
                  disabled={!priced}
                  onChange={(e) => setPercent(e.target.value)}
                  aria-label="Percent of the retail price"
                  className="field min-h-0 w-20 py-1.5 text-right disabled:opacity-50"
                />
                % of the retail price
              </span>
            </Radio>
            <Radio
              name="priced"
              checked={!priced}
              onChange={() => setPriced(false)}
            >
              Show no prices; we quote each order
            </Radio>
          </div>
        </fieldset>

        <label className="mt-12 block max-w-md">
          <span className="font-display text-2xl">Last day of the login</span>
          <span className="mb-3 mt-1.5 block text-sm text-muted">
            Leave it empty if the login should not end by itself.
          </span>
          <input
            type="date"
            value={until}
            onChange={(e) => setUntil(e.target.value)}
            className="field"
          />
        </label>

        {error && (
          <p role="alert" className="mt-8 text-maroon">
            {error}
          </p>
        )}
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary disabled:opacity-60"
          >
            {busy
              ? "Saving…"
              : draft.id
                ? "Save changes"
                : "Issue login and password"}
          </button>
          <button
            type="button"
            onClick={cancel}
            className="underline underline-offset-4"
          >
            Cancel
          </button>
        </div>
      </div>

      <aside className="h-fit bg-champagne p-7 lg:sticky lg:top-8 lg:p-9">
        <p className="font-display text-2xl leading-snug" aria-live="polite">
          {company || "This retailer"} will see {visible.length} of{" "}
          {designs.length} designs
        </p>
        <ul className="mt-6 grid grid-cols-4 gap-2">
          {visible.slice(0, 16).map((d) => (
            <li key={d.slug}>
              {/* biome-ignore lint/performance/noImgElement: static studio picture */}
              <img
                src={d.image}
                alt={d.name}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover"
              />
            </li>
          ))}
        </ul>
        {visible.length > 16 && (
          <p className="mt-4 text-sm text-muted">
            and {visible.length - 16} more
          </p>
        )}
      </aside>
    </form>
  );
}

function Radio({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 accent-[#5c1a2b]"
      />
      {children}
    </label>
  );
}

/** A row of names to choose from, with one button for all of them. */
function Boxes({
  title,
  all,
  on,
  change,
}: {
  title: string;
  all: [id: string, label: string][];
  on: string[];
  change: (ids: string[]) => void;
}) {
  const full = on.length === all.length;
  return (
    <fieldset className="mt-7 min-w-0">
      <legend className="flex w-full items-baseline justify-between gap-4 border-b border-line pb-2">
        <span>{title}</span>
        <button
          type="button"
          onClick={() => change(full ? [] : all.map(([id]) => id))}
          className="text-sm text-muted underline underline-offset-4 hover:text-ink"
        >
          {full ? "Clear all" : "Select all"}
        </button>
      </legend>
      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
        {all.map(([id, label]) => (
          <label key={id} className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={on.includes(id)}
              onChange={(e) =>
                change(e.target.checked ? [...on, id] : without(on, id))
              }
              className="h-4 w-4 accent-[#5c1a2b]"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Choose single designs, found by name, number or category. */
function Picker({
  designs,
  on,
  change,
}: {
  designs: DeskDesign[];
  on: string[];
  change: (slugs: string[]) => void;
}) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/);
    return designs.filter((d) => {
      // By the start of a word, so that "ring" does not find every earring.
      const text = ` ${d.name} ${d.sku} ${d.category}`.toLowerCase();
      return words.every((w) => text.includes(` ${w}`));
    });
  }, [designs, q]);
  return (
    <div className="mt-6">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search, for example “halo ring”"
        aria-label="Search the designs"
        className="field"
      />
      <ul className="mt-3 max-h-[440px] divide-y divide-line overflow-y-auto border border-line">
        {list.map((d) => (
          <li key={d.slug}>
            <label className="flex cursor-pointer items-center gap-4 p-3 hover:bg-champagne">
              <input
                type="checkbox"
                checked={on.includes(d.slug)}
                onChange={(e) =>
                  change(
                    e.target.checked ? [...on, d.slug] : without(on, d.slug),
                  )
                }
                className="h-4 w-4 shrink-0 accent-[#5c1a2b]"
              />
              {/* biome-ignore lint/performance/noImgElement: static studio picture */}
              <img
                src={d.image}
                alt=""
                loading="lazy"
                className="h-14 w-11 shrink-0 object-cover"
              />
              <span className="leading-snug">
                {d.name}
                <span className="block text-sm text-muted">{d.sku}</span>
              </span>
            </label>
          </li>
        ))}
        {!list.length && (
          <li className="p-6 text-center text-muted">No design matches.</li>
        )}
      </ul>
    </div>
  );
}
