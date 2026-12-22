import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { products } from "@/lib/catalog";
import { retailerById } from "@/lib/retailer-store";
import { canSee, isActive } from "@/lib/retailers";
import { tradeItems } from "@/lib/trade";
import {
  portalPreview,
  readSession,
  retailerOf,
  TRADE_COOKIE,
} from "@/lib/trade-auth";
import { logout } from "../actions";
import { NothingHere } from "../PortalBar";
import { PreviewPortal } from "../preview/PreviewPortal";
import { Portal } from "./Portal";

export const metadata: Metadata = { title: "Retailer Catalog" };

/**
 * The catalog of one retailer. What the login may see is read again on every
 * visit, so a change by the owner counts at once, and a closed login is out.
 * The owner can open any retailer's catalog with ?as=<login ID>.
 */
export default async function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  if (portalPreview())
    return <PreviewPortal retailItems={tradeItems(products, 1)} />;

  const session = await readSession((await cookies()).get(TRADE_COOKIE)?.value);
  if (!session) redirect("/retailers");
  const isOwner = session.role === "owner";
  const retailer = isOwner
    ? await retailerById(String((await searchParams).as ?? ""))
    : await retailerOf(session);
  if (!retailer && !isOwner) redirect("/retailers");
  if (!retailer || (!isOwner && !isActive(retailer)))
    return <NothingHere>This login is closed. Please contact us.</NothingHere>;

  return (
    <Portal
      id={retailer.id}
      company={retailer.company}
      items={tradeItems(
        products.filter((p) => canSee(retailer, p)),
        retailer.share,
      )}
      priced={retailer.share !== null}
      asOwner={isOwner}
      signOut={logout}
    />
  );
}
