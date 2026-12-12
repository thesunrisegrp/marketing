import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { WishlistView } from "@/components/WishlistView";

export const metadata: Metadata = {
  title: "Wishlist",
  robots: { index: false, follow: false },
};

export default function WishlistPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Wishlist" }]}
        title="Your wishlist"
        intro="Saved on this device. Share it with someone who might need a hint."
      />
      <WishlistView />
    </>
  );
}
