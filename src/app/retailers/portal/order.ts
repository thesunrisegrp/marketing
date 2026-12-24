"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { type MetalId, metals } from "@/lib/catalog";
import { type TradeItem, withBreak } from "@/lib/trade";

/** What a retailer chooses for a design. */
export type Pick = { metal: MetalId; stone: string; carat?: number };

/** One line of the order, as the browser keeps it. */
type Line = Pick & { slug: string; qty: number };

/** The same with the design and today's prices beside it. */
export type OrderLine = Line & {
  key: string;
  item: TradeItem;
  /** Price of one piece at this quantity, or null for a quote. */
  unit: number | null;
};

const at = (id: string) => `aurevane-order-${id}`;
const keyOf = (l: Pick & { slug: string }) =>
  [l.slug, l.metal, l.stone, l.carat ?? ""].join("|");

/** The price of one piece in an order of this many, where it is listed. */
export function unitPrice(i: TradeItem, pick: Pick, qty: number) {
  const w = i.weights.find(
    (w) => w.stone === pick.stone && w.carat === pick.carat,
  );
  const price = w?.prices[metals.findIndex((m) => m.id === pick.metal)];
  return price ? withBreak(price, qty) : null;
}

/**
 * The order of one login. It is kept in the browser without prices: these and
 * the designs come from the catalog the retailer may see today.
 */
export function useOrder(id: string, items: TradeItem[]) {
  const [saved, setSaved] = useState<Line[] | null>(null);

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem(at(id)) ?? "[]"));
    } catch {
      setSaved([]);
    }
  }, [id]);

  const change = useCallback(
    (fn: (now: Line[]) => Line[]) =>
      setSaved((now) => {
        const next = fn(now ?? []);
        try {
          localStorage.setItem(at(id), JSON.stringify(next));
        } catch {}
        return next;
      }),
    [id],
  );

  const lines = useMemo(() => {
    const bySlug = new Map(items.map((i) => [i.slug, i]));
    return (saved ?? []).flatMap((l): OrderLine[] => {
      const item = bySlug.get(l.slug);
      return item
        ? [{ ...l, key: keyOf(l), item, unit: unitPrice(item, l, l.qty) }]
        : [];
    });
  }, [saved, items]);

  return {
    lines,
    pieces: lines.reduce((n, l) => n + l.qty, 0),
    add: useCallback(
      (line: Line) =>
        change((now) => {
          const key = keyOf(line);
          return now.some((l) => keyOf(l) === key)
            ? now.map((l) =>
                keyOf(l) === key ? { ...l, qty: l.qty + line.qty } : l,
              )
            : [...now, line];
        }),
      [change],
    ),
    setQty: (key: string, qty: number) =>
      change((now) => now.map((l) => (keyOf(l) === key ? { ...l, qty } : l))),
    remove: (key: string) =>
      change((now) => now.filter((l) => keyOf(l) !== key)),
    clear: () => change(() => []),
  };
}

export const usd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

/** The choice in words: "14KT Yellow Gold · Lab Diamond · 1 ct". */
export const caratText = (carat?: number) => (carat ? `${carat} ct` : "");
