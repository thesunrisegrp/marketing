import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { editorial } from "@/lib/photos";
import { termsAtAGlance } from "@/lib/stockists";
import {
  DEMO_ACCOUNT,
  demoEnabled,
  readSession,
  TRADE_COOKIE,
} from "@/lib/trade-auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "For Retailers: Sign In",
  description:
    "Sign in to the Aurevane retailer portal for wholesale prices, minimum order quantities and order sheets. Access is by invitation.",
};

const benefits = [
  ["Wholesale price list", "Trade prices on every design, with volume breaks."],
  [
    "Order sheets",
    "Build an order by quantity, metal and karat, then send it.",
  ],
  ["Private label", "Your hallmark and packaging, made in our workshop."],
  [
    "Export paperwork",
    "Invoices and documents for the USA, UK, AU, UAE and EU.",
  ],
];

export default async function TradeHome({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const session = await readSession((await cookies()).get(TRADE_COOKIE)?.value);

  return (
    <>
      <section className="grid lg:min-h-[640px] lg:grid-cols-2">
        <div className="relative hidden bg-champagne lg:block">
          <Photo
            id={editorial.craftDesign.id}
            alt={editorial.craftDesign.alt}
            priority
            sizes="50vw"
          />
        </div>
        <div className="flex flex-col justify-center px-6 py-16 lg:px-20 xl:px-28">
          <p className="eyebrow">For Retailers · by invitation</p>
          <h1 className="mt-5 font-display text-[2.4rem] leading-[1.1] sm:text-5xl">
            For retailers and designers.
          </h1>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            Approved trade partners sign in here to see wholesale prices,
            minimum quantities and lead times, and to send order sheets.
          </p>

          <div className="mt-10 max-w-md">
            {session ? (
              <div className="space-y-4 border border-line p-6">
                <p>
                  Signed in as <strong>{session.company}</strong>.
                </p>
                <Link
                  href="/retailers/portal"
                  className="btn btn-primary w-full"
                >
                  Open the trade catalogue
                </Link>
              </div>
            ) : (
              <>
                <LoginForm next={next} />
                {demoEnabled() && (
                  <p className="mt-5 border border-line bg-champagne p-4 text-sm leading-relaxed">
                    <span className="eyebrow mb-1 block text-ink">
                      Preview access
                    </span>
                    Email <code>{DEMO_ACCOUNT.email}</code>
                    <br />
                    Password <code>{DEMO_ACCOUNT.password}</code>
                    <br />
                    <span className="text-muted">
                      This demo login only exists on preview deployments.
                    </span>
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="border-y border-line">
        <ul className="mx-auto grid max-w-[1440px] gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {benefits.map(([t, d]) => (
            <li key={t}>
              <p className="font-display text-xl">{t}</p>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-12 px-6 py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-24 lg:px-10">
        <div>
          <p className="eyebrow">Not a partner yet?</p>
          <h2 className="mt-5 font-display text-4xl">Become a stockist</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            See why stores stock Aurevane, our terms at a glance and a sample
            line sheet, then apply in two minutes. We answer within two working
            days.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/stockists#apply" className="btn btn-primary">
              Apply to stock
            </Link>
            <Link href="/stockists" className="btn btn-outline">
              Terms and line sheet
            </Link>
          </div>
        </div>
        <dl className="divide-y divide-line border-y border-line text-sm">
          {termsAtAGlance.slice(0, 5).map(([k, v]) => (
            <div key={k} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr]">
              <dt className="label-caps text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
