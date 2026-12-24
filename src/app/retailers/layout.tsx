import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: "For Retailers", template: "%s | Aurevane for Retailers" },
  robots: { index: false, follow: false },
};

export default function TradeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="bg-ink text-white">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 lg:px-10">
          <Link href="/retailers" className="flex items-center gap-4">
            <Logo light size="sm" />
            <span className="hidden border-l border-white/30 pl-4 text-[0.62rem] uppercase tracking-[0.3em] text-white/70 sm:inline">
              For Retailers
            </span>
          </Link>
          <Link
            href="/"
            className="text-[0.66rem] uppercase tracking-[0.2em] text-white/70 hover:text-white"
          >
            Retail website
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-8 text-[0.68rem] uppercase tracking-[0.16em] text-muted sm:flex-row sm:justify-between lg:px-10">
          <p>Aurevane · For Retailers</p>
          <p>
            <a href={site.phoneHref} className="hover:text-ink">
              {site.phone}
            </a>{" "}
            ·{" "}
            <a href={`mailto:${site.email}`} className="hover:text-ink">
              {site.email}
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
