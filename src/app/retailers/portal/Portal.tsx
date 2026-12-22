"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { categories, collections, slugify } from "@/lib/catalog";
import type { TradeItem } from "@/lib/trade";
import { volumeBreaks } from "@/lib/trade";
import { PortalBar } from "../PortalBar";
import { Design } from "./Design";
import { OrderSheet } from "./OrderSheet";
import { useOrder } from "./order";

/** The catalog and the order sheet of one retailer. */
export function Portal({
  id,
  company,
  items,
  priced,
  asOwner = false,
  signOut,
}: {
  /** The login ID: each login keeps its own order in the browser. */
  id: string;
  company: string;
  /** Only the designs this retailer may see. */
  items: TradeItem[];
  /** False when the owner keeps the prices to himself. */
  priced: boolean;
  /** The owner is looking at what this retailer sees. */
  asOwner?: boolean;
  signOut: () => void | Promise<void>;
}) {
  const order = useOrder(id, items);
  const [view, setView] = useState<"catalog" | "order">("catalog");
  const show = (v: typeof view) => {
    setView(v);
    window.scrollTo(0, 0);
  };
  const tab = (v: typeof view, label: string) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => show(v)}
      className={`border-b py-1 ${view === v ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}
    >
      {label}
    </button>
  );

  return (
    <>
      {asOwner && (
        <p className="bg-maroon px-4 py-3 text-center text-sm text-white">
          You are looking at the catalog as {company} sees it.{" "}
          <Link
            href="/retailers/manage"
            className="ml-1 underline underline-offset-4"
          >
            Back to your retailers
          </Link>
        </p>
      )}
      <PortalBar name={company} signOut={signOut}>
        {tab("catalog", "Catalog")}
        {tab("order", `Order sheet${order.pieces ? ` (${order.pieces})` : ""}`)}
      </PortalBar>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-10 lg:py-14">
        {view === "catalog" ? (
          <Catalog items={items} priced={priced} add={order.add} />
        ) : (
          <>
            <h1 className="font-display text-4xl lg:text-5xl">
              Your order sheet
            </h1>
            <OrderSheet
              company={company}
              id={id}
              order={order}
              priced={priced}
              back={() => show("catalog")}
            />
          </>
        )}
      </div>
    </>
  );
}

function Catalog({
  items,
  priced,
  add,
}: {
  items: TradeItem[];
  priced: boolean;
  add: ReturnType<typeof useOrder>["add"];
}) {
  const [cat, setCat] = useState("all");
  const [col, setCol] = useState("all");
  const [q, setQ] = useState("");
  const cats = categories.filter((c) => items.some((i) => i.category === c.id));
  const cols = collections.filter((c) =>
    items.some((i) => i.collectionSlug === slugify(c.name)),
  );
  const list = useMemo(() => {
    const words = q.trim().toLowerCase();
    return items.filter(
      (i) =>
        (cat === "all" || i.category === cat) &&
        (col === "all" || i.collectionSlug === col) &&
        (!words || `${i.name} ${i.sku}`.toLowerCase().includes(words)),
    );
  }, [items, cat, col, q]);

  if (!items.length)
    return (
      <p className="py-20 text-center font-display text-3xl">
        Your catalog is being prepared. Please check back soon.
      </p>
    );
  return (
    <>
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <h1 className="font-display text-4xl lg:text-5xl">
          Your catalog, {items.length}{" "}
          {items.length === 1 ? "design" : "designs"}
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-muted">
          {priced
            ? `Your prices are in US dollars per piece, before duties and shipping. ${volumeBreaks
                .filter((b) => b.off)
                .map((b) => `${b.off * 100}% off from ${b.min} pieces`)
                .join(
                  ", ",
                )} of one design. Where no price is listed, we quote it.`
            : "We quote every order personally. Choose your designs and quantities, and we answer with prices within one business day."}
        </p>
      </div>
      <div className="sticky top-0 z-10 -mx-4 mt-8 flex flex-wrap items-center gap-3 border-y border-line bg-white px-4 py-4 lg:-mx-10 lg:px-10">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or number"
          aria-label="Search by name or number"
          className="field sm:max-w-xs"
        />
        {cats.length > 1 && (
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            aria-label="Category"
            className="field flex-1 sm:w-auto sm:flex-none"
          >
            <option value="all">All categories</option>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        )}
        {cols.length > 1 && (
          <select
            value={col}
            onChange={(e) => setCol(e.target.value)}
            aria-label="Collection"
            className="field flex-1 sm:w-auto sm:flex-none"
          >
            <option value="all">All collections</option>
            {cols.map((c) => (
              <option key={c.name} value={slugify(c.name)}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        <span className="ml-auto hidden text-sm text-muted sm:block">
          {list.length} shown
        </span>
      </div>
      <ul className="grid gap-x-6 gap-y-12 pt-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((i) => (
          <Design key={i.slug} item={i} priced={priced} add={add} />
        ))}
      </ul>
      {!list.length && (
        <p className="py-16 text-center text-muted">
          Nothing matches. Try another word or category.
        </p>
      )}
    </>
  );
}
