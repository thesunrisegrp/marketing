"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { canSee, isActive, type Retailer } from "@/lib/retailers";
import type { TradeItem } from "@/lib/trade";
import { NothingHere } from "../PortalBar";
import { Portal } from "../portal/Portal";
import { readList, readWho, writeWho } from "./store";

/** A retailer's catalog in the review copy, filtered in the browser. */
export function PreviewPortal({ retailItems }: { retailItems: TradeItem[] }) {
  const router = useRouter();
  const [seen, setSeen] = useState<{ r?: Retailer; asOwner: boolean }>();

  useEffect(() => {
    const who = readWho();
    if (!who) return router.replace("/retailers");
    const asOwner = who.role === "owner";
    const id = asOwner
      ? new URLSearchParams(window.location.search).get("as")
      : who.id;
    const r = readList().find((x) => x.id === id);
    setSeen({ r: r && (asOwner || isActive(r)) ? r : undefined, asOwner });
  }, [router]);

  const items = useMemo(() => {
    const r = seen?.r;
    if (!r) return [];
    return retailItems
      .filter((i) => canSee(r, i))
      .map((i) => ({
        ...i,
        weights: i.weights.map((w) => ({
          ...w,
          prices:
            r.share === null
              ? []
              : w.prices.map((n) => Math.round((n * (r.share ?? 0)) / 5) * 5),
        })),
      }));
  }, [seen, retailItems]);

  if (!seen) return null;
  if (!seen.r)
    return <NothingHere>This login is closed. Please contact us.</NothingHere>;
  return (
    <Portal
      id={seen.r.id}
      company={seen.r.company}
      items={items}
      priced={seen.r.share !== null}
      asOwner={seen.asOwner}
      signOut={() => {
        writeWho(null);
        router.push("/retailers");
      }}
    />
  );
}
