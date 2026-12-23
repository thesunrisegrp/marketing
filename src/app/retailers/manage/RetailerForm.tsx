"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { categories, collections, slugify } from "@/lib/catalog";
import {
  canSee,
  type Retailer,
  type Sees,
  withDesigns,
  withGroups,
} from "@/lib/retailers";
import { TRADE_SHARE } from "@/lib/trade";
import { DesignGrid } from "./DesignGrid";
import { countText, type DeskDesign } from "./RetailerDesk";

const allCollections = collections.map((c) => slugify(c.name));

/** Without a whole category it is a plain list of designs. */
const tidy = (sees: Sees): Sees =>
  sees.by === "groups" && !sees.categories.length
    ? { by: "designs", designs: sees.plus ?? [] }
    : sees;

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
  const [sees, setSees] = useState(draft.sees);
  const [priced, setPriced] = useState(draft.share !== null || !draft.id);
  const [percent, setPercent] = useState(
    String(Math.round((draft.share ?? TRADE_SHARE) * 100)),
  );
  const [until, setUntil] = useState(draft.until);
  const [empty, setEmpty] = useState(false);

  const seen = designs.filter((d) => canSee({ sees }, d));
  const shown = new Set(seen.map((d) => d.slug));
  const show = (some: DeskDesign[], on: boolean) => {
    setSees((now) => withDesigns(now, some, on));
    setEmpty(false);
  };

  const cats = sees.by === "groups" ? sees.categories : [];
  const cols = (sees.by === "groups" && sees.collections) || allCollections;
  const setGroups = (cats: string[], cols: string[]) => {
    setSees((now) =>
      withGroups(
        now,
        {
          categories: cats,
          collections: cols.length === allCollections.length ? undefined : cols,
        },
        designs,
      ),
    );
    setEmpty(false);
  };
  const toggle = (xs: string[], x: string) =>
    xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!seen.length) return setEmpty(true);
        save({
          ...draft,
          company,
          sees: tidy(sees),
          share: priced ? Number(percent) / 100 : null,
          until,
        });
      }}
    >
      <h1 className="font-display text-4xl lg:text-5xl">
        {draft.id ? `Change ${draft.company}` : "Issue a login"}
      </h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-14">
        <label className="block">
          <span className="mb-3 block font-display text-2xl">
            Name of the store
          </span>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            required
            maxLength={80}
            className="field"
          />
        </label>
        <fieldset>
          <legend className="font-display text-2xl">Prices</legend>
          <div className="mt-3 space-y-2">
            <Radio checked={priced} onChange={() => setPriced(true)}>
              <span className="flex flex-wrap items-center gap-2.5">
                Show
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
            <Radio checked={!priced} onChange={() => setPriced(false)}>
              Show no prices; we quote each order
            </Radio>
          </div>
        </fieldset>
        <label className="block">
          <span className="mb-3 block font-display text-2xl">
            Last day of the login
          </span>
          <input
            type="date"
            value={until}
            onChange={(e) => setUntil(e.target.value)}
            className="field"
          />
          <span className="mt-2 block text-sm text-muted">
            Leave it empty if the login should not end by itself.
          </span>
        </label>
      </div>

      <section className="mt-16" aria-labelledby="what">
        <h2 id="what" className="font-display text-3xl lg:text-4xl">
          What {company.trim() || "this store"} sees
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          Click a design to show it or hide it. Everything you do not choose
          stays invisible to them. To open a whole category, tick it here: new
          designs in it then show by themselves.
        </p>
        <fieldset className="mt-7">
          <legend className="sr-only">Whole categories</legend>
          <div className="flex flex-wrap gap-x-9 gap-y-3">
            {categories.map((c) => (
              <Box
                key={c.id}
                on={cats.includes(c.id)}
                change={() => setGroups(toggle(cats, c.id), cols)}
              >
                All {c.label.toLowerCase()}
              </Box>
            ))}
          </div>
        </fieldset>
        {cats.length > 0 && (
          <details
            className="mt-5"
            open={cols.length < allCollections.length || undefined}
          >
            <summary className="cursor-pointer text-sm text-muted underline underline-offset-4 hover:text-ink">
              Only from some collections
            </summary>
            <fieldset className="mt-4 flex flex-wrap gap-x-9 gap-y-3">
              <legend className="sr-only">Collections</legend>
              {collections.map((c) => (
                <Box
                  key={c.name}
                  on={cols.includes(slugify(c.name))}
                  change={() => setGroups(cats, toggle(cols, slugify(c.name)))}
                >
                  {c.name}
                </Box>
              ))}
            </fieldset>
          </details>
        )}

        <div className="mt-10">
          <DesignGrid
            designs={designs}
            views={[
              { label: "Shown to them", test: (d) => shown.has(d.slug) },
              { label: "Hidden from them", test: (d) => !shown.has(d.slug) },
            ]}
            actions={(list) => {
              const on = list.filter((d) => shown.has(d.slug)).length;
              const action =
                "min-h-11 underline underline-offset-4 hover:text-maroon disabled:text-muted disabled:no-underline";
              return (
                <>
                  <button
                    type="button"
                    className={action}
                    disabled={on === list.length}
                    onClick={() => show(list, true)}
                  >
                    Show all {list.length}
                  </button>
                  <button
                    type="button"
                    className={action}
                    disabled={!on}
                    onClick={() => show(list, false)}
                  >
                    Hide all {list.length}
                  </button>
                </>
              );
            }}
            card={(d) => {
              const on = shown.has(d.slug);
              return (
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => show([d], !on)}
                  className="group block w-full text-left"
                >
                  <span
                    className={`relative block aspect-[4/5] overflow-hidden bg-champagne ${on ? "ring-2 ring-ink" : ""}`}
                  >
                    {/* biome-ignore lint/performance/noImgElement: static studio picture */}
                    <img
                      src={d.image}
                      alt=""
                      loading="lazy"
                      className={`h-full w-full object-cover transition-opacity ${on ? "" : "opacity-45 group-hover:opacity-80"}`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full border ${on ? "border-ink bg-ink text-white" : "border-ink/40 bg-white"}`}
                    >
                      {on && <Check className="h-4 w-4" />}
                    </span>
                  </span>
                  <span className="mt-3 block leading-snug">{d.name}</span>
                  <span className="mt-1 block text-sm text-muted">{d.sku}</span>
                </button>
              );
            }}
          />
        </div>
      </section>

      <div className="sticky bottom-0 z-20 -mx-4 mt-12 border-t border-ink bg-white px-4 py-4 lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
          <p aria-live="polite">
            <span className="font-display text-xl sm:text-2xl">
              {seen.length} of {designs.length} designs
            </span>
            <span className="block text-sm text-muted">
              {countText(seen) || "Nothing chosen yet"}
            </span>
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={cancel}
              className="underline underline-offset-4"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="btn btn-primary px-6 disabled:opacity-60 sm:px-9"
            >
              {busy ? "Saving…" : draft.id ? "Save changes" : "Issue the login"}
            </button>
          </div>
        </div>
        {(error || empty) && (
          <p role="alert" className="mt-3 text-maroon">
            {error || "Please choose at least one design for this store."}
          </p>
        )}
      </div>
    </form>
  );
}

function Radio({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input
        type="radio"
        name="priced"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 shrink-0 accent-[#5c1a2b]"
      />
      {children}
    </label>
  );
}

function Box({
  on,
  change,
  children,
}: {
  on: boolean;
  change: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-h-8 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={on}
        onChange={change}
        className="h-4 w-4 accent-[#5c1a2b]"
      />
      {children}
    </label>
  );
}
