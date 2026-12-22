export const site = {
  /** Brand name used by the logo, metadata and most copy. */
  name: "Aurevane",
  legalName: "The Sunrise Group",
  brand: "Aurevane",
  shortName: "Aurevane",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.thesunrisegrp.com",
  tagline: "Third-generation jewelers. Handcrafted fine jewelry.",
  description:
    "Fine jewelry handcrafted to order by third-generation jewelers: natural and lab-grown diamonds and gemstones, certified, and delivered worldwide in 15 days.",
  phone: "+91 97690 22665",
  phoneHref: "tel:+919769022665",
  whatsappHref: "https://wa.me/919769022665",
  email: "info@thesunrisegrp.com",
  address: {
    line1: "Shop No. 2, Chapel Road",
    // TODO: add city, state and postal code once confirmed.
    full: "Shop No. 2, Chapel Road",
  },
  // TODO: add opening hours once confirmed.
  hours: "We reply to every message within one business day",
  headquarters: "United States",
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

/** Trims a meta description to the length search engines show (about 155). */
export function metaClip(text: string, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "")}…`;
}

// Bios are placeholders: replace with each director's own words.
export type Director = {
  name: string;
  role: string;
  initials: string;
  bio: string;
};

export const directors: Director[] = [
  {
    name: "Abhishek Waghela",
    role: "Founder & Director",
    initials: "AW",
    bio: "Founder and director of Aurevane, carrying forward three generations of family craft.",
  },
  {
    name: "Krish Parekh",
    role: "Founder & Director",
    initials: "KP",
    bio: "Founder and director of Aurevane, carrying forward three generations of family craft.",
  },
  {
    name: "Mike Patel",
    role: "Founder & Director",
    initials: "MP",
    bio: "Founder and director of Aurevane, carrying forward three generations of family craft.",
  },
  {
    name: "Mr. Harry",
    role: "Director",
    initials: "H",
    bio: "Director of Aurevane.",
  },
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
