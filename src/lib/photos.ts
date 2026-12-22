/**
 * Photographs on the site: our own copies in /public/photos, each in several
 * widths so that it is sharp on every screen. Pictures of people are free to
 * use under the Pexels and Unsplash licenses and credited on /credits. Those
 * without a credit are our own studio pictures (scripts/render/studio).
 */
export type PhotoCredit = {
  name: string;
  source: "Pexels" | "Unsplash";
  url: string;
};

export type SitePhoto = {
  /** File name in /public/photos, without "-<width>.webp". */
  file: string;
  /** Widths stored, smallest first. */
  widths: number[];
  alt: string;
  /** Where to hold the picture when it is cropped, as in CSS. */
  position?: string;
  credit?: PhotoCredit;
};

const WIDE = [700, 1200, 2000];

const photo = (
  file: string,
  alt: string,
  rest: Partial<SitePhoto> = {},
): SitePhoto => ({ file, alt, widths: WIDE, ...rest });

const pexels = (name: string, slug: string): PhotoCredit => ({
  name,
  source: "Pexels",
  url: `https://www.pexels.com/photo/${slug}/`,
});

const unsplash = (name: string, id: string): PhotoCredit => ({
  name,
  source: "Unsplash",
  url: `https://images.unsplash.com/photo-${id}`,
});

const MOMENTS = [700, 1200, 1600];

const portrait = (file: string, name: string) =>
  photo(`director-${file}`, `Portrait of ${name}`, { widths: [400, 800] });

export const photos = {
  // Homepage promises, our own studio pictures.
  certificate: photo(
    "certificate-wide",
    "A diamond ring in an open Aurevane box, with its certificate beside it",
  ),
  returns: photo(
    "returns",
    "A diamond ring in front of an Aurevane box tied with ribbon",
  ),
  warranty: photo(
    "warranty",
    "Close-up of the six prongs that hold a round diamond in its ring",
  ),

  // About us, our own studio pictures of one ring.
  drawn: photo("drawn", "A pencil drawing of an oval halo ring", {
    widths: MOMENTS,
  }),
  cast: photo("cast", "The same ring cast in gold, before its stones are set", {
    widths: MOMENTS,
  }),
  finished: photo("finished", "The finished ring, polished and set", {
    widths: MOMENTS,
  }),

  // About us: the directors, from their own photographs.
  abhishek: portrait("abhishek", "Abhishek Waghela"),
  krish: portrait("krish", "Krish Parekh"),
  mike: portrait("mike", "Mike Patel"),
  harry: portrait("harry", "Mr. Harry"),

  // Guides, our own studio pictures.
  certificateBox: photo(
    "certificate-box",
    "An Aurevane ring box with a diamond ring, and its certificate beside it",
    { widths: MOMENTS },
  ),
  metals: photo(
    "metals",
    "Five bands, one on another: yellow, rose and white gold, platinum and silver",
    { widths: [700, 1200, 1800] },
  ),
  metalsWide: photo(
    "metals-wide",
    "Five bands in a row: yellow, rose and white gold, platinum and silver",
    { widths: [1000, 1600, 2600] },
  ),

  // Category pages.
  rings: photo("rings", "Two hands wearing four diamond rings", {
    credit: unsplash("Shoham Avisrur", "1762505464529-1a37df13674f"),
  }),
  earrings: photo(
    "earrings",
    "A woman wearing a diamond cluster drop earring",
    {
      position: "50% 60%",
      credit: pexels("Moni Rathnak", "earring-on-woman-ear-20594285"),
    },
  ),
  necklaces: photo("necklaces", "A woman wearing a diamond collar necklace", {
    position: "50% 60%",
    credit: pexels(
      "Kings Studio",
      "elegant-diamond-necklace-on-woman-s-neck-36599395",
    ),
  }),
  bracelets: photo("bracelets", "A wrist wearing a diamond tennis bracelet", {
    position: "50% 60%",
    credit: unsplash("Giustina Barison", "1763029513623-37d488cb97b1"),
  }),
  pendants: photo("pendants", "A woman wearing two fine pendants", {
    position: "50% 70%",
    credit: unsplash("Kateryna Hliznitsova", "1611652022419-a9419f74343d"),
  }),
  shop: photo("shop", "A tennis necklace, a bar necklace and a pendant, worn", {
    credit: unsplash("Diai Desai", "1749125380446-60fd7c5ba4cb"),
  }),

  gemsWorn: photo(
    "gems-worn",
    "A woman wearing an emerald and diamond necklace with matching earrings",
    { credit: unsplash("Muhammad Mousavi", "1744822220368-c380740bfc7f") },
  ),

  // Contact, bespoke, retailers.
  appointment: photo(
    "appointment",
    "A gold solitaire ring held up between two fingers",
    {
      position: "50% 40%",
      credit: pexels(
        "The Glorious Studio",
        "a-person-holding-a-diamond-ring-8680200",
      ),
    },
  ),
  bespoke: photo(
    "bespoke",
    "A jeweler setting a green pear-shaped stone in a halo ring",
    {
      credit: pexels(
        "Tima Miroshnichenko",
        "a-jeweler-making-an-emerald-ring-6263143",
      ),
    },
  ),
  conversation: photo(
    "conversation",
    "A jeweler showing a customer a ring at the bench",
    {
      credit: pexels(
        "Antoni Shkraba",
        "woman-in-white-blazer-holding-a-silver-ring-7167029",
      ),
    },
  ),
  stone: photo("stone", "A loose cushion-cut diamond held in tweezers", {
    credit: pexels(
      "The Glorious Studio",
      "exquisite-lab-grown-diamond-in-tweezers-close-up-32492519",
    ),
  }),
  drawing: photo("drawing", "A designer drawing jewelry on paper", {
    credit: pexels(
      "Andrea Piacquadio",
      "jewelry-designer-designs-jewelries-on-paper-1050312",
    ),
  }),
  bench: photo("bench", "A jeweler filing the inside of a gold ring", {
    credit: pexels(
      "Tima Miroshnichenko",
      "close-up-photo-of-person-designing-a-ring-6262835",
    ),
  }),
  retailers: photo("retailers", "An emerald-cut diamond on black velvet", {
    credit: pexels("The Glorious Studio", "19895205"),
  }),
} satisfies Record<string, SitePhoto>;

/**
 * Photographs we work into our own pictures: the models who wear our rendered
 * pieces on product pages (scripts/render/studio/worn.py), and the office and
 * business clothing in the directors' portraits.
 */
export const models: { label: string; credit: PhotoCredit }[] = [
  {
    label: "The hand that wears our rings",
    credit: pexels("Photo Tora", "close-up-photo-of-woman-s-hands-6683151"),
  },
  {
    label: "The ear that wears our earrings",
    credit: pexels("Kaboompics", "close-up-photo-of-a-person-s-ear-8092973"),
  },
  {
    label: "The neck that wears our necklaces and pendants",
    credit: pexels(
      "Arash Kh",
      "elegant-female-portrait-with-styled-hair-and-makeup-38253201",
    ),
  },
  {
    label: "The wrist that wears our bracelets",
    credit: pexels(
      "Vera Emilie",
      "close-up-of-a-hand-of-a-woman-against-a-white-background-20805378",
    ),
  },
  {
    label: "The office behind our directors",
    credit: pexels("Karl Solano", "photo-of-a-wooden-bookshelf-2883049"),
  },
  {
    label: "Business clothing in our directors’ portraits",
    credit: pexels(
      "Augusto Carneiro Junior",
      "professional-woman-in-black-blazer-portrait-30479371",
    ),
  },
];
