"use client";

import {
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  Video,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { type CategoryId, categories } from "@/lib/catalog";
import { type MarketId, markets } from "@/lib/markets";
import { aboutLinks, guideLinks, site } from "@/lib/site";
import { CategoryPanel } from "./CategoryPanel";
import { Logo } from "./Logo";
import { SearchOverlay } from "./SearchOverlay";
import { useStore } from "./StoreProvider";

type NavItem = {
  label: string;
  href: string;
  /** A category opens the wide panel; other items open a short list. */
  category?: CategoryId;
  links?: [href: string, label: string][];
};

const nav: NavItem[] = [
  ...categories.map((c) => ({
    label: c.label,
    href: `/shop/${c.id}`,
    category: c.id,
  })),
  { label: "Collections", href: "/collections" },
  { label: "Guides", href: "/guide", links: guideLinks },
  { label: "About us", href: "/about", links: aboutLinks },
  { label: "Contact us", href: "/contact" },
];

export function Header() {
  const { bag, wishlist, market, setMarket } = useStore();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  /** The label of the open menu item. */
  const [panel, setPanel] = useState<string | null>(null);
  const wide = nav.find((n) => n.label === panel)?.category;
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const count = bag.reduce((n, b) => n + b.qty, 0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: close menus whenever the route changes
  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    setPanel(null);
  }, [pathname]);

  // Following a link closes the menus too, also when it leads to the same page.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a")) {
        setOpen(false);
        setPanel(null);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open || searchOpen ? "hidden" : "";
  }, [open, searchOpen]);

  return (
    <>
      <section
        aria-label="Contact and country"
        className="no-print bg-ink text-center text-[0.68rem] tracking-[0.14em] text-white"
      >
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-4 lg:px-10">
          <div className="hidden items-center gap-5 uppercase lg:flex">
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:underline"
            >
              <MessageCircle className="h-3 w-3" aria-hidden /> WhatsApp a
              jeweller
            </a>
            <Link
              href="/contact#appointment"
              className="flex items-center gap-2 hover:underline"
            >
              <Video className="h-3 w-3" aria-hidden /> Video appointment
            </Link>
            <Link href="/bespoke" className="hover:underline">
              Bespoke
            </Link>
          </div>
          <a
            href={site.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 uppercase sm:hidden"
          >
            <MessageCircle className="h-3 w-3" aria-hidden /> WhatsApp us
          </a>
          <p className="hidden flex-1 truncate text-left uppercase sm:block lg:flex-none lg:text-center">
            Handcrafted to order, worldwide
          </p>
          <div className="flex items-center gap-5">
            <label className="sr-only" htmlFor="market">
              Ship to
            </label>
            <select
              id="market"
              value={market.id}
              onChange={(e) => setMarket(e.target.value as MarketId)}
              className="max-w-[11rem] cursor-pointer bg-transparent text-white [&>option]:text-ink text-[0.68rem] uppercase tracking-[0.14em] lg:max-w-none"
            >
              {markets.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.flag} {m.name} · {m.currency}
                </option>
              ))}
            </select>
            <Link
              href="/stockists"
              className="hidden uppercase hover:underline lg:inline"
            >
              For Retailers
            </Link>
          </div>
        </div>
      </section>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: closes the hover menu; keyboard users close it with Escape */}
      <header
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? "shadow-[0_1px_0_0_var(--color-line)]" : ""}`}
        onMouseLeave={() => setPanel(null)}
      >
        <div
          className={`mx-auto grid max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-4 transition-all duration-300 lg:px-10 ${scrolled ? "h-16" : "h-16 lg:h-24"}`}
        >
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="-ml-2 flex h-11 w-11 items-center justify-center lg:hidden"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-5 w-5" strokeWidth={1.4} />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-11 items-center gap-2 px-1 text-[0.7rem] uppercase tracking-[0.18em] hover:text-maroon"
              aria-label="Search (Ctrl+K)"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.4} />
              <span className="hidden lg:inline">Search</span>
            </button>
          </div>

          <Link href="/" aria-label={`${site.brand} home`}>
            <Logo />
          </Link>

          <div className="flex items-center justify-end gap-1">
            <Link
              href="/wishlist"
              className="relative hidden h-11 w-11 items-center justify-center hover:text-maroon sm:flex"
              aria-label={`Wishlist, ${wishlist.length} items`}
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.4} />
              {wishlist.length > 0 && (
                <span className="absolute right-1.5 top-1.5 text-[0.6rem]">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              href="/bag"
              className="relative flex h-11 w-11 items-center justify-center hover:text-maroon"
              aria-label={`Shopping bag, ${count} items`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.4} />
              {count > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.58rem] text-white">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>

        <nav className="hidden border-b border-line lg:block" aria-label="Main">
          <ul className="mx-auto flex h-12 max-w-[1440px] items-center justify-center gap-6 px-6 text-[0.68rem] uppercase tracking-[0.15em] xl:gap-9 xl:px-10 xl:text-[0.72rem] xl:tracking-[0.2em]">
            {nav.map((n) => (
              <li
                key={n.label}
                className="relative"
                onMouseEnter={() =>
                  setPanel(n.category || n.links ? n.label : null)
                }
                onFocus={() => setPanel(n.category || n.links ? n.label : null)}
              >
                <Link
                  href={n.href}
                  aria-expanded={
                    n.category || n.links ? panel === n.label : undefined
                  }
                  className={`relative flex h-12 items-center whitespace-nowrap after:absolute after:inset-x-0 after:bottom-[-1px] after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:after:scale-x-100 ${pathname === n.href ? "after:scale-x-100" : ""}`}
                >
                  {n.label}
                </Link>
                {n.links && (
                  <ul
                    className={`absolute left-1/2 top-full z-10 min-w-56 -translate-x-1/2 border border-t-0 border-line bg-white px-7 py-6 text-[0.92rem] normal-case tracking-normal transition-all duration-300 ${panel === n.label ? "visible opacity-100" : "invisible opacity-0"}`}
                  >
                    {n.links.map(([href, label]) => (
                      <li key={href}>
                        <Link
                          href={href}
                          className="block whitespace-nowrap py-2 hover:text-maroon"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* The category in view: kinds, stones, shapes and one piece */}
        <div
          className={`absolute inset-x-0 top-full hidden border-b border-line bg-white transition-all duration-300 lg:block ${wide ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}
        >
          {wide && <CategoryPanel key={wide} id={wide} />}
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
          className={`absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-white transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <Logo size="sm" />
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" strokeWidth={1.4} />
            </button>
          </div>
          <nav className="flex-1 px-6 py-6" aria-label="Mobile">
            <ul>
              {categories.map((c) => (
                <MobileLink key={c.id} href={`/shop/${c.id}`}>
                  {c.label}
                </MobileLink>
              ))}
            </ul>
            <ul className="mt-5 border-t border-line pt-5">
              <MobileLink href="/collections">Collections</MobileLink>
              <MobileLink href="/bespoke">Bespoke</MobileLink>
              <MobileLink href="/guide" links={guideLinks}>
                Guides
              </MobileLink>
              <MobileLink href="/about" links={aboutLinks}>
                About us
              </MobileLink>
              <MobileLink href="/contact">Contact us</MobileLink>
            </ul>
            <div className="mt-8 border-t border-line pt-6">
              <label className="eyebrow mb-2 block" htmlFor="market-m">
                Ship to
              </label>
              <select
                id="market-m"
                value={market.id}
                onChange={(e) => setMarket(e.target.value as MarketId)}
                className="field"
              >
                {markets.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.flag} {m.name} · {m.currency}
                  </option>
                ))}
              </select>
            </div>
          </nav>
          <div className="space-y-2 border-t border-line p-6 text-sm">
            <a href={site.phoneHref} className="block">
              {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="block">
              {site.email}
            </a>
            <Link href="/stockists" className="label-caps block pt-3">
              For Retailers
            </Link>
          </div>
        </div>
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

/** A line of the mobile menu, with its pages listed underneath. */
function MobileLink({
  href,
  links,
  children,
}: {
  href: string;
  links?: [href: string, label: string][];
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex min-h-12 items-center font-display text-[1.35rem]"
      >
        {children}
      </Link>
      {links && (
        <ul className="mb-2 border-l border-line pl-4 text-[0.95rem] text-muted">
          {links
            .filter(([to]) => to !== href)
            .map(([to, label]) => (
              <li key={to}>
                <Link href={to} className="flex min-h-10 items-center">
                  {label}
                </Link>
              </li>
            ))}
        </ul>
      )}
    </li>
  );
}
