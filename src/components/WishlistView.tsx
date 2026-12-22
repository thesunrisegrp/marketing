"use client";

import { Share2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { productBySlug } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { useStore } from "./StoreProvider";

function Inner() {
  const { wishlist, ready, showToast } = useStore();
  const params = useSearchParams();
  const shared = params.get("items")?.split(",").filter(Boolean);
  const slugs = shared?.length ? shared : wishlist;
  const items = slugs
    .map((s) => productBySlug.get(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (!ready) return null;

  const share = async () => {
    const url = `${window.location.origin}/wishlist?items=${wishlist.join(",")}`;
    try {
      if (navigator.share)
        await navigator.share({ title: "My Aurevane wishlist", url });
      else {
        await navigator.clipboard.writeText(url);
        showToast("Link copied");
      }
    } catch {
      // Sharing cancelled.
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {shared?.length ? (
        <p className="mb-6 text-sm text-muted">
          You are viewing a shared wishlist.
        </p>
      ) : null}
      {items.length === 0 ? (
        <div className="py-10 text-center">
          <p className="font-display text-3xl">Nothing saved yet</p>
          <p className="mt-2 text-muted">
            Tap the heart on any design to keep it here.
          </p>
          <Link href="/shop" className="btn btn-primary mt-8">
            Explore designs
          </Link>
        </div>
      ) : (
        <>
          {!shared?.length && (
            <button
              type="button"
              onClick={share}
              className="btn btn-outline mb-8"
            >
              <Share2 className="h-4 w-4" aria-hidden /> Share wishlist
            </button>
          )}
          <h2 className="sr-only">Designs</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function WishlistView() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
