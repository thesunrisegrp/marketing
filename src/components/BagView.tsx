"use client";

import { Lock, MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  colourLabel,
  metalById,
  priceFor,
  productBySlug,
  shapeLabel,
} from "@/lib/catalog";
import { currencies } from "@/lib/currency";
import { site } from "@/lib/site";
import { ProductImage } from "./ProductImage";
import { useStore } from "./StoreProvider";

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Australia",
  "United Arab Emirates",
  "Italy",
  "Other",
];

export function BagView() {
  const { bag, updateQty, removeFromBag, price, currency, ready } = useStore();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    country: currencies[currency].market,
    notes: "",
  });

  const lines = bag
    .map((b) => ({ ...b, product: productBySlug.get(b.slug) }))
    .filter((l): l is typeof l & { product: NonNullable<typeof l.product> } =>
      Boolean(l.product),
    );
  const subtotal = lines.reduce(
    (s, l) => s + priceFor(l.product, l.metal, l.carat, l.colour) * l.qty,
    0,
  );
  const shippingFree = subtotal >= 500;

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
          Your order request is in your email app, ready to send to {site.email}
          . Our team replies within one business day with availability, duties
          for {form.country} and a secure payment link.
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
          Discover our signature designs, or save favourites to your wishlist.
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
        `${i + 1}. ${l.product.name} (${l.product.sku}) | ${metalById[l.metal].label}${l.shape ? ` | ${shapeLabel(l.shape)}` : ""}${l.carat ? ` | ${l.carat} ct` : ""}${l.colour ? ` | ${colourLabel(l.colour)}` : ""}${l.size ? ` | Size ${l.size}` : ""}${l.engraving ? ` | Engraving: "${l.engraving}"` : ""} | Qty ${l.qty} | ${price(priceFor(l.product, l.metal, l.carat, l.colour) * l.qty)}`,
    )
    .join("\n");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `Order request\n\n${summary}\n\nSubtotal: ${price(subtotal)} (${currency}, indicative)\n\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nShip to: ${form.country}\nNotes: ${form.notes || "-"}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Order request from ${form.name}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[1.4fr_1fr] lg:px-8">
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((l) => (
          <li key={l.key} className="flex gap-4 py-5">
            <Link
              href={`/product/${l.product.slug}?metal=${l.metal}`}
              className="relative aspect-square w-24 shrink-0 overflow-hidden bg-champagne sm:w-32"
            >
              <ProductImage
                product={l.product}
                metal={l.metal}
                shape={l.shape}
                colour={l.colour}
                inset={false}
              />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-3">
                <Link
                  href={`/product/${l.product.slug}`}
                  className="font-display text-xl hover:text-maroon"
                >
                  {l.product.name}
                </Link>
                <p className="font-semibold">
                  {price(
                    priceFor(l.product, l.metal, l.carat, l.colour) * l.qty,
                  )}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted">
                {metalById[l.metal].label}
                {l.shape && ` · ${shapeLabel(l.shape)}`}
                {l.carat && ` · ${l.carat} ct`}
                {l.colour && ` · ${colourLabel(l.colour)}`}
                {l.size && ` · Size ${l.size}`}
                {l.engraving && ` · “${l.engraving}”`}
              </p>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-full border border-line">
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
            <dd className="font-semibold">{price(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Insured shipping</dt>
            <dd>{shippingFree ? "Complimentary" : "Quoted with your order"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Duties & taxes</dt>
            <dd>Confirmed before payment</dd>
          </div>
        </dl>

        <form
          onSubmit={submit}
          className="mt-6 space-y-3 border-t border-line pt-6"
        >
          <p className="text-sm font-semibold">Request your order</p>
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
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            aria-label="Ship to"
          >
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <textarea
            className="field min-h-20"
            placeholder="Anything we should know? (gift, deadline…)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <button type="submit" className="btn btn-primary w-full">
            <Lock className="h-4 w-4" aria-hidden /> Send order request
          </button>
          <a
            href={`${site.whatsappHref}?text=${encodeURIComponent(`Hello, I'd like to order:\n${summary}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline w-full"
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Order on WhatsApp
          </a>
          <p className="text-xs leading-relaxed text-muted">
            No payment is taken on this page. We confirm availability, duties
            and delivery date, then send a secure payment link. You can pay by
            card or bank transfer.
          </p>
        </form>
      </aside>
    </div>
  );
}
