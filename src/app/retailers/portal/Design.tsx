"use client";

import { useRef, useState } from "react";
import {
  gemById,
  gemsIn,
  isPlainDiamond,
  type MetalId,
  metals,
  stoneGroups,
} from "@/lib/catalog";
import type { TradeItem } from "@/lib/trade";
import { unitPrice, usd, type useOrder } from "./order";

/** One design in the catalog of a retailer, ready to be put on the order. */
export function Design({
  item: i,
  priced,
  add,
}: {
  item: TradeItem;
  priced: boolean;
  add: ReturnType<typeof useOrder>["add"];
}) {
  const first = i.weights.find((w) => w.stone === i.stone);
  const [metal, setMetal] = useState<MetalId>(i.metal);
  const [stone, setStone] = useState(i.stone);
  const [carat, setCarat] = useState(first?.carat);
  const [qty, setQty] = useState(i.moq);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Sizes are listed as the weights of a diamond; other stones follow them.
  const sizes = [...new Set(i.weights.map((w) => w.carat))].sort(
    (a, b) => a - b,
  );
  const unit = unitPrice(i, { metal, stone, carat }, qty);

  return (
    <li className="flex flex-col">
      <div className="relative aspect-[4/5] bg-champagne">
        {/* biome-ignore lint/performance/noImgElement: static studio picture */}
        <img
          src={i.image}
          alt={i.alt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <p className="mt-4 font-display text-xl leading-snug">{i.name}</p>
      <p className="mt-1 text-sm text-muted">
        {i.sku}
        {i.closure && ` · ${i.closure}`}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <select
          value={metal}
          onChange={(e) => setMetal(e.target.value as MetalId)}
          aria-label={`Metal of ${i.name}`}
          className="field col-span-2"
        >
          {metals.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
        <select
          value={stone}
          onChange={(e) => setStone(e.target.value)}
          aria-label={`Stone of ${i.name}`}
          className={`field ${sizes.length ? "" : "col-span-2"}`}
        >
          {stoneGroups.map((g) => {
            const own = gemsIn(g.id).filter((x) => i.stones.includes(x.id));
            return (
              own.length > 0 && (
                <optgroup key={g.id} label={g.label}>
                  {own.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.label}
                    </option>
                  ))}
                </optgroup>
              )
            );
          })}
        </select>
        {sizes.length > 0 && (
          <select
            value={carat}
            onChange={(e) => setCarat(Number(e.target.value))}
            aria-label={`Size of ${i.name}`}
            className="field"
          >
            {sizes.map((c) => (
              <option key={c} value={c}>
                {c} ct{isPlainDiamond(stone) ? "" : " size"}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="mt-4 flex items-end justify-between gap-4 text-sm">
        <div>
          {unit !== null ? (
            <>
              <p className="font-display text-2xl leading-none">{usd(unit)}</p>
              <p className="mt-1.5 text-muted">per piece</p>
            </>
          ) : (
            <p className="leading-snug text-muted">
              {priced
                ? `${gemById[stone].label}: price on request`
                : "Price on request"}
            </p>
          )}
        </div>
        <label className="shrink-0">
          <span className="mb-1 block text-right text-muted">
            Pieces, from {i.moq}
          </span>
          <input
            type="number"
            min={i.moq}
            value={qty}
            onChange={(e) =>
              setQty(Math.max(i.moq, Number(e.target.value) || i.moq))
            }
            className="field w-28 text-right"
          />
        </label>
      </div>
      <button
        type="button"
        className="btn btn-primary mt-4 w-full"
        onClick={() => {
          add({ slug: i.slug, metal, stone, carat, qty });
          setAdded(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setAdded(false), 1800);
        }}
      >
        {added ? "On your order sheet" : "Add to order"}
      </button>
    </li>
  );
}
