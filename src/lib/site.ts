export const site = {
  /** Brand name used by the logo, metadata and most copy. */
  name: "Aurevane",
  legalName: "The Sunrise Group",
  brand: "Aurevane",
  shortName: "Aurevane",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.thesunrisegrp.com",
  tagline: "Third-generation jewellers. Handcrafted fine jewellery.",
  description:
    "Aurevane is a third-generation family of jewellers handcrafting fine jewellery in lab-grown and natural diamonds and gemstones, set in 10KT, 14KT and 18KT yellow, rose, white and black gold, sterling silver and platinum. Delivering to the United States, United Kingdom, Canada, Australia, the UAE, Italy and India, for private clients and retailers.",
  phone: "+91 97690 22665",
  phoneHref: "tel:+919769022665",
  whatsappHref: "https://wa.me/919769022665",
  email: "info@thesunrisegrp.com",
  address: {
    line1: "Shop No. 2, Chapel Road",
    // TODO: add city, state and postcode once confirmed.
    full: "Shop No. 2, Chapel Road",
  },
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
    "India",
  ],
} as const;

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
    name: "Mitali Patel",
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
  "Our aim is to provide exquisite, honestly priced jewellery to the world, handcrafted with the care of three generations and made to be worn for a lifetime.";

export const navCategories = [
  { slug: "engagement-rings", label: "Engagement" },
  { slug: "wedding-bands", label: "Wedding Bands" },
  { slug: "rings", label: "Rings" },
  { slug: "earrings", label: "Earrings" },
  { slug: "necklaces", label: "Necklaces" },
  { slug: "bracelets", label: "Bracelets" },
] as const;
