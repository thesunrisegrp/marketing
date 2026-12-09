"use client";

import { Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  builderPrice,
  type MetalId,
  metalById,
  metalFamilies,
  metals,
  type Product,
  type ShapeId,
  shapeLabel,
  shapes,
} from "@/lib/catalog";
import { site } from "@/lib/site";
import { Photo } from "./Photo";
import { ShapeIcon } from "./ShapeIcon";
import { useStore } from "./StoreProvider";

const CARATS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];
type Origin = "lab-diamond" | "natural-diamond";

export function RingBuilder({ settings }: { settings: Product[] }) {
  const { price, addToBag } = useStore();
  const [step, setStep] = useState(1);
  const [setting, setSetting] = useState<Product>(settings[0]);
  const [origin, setOrigin] = useState<Origin>("lab-diamond");
  const [shape, setShape] = useState<ShapeId>("round");
  const [carat, setCarat] = useState(1);
  const [metal, setMetal] = useState<MetalId>("14k-yellow");

  const total = builderPrice(origin, carat, metal);
  const steps = ["Setting", "Diamond", "Metal", "Review"];
  const summary = `${setting.style} setting · ${carat} ct ${origin === "lab-diamond" ? "lab-grown" : "natural"} ${shapeLabel(shape).toLowerCase()} diamond · ${metalById[metal].label}`;
  const waText = encodeURIComponent(
    `Hello, I'd like this engagement ring: ${summary} (indicative ${price(total)}). Based on ${setting.name}, ${site.url}/product/${setting.slug}`,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 lg:px-8">
      <ol className="sticky top-[4.5rem] z-20 -mx-4 grid grid-cols-4 border-b border-line bg-ivory/95 px-4 backdrop-blur lg:mx-0 lg:rounded-full lg:border lg:px-2">
        {steps.map((s, n) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => setStep(n + 1)}
              aria-current={step === n + 1 ? "step" : undefined}
              className={`flex w-full items-center justify-center gap-2 py-3 text-xs font-medium uppercase tracking-[0.14em] sm:text-sm ${step === n + 1 ? "text-maroon" : step > n + 1 ? "text-ink" : "text-muted"}`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[0.7rem] ${step > n + 1 ? "bg-maroon text-white" : step === n + 1 ? "border-2 border-maroon" : "border border-line"}`}
              >
                {step > n + 1 ? <Check className="h-3.5 w-3.5" /> : n + 1}
              </span>
              <span className="hidden sm:inline">{s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          {step === 1 && (
            <section>
              <h2 className="font-display text-3xl text-maroon-deep">
                1. Choose your setting
              </h2>
              <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
                {settings.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSetting(s);
                        setStep(2);
                      }}
                      aria-pressed={setting.id === s.id}
                      className={`group block w-full overflow-hidden rounded-2xl border-2 bg-white text-left transition ${setting.id === s.id ? "border-maroon" : "border-transparent hover:border-line"}`}
                    >
                      <span className="relative block aspect-square bg-champagne">
                        <Photo
                          id={s.photo}
                          alt={s.alt}
                          sizes="(min-width: 768px) 22vw, 45vw"
                          className="transition-transform duration-700 group-hover:scale-105"
                        />
                      </span>
                      <span className="block p-3">
                        <span className="block font-display text-lg leading-snug">
                          {s.collection} {s.style}
                        </span>
                        <span className="text-xs text-muted">
                          Setting from{" "}
                          {price(builderPrice("lab-diamond", 0, "10k-yellow"))}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-8">
              <h2 className="font-display text-3xl text-maroon-deep">
                2. Choose your diamond
              </h2>
              <fieldset>
                <legend className="mb-3 text-sm font-semibold">Origin</legend>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      [
                        "lab-diamond",
                        "Lab-grown",
                        "Same diamond, better value",
                      ],
                      [
                        "natural-diamond",
                        "Natural",
                        "Earth-mined, conflict-free",
                      ],
                    ] as const
                  ).map(([id, l, d]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setOrigin(id)}
                      aria-pressed={origin === id}
                      className={`rounded-2xl border p-4 text-left transition ${origin === id ? "border-maroon bg-maroon-soft" : "border-line bg-white hover:border-maroon/50"}`}
                    >
                      <span className="block font-medium">{l}</span>
                      <span className="text-xs text-muted">{d}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-3 flex w-full justify-between text-sm">
                  <span className="font-semibold">Shape</span>
                  <span className="text-muted">{shapeLabel(shape)}</span>
                </legend>
                <div className="grid grid-cols-5 gap-2">
                  {shapes.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setShape(s.id)}
                      aria-pressed={shape === s.id}
                      className={`flex flex-col items-center gap-1 rounded-xl border py-3 text-[0.7rem] transition ${shape === s.id ? "border-maroon bg-maroon-soft text-maroon-deep" : "border-line bg-white hover:border-maroon/50"}`}
                    >
                      <ShapeIcon shape={s.id} className="h-8 w-8" />
                      {s.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-3 flex w-full justify-between text-sm">
                  <span className="font-semibold">Carat weight</span>
                  <span className="text-muted">{carat} ct</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {CARATS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCarat(c)}
                      aria-pressed={carat === c}
                      className={`min-h-11 min-w-20 rounded-xl border px-3 text-sm transition ${carat === c ? "border-maroon bg-maroon text-white" : "border-line bg-white hover:border-maroon/50"}`}
                    >
                      {c} ct
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-muted">
                  Centre diamonds are D–G colour, VVS–VS clarity, excellent or
                  ideal cut. Exact stone options are confirmed by a jeweller.
                </p>
              </fieldset>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(3)}
              >
                Continue to metal
              </button>
            </section>
          )}

          {step === 3 && (
            <section>
              <h2 className="font-display text-3xl text-maroon-deep">
                3. Choose your metal
              </h2>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {metals
                  .filter((m) => m.id !== "silver")
                  .map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => setMetal(m.id)}
                        aria-pressed={metal === m.id}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition ${metal === m.id ? "border-maroon bg-maroon-soft" : "border-line bg-white hover:border-maroon/50"}`}
                      >
                        <span
                          className="h-8 w-8 shrink-0 rounded-full border border-black/10"
                          style={{
                            background: metalFamilies.find(
                              (f) => f.id === m.family,
                            )?.swatch,
                          }}
                          aria-hidden
                        />
                        <span>
                          <span className="block font-medium">{m.label}</span>
                          <span className="text-xs text-muted">
                            {price(builderPrice(origin, carat, m.id))}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
              <button
                type="button"
                className="btn btn-primary mt-8"
                onClick={() => setStep(4)}
              >
                Review my ring
              </button>
            </section>
          )}

          {step === 4 && (
            <section>
              <h2 className="font-display text-3xl text-maroon-deep">
                4. Review
              </h2>
              <div className="mt-6 grid gap-6 rounded-3xl bg-white p-6 ring-1 ring-line sm:grid-cols-[200px_1fr]">
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-champagne">
                  <Photo id={setting.photo} alt={setting.alt} sizes="200px" />
                </div>
                <dl className="grid grid-cols-[auto_1fr] content-start gap-x-6 gap-y-2 text-sm">
                  <dt className="text-muted">Setting</dt>
                  <dd>
                    {setting.collection} {setting.style}
                  </dd>
                  <dt className="text-muted">Diamond</dt>
                  <dd>
                    {carat} ct{" "}
                    {origin === "lab-diamond" ? "lab-grown" : "natural"}{" "}
                    {shapeLabel(shape).toLowerCase()}
                  </dd>
                  <dt className="text-muted">Metal</dt>
                  <dd>{metalById[metal].label}</dd>
                  <dt className="text-muted">Made in</dt>
                  <dd>About 15 working days</dd>
                </dl>
              </div>
            </section>
          )}
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="rounded-3xl bg-white p-6 shadow-xl shadow-maroon/5 ring-1 ring-line">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-champagne">
              <Photo id={setting.photo} alt={setting.alt} sizes="380px" />
            </div>
            <p className="mt-4 font-display text-xl">Your ring</p>
            <p className="mt-1 text-sm text-muted">{summary}</p>
            <p className="mt-4 font-display text-4xl text-maroon">
              {price(total)}
            </p>
            <p className="text-xs text-muted">
              Indicative. Your jeweller confirms the exact stone and price.
            </p>
            <button
              type="button"
              className="btn btn-primary mt-5 w-full"
              onClick={() =>
                addToBag({
                  slug: setting.slug,
                  metal,
                  shape,
                  engraving: undefined,
                  size: undefined,
                })
              }
            >
              Add setting to bag
            </button>
            <a
              href={`${site.whatsappHref}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline mt-3 w-full"
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> Reserve with a
              jeweller
            </a>
            <Link
              href={`/product/${setting.slug}`}
              className="mt-4 block text-center text-sm text-maroon hover:underline"
            >
              View setting details
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
