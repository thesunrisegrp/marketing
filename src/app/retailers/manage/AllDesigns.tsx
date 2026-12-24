"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { canSee, type Retailer, withDesigns } from "@/lib/retailers";
import { DesignGrid } from "./DesignGrid";
import type { DeskDesign } from "./RetailerDesk";

/**
 * Every design of the house, for the owner alone. Each one shows how many
 * retailers see it, and opens to change that, store by store.
 */
export function AllDesigns({
  designs,
  retailers,
  busy,
  error,
  change,
}: {
  designs: DeskDesign[];
  retailers: Retailer[];
  busy: boolean;
  error: string;
  change: (r: Retailer) => void;
}) {
  const [open, setOpen] = useState<DeskDesign | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const seenBy = (d: DeskDesign) => retailers.filter((r) => canSee(r, d));

  useEffect(() => {
    if (open) sheet.current?.showModal();
  }, [open]);

  return (
    <>
      <h1 className="font-display text-4xl lg:text-5xl">All designs</h1>
      <p className="mb-10 mt-4 max-w-xl leading-relaxed text-muted">
        Only you see everything. Open a design to choose which stores see it.
      </p>
      <DesignGrid
        designs={designs}
        views={[
          { label: "Seen by a store", test: (d) => seenBy(d).length > 0 },
          { label: "Seen by nobody", test: (d) => !seenBy(d).length },
        ]}
        card={(d) => {
          const n = seenBy(d).length;
          return (
            <button
              type="button"
              onClick={() => setOpen(d)}
              className="group block w-full text-left"
            >
              <span className="block aspect-[4/5] overflow-hidden bg-champagne">
                {/* biome-ignore lint/performance/noImgElement: static studio picture */}
                <img
                  src={d.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </span>
              <span className="mt-3 block leading-snug">{d.name}</span>
              <span className="mt-1 block text-sm text-muted">{d.sku}</span>
              <span
                className={`mt-1 block text-sm ${n ? "text-emerald" : "text-muted"}`}
              >
                {n
                  ? `Seen by ${n} of ${retailers.length}`
                  : "Not shown to a store"}
              </span>
            </button>
          );
        }}
      />
      {/* Escape and the button both end in onClose. */}
      <dialog
        ref={sheet}
        onClose={() => setOpen(null)}
        aria-labelledby="design-name"
        className="m-auto w-[min(56rem,calc(100vw-2rem))] bg-white p-0 backdrop:bg-ink/55"
      >
        {open && (
          <div className="grid sm:grid-cols-[2fr_3fr]">
            <div className="hidden bg-champagne sm:block">
              {/* biome-ignore lint/performance/noImgElement: static studio picture */}
              <img
                src={open.image}
                alt=""
                className="h-full max-h-[70vh] w-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-9">
              <h2
                id="design-name"
                className="font-display text-3xl leading-tight"
              >
                {open.name}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {open.sku} · {open.type} · {open.collection}
              </p>
              <Link
                href={`/product/${open.slug}`}
                className="mt-2 inline-block text-sm underline underline-offset-4 hover:text-maroon"
              >
                See it in the shop
              </Link>
              <fieldset disabled={busy} className="mt-8">
                <legend className="font-display text-xl">Who sees it</legend>
                <ul className="mt-3 max-h-[38vh] divide-y divide-line overflow-y-auto border-y border-line">
                  {retailers.map((r) => (
                    <li key={r.id}>
                      <label className="flex min-h-12 cursor-pointer items-center gap-4 py-2">
                        <input
                          type="checkbox"
                          checked={canSee(r, open)}
                          onChange={(e) =>
                            change({
                              ...r,
                              sees: withDesigns(
                                r.sees,
                                [open],
                                e.target.checked,
                              ),
                            })
                          }
                          className="h-4 w-4 shrink-0 accent-[#5c1a2b]"
                        />
                        <span className="leading-snug">
                          {r.company}
                          {!r.open && (
                            <span className="text-muted"> (login closed)</span>
                          )}
                        </span>
                      </label>
                    </li>
                  ))}
                  {!retailers.length && (
                    <li className="py-6 text-muted">
                      You have not issued a login yet.
                    </li>
                  )}
                </ul>
              </fieldset>
              {error && (
                <p role="alert" className="mt-4 text-maroon">
                  {error}
                </p>
              )}
              <div className="mt-7 flex items-center gap-6">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => sheet.current?.close()}
                >
                  Done
                </button>
                <p className="text-sm text-muted" aria-live="polite">
                  {busy ? "Saving…" : "Each change is saved at once."}
                </p>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
