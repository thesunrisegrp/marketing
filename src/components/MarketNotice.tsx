"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { MARKET_NOTICE_COOKIE } from "@/lib/markets";
import { useStore } from "./StoreProvider";

/**
 * After the first visit sets a market from the visitor's country, say so once
 * and offer to change it. Nothing is redirected: every page keeps one URL.
 */
export function MarketNotice() {
  const { market } = useStore();
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(document.cookie.includes(`${MARKET_NOTICE_COOKIE}=1`));
  }, []);

  if (!show || market.id === "us") return null;

  const close = () => {
    // biome-ignore lint/suspicious/noDocumentCookie: one short-lived flag
    document.cookie = `${MARKET_NOTICE_COOKIE}=; path=/; max-age=0`;
    setShow(false);
  };

  return (
    <div className="no-print border-b border-line bg-white text-[0.78rem]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2.5 lg:px-10">
        <p>
          {market.flag} Showing prices for {market.name} in {market.currency}.{" "}
          <span className="text-muted">{market.priceNote}</span>{" "}
          <label htmlFor="market" className="cursor-pointer underline">
            Change
          </label>
        </p>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="p-1 text-muted hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
