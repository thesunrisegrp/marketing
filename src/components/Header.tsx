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
import { shapes } from "@/lib/catalog";
import { type MarketId, markets } from "@/lib/markets";
import { editorial } from "@/lib/photos";
import { navCategories, site } from "@/lib/site";
import { Logo } from "./Logo";
import { Photo } from "./Photo";
import { SearchOverlay } from "./SearchOverlay";
import { ShapeIcon } from "./ShapeIcon";
import { useStore } from "./StoreProvider";

type Panel = "engagement" | "jewellery" | null;

const nav: { label: string; href: string; panel?: Panel }[] = [
  { label: "Engagement", href: "/shop/engagement-rings", panel: "engagement" },
  { label: "Wedding", href: "/shop/wedding-bands" },
  { label: "Jewellery", href: "/shop", panel: "jewellery" },
  { label: "Collections", href: "/collections" },
  { label: "Bespoke", href: "/bespoke" },
  { label: "About us", href: "/about" },
  { label: "Contact us", href: "/contact" },
];

export function Header() {
  const { bag, wishlist, market, setMarket } = useStore();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const count = bag.reduce((n, b) => n + b.qty, 0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: close menus whenever the route changes
  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    setPanel(null);
  }, [pathname]);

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
      <div className="no-print bg-ink text-center text-[0.68rem] tracking-[0.14em] text-white">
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
            Complimentary insured delivery
            <span className="hidden sm:inline"> to {market.to}</span>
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
      </div>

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

        <nav
          className={`hidden border-b border-line lg:block ${scrolled ? "" : ""}`}
          aria-label="Main"
        >
          <ul className="mx-auto flex h-12 max-w-[1440px] items-center justify-center gap-10 px-10 text-[0.72rem] uppercase tracking-[0.2em]">
            {nav.map((n) => (
              <li key={n.label}>
                <Link
                  href={n.href}
                  onMouseEnter={() => setPanel(n.panel ?? null)}
                  onFocus={() => setPanel(n.panel ?? null)}
                  aria-expanded={n.panel ? panel === n.panel : undefined}
                  className={`relative flex h-12 items-center after:absolute after:inset-x-0 after:bottom-[-1px] after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:after:scale-x-100 ${pathname === n.href ? "after:scale-x-100" : ""}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mega panels */}
        <div
          className={`absolute inset-x-0 top-full hidden border-b border-line bg-white transition-all duration-300 lg:block ${panel ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}
        >
          <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_1.35fr_1fr_1.3fr] gap-12 px-10 py-10">
            {panel === "engagement" && (
              <>
                <MenuCol
                  title="Engagement rings"
                  links={[
                    ["/shop/engagement-rings", "All engagement rings"],
                    [
                      "/shop/engagement-rings?stone=lab-diamond",
                      "Lab-grown diamond",
                    ],
                    [
                      "/shop/engagement-rings?stone=natural-diamond",
                      "Natural diamond",
                    ],
                    ["/customise", "Personalise a signature ring"],
                    ["/bespoke", "Bespoke commission"],
                  ]}
                />
                <div>
                  <p className="eyebrow mb-5">By shape</p>
                  <ul className="grid grid-cols-5 gap-x-2 gap-y-3">
                    {shapes.map((s) => (
                      <li key={s.id}>
                        <Link
                          href={`/shop/engagement-rings?shape=${s.id}`}
                          className="swatch-tile"
                          title={s.label}
                        >
                          <ShapeIcon shape={s.id} className="h-11 w-11" />
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <MenuCol
                  title="Guidance"
                  links={[
                    ["/guide", "Diamond guide"],
                    ["/guide#metals", "Metal guide"],
                    ["/guide#ring-size", "Ring size guide"],
                    ["/contact#appointment", "Book a video appointment"],
                  ]}
                />
                <MenuFeature
                  href="/customise"
                  photo={editorial.ringOnHand}
                  title="Made yours"
                  text="A signature style, your diamond shape and your gold."
                />
              </>
            )}
            {panel === "jewellery" && (
              <>
                <MenuCol
                  title="Jewellery"
                  links={[
                    ...navCategories.map((c): [string, string] => [
                      `/shop/${c.slug}`,
                      c.label,
                    ]),
                    ["/shop", "View all"],
                  ]}
                />
                <MenuCol
                  title="By stone"
                  links={[
                    ["/shop?stone=lab-diamond", "Lab-grown diamonds"],
                    ["/shop?stone=natural-diamond", "Natural diamonds"],
                    [
                      "/shop?stone=lab-gemstone,natural-gemstone",
                      "Coloured gemstones",
                    ],
                    ["/shop?gem=emerald", "Emerald"],
                    ["/shop?gem=blue-sapphire", "Sapphire"],
                    ["/shop?gem=ruby", "Ruby"],
                  ]}
                />
                <MenuCol
                  title="Discover"
                  links={[
                    ["/shop?sort=new", "New arrivals"],
                    ["/shop?ready=1", "Ready to ship"],
                    ["/collections", "Collections"],
                    ["/guide", "Diamond & metal guide"],
                  ]}
                />
                <MenuFeature
                  href="/shop/necklaces"
                  photo={editorial.heroNecklace}
                  title="Necklaces"
                  text="Pendants, rivières and tennis necklaces."
                />
              </>
            )}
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
            <ul className="space-y-1">
              {[
                ["/customise", "Personalise a ring"],
                ["/responsibility", "Aurevane Light"],
                ...navCategories.map((c) => [`/shop/${c.slug}`, c.label]),
                ["/collections", "Collections"],
                ["/bespoke", "Bespoke"],
                ["/guide", "Diamond & metal guide"],
                ["/about", "About us"],
                ["/contact", "Contact us"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex min-h-12 items-center font-display text-[1.35rem]"
                  >
                    {label}
                  </Link>
                </li>
              ))}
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

function MenuCol({
  title,
  links,
  columns = false,
}: {
  title: string;
  links: string[][];
  columns?: boolean;
}) {
  return (
    <div>
      <p className="eyebrow mb-5">{title}</p>
      <ul
        className={`text-[0.92rem] ${columns ? "grid grid-cols-2 gap-x-6 gap-y-3" : "space-y-3"}`}
      >
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="hover:text-maroon">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MenuFeature({
  href,
  photo,
  title,
  text,
}: {
  href: string;
  photo: { id: number | string; alt: string };
  title: string;
  text: string;
}) {
  return (
    <Link href={href} className="group grid grid-cols-[1fr_1fr] gap-6">
      <span className="relative block aspect-[4/5] overflow-hidden bg-champagne">
        <Photo
          id={photo.id}
          alt={photo.alt}
          sizes="240px"
          className="transition-transform duration-700 group-hover:scale-105"
        />
      </span>
      <span className="self-center">
        <span className="block font-display text-2xl">{title}</span>
        <span className="mt-2 block text-sm text-muted">{text}</span>
        <span className="link-cta mt-5">Discover</span>
      </span>
    </Link>
  );
}
