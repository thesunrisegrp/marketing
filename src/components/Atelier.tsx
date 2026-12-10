"use client";

import { Mail, MessageCircle, Video } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  ATELIER_SHAPES,
  builderPrice,
  type MetalId,
  type RenderStyle,
  renderSrc,
  type ShapeId,
  shapeLabel,
} from "@/lib/catalog";
import { site } from "@/lib/site";
import { ShapeIcon } from "./ShapeIcon";
import { useStore } from "./StoreProvider";

/**
 * Personalisation, deliberately limited: five signature styles, six
 * centre-stone shapes, four carat ranges and four metals. The client sees
 * a studio render of the combination and an indicative price, then a
 * jeweller confirms the stone and the details on a video call.
 */
const STYLES: { id: RenderStyle; name: string; note: string }[] = [
  {
    id: "solitaire",
    name: "The Solitaire",
    note: "A single diamond held high on a fine band. Pure, and forever modern.",
  },
  {
    id: "halo",
    name: "The Halo",
    note: "A frame of brilliant diamonds that makes the centre stone glow larger.",
  },
  {
    id: "hidden-halo",
    name: "The Hidden Halo",
    note: "A secret ring of diamonds beneath the stone, seen only in profile.",
  },
  {
    id: "three-stone",
    name: "The Trilogy",
    note: "Past, present and future: a centre diamond between two companions.",
  },
  {
    id: "pave-eng",
    name: "The Pavé",
    note: "A band traced with small diamonds, catching light from every angle.",
  },
];

const CARATS = [
  { id: 1, label: "Around 1 ct" },
  { id: 1.5, label: "Around 1.5 ct" },
  { id: 2, label: "Around 2 ct" },
  { id: 3, label: "3 ct and above" },
];

const METALS: { id: MetalId; label: string; swatch: string }[] = [
  {
    id: "18k-yellow",
    label: "18KT Yellow Gold",
    swatch: "linear-gradient(135deg,#f3dc9c,#c9a14d)",
  },
  {
    id: "18k-rose",
    label: "18KT Rose Gold",
    swatch: "linear-gradient(135deg,#f6cdbd,#c98269)",
  },
  {
    id: "18k-white",
    label: "18KT White Gold",
    swatch: "linear-gradient(135deg,#ffffff,#c5c9cf)",
  },
  {
    id: "platinum",
    label: "Platinum",
    swatch: "linear-gradient(135deg,#eef0f2,#9aa0a7)",
  },
];

type Origin = "lab-diamond" | "natural-diamond";

export function Atelier() {
  const { price } = useStore();
  const [style, setStyle] = useState<RenderStyle>("solitaire");
  const [shape, setShape] = useState<ShapeId>("round");
  const [origin, setOrigin] = useState<Origin>("lab-diamond");
  const [carat, setCarat] = useState(1.5);
  const [metal, setMetal] = useState<MetalId>("18k-yellow");

  const styleInfo = STYLES.find((s) => s.id === style) ?? STYLES[0];
  const metalInfo = METALS.find((m) => m.id === metal) ?? METALS[0];
  const from = builderPrice(origin, carat, metal);
  const summary = `${styleInfo.name}, ${CARATS.find((c) => c.id === carat)?.label.toLowerCase()} ${shapeLabel(shape).toLowerCase()} ${origin === "lab-diamond" ? "lab-grown" : "natural"} diamond, ${metalInfo.label}`;
  const message = `Hello Aurevane, I would like to personalise an engagement ring: ${summary} (indicative from ${price(from)}). Could we arrange a video appointment?`;
  const wa = `${site.whatsappHref}?text=${encodeURIComponent(message)}`;
  const mail = `mailto:${site.email}?subject=${encodeURIComponent("Personalised engagement ring")}&body=${encodeURIComponent(message)}`;
  const img = renderSrc({ style, shape }, metal);

  return (
    <div className="mx-auto grid max-w-[1440px] gap-12 px-4 pb-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:px-10">
      {/* Studio render */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#f7f4ef]">
          {/* biome-ignore lint/performance/noImgElement: static studio render, swapped instantly on every choice */}
          <img
            key={img}
            src={img}
            alt={`${summary}, studio render`}
            className="animate-fade-in absolute inset-0 h-full w-full object-cover"
          />
          <p className="absolute bottom-5 left-0 right-0 text-center text-[0.66rem] uppercase tracking-[0.22em] text-muted">
            Studio render · your jeweller films the real stone for you
          </p>
        </div>
      </div>

      {/* Choices */}
      <div>
        <Step n="I" title="Signature style">
          <ul className="divide-y divide-line border-y border-line">
            {STYLES.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={style === s.id}
                  onClick={() => setStyle(s.id)}
                  className={`flex w-full items-baseline justify-between gap-6 py-4 text-left transition ${style === s.id ? "text-ink" : "text-muted hover:text-ink"}`}
                >
                  <span className="font-display text-[1.35rem]">{s.name}</span>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full transition ${style === s.id ? "bg-maroon" : "bg-transparent"}`}
                    aria-hidden
                  />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {styleInfo.note}
          </p>
        </Step>

        <Step n="II" title="The diamond">
          <div className="flex gap-6">
            {(
              [
                ["lab-diamond", "Lab-grown"],
                ["natural-diamond", "Natural"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="chip"
                aria-pressed={origin === id}
                onClick={() => setOrigin(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-6 gap-1">
            {ATELIER_SHAPES.map((sh) => (
              <button
                key={sh}
                type="button"
                className="swatch-tile"
                aria-pressed={shape === sh}
                onClick={() => setShape(sh)}
                title={shapeLabel(sh)}
              >
                <ShapeIcon shape={sh} className="h-11 w-11" />
                {shapeLabel(sh)}
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
            {CARATS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chip"
                aria-pressed={carat === c.id}
                onClick={() => setCarat(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </Step>

        <Step n="III" title="The metal">
          <div className="flex items-center gap-5">
            {METALS.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={metal === m.id}
                aria-label={m.label}
                title={m.label}
                onClick={() => setMetal(m.id)}
                className="p-1"
              >
                <span className="metal-dot" style={{ background: m.swatch }} />
              </button>
            ))}
            <span className="ml-2 text-sm text-muted">{metalInfo.label}</span>
          </div>
        </Step>

        <div className="mt-12 border-t border-ink pt-8">
          <p className="eyebrow">Your ring</p>
          <p className="mt-3 font-display text-[1.6rem] leading-snug">
            {summary}
          </p>
          <p className="mt-4 text-sm text-muted">
            Indicative from{" "}
            <span className="font-display text-xl text-ink">{price(from)}</span>
            . The final price depends on the exact diamond you choose with your
            jeweller.
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <a
              href={site.bookingUrl || wa}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <Video className="h-4 w-4" strokeWidth={1.4} aria-hidden />
              Request a video consultation
            </a>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                <MessageCircle
                  className="h-4 w-4"
                  strokeWidth={1.4}
                  aria-hidden
                />
                WhatsApp
              </a>
              <a href={mail} className="btn btn-outline">
                <Mail className="h-4 w-4" strokeWidth={1.4} aria-hidden />
                Email
              </a>
            </div>
          </div>
          <p className="mt-6 text-sm leading-relaxed text-muted">
            Something entirely your own? Our{" "}
            <Link href="/bespoke" className="underline underline-offset-4">
              bespoke service
            </Link>{" "}
            creates a piece from a first sketch.
          </p>
        </div>
      </div>
    </div>
  );
}

function Step({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12">
      <p className="mb-5 flex items-baseline gap-4">
        <span className="font-display text-lg text-muted">{n}</span>
        <span className="eyebrow text-ink">{title}</span>
      </p>
      {children}
    </section>
  );
}
