"use client";

import { useMemo, useState } from "react";
import { categories } from "@/lib/catalog";
import { TRADE_SHARE, volumeBreaks } from "@/lib/trade";
import { usd, useTradeOrder } from "./TradeOrder";

export type TradeItem = {
  slug: string;
  name: string;
  sku: string;
  category: string;
  stone: string;
  stoneType: string;
  carat: number;
  image: string;
  alt: string;
  moq: number;
  lead: string;
  metals: { id: string; label: string; retail: number }[];
  defaultMetal: string;
};

const unitFor = (retail: number, qty: number) => {
  const brk = [...volumeBreaks].reverse().find((b) => qty >= b.min);
  return Math.round((retail * TRADE_SHARE * (1 - (brk?.off ?? 0))) / 5) * 5;
};

export function TradeCatalogue({ items }: { items: TradeItem[] }) {
  const [cat, setCat] = useState("all");
  const [stone, setStone] = useState("all");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter(
      (i) =>
        (cat === "all" || i.category === cat) &&
        (stone === "all" || i.stoneType.startsWith(stone)) &&
        (!needle ||
          i.name.toLowerCase().includes(needle) ||
          i.sku.toLowerCase().includes(needle)),
    );
  }, [items, cat, stone, q]);

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-b border-line bg-white px-4 py-4 lg:-mx-10 lg:px-10">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or SKU"
          aria-label="Search by name or SKU"
          className="field max-w-xs"
        />
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          aria-label="Category"
          className="field w-auto"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          value={stone}
          onChange={(e) => setStone(e.target.value)}
          aria-label="Stone"
          className="field w-auto"
        >
          <option value="all">Lab-grown and natural</option>
          <option value="lab">Lab-grown only</option>
          <option value="natural">Natural only</option>
        </select>
        <span className="ml-auto text-sm text-muted">
          {list.length} designs
        </span>
      </div>
      <ul className="divide-y divide-line">
        {list.map((i) => (
          <Row key={i.slug} item={i} />
        ))}
      </ul>
    </>
  );
}

function Row({ item: i }: { item: TradeItem }) {
  const { add } = useTradeOrder();
  const [metal, setMetal] = useState(i.defaultMetal);
  const [qty, setQty] = useState(i.moq);
  const [added, setAdded] = useState(false);
  const m = i.metals.find((x) => x.id === metal) ?? i.metals[0];
  const unit = unitFor(m.retail, qty);

  return (
    <li className="grid grid-cols-[88px_1fr] gap-x-5 gap-y-4 py-6 lg:grid-cols-[96px_1.6fr_1.2fr_0.8fr_1fr_auto] lg:items-center">
      <div className="relative aspect-square w-[88px] bg-champagne lg:w-24">
        {/* biome-ignore lint/performance/noImgElement: static studio render */}
        <img
          src={i.image}
          alt={i.alt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div>
        <p className="font-display text-lg leading-snug">{i.name}</p>
        <p className="mt-1 text-xs text-muted">
          {i.sku} · {i.stone} · {i.carat.toFixed(2)} ct
        </p>
        <p className="mt-1 text-xs text-muted">{i.lead}</p>
      </div>
      <label className="col-span-2 lg:col-span-1">
        <span className="sr-only">Metal</span>
        <select
          value={metal}
          onChange={(e) => setMetal(e.target.value)}
          className="field"
        >
          {i.metals.map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
            </option>
          ))}
        </select>
      </label>
      <div className="text-sm">
        <p className="eyebrow">Trade / pc</p>
        <p className="mt-1 text-base">{usd(unit)}</p>
        <p className="text-xs text-muted line-through">
          Retail {usd(m.retail)}
        </p>
      </div>
      <label className="text-sm">
        <span className="eyebrow block">Qty (MOQ {i.moq})</span>
        <input
          type="number"
          min={i.moq}
          step={1}
          value={qty}
          onChange={(e) =>
            setQty(Math.max(i.moq, Number(e.target.value) || i.moq))
          }
          className="field mt-1 max-w-28"
        />
      </label>
      <button
        type="button"
        className="btn btn-primary col-span-2 lg:col-span-1"
        onClick={() => {
          add({
            slug: i.slug,
            name: i.name,
            sku: i.sku,
            metal: m.id,
            metalLabel: m.label,
            qty,
            moq: i.moq,
            unit: unitFor(m.retail, 1),
          });
          setAdded(true);
          setTimeout(() => setAdded(false), 1800);
        }}
      >
        {added ? "Added" : `Add · ${usd(unit * qty)}`}
      </button>
    </li>
  );
}
