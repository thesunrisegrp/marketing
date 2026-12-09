"use client";

import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { shapes } from "@/lib/catalog";
import { type CurrencyCode, currencies } from "@/lib/currency";
import { editorial } from "@/lib/photos";
import { navCategories, site } from "@/lib/site";
import { Logo } from "./Logo";
import { Photo } from "./Photo";
import { SearchOverlay } from "./SearchOverlay";
import { useStore } from "./StoreProvider";

const announcements = [
  "Free insured shipping · USA · UK · Australia · UAE · Italy",
  "30-day returns · Lifetime manufacturing warranty",
  "Book a free video consultation with our jewellers",
];

export function Header() {
  const { bag, wishlist, currency, setCurrency } = useStore();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [ann, setAnn] = useState(0);
  const pathname = usePathname();
  const count = bag.reduce((n, b) => n + b.qty, 0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: close menus whenever the route changes
  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const t = window.setInterval(
      () => setAnn((a) => (a + 1) % announcements.length),
      4500,
    );
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      window.clearInterval(t);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open || searchOpen ? "hidden" : "";
  }, [open, searchOpen]);

  return (
    <>
      <div className="bg-ruby-gradient text-center text-[0.72rem] tracking-[0.1em] text-white">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-center px-4">
          <span key={ann} className="animate-fade-up truncate">
            {announcements[ann]}
          </span>
        </div>
      </div>
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-300 ${
          scrolled
            ? "border-line bg-white/95 shadow-[0_6px_30px_-18px_rgba(60,20,30,0.35)] backdrop-blur"
            : "border-transparent bg-ivory"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-3 px-4 lg:px-8">
          <button
            type="button"
            className="-ml-2 flex h-11 w-11 items-center justify-center lg:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <Link
            href="/"
            className="mr-auto lg:mr-8"
            aria-label={`${site.brand} home`}
          >
            <Logo />
          </Link>

          <nav
            className="hidden flex-1 items-center gap-6 text-[0.8rem] font-medium uppercase tracking-[0.12em] lg:flex"
            aria-label="Main"
          >
            <div className="group relative">
              <Link
                href="/shop"
                className="flex items-center gap-1 py-6 hover:text-maroon"
              >
                Shop <ChevronDown className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <div className="invisible absolute left-0 top-full w-[880px] translate-y-2 rounded-b-2xl border border-line bg-white p-7 opacity-0 shadow-2xl transition-all group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <div className="grid grid-cols-[1fr_1fr_1fr_1.3fr] gap-8 normal-case tracking-normal">
                  <div>
                    <p className="eyebrow mb-3">Category</p>
                    <ul className="space-y-2 text-sm">
                      {navCategories.map((c) => (
                        <li key={c.slug}>
                          <Link
                            href={`/shop/${c.slug}`}
                            className="hover:text-maroon"
                          >
                            {c.label}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link
                          href="/shop"
                          className="font-semibold text-maroon"
                        >
                          Shop all 200 designs
                        </Link>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <p className="eyebrow mb-3">Shape</p>
                    <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                      {shapes.map((s) => (
                        <li key={s.id}>
                          <Link
                            href={`/shop?shape=${s.id}`}
                            className="hover:text-maroon"
                          >
                            {s.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="eyebrow mb-3">Edit</p>
                    <ul className="space-y-2 text-sm">
                      <li>
                        <Link
                          href="/shop?stone=lab-diamond"
                          className="hover:text-maroon"
                        >
                          Lab-grown diamonds
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?stone=natural-diamond"
                          className="hover:text-maroon"
                        >
                          Natural diamonds
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?stone=lab-gemstone,natural-gemstone"
                          className="hover:text-maroon"
                        >
                          Coloured gemstones
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?sort=new"
                          className="hover:text-maroon"
                        >
                          New arrivals
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/shop?ready=1"
                          className="hover:text-maroon"
                        >
                          Ready to ship
                        </Link>
                      </li>
                      <li>
                        <Link href="/collections" className="hover:text-maroon">
                          All 50 collections
                        </Link>
                      </li>
                    </ul>
                  </div>
                  <Link
                    href="/ring-builder"
                    className="group/card relative block min-h-[220px] overflow-hidden rounded-xl bg-maroon-deep text-white"
                  >
                    <Photo
                      id={editorial.ringOnHand.id}
                      alt={editorial.ringOnHand.alt}
                      sizes="280px"
                      className="transition-transform duration-700 group-hover/card:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-4">
                      <span className="block font-display text-xl">
                        Design your own ring
                      </span>
                      <span className="text-xs text-gold-light">
                        Setting · Diamond · Metal →
                      </span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
            <Link href="/shop/engagement-rings" className="hover:text-maroon">
              Engagement
            </Link>
            <Link href="/ring-builder" className="hover:text-maroon">
              Ring Builder
            </Link>
            <Link href="/bespoke" className="hover:text-maroon">
              Bespoke
            </Link>
            <Link href="/trade" className="hover:text-maroon">
              Trade
            </Link>
            <Link href="/about" className="hover:text-maroon">
              Our Story
            </Link>
          </nav>

          <div className="flex items-center gap-1">
            <label className="sr-only" htmlFor="currency">
              Currency
            </label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="hidden h-10 cursor-pointer rounded-full border border-line bg-transparent px-3 text-xs font-semibold md:block"
            >
              {(Object.keys(currencies) as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {currencies[c].flag} {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-11 items-center gap-2 rounded-full px-3 hover:bg-sand"
              aria-label="Search (Ctrl+K)"
            >
              <Search className="h-5 w-5" />
              <span className="hidden text-xs text-muted xl:inline">
                Search designs…
              </span>
            </button>
            <Link
              href="/wishlist"
              className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand"
              aria-label={`Wishlist, ${wishlist.length} items`}
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon px-1 text-[0.6rem] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              href="/bag"
              className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand"
              aria-label={`Bag, ${count} items`}
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-maroon px-1 text-[0.6rem] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[70] lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          className={`absolute inset-0 bg-ink/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-ivory transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
            <Logo />
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 px-5 py-4" aria-label="Mobile">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearchOpen(true);
              }}
              className="field mb-5 flex items-center gap-2 text-left text-muted"
            >
              <Search className="h-4 w-4" /> Search 200 designs
            </button>
            <ul className="divide-y divide-line">
              {navCategories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/shop/${c.slug}`}
                    className="flex min-h-12 items-center font-display text-xl"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
              {[
                ["/shop", "Shop all"],
                ["/ring-builder", "Design your ring"],
                ["/collections", "Collections"],
                ["/bespoke", "Bespoke & custom"],
                ["/trade", "Trade & wholesale"],
                ["/about", "Our story"],
                ["/guide", "Diamond & metal guide"],
                ["/contact", "Contact"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex min-h-12 items-center text-sm uppercase tracking-[0.14em]"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <label className="eyebrow mb-2 block" htmlFor="currency-m">
                Currency
              </label>
              <select
                id="currency-m"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="field"
              >
                {(Object.keys(currencies) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c}>
                    {currencies[c].flag} {currencies[c].label} ({c})
                  </option>
                ))}
              </select>
            </div>
          </nav>
          <div className="border-t border-line p-5 text-sm">
            <a href={site.phoneHref} className="block py-1">
              {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="block py-1">
              {site.email}
            </a>
          </div>
        </div>
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
