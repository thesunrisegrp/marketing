import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { products, renderSrc, typeLabel } from "@/lib/catalog";
import { allRetailers } from "@/lib/retailer-store";
import { withoutPassword } from "@/lib/retailers";
import { portalPreview, readSession, TRADE_COOKIE } from "@/lib/trade-auth";
import { logout, removeRetailer, saveRetailer } from "../actions";
import { PreviewDesk } from "../preview/PreviewDesk";
import { type DeskDesign, RetailerDesk } from "./RetailerDesk";

export const metadata: Metadata = { title: "Manage Retailers" };

const designs: DeskDesign[] = products.map((p) => ({
  slug: p.slug,
  name: p.name,
  sku: p.sku,
  category: p.category,
  type: typeLabel(p.category, p.type),
  collection: p.collection,
  collectionSlug: p.collectionSlug,
  tone: p.tone,
  image: renderSrc(p.render, p.defaultMetal, undefined, p.stone),
}));

/** The owner's screen: issue logins and choose what each retailer sees. */
export default async function ManagePage() {
  if (portalPreview()) return <PreviewDesk designs={designs} />;
  const session = await readSession((await cookies()).get(TRADE_COOKIE)?.value);
  if (session?.role !== "owner") redirect("/retailers");
  return (
    <RetailerDesk
      designs={designs}
      retailers={(await allRetailers()).map(withoutPassword)}
      save={saveRetailer}
      remove={removeRetailer}
      signOut={logout}
    />
  );
}
