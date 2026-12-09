import { type NextRequest, NextResponse } from "next/server";
import { readSession, TRADE_COOKIE } from "@/lib/trade-auth";

/** The trade portal is only for retailers we have given a login. */
export async function proxy(req: NextRequest) {
  const session = await readSession(req.cookies.get(TRADE_COOKIE)?.value);
  if (session) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/trade";
  url.search = `?next=${encodeURIComponent(req.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/trade/portal/:path*"] };
