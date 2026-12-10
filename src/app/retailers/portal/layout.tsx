import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession, TRADE_COOKIE } from "@/lib/trade-auth";
import { logout } from "../actions";
import { OrderLink } from "./OrderLink";
import { TradeOrderProvider } from "./TradeOrder";

export default async function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await readSession((await cookies()).get(TRADE_COOKIE)?.value);
  if (!session) redirect("/retailers");
  return (
    <TradeOrderProvider>
      <div className="border-b border-line bg-champagne">
        <div className="mx-auto flex min-h-12 max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2 text-[0.72rem] uppercase tracking-[0.16em] lg:px-10">
          <nav className="flex gap-6">
            <Link href="/retailers/portal" className="hover:text-maroon">
              Catalogue
            </Link>
            <OrderLink />
          </nav>
          <div className="flex items-center gap-5 text-muted">
            <span className="normal-case tracking-normal">
              {session.company}
            </span>
            <form action={logout}>
              <button type="submit" className="uppercase hover:text-ink">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
      {children}
    </TradeOrderProvider>
  );
}
