export const site = {
  /** Brand name used by the logo, metadata and most copy. */
  name: "Aurevane",
  legalName: "The Sunrise Group",
  brand: "Aurevane",
  shortName: "Aurevane",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.thesunrisegrp.com",
  tagline: "Third-generation jewelers. Handcrafted fine jewelry.",
  description:
    "Fine jewelry handcrafted to order by third-generation jewelers: lab-grown and natural diamonds and gemstones, with a complimentary certificate, at your door in about 15 days.",
  phone: "+91 97690 22665",
  phoneHref: "tel:+919769022665",
  whatsappHref: "https://wa.me/919769022665",
  email: "info@thesunrisegrp.com",
  // TODO: add opening hours once confirmed.
  hours: "We reply to every message within one business day",
  /**
   * Optional free booking page for video appointments (for example a Google
   * Calendar appointment schedule, Cal.com or Calendly free plan). Without
   * it, visitors request a time by form, WhatsApp or email.
   */
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? "",
  markets: [
    "United States",
    "United Kingdom",
    "Australia",
    "United Arab Emirates",
    "Canada",
    "Italy",
  ],
} as const;

/**
 * The registered details of the company that sells. They are empty until the
 * directors confirm them. Once filled in they show at the foot of every page,
 * in the policies and in the data for search engines. A store that sells
 * online needs all of them on its homepage, and the warranty needs a postal
 * address, so fill them in before the first sale.
 */
export const company: Record<
  | "name"
  | "registeredOffice"
  | "number"
  | "contactPerson"
  /** Where returned pieces go in the United States. It is not an office. */
  | "returnsAddress",
  string
> = {
  name: "",
  registeredOffice: "",
  number: "",
  contactPerson: "",
  returnsAddress: "",
};

/** Who the client buys from, as the policies say it. */
export const seller = company.name
  ? `${site.name}, a brand of ${company.name}${company.registeredOffice ? `, ${company.registeredOffice}` : ""}`
  : `${site.name}, a brand of ${site.legalName}`;

/** Trims a meta description to the length search engines show (about 155). */
export function metaClip(text: string, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "")}…`;
}

export type Director = {
  name: string;
  role: string;
};

export const directors: Director[] = [
  { name: "Abhishek Waghela", role: "Chairman & Managing Director" },
  { name: "Krish Parekh", role: "Director" },
  { name: "Mike Patel", role: "Director" },
  // TODO: add the surname once confirmed.
  { name: "Mr. Harry", role: "Director" },
];

export const mission =
  "Our aim is to provide exquisite, honestly priced jewelry to the world, handcrafted with the care of three generations and made to be worn for a lifetime.";

/** Pages under "Guides" in the menu. */
export const guideLinks: [href: string, label: string][] = [
  ["/guide/diamonds", "Diamond guide"],
  ["/guide/gemstones", "Gemstone guide"],
  ["/guide/metals", "Metal guide"],
  ["/guide#ring-size", "Ring sizes"],
  ["/guide#certification", "Certificates"],
];

/** Pages under "About us" in the menu. */
export const aboutLinks: [href: string, label: string][] = [
  ["/about", "Our story"],
  ["/responsibility", "Aurevane Light"],
  ["/about#directors", "Our directors"],
];
