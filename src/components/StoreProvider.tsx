"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { MetalId, ShapeId } from "@/lib/catalog";
import { type CurrencyCode, currencies, formatPrice } from "@/lib/currency";

export type BagItem = {
  key: string;
  slug: string;
  metal: MetalId;
  shape?: ShapeId;
  size?: string;
  engraving?: string;
  qty: number;
};

type StoreState = {
  bag: BagItem[];
  wishlist: string[];
  currency: CurrencyCode;
  ready: boolean;
  setCurrency: (c: CurrencyCode) => void;
  addToBag: (item: Omit<BagItem, "key" | "qty">) => void;
  updateQty: (key: string, qty: number) => void;
  removeFromBag: (key: string) => void;
  clearBag: () => void;
  toggleWish: (slug: string) => void;
  isWished: (slug: string) => boolean;
  price: (usd: number) => string;
  toast: string | null;
  showToast: (msg: string) => void;
};

const StoreContext = createContext<StoreState | null>(null);
const KEY = "sunrise-store-v1";

function guessCurrency(): CurrencyCode {
  if (typeof navigator === "undefined") return "USD";
  const lang = navigator.language || "en-US";
  if (lang.endsWith("GB")) return "GBP";
  if (lang.endsWith("AU")) return "AUD";
  if (lang.endsWith("AE") || lang.startsWith("ar")) return "AED";
  if (lang.startsWith("it")) return "EUR";
  if (lang.endsWith("IN")) return "INR";
  return "USD";
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [bag, setBag] = useState<BagItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (Array.isArray(data.bag)) setBag(data.bag);
        if (Array.isArray(data.wishlist)) setWishlist(data.wishlist);
        if (data.currency && data.currency in currencies)
          setCurrencyState(data.currency);
        else setCurrencyState(guessCurrency());
      } else {
        setCurrencyState(guessCurrency());
      }
    } catch {
      // Ignore corrupt storage.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify({ bag, wishlist, currency }));
  }, [bag, wishlist, currency, ready]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2600);
  }, []);

  const value = useMemo<StoreState>(
    () => ({
      bag,
      wishlist,
      currency,
      ready,
      toast,
      showToast,
      setCurrency: setCurrencyState,
      addToBag: (item) => {
        const key = [
          item.slug,
          item.metal,
          item.shape ?? "",
          item.size ?? "",
          item.engraving ?? "",
        ].join("|");
        setBag((prev) => {
          const found = prev.find((b) => b.key === key);
          if (found)
            return prev.map((b) =>
              b.key === key ? { ...b, qty: b.qty + 1 } : b,
            );
          return [...prev, { ...item, key, qty: 1 }];
        });
        showToast("Added to your bag");
      },
      updateQty: (key, qty) =>
        setBag((prev) =>
          prev.map((b) =>
            b.key === key ? { ...b, qty: Math.max(1, Math.min(20, qty)) } : b,
          ),
        ),
      removeFromBag: (key) =>
        setBag((prev) => prev.filter((b) => b.key !== key)),
      clearBag: () => setBag([]),
      toggleWish: (slug) => {
        setWishlist((prev) => {
          const has = prev.includes(slug);
          showToast(has ? "Removed from wishlist" : "Saved to wishlist");
          return has ? prev.filter((s) => s !== slug) : [...prev, slug];
        });
      },
      isWished: (slug) => wishlist.includes(slug),
      price: (usd) => formatPrice(usd, currency),
    }),
    [bag, wishlist, currency, ready, toast, showToast],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
