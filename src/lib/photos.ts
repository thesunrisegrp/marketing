/**
 * Photographs on the site: our own copies in /public/photos, each in several
 * widths so that it is sharp on every screen. Pictures of people are free to
 * use under the Pexels and Unsplash licences and credited on /credits. Those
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

export const photos = {
  // Homepage promises, our own studio pictures.
  certificate: photo(
    "certificate",
    "A certificate with a loose diamond resting on it",
  ),
  returns: photo("returns", "A ring in its presentation box, tied with ribbon"),
  warranty: photo("warranty", "Close-up of the claws that hold a diamond"),

  // About us, our own studio pictures of one ring.
  drawn: photo("drawn", "A pencil drawing of a halo ring", {
    widths: [700, 1200, 1600],
  }),
  cast: photo("cast", "The same ring cast in gold, before its stones are set", {
    widths: [700, 1200, 1600],
  }),
  finished: photo("finished", "The finished ring, set with diamonds", {
    widths: [700, 1200, 1600],
  }),

  // Guides, our own studio pictures.
  metals: photo(
    "metals",
    "Five bands in yellow, rose and white gold, platinum and silver",
    { widths: [700, 1200, 1800] },
  ),

  metalsWide: photo(
    "metals-wide",
    "Five bands in yellow, rose and white gold, platinum and silver",
    { widths: [1000, 1600, 2600] },
  ),

  // Category banners.
  rings: photo("rings", "A hand wearing diamond rings"),
  earrings: photo("earrings", "A model wearing diamond earrings"),
  necklaces: photo("necklaces", "A model wearing a diamond necklace"),
  bracelets: photo("bracelets", "A wrist wearing diamond bracelets"),
  pendants: photo("pendants", "A model wearing a pendant"),
  shop: photo("shop", "A model wearing fine jewellery"),

  // Shown on product pages, for scale.
  wornRing: photo("worn-ring", "A diamond ring worn on the hand"),
  wornEarrings: photo("worn-earrings", "Diamond earrings worn"),
  wornNecklace: photo("worn-necklace", "A diamond necklace worn"),
  wornBracelet: photo("worn-bracelet", "A diamond bracelet worn on the wrist"),
  wornPendant: photo("worn-pendant", "A pendant worn"),

  // Bespoke, contact, retailers.
  appointment: photo("appointment", "A model wearing diamond jewellery"),
  contact: photo("contact", "A model wearing diamond jewellery"),
  bespoke: photo("bespoke", "A ring with a coloured stone"),
  conversation: photo("conversation", "A couple choosing a ring"),
  stone: photo("stone", "A loose diamond held in tweezers"),
  drawing: photo("drawing", "A jeweller drawing a design"),
  bench: photo("bench", "A jeweller working at the bench"),
  retailers: photo("retailers", "A jeweller working on a ring"),
} satisfies Record<string, SitePhoto>;
