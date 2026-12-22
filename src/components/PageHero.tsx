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
  /** A banner photograph behind the title, as on a luxury category page. */
  photo?: SitePhoto;
  children?: React.ReactNode;
}) {
  if (photo) {
    return (
      <section>
        <div className="relative h-[300px] overflow-hidden bg-ink text-white sm:h-[380px] lg:h-[440px]">
          <Photo photo={photo} priority sizes="100vw" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(12,10,10,0.62),rgba(12,10,10,0.12)_60%,rgba(12,10,10,0.18))]" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-10 text-center lg:pb-14">
            {eyebrow && (
              <p className="text-[0.66rem] uppercase tracking-[0.3em] text-white/80">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-4 font-display text-[2.2rem] uppercase leading-[1.1] tracking-[0.06em] sm:text-5xl lg:text-[3.4rem]">
              {title}
            </h1>
          </div>
        </div>
        <div className="border-b border-line bg-white">
          <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-5 text-center lg:px-10">
            {crumbs && (
              <div className="flex justify-center lg:justify-start">
                <Breadcrumbs items={crumbs} />
              </div>
            )}
            {intro && (
              <p className="mx-auto mt-6 max-w-2xl text-[0.98rem] leading-relaxed text-muted">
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
