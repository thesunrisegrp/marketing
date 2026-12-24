import Link from "next/link";
import { categories } from "@/lib/catalog";
import { company, guideLinks, site } from "@/lib/site";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";

const groups: [string, [string, string][]][] = [
  [
    "Jewelry",
    [
      ...categories.map((c): [string, string] => [`/shop/${c.id}`, c.label]),
      ["/collections", "Collections"],
      ["/bespoke", "Bespoke"],
    ],
  ],
  ["Guides", guideLinks],
  [
    "Client care",
    [
      ["/contact", "Contact us"],
      ["/contact#appointment", "Book a video appointment"],
      ["/policies/orders-and-payment", "Orders & payment"],
      ["/policies/shipping", "Shipping & delivery"],
      ["/policies/returns-and-refunds", "Returns & refunds"],
      ["/policies/warranty-and-care", "Warranty & care"],
      ["/policies/accessibility", "Accessibility"],
      ["/policies", "All policies"],
    ],
  ],
  [
    "The house",
    [
      ["/about", "About us"],
      ["/responsibility", "Aurevane Light"],
      ["/about#directors", "Our directors"],
      ["/stockists", "Become a stockist"],
      ["/retailers", "Retailer sign in"],
      ["/credits", "Photo & music credits"],
    ],
  ],
];

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo size="sm" light />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">
              Sign up to hear about new collections, private events and
              appointments.
            </p>
            <NewsletterForm dark />
          </div>
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            {groups.map(([title, links]) => (
              <div key={title}>
                <p className="eyebrow mb-5 text-white">{title}</p>
                <ul className="space-y-3 text-sm text-white/60">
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
        <div className="mt-16 grid gap-6 border-t border-white/15 pt-8 text-sm text-white/60 md:grid-cols-3">
          <p>
            <span className="eyebrow mb-2 block text-white">Call</span>
            <a href={site.phoneHref} className="hover:text-white">
              {site.phone}
            </a>
          </p>
          <p>
            <span className="eyebrow mb-2 block text-white">Write</span>
            <a href={`mailto:${site.email}`} className="hover:text-white">
              {site.email}
            </a>
          </p>
          <p>
            <span className="eyebrow mb-2 block text-white">WhatsApp</span>
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              Message a jeweler
            </a>
          </p>
        </div>
        <div className="mt-10 flex flex-col gap-3 text-[0.68rem] uppercase tracking-[0.16em] text-white/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name} ·{" "}
            {company.name || site.legalName}
          </p>
          <p>Handcrafted to order · Insured to your door</p>
        </div>
        {company.name && (
          <p className="mt-6 text-xs leading-relaxed text-white/50">
            {[
              `${site.name} is a brand of ${company.name}`,
              company.number && `Company number ${company.number}`,
              company.registeredOffice &&
                `Registered office: ${company.registeredOffice}`,
              company.contactPerson && `Contact: ${company.contactPerson}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </div>
    </footer>
  );
}
