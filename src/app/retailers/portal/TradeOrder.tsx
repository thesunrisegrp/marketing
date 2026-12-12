"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type TradeLine = {
  key: string;
  slug: string;
  name: string;
  sku: string;
  metal: string;
  metalLabel: string;
  qty: number;
  moq: number;
  unit: number;
};

type Ctx = {
  lines: TradeLine[];
  add: (l: Omit<TradeLine, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  ready: boolean;
};

const TradeCtx = createContext<Ctx | null>(null);
const KEY = "aurevane-retail-order-v1";

export function TradeOrderProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lines, setLines] = useState<TradeLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((l: Omit<TradeLine, "key">) => {
    const key = `${l.slug}|${l.metal}`;
    setLines((prev) => {
      const found = prev.find((p) => p.key === key);
      if (found)
        return prev.map((p) =>
          p.key === key ? { ...p, qty: p.qty + l.qty } : p,
        );
      return [...prev, { ...l, key }];
    });
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lines,
      ready,
      add,
      setQty: (key, qty) =>
        setLines((prev) =>
          prev.map((p) =>
            p.key === key ? { ...p, qty: Math.max(p.moq, qty) } : p,
          ),
        ),
      remove: (key) => setLines((prev) => prev.filter((p) => p.key !== key)),
      clear: () => setLines([]),
    }),
    [lines, ready, add],
  );

  return <TradeCtx.Provider value={value}>{children}</TradeCtx.Provider>;
}

export function useTradeOrder() {
  const c = useContext(TradeCtx);
  if (!c) throw new Error("useTradeOrder outside TradeOrderProvider");
  return c;
}

export const usd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
