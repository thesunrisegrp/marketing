import Link from "next/link";
import { guideLinks } from "@/lib/site";

/** The row of links that joins the guides together. */
export function GuideNav({
  current,
  dark = false,
}: {
  current: string;
  dark?: boolean;
}) {
  return (
    <nav
      aria-label="Guides"
      className={`border-b ${dark ? "border-white/15 text-white" : "border-line"}`}
    >
      <ul className="scrollbar-none mx-auto flex max-w-[1440px] gap-7 overflow-x-auto px-5 text-[0.7rem] uppercase tracking-[0.16em] lg:justify-center lg:gap-12 lg:px-10">
        {guideLinks.map(([href, label]) => {
          const on = href === current;
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={`block border-b-2 py-5 transition-colors ${on ? "border-current" : `border-transparent ${dark ? "text-white/65 hover:text-white" : "text-muted hover:text-ink"}`}`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
