"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import type { Product } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

/** Horizontal, swipeable row of products (Mejuri / Brilliant Earth pattern). */
export function ProductRail({
  products,
  label,
}: {
  products: Product[];
  label: string;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) =>
    ref.current?.scrollBy({
      left: dir * ref.current.clientWidth * 0.8,
      behavior: "smooth",
    });
  return (
    <div className="relative">
      <ul
        ref={ref}
        aria-label={label}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 lg:-mx-8 lg:scroll-px-8 lg:gap-6 lg:px-8"
      >
        {products.map((p) => (
          <li
            key={p.id}
            className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[31%] lg:w-[23%]"
          >
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
      <div className="pointer-events-none absolute inset-x-0 top-[38%] hidden justify-between lg:flex">
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className="pointer-events-auto -ml-5 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-line hover:text-maroon"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className="pointer-events-auto -mr-5 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-line hover:text-maroon"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
