"use client";

import { Loader2, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  byFeatured,
  type CategoryId,
  categories,
  categoryById,
  colourIn,
  gems,
  type Karat,
  type MetalFamily,
  metalFamilies,
  type Product,
  products,
  type ShapeId,
  type StoneColour,
  type StoneTypeId,
  shapes,
  stoneTypes,
  type Tone,
  type TypeId,
} from "@/lib/catalog";
import { type SearchFilters, search } from "@/lib/search";
import { ProductCard } from "./ProductCard";
import { GemIcon, ShapeIcon } from "./ShapeIcon";
import { useStore } from "./StoreProvider";
import { ToneSwitch } from "./ToneSwitch";

type Sort = "featured" | "price-asc" | "price-desc" | "new";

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

type ShelfProps = {
  fixedCategory?: CategoryId;
  withQuery?: boolean;
};

/** The shelf, with the filters and search words named in the address. */
export function ShopView(props: ShelfProps) {
  return <Shelf {...props} params={useSearchParams()} />;
}

/** The first paint: the same shelf without filters, so its pieces are in the HTML. */
export function ShopShelf(props: ShelfProps) {
  return <Shelf {...props} params={NO_PARAMS} />;
}

const NO_PARAMS = new URLSearchParams();

function Shelf({
  fixedCategory,
  withQuery = false,
  params,
}: ShelfProps & { params: URLSearchParams }) {
  const router = useRouter();
  const pathname = usePathname();
  const { market } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [shown, setShown] = useState(24);
  const [ai, setAi] = useState<AiState>({ status: "idle" });

  const q = withQuery ? (params.get("q") ?? "") : "";
  const wantAi = withQuery && params.get("ai") === "1";
  const tone = params.get("tone");
  const f = {
    category: fixedCategory
      ? [fixedCategory]
      : (list(params.get("category")) as CategoryId[]),
    type: list(params.get("type")) as TypeId[],
    tone: tone === "white" || tone === "colour" ? (tone as Tone) : undefined,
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
      types: f.type,
      tone: f.tone,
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
    const sorted = f.ready
      ? base.results.filter((p) => p.readyToShip)
      : [...base.results];
    // Designs that are priced on request come after the priced ones.
    if (f.sort === "price-asc")
      sorted.sort(
        (a, b) => (a.fromPrice ?? Infinity) - (b.fromPrice ?? Infinity),
      );
    if (f.sort === "price-desc")
      sorted.sort((a, b) => (b.fromPrice ?? 0) - (a.fromPrice ?? 0));
    if (f.sort === "new")
      sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    if (f.sort === "featured" && !q && !useAi) sorted.sort(byFeatured);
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

  // A short list in colour shows every stone colour as a card of its own.
  const spread =
    f.tone === "colour" && f.gem.length === 0 && result.results.length < 10;
  const cards: { p: Product; colour?: StoneColour }[] = spread
    ? result.results.flatMap((p) =>
        (p.colours ?? []).map((colour) => ({ p, colour })),
      )
    : result.results.map((p) => ({
        p,
        // Show the piece in the stone that was picked, or named in the search.
        colour: colourIn(p, f.gem.length > 0 ? f.gem : result.stones),
      }));

  const found = result.results.length;
  const count = `${found} ${found === 1 ? "design" : "designs"}${cards.length > found ? ", shown in every colour" : ""}`;

  // Only offer what the pieces in view can actually be made in.
  const range = fixedCategory
    ? products.filter((p) => p.category === fixedCategory)
    : products;
  const shapeOptions = shapes.filter((x) =>
    range.some((p) => p.shapes.includes(x.id) || p.also.includes(x.id)),
  );
  const stoneOptions = stoneTypes.filter((x) =>
    range.some((p) => p.stoneTypes.includes(x.id)),
  );
  const gemOptions = gems.filter((g) =>
    range.some((p) => p.gems.includes(g.id)),
  );
  // One category in view: offer its kinds of piece.
  const single = f.category.length === 1 ? categoryById[f.category[0]] : null;

  const activeCount =
    (fixedCategory ? 0 : f.category.length) +
    f.type.length +
    (f.tone ? 1 : 0) +
    f.shape.length +
    f.stone.length +
    f.gem.length +
    f.metal.length +
    f.karat.length +
    (f.min || f.max ? 1 : 0) +
    (f.ready ? 1 : 0);

  const pickCategory = (id?: CategoryId) => {
    const next = new URLSearchParams(params.toString());
    next.delete("type");
    if (id && !f.category.includes(id)) next.set("category", id);
    else next.delete("category");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const clearAll = () => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, {
      scroll: false,
    });
  };

  const filters = (
    <div className="space-y-8">
      {withQuery && (
        <FilterGroup title="Category">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chip"
                aria-pressed={f.category.includes(c.id)}
                onClick={() => pickCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}
      <FilterGroup title="Shape">
        <div className="grid grid-cols-5 gap-x-1 gap-y-2">
          {shapeOptions.map((s) => (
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
      {stoneOptions.length > 1 && (
        <FilterGroup title="Lab-grown or natural">
          <div className="flex flex-wrap gap-2">
            {stoneOptions.map((s) => (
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
      <FilterGroup title="Stone">
        <div className="grid grid-cols-4 gap-x-1 gap-y-3">
          {gemOptions.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={f.gem.includes(g.id)}
              onClick={() => toggle("gem", f.gem, g.id)}
              className="swatch-tile text-center"
              title={g.label}
            >
              <GemIcon gem={g.id} className="h-10 w-10" />
              <span className="leading-tight">{g.label}</span>
            </button>
          ))}
        </div>
      </FilterGroup>
      <FilterGroup title="Metal">
        <div className="flex flex-wrap gap-4">
          {metalFamilies.map((m) => (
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

      {!withQuery && (
        <div className="mb-10 space-y-6">
          <ToneSwitch
            value={f.tone ?? "all"}
            onChange={(v) => setParam("tone", v === "all" ? undefined : v)}
            className="mx-auto"
          />
          {!fixedCategory && (
            <ChipRow
              label="Category"
              all="All jewellery"
              options={categories}
              value={f.category}
              onAll={() => pickCategory()}
              onPick={(id) => pickCategory(id as CategoryId)}
            />
          )}
          {single && (
            <ChipRow
              label="Kind of piece"
              all={`All ${single.label.toLowerCase()}`}
              options={single.types.filter((t) =>
                products.some(
                  (p) =>
                    p.category === single.id &&
                    p.type === t.id &&
                    (!f.tone || p.tone === f.tone),
                ),
              )}
              value={f.type}
              onAll={() => setParam("type", undefined)}
              onPick={(id) =>
                setParam("type", f.type.includes(id as TypeId) ? undefined : id)
              }
            />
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
            <p className="text-sm text-muted">{count}</p>
            <SortSelect
              value={f.sort}
              onChange={(v) =>
                setParam("sort", v === "featured" ? undefined : v)
              }
            />
          </div>
          <p className="mb-4 text-sm text-muted lg:hidden">{count}</p>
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
              <h2 className="sr-only">Designs</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
                {cards.slice(0, shown).map(({ p, colour }) => (
                  <ProductCard
                    key={`${p.id}-${colour ?? ""}`}
                    product={p}
                    colour={colour}
                  />
                ))}
              </div>
              {shown < cards.length && (
                <div className="mt-12 flex flex-col items-center gap-3">
                  <p className="text-xs text-muted">
                    Showing {shown} of {cards.length}
                  </p>
                  <div className="h-1 w-48 overflow-hidden rounded bg-line">
                    <div
                      className="h-full bg-maroon"
                      style={{
                        width: `${(shown / cards.length) * 100}%`,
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

/** One line of choices above the grid; it scrolls sideways on a phone. */
function ChipRow({
  label,
  all,
  options,
  value,
  onAll,
  onPick,
}: {
  label: string;
  all: string;
  options: { id: string; label: string }[];
  value: string[];
  onAll: () => void;
  onPick: (id: string) => void;
}) {
  return (
    <fieldset className="scrollbar-none -mx-4 min-w-0 overflow-x-auto px-4">
      <legend className="sr-only">{label}</legend>
      <div className="mx-auto flex w-max gap-6 lg:gap-8">
        <button
          type="button"
          className="chip whitespace-nowrap"
          aria-pressed={value.length === 0}
          onClick={onAll}
        >
          {all}
        </button>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="chip whitespace-nowrap"
            aria-pressed={value.includes(o.id)}
            onClick={() => onPick(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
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
        className="h-10 border border-line bg-white px-3 text-sm"
      >
        <option value="featured">Featured</option>
        <option value="new">New designs</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
    </label>
  );
}
