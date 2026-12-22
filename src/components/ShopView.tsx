"use client";

import { Loader2, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  type CategoryId,
  categories,
  gems,
  type Karat,
  type MetalFamily,
  metalFamilies,
  onePerDesign,
  products,
  type ShapeId,
  type StoneTypeId,
  shapes,
  stoneTypes,
} from "@/lib/catalog";
import { type SearchFilters, search } from "@/lib/search";
import { ProductCard } from "./ProductCard";
import { GemIcon, ShapeIcon } from "./ShapeIcon";
import { useStore } from "./StoreProvider";

// Only offer filters that match something in the catalogue.
const SHAPES = shapes.filter((s) =>
  products.some((p) => p.shapes.includes(s.id)),
);
const STONES = stoneTypes.filter((s) =>
  products.some((p) => p.stoneType === s.id),
);
const GEMS = gems.filter((g) =>
  products.some(
    (p) => p.gem === g.id || p.colours?.some((c) => `${c}-diamond` === g.id),
  ),
);
const FAMILIES = metalFamilies.filter((m) =>
  products.some((p) =>
    p.metals.some((id) => id === m.id || id.endsWith(`-${m.id}`)),
  ),
);

type Sort = "featured" | "price-asc" | "price-desc" | "new" | "carat";

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

const PRICE_BANDS: { label: string; min?: number; max?: number }[] = [
  { label: "Under $500", max: 500 },
  { label: "$500 – $1,000", min: 500, max: 1000 },
  { label: "$1,000 – $2,000", min: 1000, max: 2000 },
  { label: "$2,000+", min: 2000 },
];

type AiState = {
  status: "idle" | "loading" | "done" | "error";
  note?: string;
  filters?: SearchFilters;
  query?: string;
};

export function ShopView({
  fixedCategory,
  withQuery = false,
}: {
  fixedCategory?: CategoryId;
  withQuery?: boolean;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { market } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [shown, setShown] = useState(24);
  const [ai, setAi] = useState<AiState>({ status: "idle" });

  const q = withQuery ? (params.get("q") ?? "") : "";
  const wantAi = withQuery && params.get("ai") === "1";
  const f = {
    category: fixedCategory
      ? [fixedCategory]
      : (list(params.get("category")) as CategoryId[]),
    shape: list(params.get("shape")) as ShapeId[],
    stone: list(params.get("stone")) as StoneTypeId[],
    gem: list(params.get("gem")),
    metal: list(params.get("metal")) as MetalFamily[],
    karat: list(params.get("karat")).map(Number) as Karat[],
    min: params.get("min") ? Number(params.get("min")) : undefined,
    max: params.get("max") ? Number(params.get("max")) : undefined,
    ready: params.get("ready") === "1",
    sort: (params.get("sort") as Sort) || "featured",
  };

  useEffect(() => {
    if (!wantAi || !q) return;
    let cancelled = false;
    setAi({ status: "loading" });
    fetch("/api/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: q }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.filters)
          setAi({
            status: "done",
            note: data.note,
            filters: data.filters,
            query: data.keywords ?? "",
          });
        else setAi({ status: "error", note: data?.error });
      })
      .catch(() => !cancelled && setAi({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [q, wantAi]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset paging when filters change
  useEffect(() => setShown(24), [params.toString()]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: f is derived from params
  const result = useMemo(() => {
    const manual: SearchFilters = {
      categories: f.category,
      shapes: f.shape,
      stoneTypes: f.stone,
      gems: f.gem,
      metalFamilies: f.metal,
      karats: f.karat,
      minPrice: f.min,
      maxPrice: f.max,
    };
    const useAi = ai.status === "done" && ai.filters;
    const base = useAi
      ? search(ai.query ?? "", { ...ai.filters, ...stripEmpty(manual) })
      : search(q, manual);
    const wantsNatural =
      f.stone.length > 0 && f.stone.every((s) => s.startsWith("natural"));
    let items =
      f.stone.length === 2 || f.stone.length > 3
        ? base.results
        : onePerDesign(base.results, wantsNatural);
    if (f.ready) items = items.filter((p) => p.readyToShip);
    const sorted = [...items];
    if (f.sort === "price-asc")
      sorted.sort((a, b) => a.fromPrice - b.fromPrice);
    if (f.sort === "price-desc")
      sorted.sort((a, b) => b.fromPrice - a.fromPrice);
    if (f.sort === "new")
      sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    if (f.sort === "carat") sorted.sort((a, b) => b.carat - a.carat);
    if (f.sort === "featured" && !q)
      sorted.sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
    return { ...base, results: sorted };
  }, [params.toString(), q, ai, fixedCategory]);

  const setParam = (key: string, values: string[] | string | undefined) => {
    const next = new URLSearchParams(params.toString());
    const v = Array.isArray(values) ? values.join(",") : values;
    if (v) next.set(key, v);
    else next.delete(key);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
  const toggle = (key: string, current: string[], value: string) =>
    setParam(
      key,
      current.includes(value)
        ? current.filter((x) => x !== value)
        : [...current, value],
    );

  const activeCount =
    (fixedCategory ? 0 : f.category.length) +
    f.shape.length +
    f.stone.length +
    f.gem.length +
    f.metal.length +
    f.karat.length +
    (f.min || f.max ? 1 : 0) +
    (f.ready ? 1 : 0);

  const clearAll = () => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, {
      scroll: false,
    });
  };

  const filters = (
    <div className="space-y-8">
      {!fixedCategory && (
        <FilterGroup title="Category">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chip"
                aria-pressed={f.category.includes(c.id)}
                onClick={() => toggle("category", f.category, c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}
      <FilterGroup title="Shape">
        <div className="grid grid-cols-5 gap-x-1 gap-y-2">
          {SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={f.shape.includes(s.id)}
              onClick={() => toggle("shape", f.shape, s.id)}
              className="swatch-tile"
              title={s.label}
            >
              <ShapeIcon shape={s.id} className="h-10 w-10" />
              {s.label}
            </button>
          ))}
        </div>
      </FilterGroup>
      {STONES.length > 1 && (
        <FilterGroup title="Stone">
          <div className="flex flex-wrap gap-2">
            {STONES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="chip"
                aria-pressed={f.stone.includes(s.id)}
                onClick={() => toggle("stone", f.stone, s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}
      <FilterGroup title="Diamond colour">
        <div className="grid grid-cols-5 gap-x-1 gap-y-2">
          {GEMS.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={f.gem.includes(g.id)}
              onClick={() => toggle("gem", f.gem, g.id)}
              className="swatch-tile text-center"
              title={g.label}
            >
              <GemIcon gem={g.id} className="h-10 w-10" />
              <span className="leading-tight">
                {g.id === "diamond"
                  ? "White"
                  : g.label.replace(/ (Sapphire|Diamond)$/, "")}
              </span>
            </button>
          ))}
        </div>
      </FilterGroup>
      <FilterGroup title="Metal">
        <div className="flex flex-wrap gap-4">
          {FAMILIES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={f.metal.includes(m.id)}
              onClick={() => toggle("metal", f.metal, m.id)}
              title={m.label}
              aria-label={m.label}
              className="p-1"
            >
              <span className="metal-dot" style={{ background: m.swatch }} />
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          {market.karats.map((k) => (
            <button
              key={k}
              type="button"
              className="chip"
              aria-pressed={f.karat.includes(k)}
              onClick={() => toggle("karat", f.karat.map(String), String(k))}
            >
              {k}KT gold
            </button>
          ))}
        </div>
      </FilterGroup>
      <FilterGroup title="Price (USD)">
        <div className="flex flex-wrap gap-2">
          {PRICE_BANDS.map((b) => {
            const active = f.min === b.min && f.max === b.max;
            return (
              <button
                key={b.label}
                type="button"
                className="chip"
                aria-pressed={active}
                onClick={() => {
                  const next = new URLSearchParams(params.toString());
                  if (active || !b.min) next.delete("min");
                  if (active || !b.max) next.delete("max");
                  if (!active && b.min) next.set("min", String(b.min));
                  if (!active && b.max) next.set("max", String(b.max));
                  router.replace(`${pathname}?${next.toString()}`, {
                    scroll: false,
                  });
                }}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </FilterGroup>
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={f.ready}
          onChange={() => setParam("ready", f.ready ? undefined : "1")}
          className="h-5 w-5 accent-maroon"
        />
        Ready to ship in 48 hours
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8">
      {withQuery && (q || ai.status !== "idle") && (
        <div className="mb-6 space-y-2">
          {ai.status === "loading" && (
            <p className="flex items-center gap-2 bg-maroon-soft px-4 py-3 text-sm text-ink">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Our AI
              stylist is reading your request…
            </p>
          )}
          {ai.status === "done" && ai.note && (
            <p className="flex items-start gap-2 bg-maroon-soft px-4 py-3 text-sm text-ink">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{" "}
              {ai.note}
            </p>
          )}
          {ai.status === "error" && (
            <p className=" bg-sand px-4 py-3 text-sm text-muted">
              The AI stylist is resting right now, so these are our best matches
              from smart search.
            </p>
          )}
          {ai.status !== "done" && result.suggestion && (
            <p className="text-sm text-muted">
              Showing results for{" "}
              <span className="font-semibold text-maroon">
                “{result.suggestion}”
              </span>
            </p>
          )}
          {!wantAi && q && (
            <button
              type="button"
              onClick={() => setParam("ai", "1")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon underline-offset-4 hover:underline"
            >
              <Sparkles className="h-4 w-4" aria-hidden /> Not quite right? Ask
              the AI stylist
            </button>
          )}
        </div>
      )}

      <div className="sticky top-[72px] z-30 -mx-4 mb-6 flex items-center justify-between gap-3 border-y border-line bg-ivory/95 px-4 py-3 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setDrawer(true)} className="chip">
          <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters{" "}
          {activeCount > 0 && `(${activeCount})`}
        </button>
        <SortSelect
          value={f.sort}
          onChange={(v) => setParam("sort", v === "featured" ? undefined : v)}
        />
      </div>

      <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-10 pr-2">
            <div className="mb-6 flex items-center justify-between">
              <p className="font-display text-2xl">Refine</p>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-maroon"
                >
                  Clear all
                </button>
              )}
            </div>
            {filters}
          </div>
        </aside>

        <section aria-label="Products">
          <div className="mb-5 hidden items-center justify-between lg:flex">
            <p className="text-sm text-muted">
              {result.results.length}{" "}
              {result.results.length === 1 ? "design" : "designs"}
            </p>
            <SortSelect
              value={f.sort}
              onChange={(v) =>
                setParam("sort", v === "featured" ? undefined : v)
              }
            />
          </div>
          <p className="mb-4 text-sm text-muted lg:hidden">
            {result.results.length} designs
          </p>
          {result.results.length === 0 ? (
            <div className=" bg-white p-10 text-center">
              <p className="font-display text-3xl">Nothing matches just yet</p>
              <p className="mt-2 text-muted">
                Try fewer filters, or tell us what you have in mind and our
                jewellers will design it for you.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAll}
                  className="btn btn-outline"
                >
                  Clear filters
                </button>
                <a href="/bespoke" className="btn btn-primary">
                  Design it with us
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
                {result.results.slice(0, shown).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {shown < result.results.length && (
                <div className="mt-12 flex flex-col items-center gap-3">
                  <p className="text-xs text-muted">
                    Showing {shown} of {result.results.length}
                  </p>
                  <div className="h-1 w-48 overflow-hidden rounded bg-line">
                    <div
                      className="h-full bg-maroon"
                      style={{
                        width: `${(shown / result.results.length) * 100}%`,
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShown((s) => s + 24)}
                    className="btn btn-outline mt-2"
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Mobile filter drawer */}
      {drawer && (
        <div
          className="fixed inset-0 z-[75] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close filters"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setDrawer(false)}
          />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-ivory">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <p className="font-display text-2xl">Refine</p>
              <button
                type="button"
                onClick={() => setDrawer(false)}
                className="flex h-10 w-10 items-center justify-center"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-6">{filters}</div>
            <div className="flex gap-3 border-t border-line p-4">
              <button
                type="button"
                onClick={clearAll}
                className="btn btn-outline flex-1"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setDrawer(false)}
                className="btn btn-primary flex-1"
              >
                Show {result.results.length}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function stripEmpty(f: SearchFilters): SearchFilters {
  return Object.fromEntries(
    Object.entries(f).filter(
      ([, v]) => v !== undefined && (!Array.isArray(v) || v.length),
    ),
  ) as SearchFilters;
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="eyebrow mb-3">{title}</legend>
      {children}
    </fieldset>
  );
}

function SortSelect({
  value,
  onChange,
}: {
  value: Sort;
  onChange: (v: Sort) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted sm:inline">Sort</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Sort)}
        className="h-10 rounded-full border border-line bg-white px-3 text-sm"
      >
        <option value="featured">Featured</option>
        <option value="new">New arrivals</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="carat">Carat: high to low</option>
      </select>
    </label>
  );
}
