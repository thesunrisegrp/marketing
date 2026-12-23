"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  type CategoryId,
  categories,
  collections,
  slugify,
} from "@/lib/catalog";
import { canSee, isActive, type Retailer, type Saved } from "@/lib/retailers";
import { PortalBar } from "../PortalBar";
import { AllDesigns } from "./AllDesigns";
import { type NewLogin, NewLoginCard } from "./NewLoginCard";
import { RetailerForm } from "./RetailerForm";

/** A design as the owner sees it on this screen. */
export type DeskDesign = {
  slug: string;
  name: string;
  sku: string;
  category: CategoryId;
  /** The kind within its category, e.g. "Hoops". */
  type: string;
  collection: string;
  collectionSlug: string;
  tone: "diamond" | "color";
  image: string;
};

/** "20 rings, 1 pair of earrings". */
export const countText = (list: DeskDesign[]) =>
  categories
    .map((c) => {
      const n = list.filter((d) => d.category === c.id).length;
      const one = c.id === "earrings" ? "pair of earrings" : c.singular;
      return n && `${n} ${(n === 1 ? one : c.label).toLowerCase()}`;
    })
    .filter(Boolean)
    .join(", ");

const byCompany = (list: Retailer[]) =>
  [...list].sort((a, b) => a.company.localeCompare(b.company));

/** How a login was opened: "All rings, plus 1 single design". */
function seesText({ sees }: Retailer) {
  if (sees.by === "designs") return "Picked one by one";
  const cats = categories.filter((c) => sees.categories.includes(c.id));
  const cols = collections.filter((c) =>
    sees.collections?.includes(slugify(c.name)),
  );
  const single = sees.plus?.length ?? 0;
  const held = sees.minus?.length ?? 0;
  return [
    cats.length === categories.length
      ? "Whole catalog"
      : `All ${cats.map((c) => c.label.toLowerCase()).join(", ")}`,
    sees.collections &&
      ` from ${cols.map((c) => c.name).join(", ") || "no collection"}`,
    single > 0 &&
      `, plus ${single} single ${single === 1 ? "design" : "designs"}`,
    held > 0 && `, without ${held}`,
  ]
    .filter(Boolean)
    .join("");
}

const dateText = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const blank: Retailer = {
  id: "",
  company: "",
  // A new login shows nothing until the owner chooses it.
  sees: { by: "designs", designs: [] },
  share: null,
  until: "",
  open: true,
  since: "",
};

/**
 * The owner's desk: issues the logins, decides what each retailer sees and at
 * which prices, and closes a login again. Nobody else can create one.
 */
export function RetailerDesk({
  designs,
  retailers,
  save,
  remove,
  signOut,
}: {
  designs: DeskDesign[];
  retailers: Retailer[];
  save: (r: Retailer, fresh: boolean) => Promise<Saved>;
  remove: (id: string) => Promise<Saved>;
  signOut: () => void | Promise<void>;
}) {
  const [list, setList] = useState(() => byCompany(retailers));
  const [tab, setTab] = useState<"retailers" | "designs">("retailers");
  const [draft, setDraft] = useState<Retailer | null>(null);
  const [login, setLogin] = useState<NewLogin | null>(null);
  const [asking, setAsking] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (job: () => Promise<Saved>, then?: (s: Saved) => void) => {
    setBusy(true);
    setError("");
    try {
      const saved = await job();
      setList(byCompany(saved.retailers));
      if (saved.error) setError(saved.error);
      else then?.(saved);
    } catch {
      setError(
        "That did not work. Please check your connection and try again.",
      );
    }
    setBusy(false);
  };

  const store = (r: Retailer, fresh: boolean) =>
    run(
      () => save(r, fresh),
      ({ id, password }) => {
        setDraft(null);
        setAsking("");
        setLogin(id && password ? { id, password, company: r.company } : null);
        if (password) window.scrollTo(0, 0);
      },
    );

  const start = (r: Retailer) => {
    setLogin(null);
    setError("");
    setDraft(r);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <PortalBar name="Owner" signOut={signOut}>
        {(
          [
            ["retailers", "Your retailers"],
            ["designs", "All designs"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id);
              setDraft(null);
              setLogin(null);
              setError("");
            }}
            className={`border-b py-1 ${tab === id ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </PortalBar>
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-10 lg:py-14">
        {draft ? (
          <RetailerForm
            draft={draft}
            designs={designs}
            busy={busy}
            error={error}
            save={(r) => store(r, !r.id)}
            cancel={() => {
              setDraft(null);
              setError("");
              window.scrollTo(0, 0);
            }}
          />
        ) : tab === "designs" ? (
          <AllDesigns
            designs={designs}
            retailers={list}
            busy={busy}
            error={error}
            change={(r) => run(() => save(r, false))}
          />
        ) : (
          <>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <h1 className="font-display text-4xl lg:text-5xl">
                  Your retailers
                </h1>
                <p className="mt-4 max-w-xl leading-relaxed text-muted">
                  Only you can issue a login. You choose the exact designs each
                  retailer sees and at what prices, and you can change it or
                  close the login at any time.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary shrink-0"
                onClick={() => start(blank)}
              >
                Issue a login
              </button>
            </div>
            {login && (
              <NewLoginCard login={login} close={() => setLogin(null)} />
            )}
            {error && (
              <p role="alert" className="mt-8 text-maroon">
                {error}
              </p>
            )}
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {list.map((r) => (
                <Row
                  key={r.id}
                  r={r}
                  sees={designs.filter((d) => canSee(r, d))}
                  busy={busy}
                  asking={asking === r.id}
                  ask={(on) => setAsking(on ? r.id : "")}
                  edit={() => start(r)}
                  renew={() => store(r, true)}
                  toggle={() => store({ ...r, open: !r.open }, false)}
                  remove={() =>
                    run(
                      () => remove(r.id),
                      () => setLogin(null),
                    )
                  }
                />
              ))}
              {!list.length && (
                <li className="py-14 text-center text-muted">
                  No logins yet. Issue the first one above.
                </li>
              )}
            </ul>
          </>
        )}
      </div>
    </>
  );
}

function Row({
  r,
  sees,
  busy,
  asking,
  ask,
  edit,
  renew,
  toggle,
  remove,
}: {
  r: Retailer;
  /** The designs this login opens today. */
  sees: DeskDesign[];
  busy: boolean;
  asking: boolean;
  ask: (on: boolean) => void;
  edit: () => void;
  renew: () => void;
  toggle: () => void;
  remove: () => void;
}) {
  const state = useMemo(
    () => (!r.open ? "Closed" : isActive(r) ? "Open" : "Ended"),
    [r],
  );
  const action = "underline underline-offset-4 hover:text-maroon";
  return (
    <li className="grid gap-x-10 gap-y-5 py-7 lg:grid-cols-[1.1fr_1.6fr_1fr]">
      <div>
        <p className="font-display text-2xl leading-tight">{r.company}</p>
        <p className="mt-1.5 text-sm text-muted">
          Login ID <span className="text-ink">{r.id}</span>
        </p>
        <p className="mt-3 inline-flex items-center gap-2 text-sm">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${state === "Open" ? "bg-[#3f7d58]" : "bg-[#b9aa98]"}`}
          />
          {state}
          {r.until && state !== "Closed" && (
            <span className="text-muted">
              {state === "Open" ? "until" : "on"} {dateText(r.until)}
            </span>
          )}
        </p>
      </div>
      <dl className="grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-2 text-[0.95rem] leading-relaxed">
        <dt className="text-muted">Sees</dt>
        <dd>
          {sees.length} {sees.length === 1 ? "design" : "designs"}:{" "}
          {countText(sees)}
          <span className="block text-sm text-muted">{seesText(r)}</span>
        </dd>
        <dt className="text-muted">Prices</dt>
        <dd>
          {r.share === null
            ? "Not shown"
            : `${Math.round(r.share * 100)}% of retail`}
        </dd>
      </dl>
      <div className="flex flex-wrap content-start gap-x-5 gap-y-2.5 text-sm lg:justify-end">
        <button type="button" className={action} disabled={busy} onClick={edit}>
          Change
        </button>
        <Link href={`/retailers/portal?as=${r.id}`} className={action}>
          See their catalog
        </Link>
        <button
          type="button"
          className={action}
          disabled={busy}
          onClick={renew}
        >
          New password
        </button>
        <button
          type="button"
          className={action}
          disabled={busy}
          onClick={toggle}
        >
          {r.open ? "Close login" : "Open login"}
        </button>
        {asking ? (
          <span className="flex gap-4">
            <button
              type="button"
              className="text-maroon underline underline-offset-4"
              disabled={busy}
              onClick={remove}
            >
              Yes, remove for good
            </button>
            <button type="button" className={action} onClick={() => ask(false)}>
              Keep
            </button>
          </span>
        ) : (
          <button type="button" className={action} onClick={() => ask(true)}>
            Remove
          </button>
        )}
      </div>
    </li>
  );
}
