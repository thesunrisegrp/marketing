"use client";

import { Lock, MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  choiceWords,
  DELIVERY_DAYS,
  metalById,
  priceFor,
  productBySlug,
  productHref,
  sizesOf,
} from "@/lib/catalog";
import { marketById, markets } from "@/lib/markets";
import { site } from "@/lib/site";
import { ProductImage } from "./ProductImage";
import { useStore } from "./StoreProvider";

export function BagView() {
  const { bag, updateQty, removeFromBag, price, market, ready } = useStore();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    country: "",
    notes: "",
  });

  const lines = bag.flatMap((b) => {
    // A saved bag can hold a piece, metal or stone that we no longer offer.
    const product = productBySlug.get(b.slug);
    if (!product || !metalById[b.metal]) return [];
    const stone = product.stones.includes(b.stone) ? b.stone : product.stone;
    const carat = sizesOf(product, b.shape).find((c) => c === b.carat);
    const each = priceFor(product, b.metal, carat, stone);
    return [
      {
        ...b,
        product,
        stone,
        href: productHref(product, stone, b.metal),
        // Null: price on request.
        amount: each === null ? null : each * b.qty,
        choice: [
          metalById[b.metal].label,
          ...choiceWords(product, {
            stone,
            shape: b.shape ?? product.shape,
            carat,
            size:
              b.size &&
              (b.size === "unsure" ? "to be measured" : `US ${b.size}`),
            engraving: b.engraving,
          }),
        ],
      },
    ];
  });
  const subtotal = lines.reduce((s, l) => s + (l.amount ?? 0), 0);
  const toQuote = lines.filter((l) => l.amount === null).length;
  const allToQuote = toQuote === lines.length;
  const show = (n: number | null) =>
    n === null ? "Price on request" : price(n);
  const shippingFree = subtotal >= 500;
  const country = form.country || market.name;
  const toUS = country === marketById.us.name;

  if (!ready)
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted">
        Loading your bag…
      </div>
    );

  if (sent) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="font-display text-4xl text-ink">
          Thank you, {form.name.split(" ")[0] || "friend"}.
        </p>
        <p className="mt-4 text-muted">
          Your {allToQuote ? "request" : "order"} is in your email app, ready to
          send to {site.email}. We reply within one business day with the price,
          the delivery date and a secure payment link.
        </p>
        <p className="mt-3 text-sm text-muted">
          Email app didn’t open? Write to{" "}
          <a className="text-maroon underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>{" "}
          or use WhatsApp.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setSent(false)}
            className="btn btn-outline"
          >
            Back to bag
          </button>
          <Link href="/shop" className="btn btn-primary">
            Continue browsing
          </Link>
        </div>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="font-display text-3xl">Your bag is empty</p>
        <p className="mt-2 text-muted">
          Discover our signature designs, or save favorites to your wishlist.
        </p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Shop the collection
        </Link>
      </div>
    );
  }

  const summary = lines
    .map(
      (l, i) =>
        `${i + 1}. ${l.product.name} (${l.product.sku}) | ${l.choice.join(" | ")} | Qty ${l.qty} | ${show(l.amount)}`,
    )
    .join("\n");
  const totalText = allToQuote
    ? "Price on request"
    : `${price(subtotal)} (US dollars)${toQuote ? " plus the pieces priced on request" : ""}`;
  const kind = allToQuote ? "Price request" : "Order";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `${kind}\n\n${summary}\n\nSubtotal: ${totalText}\n\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nShip to: ${country}\nNotes: ${form.notes || "-"}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${kind} from ${form.name}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[1.4fr_1fr] lg:px-8">
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((l) => (
          <li key={l.key} className="flex gap-4 py-5">
            <Link
              href={l.href}
              className="relative aspect-square w-24 shrink-0 overflow-hidden bg-champagne sm:w-32"
            >
              <ProductImage
                product={l.product}
                metal={l.metal}
                shape={l.shape}
                stone={l.stone}
                sizes="128px"
              />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-3">
                <Link
                  href={l.href}
                  className="font-display text-xl hover:text-maroon"
                >
                  {l.product.name}
                </Link>
                <p className="shrink-0 font-semibold">{show(l.amount)}</p>
              </div>
              <p className="mt-1 text-sm text-muted">{l.choice.join(" · ")}</p>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center border border-line">
                  <button
                    type="button"
                    className="flex h-10 w-10 items-center justify-center"
                    aria-label="Decrease quantity"
                    onClick={() => updateQty(l.key, l.qty - 1)}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center text-sm" aria-live="polite">
                    {l.qty}
                  </span>
                  <button
                    type="button"
                    className="flex h-10 w-10 items-center justify-center"
                    aria-label="Increase quantity"
                    onClick={() => updateQty(l.key, l.qty + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromBag(l.key)}
                  className="flex items-center gap-1 text-sm text-muted hover:text-maroon"
                >
                  <Trash2 className="h-4 w-4" aria-hidden /> Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit bg-white p-6 ring-1 ring-line lg:sticky lg:top-24">
        <p className="font-display text-2xl">Summary</p>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-semibold">
              {allToQuote ? "On request" : price(subtotal)}
            </dd>
          </div>
          {toQuote > 0 && !allToQuote && (
            <p className="text-xs leading-relaxed text-muted">
              Plus {toQuote === 1 ? "one piece" : `${toQuote} pieces`} priced on
              request. We send the price with our reply.
            </p>
          )}
          {(
            [
              [
                "Insured shipping",
                shippingFree ? "Complimentary" : "Shown before you pay",
              ],
              ["Certificate", "Complimentary"],
              ...(toUS
                ? [
                    ["US import duties", "Included"],
                    ["Sales tax", "Where it applies, shown before you pay"],
                  ]
                : [["Duties & taxes", "Confirmed before you pay"]]),
              ["Made in and shipped from", "Our workshop in India"],
              ["Delivery", `About ${DELIVERY_DAYS} days after you pay`],
            ] as [string, string][]
          ).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6">
              <dt className="shrink-0 text-muted">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>

        <form
          onSubmit={submit}
          className="mt-6 space-y-3 border-t border-line pt-6"
        >
          <p className="text-sm font-semibold">
            {allToQuote ? "Request your price" : "Place your order"}
          </p>
          <p className="pb-1 text-sm leading-relaxed text-muted">
            Within one business day we confirm the price and the date and send
            you a secure payment link. You pay in full online, and then we make
            your {lines.length === 1 && lines[0].qty === 1 ? "piece" : "pieces"}
            .
          </p>
          <input
            required
            className="field"
            placeholder="Full name"
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            required
            type="email"
            className="field"
            placeholder="Email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="tel"
            className="field"
            placeholder="Phone / WhatsApp"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <select
            className="field"
            value={country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            aria-label="Ship to"
          >
            {markets.map((m) => (
              <option key={m.id}>{m.name}</option>
            ))}
          </select>
          <textarea
            className="field min-h-20"
            placeholder="Anything we should know? (gift, deadline…)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <button type="submit" className="btn btn-primary w-full">
            <Lock className="h-4 w-4" aria-hidden />{" "}
            {allToQuote ? "Send price request" : "Send order"}
          </button>
          <a
            href={`${site.whatsappHref}?text=${encodeURIComponent(`Hello, ${allToQuote ? "could you give me a price for" : "I'd like to order"}:\n${summary}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline w-full"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />{" "}
            {allToQuote ? "Ask on WhatsApp" : "Order on WhatsApp"}
          </a>
          <p className="text-xs leading-relaxed text-muted">
            No payment is taken on this page. You can cancel free of charge
            within 24 hours of paying. See{" "}
            <Link href="/policies/orders-and-payment" className="underline">
              orders and payment
            </Link>
            ,{" "}
            <Link href="/policies/returns-and-refunds" className="underline">
              returns
            </Link>{" "}
            and our{" "}
            <Link href="/policies/terms" className="underline">
              terms of sale
            </Link>
            .
          </p>
        </form>
      </aside>
    </div>
  );
}
