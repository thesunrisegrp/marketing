import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { navCategories, site } from "@/lib/site";
import { Logo } from "./Logo";

const groups: [string, [string, string][]][] = [
  [
    "Shop",
    [
      ...navCategories.map((c): [string, string] => [
        `/shop/${c.slug}`,
        c.label,
      ]),
      ["/collections", "Collections"],
    ],
  ],
  [
    "Services",
    [
      ["/ring-builder", "Design your engagement ring"],
      ["/bespoke", "Bespoke & custom design"],
      ["/trade", "Trade & wholesale"],
      ["/guide", "Diamond & metal guide"],
      ["/guide#ring-size", "Ring size guide"],
      ["/contact", "Book a consultation"],
    ],
  ],
  [
    "Client care",
    [
      ["/policies/returns-and-refunds", "Returns & refunds"],
      ["/policies/shipping", "Shipping & duties"],
      ["/policies/warranty-and-care", "Warranty, resizing & care"],
      ["/policies/privacy", "Privacy"],
      ["/policies/terms", "Terms of sale"],
      ["/policies", "All policies"],
    ],
  ],
  [
    "The house",
    [
      ["/about", "Our story"],
      ["/about#directors", "Directors"],
      ["/contact", "Contact us"],
      ["/credits", "Photo credits"],
    ],
  ],
];

export function Footer() {
  return (
    <footer className="mt-24 bg-maroon-deep text-white/85">
      <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
              Third-generation jewellers handcrafting fine jewellery in
              lab-grown and natural diamonds and gemstones, for private clients
              and trade partners around the world.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li>
                <a
                  href={site.phoneHref}
                  className="flex items-center gap-3 hover:text-gold-light"
                >
                  <Phone className="h-4 w-4 text-gold-light" aria-hidden />{" "}
                  {site.phone}
                </a>
              </li>
              <li>
                <a
                  href={site.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:text-gold-light"
                >
                  <MessageCircle
                    className="h-4 w-4 text-gold-light"
                    aria-hidden
                  />{" "}
                  WhatsApp us
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-3 hover:text-gold-light"
                >
                  <Mail className="h-4 w-4 text-gold-light" aria-hidden />{" "}
                  {site.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 text-gold-light"
                  aria-hidden
                />{" "}
                {site.address.full}
              </li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {groups.map(([title, links]) => (
              <div key={title}>
                <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-gold-light">
                  {title}
                </p>
                <ul className="space-y-2.5 text-sm">
                  {links.map(([href, label]) => (
                    <li key={href + label}>
                      <Link href={href} className="hover:text-white">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 h-px bg-white/15" />
        <div className="mt-6 flex flex-col gap-3 text-xs text-white/55 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>
            Shipping to the United States · United Kingdom · Australia · UAE ·
            Italy · India
          </p>
        </div>
      </div>
    </footer>
  );
}
