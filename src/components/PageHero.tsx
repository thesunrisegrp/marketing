import Link from "next/link";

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
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  crumbs?: { href?: string; label: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-line bg-white">
      <div className="mx-auto max-w-[1440px] px-4 pb-14 pt-6 text-center lg:px-10 lg:pb-20">
        {crumbs && (
          <div className="flex justify-center lg:justify-start">
            <Breadcrumbs items={crumbs} />
          </div>
        )}
        {eyebrow && <p className="eyebrow mt-10 lg:mt-12">{eyebrow}</p>}
        <h1 className="mt-5 font-display text-[2.4rem] leading-[1.1] sm:text-5xl lg:text-[3.6rem]">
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
