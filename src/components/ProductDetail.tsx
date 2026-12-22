"use client";

import {
  Award,
  Heart,
  MessageCircle,
  Plus,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  colourLabel,
  gemById,
  type MetalFamily,
  type MetalId,
  metalById,
  metalFamilies,
  type Product,
  type ShapeId,
  type StoneColour,
  shapeLabel,
  stoneLabel,
} from "@/lib/catalog";
import { certificationFor } from "@/lib/certification";
import { metalsFor, pickMetal, sizeLabel } from "@/lib/markets";
import { editorial } from "@/lib/photos";
import { site } from "@/lib/site";
import { CertificateCard } from "./CertificateCard";
import { Photo } from "./Photo";
import { ProductImage } from "./ProductImage";
import { ShapeIcon } from "./ShapeIcon";
import { useStore } from "./StoreProvider";

const RING_SIZES = [
  "3",
  "3.5",
  "4",
  "4.5",
  "5",
  "5.5",
  "6",
  "6.5",
  "7",
  "7.5",
  "8",
  "8.5",
  "9",
  "9.5",
  "10",
  "10.5",
  "11",
  "12",
  "13",
];

function addBusinessDays(days: number) {
  const d = new Date();
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) added++;
  }
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

const lifestyle = {
  "engagement-rings": editorial.ringOnHand,
  "wedding-bands": editorial.weddingHands,
  rings: editorial.ringOnHand2,
  earrings: editorial.earringSide,
  necklaces: editorial.heroNecklace,
  bracelets: editorial.braceletWrist,
} as const;

export function ProductDetail({ product: p }: { product: Product }) {
  const params = useSearchParams();
  const initial = (params.get("metal") as MetalId) || p.defaultMetal;
  const [metal, setMetal] = useState<MetalId>(
    p.metals.includes(initial) ? initial : p.defaultMetal,
  );
  const [view, setView] = useState<0 | 1 | 2>(0);
  const [shape, setShape] = useState<ShapeId>(p.shape);
  const [colour, setColour] = useState<StoneColour | undefined>(p.colours?.[0]);
  const [carat, setCarat] = useState(p.carat);
  // Carat weights on offer for the chosen stone colour.
  const carats = useMemo(
    () =>
      p.variants
        .filter((v) => !colour || v.colour === colour)
        .map((v) => v.carat),
    [p.variants, colour],
  );
  const variant =
    p.variants.find(
      (v) => v.carat === carat && (!colour || v.colour === colour),
    ) ??
    p.variants.find((v) => !colour || v.colour === colour) ??
    p.variants[0];
  const [size, setSize] = useState("");
  const [engraving, setEngraving] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const { price, addToBag, toggleWish, isWished, market } = useStore();

  const allowed = useMemo(
    () => metalsFor(market, p.metals),
    [market, p.metals],
  );
  // Keep the chosen metal valid when the visitor's market changes.
  useEffect(() => {
    if (!allowed.includes(metal)) setMetal(pickMetal(market, p.metals, metal));
  }, [allowed, market, metal, p.metals]);

  const isRing =
    p.category === "engagement-rings" ||
    p.category === "wedding-bands" ||
    p.category === "rings";
  const current = metalById[metal];
  // The close-up zooms on the centre stone, which sits high in ring renders.
  const zoomOrigin = isRing ? "origin-[50%_18%]" : "origin-center";
  const families = useMemo(() => {
    const set = new Set<MetalFamily>(allowed.map((m) => metalById[m].family));
    return metalFamilies.filter((f) => set.has(f.id));
  }, [allowed]);
  const karatsFor = (fam: MetalFamily) =>
    allowed.filter((m) => metalById[m].family === fam);

  const chooseFamily = (fam: MetalFamily) => {
    const opts = karatsFor(fam);
    const sameKarat = opts.find((m) => metalById[m].karat === current.karat);
    setMetal(
      sameKarat ??
        opts.find((m) => m.startsWith("18k")) ??
        opts.find((m) => m.startsWith("14k")) ??
        opts[0],
    );
  };

  const unit = variant.prices[metal] ?? p.fromPrice;
  const wished = isWished(p.slug);
  const ships = p.readyToShip
    ? addBusinessDays(3)
    : addBusinessDays(p.leadDays);

  const waText = encodeURIComponent(
    `Hello, I'm interested in ${p.name} (${p.sku}) in ${current.label}, ${variant.carat} ct${colour ? `, ${colourLabel(colour)}` : ""}${p.shapes.length > 1 ? `, ${shapeLabel(shape)} shape` : ""}${size ? `, ring size ${size}` : ""}. ${site.url}/product/${p.slug}`,
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#f7f4ef]">
          {view === 2 ? (
            <Photo
              id={lifestyle[p.category].id}
              alt={lifestyle[p.category].alt}
              priority
              sizes="(min-width: 1024px) 55vw, 100vw"
            />
          ) : (
            <ProductImage
              product={p}
              metal={metal}
              shape={shape}
              colour={colour}
              priority
              inset={false}
              sizes="(min-width: 1024px) 55vw, 100vw"
              className={
                view === 1
                  ? `scale-[1.7] transition-transform duration-700 ${zoomOrigin}`
                  : ""
              }
            />
          )}
          {view === 2 && (
            <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs text-ink">
              Styled on model · similar piece
            </span>
          )}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {([0, 1, 2] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-label={["Product photo", "Close-up", "Worn on model"][v]}
              aria-pressed={view === v}
              className={`relative aspect-square overflow-hidden bg-[#f7f4ef] ring-1 transition ${view === v ? "ring-ink" : "ring-transparent hover:ring-line"}`}
            >
              {v === 2 ? (
                <Photo id={lifestyle[p.category].id} alt="" sizes="160px" />
              ) : (
                <ProductImage
                  product={p}
                  metal={metal}
                  shape={shape}
                  colour={colour}
                  inset={false}
                  sizes="160px"
                  className={v === 1 ? `scale-[1.7] ${zoomOrigin}` : ""}
                />
              )}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-muted">
          Studio render in your chosen metal
          {colour ? " and stone colour" : ""}. Photos and a film of your exact
          piece are sent for approval before dispatch.
        </p>
      </div>

      {/* Buy box */}
      <div id="buy" className="scroll-mt-24">
        <p className="eyebrow">
          <Link
            href={`/collections/${p.collectionSlug}`}
            className="hover:underline"
          >
            {p.collection} collection
          </Link>
        </p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-ink lg:text-5xl">
          {p.name}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {colour
            ? `Lab-grown ${colourLabel(colour).toLowerCase()} diamond`
            : stoneLabel(p.stoneType)}{" "}
          ·{" "}
          {p.shapes.length > 1 || p.shapeKnown ? `${shapeLabel(shape)} · ` : ""}
          {variant.carat} ct total weight · {p.sku}
        </p>
        <p className="mt-5 font-display text-4xl">{price(unit)}</p>
        <p className="mt-1 text-xs text-muted">
          {market.flag} {market.priceNote}
        </p>

        <div className="mt-8 space-y-7">
          {p.colours && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between text-sm">
                <span className="font-semibold">Diamond colour</span>
                <span className="text-muted">
                  {colour ? colourLabel(colour) : ""}
                </span>
              </legend>
              <div className="flex flex-wrap gap-3">
                {p.colours.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setColour(c);
                      const ok = p.variants.some(
                        (v) => v.colour === c && v.carat === carat,
                      );
                      if (!ok)
                        setCarat(
                          p.variants.find((v) => v.colour === c)?.carat ??
                            carat,
                        );
                    }}
                    aria-pressed={colour === c}
                    className={`flex min-h-11 items-center gap-2 border px-4 text-sm transition ${colour === c ? "border-ink bg-white ring-1 ring-ink" : "border-line bg-white hover:border-ink/40"}`}
                  >
                    <span
                      className="h-4 w-4 rotate-45 rounded-[2px] shadow-inner"
                      style={{ background: gemById[`${c}-diamond`]?.color }}
                      aria-hidden
                    />
                    {colourLabel(c)}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {carats.length > 1 && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between text-sm">
                <span className="font-semibold">Total carat weight</span>
                <span className="text-muted">{variant.carat} ct</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {carats.map((c) => {
                  const v = p.variants.find(
                    (x) => x.carat === c && (!colour || x.colour === colour),
                  );
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCarat(c)}
                      aria-pressed={variant.carat === c}
                      className={`min-h-11 min-w-20 border px-3 py-1 text-sm transition ${variant.carat === c ? "border-ink bg-white ring-1 ring-ink" : "border-line bg-white hover:border-ink/40"}`}
                    >
                      {c} ct
                      <span className="block text-[0.68rem] text-muted">
                        {price(v?.prices[metal] ?? 0)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {p.shapes.length > 1 && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between text-sm">
                <span className="font-semibold">Centre stone shape</span>
                <span className="text-muted">{shapeLabel(shape)}</span>
              </legend>
              <div className="grid grid-cols-6 gap-1 sm:grid-cols-7">
                {p.shapes.map((sh) => (
                  <button
                    key={sh}
                    type="button"
                    onClick={() => setShape(sh)}
                    aria-pressed={shape === sh}
                    title={shapeLabel(sh)}
                    className="swatch-tile"
                  >
                    <ShapeIcon shape={sh} className="h-10 w-10" />
                    {shapeLabel(sh)}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend className="mb-3 flex w-full justify-between text-sm">
              <span className="font-semibold">Metal</span>
              <span className="text-muted">{current.label}</span>
            </legend>
            <div className="flex flex-wrap gap-4">
              {families.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => chooseFamily(f.id)}
                  aria-pressed={current.family === f.id}
                  aria-label={f.label}
                  title={f.label}
                  className="p-1"
                >
                  <span
                    className="metal-dot"
                    style={{ background: f.swatch }}
                  />
                </button>
              ))}
            </div>
            {current.karat && (
              <div
                className="mt-3 flex gap-2"
                role="radiogroup"
                aria-label="Gold purity"
              >
                {karatsFor(current.family).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={metal === m}
                    onClick={() => setMetal(m)}
                    className={`min-h-11 min-w-20 border-b px-3 text-sm transition ${metal === m ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
                  >
                    {metalById[m].karat}KT
                    <span className="block text-[0.68rem] text-muted">
                      {price(variant.prices[m] ?? 0)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </fieldset>

          {isRing && (
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <label htmlFor="size" className="font-semibold">
                  Ring size (
                  {market.ringSizes === "US"
                    ? "US"
                    : market.ringSizes === "UK"
                      ? "UK & AU letters"
                      : "EU"}
                  )
                </label>
                <Link
                  href="/guide#ring-size"
                  className="text-maroon underline-offset-4 hover:underline"
                >
                  Size guide
                </Link>
              </div>
              <select
                id="size"
                value={size}
                onChange={(e) => {
                  setSize(e.target.value);
                  setSizeError(false);
                }}
                className={`field ${sizeError ? "border-maroon" : ""}`}
                aria-invalid={sizeError}
              >
                <option value="">Select your size</option>
                {RING_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {sizeLabel(market.ringSizes, s)}
                  </option>
                ))}
                <option value="unsure">
                  Not sure, send me a free ring sizer
                </option>
              </select>
              {sizeError && (
                <p className="mt-1 text-xs text-maroon">
                  Please choose a size, or ask for a free ring sizer.
                </p>
              )}
            </div>
          )}

          {isRing && (
            <div>
              <label
                htmlFor="engr"
                className="mb-2 block text-sm font-semibold"
              >
                Engraving{" "}
                <span className="font-normal text-muted">
                  (optional, complimentary)
                </span>
              </label>
              <input
                id="engr"
                maxLength={20}
                value={engraving}
                onChange={(e) => setEngraving(e.target.value)}
                className="field"
                placeholder="Up to 20 characters"
              />
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={() => {
                if (isRing && !size) {
                  setSizeError(true);
                  return;
                }
                addToBag({
                  slug: p.slug,
                  metal,
                  shape: p.shapes.length > 1 ? shape : undefined,
                  carat: variant.carat,
                  colour,
                  size: size || undefined,
                  engraving: engraving || undefined,
                });
              }}
            >
              Add to bag
            </button>
            <button
              type="button"
              onClick={() => toggleWish(p.slug)}
              aria-pressed={wished}
              aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-white transition hover:border-maroon"
            >
              <Heart
                className={`h-5 w-5 ${wished ? "fill-maroon text-maroon" : ""}`}
              />
            </button>
          </div>
          <a
            href={`${site.whatsappHref}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline w-full"
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Ask a jeweller on
            WhatsApp
          </a>

          <ul className="space-y-3 bg-white p-5 text-sm ring-1 ring-line">
            <li className="flex gap-3">
              <Award className="h-5 w-5 shrink-0 text-maroon" aria-hidden />
              <span>
                <strong className="font-medium">
                  Complimentary certificate with every order.
                </strong>{" "}
                {certificationFor(p.stoneType, variant.carat).text}
              </span>
            </li>
            <li className="flex gap-3">
              <Truck className="h-5 w-5 shrink-0 text-maroon" aria-hidden />
              <span>
                {p.readyToShip
                  ? "Ready to ship."
                  : `Handcrafted to order in about ${p.leadDays} working days.`}{" "}
                Estimated dispatch{" "}
                <strong suppressHydrationWarning>{ships}</strong>, fully
                insured.
              </span>
            </li>
            <li className="flex gap-3">
              <RotateCcw className="h-5 w-5 shrink-0 text-maroon" aria-hidden />
              <span>
                30-day returns on unworn pieces.{" "}
                <Link
                  href="/policies/returns-and-refunds"
                  className="underline underline-offset-2"
                >
                  Details
                </Link>
              </span>
            </li>
            <li className="flex gap-3">
              <ShieldCheck
                className="h-5 w-5 shrink-0 text-maroon"
                aria-hidden
              />
              <span>
                Lifetime manufacturing warranty and one free resize in the first
                30 days.{market.hallmark ? ` ${market.hallmark}` : ""}
              </span>
            </li>
          </ul>
        </div>

        <div className="mt-10 divide-y divide-line border-y border-line">
          <Accordion title="Description" open>
            <p className="leading-relaxed text-muted">{p.description}</p>
          </Accordion>
          <Accordion title="Certification">
            <CertificateCard product={p} carat={variant.carat} />
          </Accordion>
          <Accordion title="Specifications">
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {p.details.map((d) => (
                <div key={d.label} className="contents">
                  <dt className="text-muted">{d.label}</dt>
                  <dd>{d.value}</dd>
                </div>
              ))}
              <dt className="text-muted">Metal</dt>
              <dd>{current.label}</dd>
              <dt className="text-muted">Chosen weight</dt>
              <dd>
                {variant.carat} ct total
                {colour
                  ? `, ${colourLabel(colour).toLowerCase()} diamonds`
                  : ""}
              </dd>
            </dl>
          </Accordion>
          <Accordion title="Shipping & returns">
            <p className="text-sm leading-relaxed text-muted">
              Complimentary insured delivery on orders over US$500, in our
              presentation box with the piece's certificate. Every parcel is
              discreet and requires a signature. Return unworn pieces within 30
              days of delivery. Engraved and bespoke pieces are final sale.
            </p>
          </Accordion>
          <Accordion title="Care">
            <p className="text-sm leading-relaxed text-muted">
              Clean with warm water, mild soap and a soft brush. Remove before
              swimming, the gym or using chemicals. Store pieces separately in
              the pouch provided. We offer complimentary cleaning and prong
              checks for life.
            </p>
          </Accordion>
        </div>
      </div>

      {/* Sticky mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{current.short}</p>
          <p className="font-semibold">{price(unit)}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            document
              .getElementById("buy")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          Choose & add
        </button>
      </div>
    </div>
  );
}

function Accordion({
  title,
  children,
  open = false,
}: {
  title: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details className="group py-2" open={open}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <Plus
          className="h-4 w-4 text-maroon transition-transform group-open:rotate-45"
          aria-hidden
        />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}
