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
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  type CategoryId,
  colourGem,
  colourText,
  cutLabel,
  type MetalFamily,
  type MetalId,
  metalById,
  metalFamilies,
  type Origin,
  originLabel,
  originsFor,
  type Product,
  priceFor,
  type ShapeId,
  type StoneColour,
  shapeLabel,
  stoneSize,
  variantFor,
} from "@/lib/catalog";
import { certificationFor } from "@/lib/certification";
import { metalsFor, pickMetal, sizeLabel } from "@/lib/markets";
import { photos, type SitePhoto } from "@/lib/photos";
import { site } from "@/lib/site";
import { CertificateCard } from "./CertificateCard";
import { Photo } from "./Photo";
import { ProductImage } from "./ProductImage";
import { ShapeIcon } from "./ShapeIcon";
import { useStore } from "./StoreProvider";

/** Pieces with one stone, or a matched pair, whose size follows from the carat weight. */
const SINGLE_SIZE: Record<string, number> = {
  solitaire: 1,
  "pendant-solitaire": 1,
  studs: 2,
};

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

const worn: Record<CategoryId, SitePhoto> = {
  rings: photos.wornRing,
  earrings: photos.wornEarrings,
  necklaces: photos.wornNecklace,
  bracelets: photos.wornBracelet,
  pendants: photos.wornPendant,
};

/** Where the stone sits in each category's studio picture, for the close-up. */
const zoom: Record<CategoryId, string> = {
  rings: "origin-[47%_26%]",
  earrings: "origin-[50%_45%]",
  necklaces: "origin-[50%_72%]",
  bracelets: "origin-[50%_66%]",
  pendants: "origin-[50%_62%]",
};

/** The piece, opened in the stone and metal named in the address. */
export function ProductDetail({ product }: { product: Product }) {
  const params = useSearchParams();
  const metal = params.get("metal");
  const stone = params.get("stone");
  return (
    // The key starts afresh when a link leads to this piece in another stone.
    <ProductView
      key={`${metal}|${stone}`}
      product={product}
      askedMetal={metal}
      askedStone={stone}
    />
  );
}

/**
 * The product page itself. It is also the first paint: rendered without the
 * address, it puts the words, price and picture of the piece in the HTML.
 */
export function ProductView({
  product: p,
  askedMetal,
  askedStone,
  firstPaint = false,
}: {
  product: Product;
  askedMetal?: string | null;
  askedStone?: string | null;
  firstPaint?: boolean;
}) {
  const initial = (askedMetal as MetalId) || p.defaultMetal;
  const [metal, setMetal] = useState<MetalId>(
    p.metals.includes(initial) ? initial : p.defaultMetal,
  );
  const [view, setView] = useState<0 | 1 | 2>(0);
  const [shape, setShape] = useState<ShapeId>(p.shape);
  const asked = askedStone as StoneColour | null | undefined;
  const [colour, setColour] = useState<StoneColour | undefined>(
    asked && p.colours?.includes(asked) ? asked : p.defaultColour,
  );
  const origins = originsFor(p, colour);
  const [pickedOrigin, setOrigin] = useState<Origin>("lab");
  const origin = origins.includes(pickedOrigin) ? pickedOrigin : origins[0];
  // Carat weights on offer for the chosen stone colour (priced designs only).
  const [carat, setCarat] = useState(variantFor(p, undefined, colour)?.carat);
  const variant = variantFor(p, carat, colour);
  const carats = p.variants
    .filter((v) => !colour || v.colour === colour)
    .map((v) => v.carat);
  const stones = SINGLE_SIZE[p.render.kind];
  const measure =
    variant && stones
      ? `${stones > 1 ? "each " : ""}about ${stoneSize(shape, variant.carat / stones)}`
      : "";
  const [size, setSize] = useState("");
  const [engraving, setEngraving] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const { price, addToBag, toggleWish, isWished, market } = useStore();
  const router = useRouter();

  const allowed = useMemo(
    () => metalsFor(market, p.metals),
    [market, p.metals],
  );
  // Keep the chosen metal valid when the visitor's market changes.
  useEffect(() => {
    if (!allowed.includes(metal)) setMetal(pickMetal(market, p.metals, metal));
  }, [allowed, market, metal, p.metals]);

  const isRing = p.category === "rings";
  const current = metalById[metal];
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

  // Null means price on request: new designs, and natural stones.
  const amount = (m: MetalId, c = variant?.carat) =>
    priceFor(p, m, c, colour, origin);
  const unit = amount(metal);
  const show = (n: number | null) => (n === null ? "On request" : price(n));
  const stone = colour ? colourText(p, colour).toLowerCase() : "diamonds";
  const stoneText = `${originLabel[origin]} ${stone}`;
  const wished = isWished(p.slug);
  const ships = p.readyToShip
    ? addBusinessDays(3)
    : addBusinessDays(p.leadDays);

  const waText = encodeURIComponent(
    `Hello, I'm interested in ${p.name} (${p.sku}) in ${current.label}, ${stoneText.toLowerCase()}${variant ? `, ${variant.carat} ct` : ""}${p.shapes.length > 1 ? `, ${cutLabel(shape).toLowerCase()}` : ""}${size ? `, ring size ${size}` : ""}. ${site.url}/product/${p.slug}`,
  );

  const add = () => {
    // A price can be quoted before the size is known; an order needs one.
    if (isRing && !size && unit !== null) {
      setSizeError(true);
      return;
    }
    addToBag({
      slug: p.slug,
      metal,
      shape: p.shapes.length > 1 ? shape : undefined,
      carat: variant?.carat,
      colour,
      origin,
      size: size || undefined,
      engraving: engraving || undefined,
    });
    if (unit === null) router.push("/bag");
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#f7f4ef]">
          {view === 2 ? (
            <Photo
              photo={worn[p.category]}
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
              sizes={view === 1 ? "1600px" : "(min-width: 1024px) 55vw, 100vw"}
              className={
                view === 1
                  ? `scale-[1.9] transition-transform duration-700 ${zoom[p.category]}`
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
                <Photo photo={worn[p.category]} alt="" sizes="160px" />
              ) : (
                <ProductImage
                  product={p}
                  metal={metal}
                  shape={shape}
                  colour={colour}
                  alt=""
                  sizes="160px"
                  className={v === 1 ? `scale-[1.9] ${zoom[p.category]}` : ""}
                />
              )}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-muted">
          Studio picture in your chosen metal{colour ? " and stone" : ""}.
          Photos and a film of your exact piece are sent for approval before
          dispatch.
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
          {[
            stoneText,
            p.shapeKnown ? cutLabel(shape) : "",
            variant ? `${variant.carat} ct total weight` : "",
            p.sku,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p className="mt-5 font-display text-4xl">
          {unit === null ? "Price on request" : price(unit)}
        </p>
        <p className="mt-1 text-xs text-muted">
          {unit !== null
            ? `${market.flag} ${market.priceNote}`
            : p.priced
              ? "Natural stones are chosen and quoted one by one. We reply within one business day."
              : "Choose your stone and metal, and we send you a price within one business day."}
        </p>

        <div className="mt-8 space-y-7">
          {p.colours && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between text-sm">
                <span className="font-semibold">Stone</span>
                <span className="text-muted">
                  {colour ? colourText(p, colour) : ""}
                </span>
              </legend>
              <div className="flex flex-wrap gap-3">
                {p.colours.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setColour(c);
                      setCarat(variantFor(p, carat, c)?.carat);
                    }}
                    aria-pressed={colour === c}
                    className={`flex min-h-11 items-center gap-2 border px-4 text-sm transition ${colour === c ? "border-ink bg-white ring-1 ring-ink" : "border-line bg-white hover:border-ink/40"}`}
                  >
                    <span
                      className="h-4 w-4 rotate-45 rounded-[2px] shadow-inner"
                      style={{ background: colourGem(c).color }}
                      aria-hidden
                    />
                    {colourText(p, c)}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {origins.length > 1 && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between text-sm">
                <span className="font-semibold">Lab-grown or natural</span>
                <Link
                  href={
                    colour && colourGem(colour).kind === "gemstone"
                      ? "/guide/gemstones#lab-or-natural"
                      : "/guide/diamonds#lab-or-natural"
                  }
                  className="text-maroon underline-offset-4 hover:underline"
                >
                  The difference
                </Link>
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {origins.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOrigin(o)}
                    aria-pressed={origin === o}
                    className={`min-h-11 border px-4 py-2.5 text-left text-sm transition ${origin === o ? "border-ink bg-white ring-1 ring-ink" : "border-line bg-white hover:border-ink/40"}`}
                  >
                    {originLabel[o]}
                    <span className="block text-[0.68rem] text-muted">
                      {show(priceFor(p, metal, variant?.carat, colour, o))}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {variant && carats.length > 1 && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between text-sm">
                <span className="font-semibold">Total carat weight</span>
                <span className="text-muted">
                  {variant.carat} ct
                  {measure && `, ${measure}`}
                </span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {carats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCarat(c)}
                    aria-pressed={variant.carat === c}
                    className={`min-h-11 min-w-20 border px-3 py-1 text-sm transition ${variant.carat === c ? "border-ink bg-white ring-1 ring-ink" : "border-line bg-white hover:border-ink/40"}`}
                  >
                    {c} ct
                    <span className="block text-[0.68rem] text-muted">
                      {show(amount(metal, c))}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {p.shapes.length > 1 && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between text-sm">
                <span className="font-semibold">Stone shape</span>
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
                    {amount(m) !== null && (
                      <span className="block text-[0.68rem] text-muted">
                        {show(amount(m))}
                      </span>
                    )}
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
              onClick={add}
            >
              {unit === null ? "Request the price" : "Add to bag"}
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
                {
                  certificationFor(
                    colour && colourGem(colour).kind === "gemstone"
                      ? `${origin}-gemstone`
                      : `${origin}-diamond`,
                  ).text
                }
              </span>
            </li>
            <li className="flex gap-3">
              <Truck className="h-5 w-5 shrink-0 text-maroon" aria-hidden />
              <span>
                {p.readyToShip
                  ? "Ready to ship."
                  : `Handcrafted to order in about ${p.leadDays} working days.`}{" "}
                {firstPaint ? (
                  "Fully insured delivery."
                ) : (
                  <>
                    Estimated dispatch <strong>{ships}</strong>, fully insured.
                  </>
                )}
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
                Lifetime warranty against manufacturing defects
                {isRing ? ", and one free resize in the first 30 days" : ""}.
                {market.hallmark ? ` ${market.hallmark}` : ""}
              </span>
            </li>
          </ul>
        </div>

        <div className="mt-10 divide-y divide-line border-y border-line">
          <Accordion title="Description" open>
            <p className="leading-relaxed text-muted">{p.description}</p>
          </Accordion>
          <Accordion title="Certification">
            <CertificateCard
              product={p}
              shape={shape}
              colour={colour}
              origin={origin}
              carat={variant?.carat}
            />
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
              {measure && (
                <>
                  <dt className="text-muted">Stone size</dt>
                  <dd className="first-letter:uppercase">{measure}</dd>
                </>
              )}
              <dt className="text-muted">Your choice</dt>
              <dd>
                {[
                  stoneText,
                  p.shapes.length > 1 ? cutLabel(shape) : "",
                  variant ? `${variant.carat} ct total` : "",
                ]
                  .filter(Boolean)
                  .join(", ")}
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
              the pouch provided.
            </p>
          </Accordion>
        </div>
      </div>

      {/* Sticky mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{current.short}</p>
          <p className="font-semibold">
            {unit === null ? "Price on request" : price(unit)}
          </p>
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
          {unit === null ? "Choose & ask" : "Choose & add"}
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
