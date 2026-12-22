"use client";

import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { metalWith, priceFor, productHref, stoneIn } from "@/lib/catalog";
import { quickSuggestions, search } from "@/lib/search";
import { ProductImage } from "./ProductImage";
import { useStore } from "./StoreProvider";

const popular = [
  "oval solitaire",
  "emerald ring",
  "tennis bracelet",
  "pink diamond",
  "two stone ring",
  "heart pendant",
  "sapphire",
  "under $1000",
];

export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { price } = useStore();

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const res = useMemo(
    () => (q.trim().length >= 2 ? search(q, {}, 8) : null),
    [q],
  );
  const sugg = useMemo(() => quickSuggestions(q), [q]);

  const go = (query: string, ai = false) => {
    if (!query.trim()) return;
    onClose();
    router.push(
      `/search?q=${encodeURIComponent(query.trim())}${ai ? "&ai=1" : ""}`,
    );
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90]"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <button
        type="button"
        aria-label="Close search"
        tabIndex={-1}
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="animate-fade-up relative mx-auto mt-0 flex max-h-[100dvh] w-full max-w-3xl flex-col overflow-hidden bg-white shadow-2xl sm:mt-16 sm:max-h-[80vh]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(q);
          }}
          className="flex items-center gap-3 border-b border-line px-5"
        >
          <Search className="h-5 w-5 shrink-0 text-maroon" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Try “oval halo in rose gold” or even “emrald earings”"
            className="h-16 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70"
            aria-label="Search designs"
            autoComplete="off"
            enterKeyHint="search"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-sand"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </form>

        <div className="overflow-y-auto px-5 py-5">
          {!res && (
            <div>
              <p className="eyebrow mb-3">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {popular.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="chip"
                    onClick={() => setQ(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="mt-6 bg-maroon-soft p-5">
                <p className="flex items-center gap-2 font-display text-xl text-ink">
                  <Sparkles className="h-5 w-5" aria-hidden /> Describe it in
                  your own words
                </p>
                <p className="mt-1 text-sm text-muted">
                  “Something delicate for my mom’s 60th, she loves green” works
                  too. Our AI stylist turns it into the right designs.
                </p>
              </div>
            </div>
          )}

          {res && (
            <div className="space-y-5">
              {res.suggestion && (
                <p className="text-sm text-muted">
                  Showing results for{" "}
                  <button
                    type="button"
                    className="font-semibold text-maroon underline"
                    onClick={() => setQ(res.suggestion ?? q)}
                  >
                    {res.suggestion}
                  </button>
                </p>
              )}
              {sugg.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {sugg.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="chip"
                      onClick={() => go(s)}
                    >
                      <Search className="h-3.5 w-3.5 text-muted" aria-hidden />{" "}
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {res.results.length > 0 ? (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {res.results.map((p) => {
                    const stone = stoneIn(p, res.stones);
                    const metal = metalWith(p, stone);
                    const from = stone
                      ? priceFor(p, metal, undefined, stone)
                      : p.fromPrice;
                    return (
                      <li key={p.id}>
                        <Link
                          href={productHref(p, stone, metal)}
                          onClick={onClose}
                          className="group block"
                        >
                          <div className="relative aspect-square overflow-hidden bg-champagne">
                            <ProductImage
                              product={p}
                              stone={stone}
                              metal={metal}
                              sizes="180px"
                              className="transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <p className="mt-2 line-clamp-1 text-sm font-medium">
                            {p.name}
                          </p>
                          <p className="text-xs text-muted">
                            {from === null
                              ? "Price on request"
                              : `from ${price(from)}`}
                          </p>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-muted">
                  No exact matches yet. Ask our AI stylist below, it understands
                  descriptions.
                </p>
              )}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => go(q)}
                  className="btn btn-outline flex-1"
                >
                  See all results <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(q, true)}
                  className="btn btn-primary flex-1"
                >
                  <Sparkles className="h-4 w-4" aria-hidden /> Ask AI stylist
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
