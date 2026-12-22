import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { photos } from "@/lib/photos";
import { termsAtAGlance } from "@/lib/stockists";
import {
  portalPreview,
  portalReady,
  readSession,
  retailerOf,
  TRADE_COOKIE,
} from "@/lib/trade-auth";
import { login } from "./actions";
import { LoginForm } from "./LoginForm";
import { PreviewLogin } from "./preview/PreviewLogin";

export const metadata: Metadata = {
  title: "For Retailers: Sign In",
  description:
    "The Aurevane retailer portal: wholesale prices, minimum quantities and order sheets, for partners with a personal login.",
};

const benefits = [
  [
    "Your own catalog",
    "The designs chosen for your store, and nothing you do not need.",
  ],
  [
    "Your own prices",
    "Trade prices agreed with you, with volume breaks from ten pieces.",
  ],
  [
    "Order sheets",
    "Build an order by quantity, metal and stone, then send it to us.",
  ],
  [
    "Export paperwork",
    "Invoices and documents for the United States, the UK, Australia, the UAE and Europe.",
  ],
];

/** Where a login leads, or the sign-in form for those without one. */
async function SignIn() {
  if (portalPreview()) return <PreviewLogin />;
  if (!portalReady())
    return (
      <p className="border border-line p-6 leading-relaxed">
        The retailer section opens shortly. If you have been promised a login,
        please{" "}
        <Link href="/contact" className="underline">
          contact us
        </Link>
        .
      </p>
    );
  const session = await readSession((await cookies()).get(TRADE_COOKIE)?.value);
  if (!session || (session.role === "retailer" && !(await retailerOf(session))))
    return <LoginForm action={login} />;
  return (
    <Link
      href={
        session.role === "owner" ? "/retailers/manage" : "/retailers/portal"
      }
      className="btn btn-primary w-full"
    >
      {session.role === "owner" ? "Manage retailers" : "Open your catalog"}
    </Link>
  );
}

export default function RetailersHome() {
  return (
    <>
      <section className="grid lg:min-h-[640px] lg:grid-cols-2">
        <div className="relative hidden bg-champagne lg:block">
          <Photo photo={photos.retailers} priority sizes="50vw" />
        </div>
        <div className="flex flex-col justify-center px-6 py-16 lg:px-20 xl:px-28">
          <h1 className="font-display text-[2.4rem] leading-[1.1] sm:text-5xl">
            For our retailers
          </h1>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            By invitation. Every login is issued personally by Aurevane and
            opens the designs and prices agreed with your store.
          </p>
          <div className="mt-10 max-w-md">
            <SignIn />
            <p className="mt-6 text-sm leading-relaxed text-muted">
              Lost your password? Ask your contact at Aurevane for a new one.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-line">
        <ul className="mx-auto grid max-w-[1440px] gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {benefits.map(([t, d]) => (
            <li key={t}>
              <p className="font-display text-xl">{t}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-12 px-6 py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-24 lg:px-10">
        <div>
          <h2 className="font-display text-4xl">Not a partner yet?</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            See why stores stock Aurevane, our terms at a glance and a first
            look at the designs, then apply in two minutes. We answer within two
            business days.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/stockists#apply" className="btn btn-primary">
              Apply to stock
            </Link>
            <Link href="/stockists" className="btn btn-outline">
              Terms and designs
            </Link>
          </div>
        </div>
        <dl className="divide-y divide-line border-y border-line text-sm">
          {termsAtAGlance.slice(0, 5).map(([k, v]) => (
            <div key={k} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr]">
              <dt className="text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
