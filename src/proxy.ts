import { type NextRequest, NextResponse } from "next/server";
import {
  MARKET_COOKIE,
  MARKET_NOTICE_COOKIE,
  marketForCountry,
} from "@/lib/markets";
import { portalPreview, readSession, TRADE_COOKIE } from "@/lib/trade-auth";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // The retailer section is only for the owner and for partners with a login.
  // The pages check again what each login may see.
  if (/^\/retailers\/(portal|manage)/.test(pathname)) {
    if (
      portalPreview() ||
      (await readSession(req.cookies.get(TRADE_COOKIE)?.value))
    )
      return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = "/retailers";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // First visit: choose the visitor's market from the country Vercel
  // detects for their IP address. They can change it in the header.
  const res = NextResponse.next();
  if (!req.cookies.get(MARKET_COOKIE)) {
    const country =
      req.headers.get("x-vercel-ip-country") ??
      req.nextUrl.searchParams.get("country");
    res.cookies.set(MARKET_COOKIE, marketForCountry(country), {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    res.cookies.set(MARKET_NOTICE_COOKIE, "1", {
      path: "/",
      maxAge: 60 * 60 * 24,
      sameSite: "lax",
    });
  }
  return res;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|icon.svg|opengraph-image|robots.txt|sitemap.xml|llms.txt|llms-full.txt).*)",
  ],
};
