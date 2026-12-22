import Link from "next/link";
import type { SitePhoto } from "@/lib/photos";
import { Photo } from "./Photo";

export function Breadcrumbs({
  items,
}: {
  items: { href?: string; label: string }[];
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="text-[0.68rem] uppercase tracking-[0.16em] text-muted"
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
        </li>
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            {it.href ? (
              <Link href={it.href} className="hover:text-ink">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  photo,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  crumbs?: { href?: string; label: string }[];
  /** A photograph beside the title, so that words never cover the jewellery. */
  photo?: SitePhoto;
  children?: React.ReactNode;
}) {
  if (photo) {
    return (
      <section className="border-b border-line bg-champagne lg:grid lg:h-[clamp(480px,38vw,620px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative aspect-[3/2] overflow-hidden bg-sand lg:order-2 lg:aspect-auto">
          <Photo
            photo={photo}
            priority
            sizes="(min-width: 1024px) 59vw, 100vw"
          />
        </div>
        <div className="flex flex-col px-5 pb-12 pt-5 lg:px-10 lg:pb-10 lg:pt-6 min-[1440px]:pl-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))]">
          {crumbs && <Breadcrumbs items={crumbs} />}
          <div className="flex grow flex-col items-start justify-center pt-9 lg:pt-0">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1 className="mt-4 font-display text-[2.9rem] leading-[1.02] sm:text-6xl xl:text-7xl">
              {title}
            </h1>
            {intro && (
              <p className="mt-6 max-w-md text-[1rem] leading-[1.75] text-muted">
                {intro}
              </p>
            )}
            {children}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="border-b border-line bg-white">
      <div className="mx-auto max-w-[1440px] px-4 pb-14 pt-6 text-center lg:px-10 lg:pb-20">
        {crumbs && (
          <div className="flex justify-center lg:justify-start">
            <Breadcrumbs items={crumbs} />
          </div>
        )}
        {eyebrow && <p className="eyebrow mt-10 lg:mt-12">{eyebrow}</p>}
        <h1 className="mt-5 font-display text-[2.2rem] uppercase leading-[1.1] tracking-[0.06em] sm:text-5xl lg:text-[3.2rem]">
          {title}
        </h1>
        {intro && (
          <p className="mx-auto mt-6 max-w-2xl text-[0.98rem] leading-relaxed text-muted">
            {intro}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
