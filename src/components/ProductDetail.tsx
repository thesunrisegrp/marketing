"use client";

import {
  Award,
  CalendarCheck,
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
  type Choice,
  choiceWords,
  DELIVERY_DAYS,
  gemById,
  isPlainDiamond,
  type MetalFamily,
  type MetalId,
  measureOf,
  metalById,
  metalFamilies,
  type Product,
  priceFor,
  type ShapeId,
  shapeLabel,
  shapeWith,
  sizesOf,
  specsFor,
  stonesIn,
  variantFor,
  viewName,
} from "@/lib/catalog";
import { metalsFor, pickMetal, ringSizeTable, sizeLabel } from "@/lib/markets";
import type { SceneKind, Scenes } from "@/lib/scenes";
import { site } from "@/lib/site";
import { studioView } from "@/lib/studio";
import { ProductImage } from "./ProductImage";
import { SceneImage } from "./SceneImage";
import { ShapeIcon } from "./ShapeIcon";
import { StonePicker } from "./StonePicker";
import { useStore } from "./StoreProvider";

/** About when a piece ordered and paid for today reaches the client. */
function expectedOn() {
  const d = new Date();
  d.setDate(d.getDate() + DELIVERY_DAYS);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/** Where the stone sits in each category's studio picture, in % from the left
 * and the top. The close-up grows from this point. */
const zoom: Record<CategoryId, [number, number]> = {
  rings: [47, 26],
  earrings: [50, 45],
  necklaces: [50, 72],
  bracelets: [50, 66],
  pendants: [50, 62],
};
const CLOSER = 1.95;

/** The point to grow from that brings a point of the picture to a place in the
 * close-up, both in %. */
const bring = (point: number, to: number) =>
  Math.min(100, Math.max(0, (CLOSER * point - to) / (CLOSER - 1)));

/** The point the close-up grows from. The highest part of a ring keeps some
 * air above it and a stone at its side moves into view. Of a pair it shows one
 * earring, of a necklace the lowest stones. */
function closeUpFrom(category: CategoryId, view: string) {
  let [x, y] = zoom[category];
  const { box, keep = box } = studioView(view);
  const [left, top, width, height] = keep;
  if (category === "rings") {
    const middle = (left + width / 2) / 16;
    if (x + CLOSER * (middle - x) < 10) x = bring(middle, 32);
    y = Math.min(y, bring(top / 20, 5));
  } else if (category === "necklaces") {
    y = bring((top + height) / 20, 82);
  } else if (category === "earrings") {
    // In the middle, but without a slice of the other earring.
    x = Math.min(
      bring((left + width / 2) / 16, 50),
      bring((1590 - left - width) / 16, 100),
    );
    // Of a long one the lower end, where its largest stone hangs.
    y =
      height > 980
        ? bring((top + height) / 20, 94)
        : bring((top + height / 2) / 20, 50);
  }
  return `${x.toFixed(1)}% ${y.toFixed(1)}%`;
}

/** The four pictures of a piece, all of the same piece as chosen. */
const VIEWS = ["Studio picture", "Close-up", "Worn", "In its box"] as const;

type Props = {
  product: Product;
  /** Where the piece lies in the pictures worn and boxed, by picture set. */
  scenes: Scenes;
};

/** The piece, opened in the stone and metal named in the address. */
export function ProductDetail(props: Props) {
  const params = useSearchParams();
  const metal = params.get("metal");
  const stone = params.get("stone");
  return (
    // The key starts afresh when a link leads to this piece in another stone.
    <ProductView
      key={`${metal}|${stone}`}
      {...props}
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
  scenes,
  askedMetal,
  askedStone,
  firstPaint = false,
}: Props & {
  askedMetal?: string | null;
  askedStone?: string | null;
  firstPaint?: boolean;
}) {
  const initial = (askedMetal as MetalId) || p.defaultMetal;
  const [metal, setMetal] = useState<MetalId>(
    p.metals.includes(initial) ? initial : p.defaultMetal,
  );
  const [view, setView] = useState(0);
  const [stone, setStone] = useState(
    askedStone && p.stones.includes(askedStone) ? askedStone : p.stone,
  );
  const [shape, setShape] = useState<ShapeId>(
    p.shapeKnown ? shapeWith(p, stone) : p.shape,
  );
  const [weight, setWeight] = useState(variantFor(p, undefined, stone)?.carat);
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

  // The carat weights with a price in this stone, or the sizes to ask for.
  const listed = p.variants.filter((v) => v.stone === stone);
  const sizes = listed.length ? listed.map((v) => v.carat) : sizesOf(p, shape);
  // A weight that is not made in this cut counts as not chosen.
  const carat = sizes.find((c) => c === weight);

  const chooseStone = (id: string) => {
    setStone(id);
    if (p.shapeKnown && !stonesIn(p, shape).includes(id))
      setShape(shapeWith(p, id));
    // Listed weights differ by stone; a size to ask for can stay.
    const next = p.variants.filter((v) => v.stone === id);
    if (next.length && !next.some((v) => v.carat === carat))
      setWeight(next[0].carat);
  };

  // Null means price on request.
  const amount = (m: MetalId, c = carat) =>
    listed.some((v) => v.carat === c) ? priceFor(p, m, c, stone) : null;
  const unit = amount(metal);
  const gem = gemById[stone];
  const measure = measureOf(p, shape, carat);
  const wished = isWished(p.slug);
  const choice: Choice = {
    stone,
    shape,
    metal,
    carat,
    size:
      size === "unsure"
        ? "to be measured with our free ring sizer"
        : size && sizeLabel(market.ringSizes, size),
    engraving: engraving.trim(),
  };
  const words = choiceWords(p, choice);
  const studioName = viewName(p.render, p.shapeKnown ? shape : undefined);
  const scene = scenes[studioName];

  /** What the certificate in the picture says. */
  const lines = [
    p.name,
    `${gem.label}${p.shapeKnown ? `, ${shapeLabel(shape).toLowerCase()}` : ""}`,
    unit !== null && carat ? `${carat.toFixed(2)} ct` : "As weighed for you",
    current.label,
  ];

  const waText = encodeURIComponent(
    `Hello, I'm interested in ${p.name} (${p.sku}) in ${current.label}, ${words
      .join(", ")
      .replace(/^./, (c) => c.toLowerCase())}. ${site.url}/product/${p.slug}`,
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
      stone,
      shape: p.shapeKnown ? shape : undefined,
      carat,
      size: size || undefined,
      engraving: engraving.trim() || undefined,
    });
    if (unit === null) router.push("/bag");
  };

  /** One of the four pictures, large or as a thumbnail. */
  const picture = (v: number, thumb = false) => {
    const kind = (["worn", "gift"] as SceneKind[])[v - 2];
    const place = kind && scene?.[kind];
    if (place)
      return (
        <SceneImage
          product={p}
          kind={kind}
          scene={place}
          metal={metal}
          shape={shape}
          stone={stone}
          lines={kind === "gift" ? lines : undefined}
          sizes={thumb ? "160px" : undefined}
          alt={
            thumb
              ? ""
              : kind === "worn"
                ? `${p.name} worn, in ${current.label} with ${gem.name}`
                : `${p.name} in its Aurevane box, with its certificate`
          }
        />
      );
    return (
      <span
        className={`absolute inset-0 ${thumb ? "" : "transition-transform duration-700"}`}
        style={{
          transformOrigin: closeUpFrom(p.category, studioName),
          transform: v === 1 ? `scale(${CLOSER})` : undefined,
        }}
      >
        <ProductImage
          product={p}
          metal={metal}
          shape={p.shapeKnown ? shape : undefined}
          stone={stone}
          priority={!thumb}
          detail={!thumb}
          alt={thumb ? "" : undefined}
          sizes={
            thumb
              ? "160px"
              : v === 1
                ? "1600px"
                : "(min-width: 1024px) 55vw, 100vw"
          }
        />
      </span>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
      {/* Gallery: the small pictures stand beside the large one on a wide
          screen, so that all of them are in view at once. */}
      <div className="lg:sticky lg:top-24 lg:grid lg:grid-cols-[84px_1fr] lg:gap-x-3 lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#f7f4ef]">
          {picture(view)}
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3 lg:order-first lg:mt-0 lg:grid-cols-1 lg:content-start">
          {VIEWS.map((label, v) => (
            <button
              key={label}
              type="button"
              onClick={() => setView(v)}
              aria-label={label}
              aria-pressed={view === v}
              className={`relative aspect-[4/5] overflow-hidden bg-[#f7f4ef] ring-1 transition ${view === v ? "ring-ink" : "ring-transparent hover:ring-line"}`}
            >
              {/* The first paint shows one picture; the rest follow. */}
              {!firstPaint && picture(v, true)}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-muted lg:col-start-2">
          Every picture follows your choice of stone and metal. We send photos
          and a film of your exact piece for approval before it ships.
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
          {[...choiceWords(p, { stone, shape, carat }), p.sku].join(" · ")}
        </p>
        <p className="mt-5 font-display text-4xl">
          {unit === null ? "Price on request" : price(unit)}
        </p>
        <p className="mt-1 text-xs text-muted">
          {unit !== null
            ? market.priceNote
            : "Carat weight and price differ from stone to stone. We send you yours within one business day."}
        </p>

        <div className="mt-8 space-y-7">
          <StonePicker stones={p.stones} value={stone} onChange={chooseStone} />

          {sizes.length > 1 && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between gap-4 text-sm">
                <span className="font-semibold">Total carat weight</span>
                <span className="text-right text-muted">
                  {carat
                    ? `${carat} ct${measure && `, ${measure}`}`
                    : "Help me choose"}
                </span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {!listed.length && (
                  <ChoiceButton
                    on={!carat}
                    onClick={() => setWeight(undefined)}
                    label="Help me choose"
                  />
                )}
                {sizes.map((c) => (
                  <ChoiceButton
                    key={c}
                    on={carat === c}
                    onClick={() => setWeight(c)}
                    label={`${c} ct`}
                    note={
                      listed.length ? price(amount(metal, c) as number) : ""
                    }
                  />
                ))}
              </div>
              {!listed.length && (
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  {isPlainDiamond(stone) || gem.kind === "diamond"
                    ? "Tell us the weight you have in mind. We confirm the exact weight and price of your stones before you order."
                    : `Sizes are given as for a diamond. ${gem.label} weighs a little more or less at the same size, so we confirm its exact weight and price before you order.`}
                </p>
              )}
            </fieldset>
          )}

          {p.shapeKnown && p.shapes.length > 1 && (
            <fieldset>
              <legend className="mb-3 flex w-full justify-between text-sm">
                <span className="font-semibold">Shape</span>
                <span className="text-muted">{shapeLabel(shape)}</span>
              </legend>
              <div className="grid grid-cols-6 gap-1 sm:grid-cols-7">
                {p.shapes.map((sh) => {
                  const cut = stonesIn(p, sh).includes(stone);
                  return (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => setShape(sh)}
                      aria-pressed={shape === sh}
                      disabled={!cut}
                      title={
                        cut
                          ? shapeLabel(sh)
                          : `${gem.label} is not cut in this shape`
                      }
                      className="swatch-tile disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ShapeIcon shape={sh} className="h-10 w-10" />
                      {shapeLabel(sh)}
                    </button>
                  );
                })}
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
                {karatsFor(current.family).map((m) => {
                  const cost = amount(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={metal === m}
                      onClick={() => setMetal(m)}
                      className={`min-h-11 min-w-20 border-b px-3 text-sm transition ${metal === m ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
                    >
                      {metalById[m].karat}KT
                      {cost !== null && (
                        <span className="block text-[0.68rem] text-muted">
                          {price(cost)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </fieldset>

          {p.closure && (
            <div className="flex justify-between gap-8 border-y border-line py-4 text-sm">
              <p className="shrink-0 font-semibold">{p.closure.title}</p>
              <p className="max-w-64 text-right">
                {p.closure.label}
                <span className="mt-1 block text-muted">{p.closure.text}</span>
              </p>
            </div>
          )}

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
                {ringSizeTable.map((r) => (
                  <option key={r.us} value={r.us}>
                    {sizeLabel(market.ringSizes, r.us)}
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
            <MessageCircle className="h-4 w-4" aria-hidden /> Ask a jeweler on
            WhatsApp
          </a>

          <ul className="space-y-3 bg-white p-5 text-sm ring-1 ring-line">
            <Assurance icon={Award}>
              We provide a complimentary certificate with this piece.
            </Assurance>
            <Assurance icon={CalendarCheck}>
              Made to order, and with you in about {DELIVERY_DAYS} days
              {firstPaint ? (
                "."
              ) : (
                <>
                  : around{" "}
                  <strong className="font-medium">{expectedOn()}</strong> if you
                  order and pay today.
                </>
              )}
            </Assurance>
            <Assurance icon={Truck}>
              {market.id === "us"
                ? "Complimentary insured shipping on orders above US$500. US import duties are included."
                : "Complimentary insured shipping worldwide on orders above US$500."}
            </Assurance>
            <Assurance icon={RotateCcw}>
              30-day returns on unworn pieces.{" "}
              <Link
                href="/policies/returns-and-refunds"
                className="underline underline-offset-2"
              >
                Details
              </Link>
            </Assurance>
            <Assurance icon={ShieldCheck}>
              <Link
                href="/policies/warranty-and-care"
                className="underline underline-offset-2"
              >
                Limited lifetime warranty
              </Link>{" "}
              against manufacturing defects
              {isRing ? ", and one free resize in the first 30 days" : ""}.
              {market.hallmark ? ` ${market.hallmark}` : ""}
            </Assurance>
          </ul>
        </div>

        <div className="mt-10 divide-y divide-line border-y border-line">
          <Accordion title="Description" open>
            <p className="leading-relaxed text-muted">{p.description}</p>
          </Accordion>
          <Accordion title="Specifications" open>
            <dl
              className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm"
              aria-live="polite"
            >
              {specsFor(p, choice).map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Accordion>
          <Accordion title="Certificate">
            <p className="text-sm leading-relaxed text-muted">
              We provide a complimentary certificate with every piece. It
              travels in the box with your jewelry and describes the stone and
              metal you chose.
            </p>
          </Accordion>
          <Accordion title="Shipping & returns">
            <p className="text-sm leading-relaxed text-muted">
              You pay online in full, then we make your piece and send it by
              insured express courier, in its presentation box and a plain outer
              carton. An adult signs for it.{" "}
              <Link
                href="/policies/shipping"
                className="underline underline-offset-2"
              >
                Where it ships from, delivery and duties
              </Link>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Return it unworn within 30 days of delivery for a full refund.
              Engraved and bespoke pieces are final sale.{" "}
              <Link
                href="/policies/returns-and-refunds"
                className="underline underline-offset-2"
              >
                Returns
              </Link>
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
          <p className="truncate text-xs text-muted">
            {gem.label}, {current.short}
          </p>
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

function ChoiceButton({
  on,
  onClick,
  label,
  note,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  note?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`min-h-11 min-w-20 border bg-white px-3 py-1 text-sm transition ${on ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink/40"}`}
    >
      {label}
      {note && <span className="block text-[0.68rem] text-muted">{note}</span>}
    </button>
  );
}

function Assurance({
  icon: Icon,
  children,
}: {
  icon: typeof Award;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <Icon className="h-5 w-5 shrink-0 text-maroon" aria-hidden />
      <span>{children}</span>
    </li>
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
