import { asset } from "./asset";
import { certificationFor } from "./certification";
import { designs } from "./designs";

/**
 * The catalogue: the launch designs in lib/designs.ts, each in every carat
 * weight (and stone colour) on offer, priced for 10, 14 and 18KT gold,
 * platinum and silver, and shown with our own studio renders.
 */

export type CategoryId =
  | "engagement-rings"
  | "wedding-bands"
  | "rings"
  | "earrings"
  | "necklaces"
  | "bracelets";

export type ShapeId =
  | "round"
  | "oval"
  | "cushion"
  | "emerald"
  | "princess"
  | "pear"
  | "marquise"
  | "radiant"
  | "asscher"
  | "heart";

export type StoneTypeId =
  | "lab-diamond"
  | "natural-diamond"
  | "lab-gemstone"
  | "natural-gemstone";

export type MetalId =
  | "10k-yellow"
  | "10k-rose"
  | "10k-white"
  | "10k-black"
  | "14k-yellow"
  | "14k-rose"
  | "14k-white"
  | "14k-black"
  | "18k-yellow"
  | "18k-rose"
  | "18k-white"
  | "18k-black"
  | "21k-yellow"
  | "22k-yellow"
  | "silver"
  | "platinum";

export type Karat = 10 | 14 | 18 | 21 | 22;

export type MetalFamily =
  | "yellow"
  | "rose"
  | "white"
  | "black"
  | "silver"
  | "platinum";

export type Metal = {
  id: MetalId;
  label: string;
  short: string;
  family: MetalFamily;
  karat?: Karat;
  /** Indicative USD per gram of finished alloy, including workshop loss. */
  rate: number;
};

export const metals: Metal[] = (
  [
    [10, 52],
    [14, 74],
    [18, 96],
  ] as const
)
  .flatMap(([karat, rate]) =>
    (["yellow", "rose", "white", "black"] as const).map(
      (family): Metal => ({
        id: `${karat}k-${family}` as MetalId,
        label: `${karat}KT ${family[0].toUpperCase()}${family.slice(1)} Gold`,
        short: `${karat}KT ${family[0].toUpperCase()}${family.slice(1)}`,
        family,
        karat,
        rate: family === "black" ? rate + 4 : rate,
      }),
    ),
  )
  .concat(
    // High-karat yellow gold for the UAE (21KT; 22KT kept for bespoke orders).
    (
      [
        [21, 112],
        [22, 117],
      ] as const
    ).map(
      ([karat, rate]): Metal => ({
        id: `${karat}k-yellow` as MetalId,
        label: `${karat}KT Yellow Gold`,
        short: `${karat}KT Yellow`,
        family: "yellow",
        karat,
        rate,
      }),
    ),
  )
  .concat([
    {
      id: "silver",
      label: "925 Sterling Silver",
      short: "Silver",
      family: "silver",
      rate: 3,
    },
    {
      id: "platinum",
      label: "950 Platinum",
      short: "Platinum",
      family: "platinum",
      rate: 82,
    },
  ]);

export const metalById = Object.fromEntries(
  metals.map((m) => [m.id, m]),
) as Record<MetalId, Metal>;

export const metalFamilies: {
  id: MetalFamily;
  label: string;
  swatch: string;
}[] = [
  {
    id: "yellow",
    label: "Yellow Gold",
    swatch: "linear-gradient(135deg,#f3dc9c,#c9a14d)",
  },
  {
    id: "rose",
    label: "Rose Gold",
    swatch: "linear-gradient(135deg,#f6cdbd,#c98269)",
  },
  {
    id: "white",
    label: "White Gold",
    swatch: "linear-gradient(135deg,#ffffff,#c5c9cf)",
  },
  {
    id: "black",
    label: "Black Gold",
    swatch: "linear-gradient(135deg,#6b6b70,#1f1f23)",
  },
  {
    id: "silver",
    label: "Sterling Silver",
    swatch: "linear-gradient(135deg,#f4f6f8,#aeb5bd)",
  },
  {
    id: "platinum",
    label: "Platinum",
    swatch: "linear-gradient(135deg,#eef0f2,#9aa0a7)",
  },
];

export const shapes: { id: ShapeId; label: string; note: string }[] = [
  {
    id: "round",
    label: "Round",
    note: "The most brilliant cut, timeless and endlessly bright.",
  },
  {
    id: "oval",
    label: "Oval",
    note: "Elongates the finger and looks larger for its carat.",
  },
  {
    id: "cushion",
    label: "Cushion",
    note: "Soft corners and a romantic, vintage glow.",
  },
  {
    id: "emerald",
    label: "Emerald",
    note: "Long step facets with a calm, hall-of-mirrors flash.",
  },
  {
    id: "princess",
    label: "Princess",
    note: "Crisp square outline with modern sparkle.",
  },
  {
    id: "pear",
    label: "Pear",
    note: "A graceful teardrop, part round and part marquise.",
  },
  {
    id: "marquise",
    label: "Marquise",
    note: "A regal, boat-shaped silhouette that maximises size.",
  },
  {
    id: "radiant",
    label: "Radiant",
    note: "Trimmed corners with fiery, brilliant facets.",
  },
  {
    id: "asscher",
    label: "Asscher",
    note: "Art Deco step-cut square with a windmill pattern.",
  },
  {
    id: "heart",
    label: "Heart",
    note: "The most romantic shape, cut with precision.",
  },
];

/** Metal colour in a render's file name. */
function renderFamily(metal: MetalId, set: ProductRender["set"]) {
  const family = metalById[metal]?.family ?? "white";
  if (family === "black") return "white";
  // The ring studio has no silver set: silver reads as white gold there.
  if (family === "silver" && set === "rings") return "white";
  return family;
}

/** Path of the studio render of a product in a metal, shape and stone colour. */
export function renderSrc(
  r: ProductRender,
  metal: MetalId,
  shape?: ShapeId,
  colour?: StoneColour,
) {
  const file = shape && r.file !== "mixed" ? shape : r.file;
  const tail = colour ? `-${colour}` : "";
  return asset(
    `/${r.set}/${r.kind}-${renderFamily(metal, r.set)}-${file}${tail}.webp`,
  );
}

export const stoneTypes: { id: StoneTypeId; label: string; short: string }[] = [
  { id: "lab-diamond", label: "Lab-grown diamond", short: "Lab diamond" },
  { id: "natural-diamond", label: "Natural diamond", short: "Natural diamond" },
  { id: "lab-gemstone", label: "Lab-grown gemstone", short: "Lab gemstone" },
  {
    id: "natural-gemstone",
    label: "Natural gemstone",
    short: "Natural gemstone",
  },
];

export type Gem = {
  id: string;
  label: string;
  color: string;
  lab: boolean;
  aliases: string[];
};

export const gems: Gem[] = [
  {
    id: "diamond",
    label: "Diamond",
    color: "#f4f7fb",
    lab: true,
    aliases: ["white", "clear", "sparkle"],
  },
  {
    id: "pink-diamond",
    label: "Pink Diamond",
    color: "#f07aa6",
    lab: true,
    aliases: ["pink", "fancy pink", "blush", "coloured diamond"],
  },
  {
    id: "yellow-diamond",
    label: "Yellow Diamond",
    color: "#f5c832",
    lab: true,
    aliases: ["yellow", "canary", "fancy yellow", "coloured diamond"],
  },
  {
    id: "blue-diamond",
    label: "Blue Diamond",
    color: "#3a86f0",
    lab: true,
    aliases: ["blue", "fancy blue", "coloured diamond"],
  },
  {
    id: "emerald",
    label: "Emerald",
    color: "#1f8a5b",
    lab: true,
    aliases: ["green", "panna", "may birthstone"],
  },
  {
    id: "blue-sapphire",
    label: "Blue Sapphire",
    color: "#1d4fa0",
    lab: true,
    aliases: ["blue", "neelam", "september birthstone"],
  },
  {
    id: "pink-sapphire",
    label: "Pink Sapphire",
    color: "#e07a9b",
    lab: true,
    aliases: ["pink", "blush"],
  },
  {
    id: "ruby",
    label: "Ruby",
    color: "#b3123a",
    lab: true,
    aliases: ["red", "manik", "july birthstone"],
  },
  {
    id: "morganite",
    label: "Morganite",
    color: "#f2b8a8",
    lab: false,
    aliases: ["peach", "pink", "blush"],
  },
  {
    id: "aquamarine",
    label: "Aquamarine",
    color: "#7cc4d8",
    lab: false,
    aliases: ["sea blue", "light blue", "march birthstone"],
  },
  {
    id: "tanzanite",
    label: "Tanzanite",
    color: "#4b3fa6",
    lab: false,
    aliases: ["violet", "purple blue", "december birthstone"],
  },
  {
    id: "amethyst",
    label: "Amethyst",
    color: "#8d4fb8",
    lab: false,
    aliases: ["purple", "february birthstone"],
  },
  {
    id: "yellow-sapphire",
    label: "Yellow Sapphire",
    color: "#f0c43a",
    lab: true,
    aliases: ["yellow", "pukhraj", "canary"],
  },
];
export const gemById = Object.fromEntries(gems.map((g) => [g.id, g])) as Record<
  string,
  Gem
>;

export type Category = {
  id: CategoryId;
  label: string;
  singular: string;
  blurb: string;
  styles: string[];
  synonyms: string[];
  /** Grams of metal in 14KT for a typical piece. */
  grams: number;
  labour: number;
};

export const categories: Category[] = [
  {
    id: "engagement-rings",
    label: "Engagement Rings",
    singular: "Engagement Ring",
    blurb: "Centre stones chosen one by one, set by hand in our workshop.",
    styles: [
      "Solitaire",
      "Halo",
      "Hidden Halo",
      "Three-Stone",
      "Pavé",
      "Cathedral",
      "Bezel",
      "Toi et Moi",
      "Vintage Milgrain",
    ],
    synonyms: [
      "engagement",
      "proposal",
      "propose",
      "solitaire",
      "bridal",
      "promise ring",
      "ring",
    ],
    grams: 3.6,
    labour: 380,
  },
  {
    id: "wedding-bands",
    label: "Wedding Bands",
    singular: "Wedding Band",
    blurb: "Eternity, half-eternity and plain bands made to sit perfectly.",
    styles: [
      "Eternity Band",
      "Half Eternity Band",
      "Channel Band",
      "Curved Band",
      "Comfort Band",
      "Scalloped Band",
    ],
    synonyms: [
      "wedding",
      "band",
      "eternity",
      "anniversary",
      "stackable",
      "ring",
    ],
    grams: 3.2,
    labour: 240,
  },
  {
    id: "rings",
    label: "Coloured Diamond Rings",
    singular: "Ring",
    blurb:
      "Pink, yellow and blue lab-grown diamonds: halo, cluster and side-stone rings, and rows of colour.",
    styles: [
      "Cocktail Ring",
      "Stacking Ring",
      "Signet Ring",
      "Cluster Ring",
      "Open Ring",
      "Crossover Ring",
    ],
    synonyms: ["ring", "cocktail", "stack", "stacking", "signet", "statement"],
    grams: 3.4,
    labour: 220,
  },
  {
    id: "earrings",
    label: "Earrings",
    singular: "Earrings",
    blurb: "Studs, huggies and drops that catch the light from every angle.",
    styles: [
      "Studs",
      "Halo Studs",
      "Huggie Hoops",
      "Drop Earrings",
      "Climbers",
      "Hoops",
      "Chandelier Earrings",
    ],
    synonyms: [
      "earring",
      "earrings",
      "studs",
      "stud",
      "hoops",
      "hoop",
      "huggies",
      "drops",
      "jhumka",
      "tops",
    ],
    grams: 2.8,
    labour: 220,
  },
  {
    id: "necklaces",
    label: "Necklaces & Pendants",
    singular: "Necklace",
    blurb: "Solitaire pendants, tennis necklaces and lariats on fine chains.",
    styles: [
      "Pendant",
      "Solitaire Pendant",
      "Halo Pendant",
      "Tennis Necklace",
      "Lariat",
      "Station Necklace",
      "Bar Necklace",
    ],
    synonyms: [
      "necklace",
      "pendant",
      "chain",
      "locket",
      "choker",
      "tennis necklace",
      "haar",
      "mangalsutra",
    ],
    grams: 4.2,
    labour: 260,
  },
  {
    id: "bracelets",
    label: "Bracelets",
    singular: "Bracelet",
    blurb: "Tennis bracelets, bangles and cuffs with a secure, hidden clasp.",
    styles: [
      "Tennis Bracelet",
      "Bangle",
      "Cuff",
      "Chain Bracelet",
      "Station Bracelet",
    ],
    synonyms: ["bracelet", "bangle", "kada", "cuff", "tennis", "wrist"],
    grams: 7.5,
    labour: 300,
  },
];
export const categoryById = Object.fromEntries(
  categories.map((c) => [c.id, c]),
) as Record<CategoryId, Category>;

/** Eight signature collections, each with its own story (used for SEO and search). */
export const collections: {
  name: string;
  meaning: string;
  story: string;
  motifs: string[];
  mood: string[];
}[] = [
  {
    name: "Aurora",
    meaning: "the first light of dawn, and our signature solitaires",
    story:
      "Aurora is where Aurevane began: a single, exceptional diamond raised on a fine band, so that nothing stands between the stone and the light. Solitaires and trilogy rings, in lab-grown or natural diamonds.",
    motifs: ["dawn", "sunrise", "solitaire", "classic", "signature"],
    mood: ["signature", "classic"],
  },
  {
    name: "Luna",
    meaning: "the moon and the halo of light around it",
    story:
      "Luna frames a centre diamond in a halo of smaller stones, the way the moon gathers light around it on a clear night. Halo pendants and studs with a soft, luminous presence.",
    motifs: ["moon", "halo", "glow", "romantic"],
    mood: ["romantic", "celestial"],
  },
  {
    name: "Stella",
    meaning: "Latin for star: everyday diamonds",
    story:
      "Stella is our everyday light: diamond studs, drops, hoops and pendants made to be worn from morning to midnight, chosen for brilliance and set close to the skin.",
    motifs: ["star", "everyday", "sparkle", "studs", "minimal"],
    mood: ["everyday", "minimal"],
  },
  {
    name: "Riviera",
    meaning: "an unbroken line of diamonds, like a coastline at night",
    story:
      "Riviera is the art of the line: tennis bracelets, line bracelets and bangles set with matched diamonds, each one set by hand so the row flows without a break.",
    motifs: ["tennis", "line", "riviera", "bracelet", "coast"],
    mood: ["classic", "glamour"],
  },
  {
    name: "Heirloom",
    meaning: "pieces made to be handed down",
    story:
      "Heirloom draws on the jewellery our grandfathers made: milgrain edges, vintage halos, cathedral settings, chandelier earrings and statement necklaces, made to be worn at the great occasions and handed down after them.",
    motifs: ["vintage", "heritage", "art deco", "statement", "bridal"],
    mood: ["vintage", "heritage"],
  },
  {
    name: "Eternity",
    meaning: "endless, unbroken: our wedding bands",
    story:
      "Eternity holds our wedding bands: classic and comfort-fit bands, pavé and eternity bands, made to sit beside an engagement ring and to be worn every day for the rest of a life.",
    motifs: ["wedding", "eternity", "band", "forever", "vow"],
    mood: ["bridal", "classic"],
  },
  {
    name: "Camellia",
    meaning: "the winter rose, for floral and romantic pieces",
    story:
      "Camellia is our garden: flowers, hearts and petals traced in diamonds, light and romantic, for gifts and for the pleasure of wearing something beautiful.",
    motifs: ["flower", "floral", "heart", "petal", "romantic"],
    mood: ["floral", "romantic"],
  },
  {
    name: "Celeste",
    meaning: "the colours of the sky: our coloured diamonds",
    story:
      "Celeste brings colour into the house: lab-grown pink, yellow and blue diamonds, set alone or with white diamonds, in rings, studs, hoops, pendants and tennis bracelets. Each piece comes in all three colours.",
    motifs: [
      "colour",
      "pink diamond",
      "yellow diamond",
      "blue diamond",
      "fancy colour",
    ],
    mood: ["bold", "colour"],
  },
];

export type StoneColour = "pink" | "yellow" | "blue";

/** One carat weight (and, for coloured pieces, one stone colour) of a design. */
export type Variant = {
  colour?: StoneColour;
  carat: number;
  prices: Partial<Record<MetalId, number>>;
};

/** Which studio render set shows a product, and its file-name stem. */
export type ProductRender = {
  set: "rings" | "pieces";
  kind: string;
  /** Shape token in the file name (a ShapeId, or "mixed"). */
  file: string;
};

export type Product = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  designId: string;
  collection: string;
  collectionSlug: string;
  collectionMeaning: string;
  category: CategoryId;
  style: string;
  /** Primary shape (shown in the render). */
  shape: ShapeId;
  /** Shapes this design can be made in. */
  shapes: ShapeId[];
  shapeKnown: boolean;
  stoneType: StoneTypeId;
  gem: string;
  /** Carat weight of the default variant. */
  carat: number;
  /** Every carat weight (and stone colour) on offer, with its prices. */
  variants: Variant[];
  /** Stone colours on offer, for fancy-colour pieces. */
  colours?: StoneColour[];
  metals: MetalId[];
  defaultMetal: MetalId;
  /** Prices of the default variant. */
  prices: Partial<Record<MetalId, number>>;
  fromPrice: number;
  /** Studio render of the default variant in the default metal. */
  image: string;
  alt: string;
  render: ProductRender;
  description: string;
  details: { label: string; value: string }[];
  tags: string[];
  mood: string[];
  bestseller: boolean;
  isNew: boolean;
  readyToShip: boolean;
  leadDays: number;
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** The metals every piece is offered in: 10, 14 and 18KT gold, platinum and silver. */
const OFFERED: MetalId[] = [
  "10k-yellow",
  "10k-rose",
  "10k-white",
  "14k-yellow",
  "14k-rose",
  "14k-white",
  "18k-yellow",
  "18k-rose",
  "18k-white",
  "platinum",
  "silver",
];

const round10 = (n: number) => Math.round(n / 10) * 10;

/**
 * The gold step of a design: what moving up one band of gold purity adds to
 * its price (10KT to 14KT is 41.7% to 58.5% gold, 14KT to 18KT is 58.5% to
 * 75%, so the two steps are about the same). One step per design, the median
 * over its carat weights, so prices rise smoothly with carat weight; never
 * less than 8% of the typical 14KT price.
 */
export function goldStep(list: { p10: number; p14: number }[]) {
  const steps = list
    .map((v) => v.p14 - v.p10)
    .filter((d) => d > 0)
    .sort((a, b) => a - b);
  const p14s = list.map((v) => v.p14).sort((a, b) => a - b);
  const median = (xs: number[]) =>
    xs.length ? xs[Math.floor((xs.length - 1) / 2)] : 0;
  return Math.max(median(steps), median(p14s) * 0.08);
}

/**
 * Prices for every metal from the 10KT and 14KT prices and the design's gold step.
 *
 * - 10KT and 14KT are the launch prices as listed (to the nearest US$10).
 * - 18KT is the 14KT price plus one gold step.
 * - 950 platinum is about 5% above 18KT (a heavier, harder metal to work).
 * - 925 silver takes two gold steps (most of the gold value) off the 10KT
 *   price, and never falls below 60% of it, because the stones, setting and
 *   handwork stay the same.
 *
 * The 18KT, platinum and silver prices are estimates for the directors to confirm.
 */
export function pricesFrom(rawP10: number, rawP14: number, step: number) {
  // Shown to the nearest US$10, as everywhere on the site.
  const p10 = round10(rawP10);
  const p14 = round10(rawP14);
  const p18 = round10(p14 + step);
  const silver = Math.max(round10(p10 - 2 * step), round10(p10 * 0.6));
  const prices: Partial<Record<MetalId, number>> = {};
  for (const m of OFFERED) {
    const k = metalById[m].karat;
    prices[m] =
      k === 10
        ? p10
        : k === 14
          ? p14
          : k === 18
            ? p18
            : m === "platinum"
              ? round10(p18 * 1.05)
              : silver;
  }
  return prices;
}

const COLOUR_LABEL: Record<StoneColour, string> = {
  pink: "Pink",
  yellow: "Yellow",
  blue: "Blue",
};
export const colourLabel = (c: StoneColour) => COLOUR_LABEL[c];
export const colourGem = (c: StoneColour) => `${c}-diamond`;

/** One line on how each piece is made, by render kind. */
const CRAFT: Record<string, string> = {
  solitaire:
    "A single diamond is raised in fine claws above a slim band, so the light reaches it from every side.",
  "pave-eng":
    "The centre diamond sits above a band set halfway round with pavé diamonds.",
  "three-stone":
    "A centre diamond between two matched side stones: past, present and future.",
  "trillion-side":
    "The centre stone is flanked by two triangular trillion diamonds that lengthen the hand.",
  eternity:
    "Matched diamonds are set all the way round the band, each one by hand.",
  "five-stone":
    "Five matched diamonds in a shared-claw row across the top of the band.",
  "seven-stone":
    "Seven matched diamonds in a shared-claw row across the top of the band.",
  "five-stone-colour":
    "Five coloured diamonds in a row, each held in fine claws.",
  "seven-stone-colour":
    "Seven coloured diamonds in a row, each held in fine claws.",
  studs: "Four-claw studs that hold the diamond high, with secure screw backs.",
  "halo-studs": "Each stud frames its diamond in a halo of smaller stones.",
  "cluster-studs": "Small diamonds gathered into a flower-like cluster.",
  illusion:
    "A bright setting that makes each stud look larger than its weight.",
  "hoop-inout":
    "Diamonds set inside and outside the hoop, so they show from the front and the side.",
  "hoop-inout-colour":
    "Coloured and white diamonds alternate around the hoop, inside and out.",
  "hoop-out": "A close-fitting huggie hoop with a row of diamonds.",
  "three-stone-huggie":
    "A small huggie hoop set with three graduated diamonds.",
  drop: "A fancy-cut drop hangs below a round diamond stud.",
  "drop-colour": "A coloured diamond drop in a halo, hung below a halo stud.",
  "pendant-solitaire":
    "A single diamond on a fine chain, adjustable at 16 and 18 inches.",
  "pendant-halo":
    "The diamond is framed by a halo of smaller stones, on a fine chain.",
  cross: "A cross traced in diamonds, on a fine chain.",
  "heart-outline": "An open heart traced in diamonds, on a fine chain.",
  "circle-colour": "A circle of coloured diamonds, on a fine chain.",
  "tennis-necklace":
    "A continuous line of matched diamonds, hand-set link by link.",
  graduated: "Diamonds graduate in size towards the centre of the necklace.",
  station: "Diamonds set at intervals along a fine chain.",
  tennis:
    "A line of matched diamonds, each in its own link, with a secure box clasp.",
  bangle: "A flexible bangle set with diamonds, which opens to slip on.",
};

/** Collection names and the render kinds that belong to them. */
const COLLECTION_OF: Record<string, string> = {
  solitaire: "Aurora",
  "pave-eng": "Aurora",
  "three-stone": "Aurora",
  "trillion-side": "Aurora",
  eternity: "Eternity",
  "five-stone": "Eternity",
  "seven-stone": "Eternity",
  studs: "Stella",
  "pendant-solitaire": "Stella",
  "hoop-inout": "Stella",
  "hoop-out": "Stella",
  "three-stone-huggie": "Stella",
  "pendant-halo": "Luna",
  "halo-studs": "Luna",
  tennis: "Riviera",
  bangle: "Riviera",
  "tennis-necklace": "Riviera",
  station: "Riviera",
  graduated: "Heirloom",
  illusion: "Heirloom",
  drop: "Heirloom",
  cross: "Camellia",
  "heart-outline": "Camellia",
  "cluster-studs": "Camellia",
};

/** Bestsellers and new pieces, by design name. */
const BESTSELLERS = new Set([
  "Solitaire Ring",
  "Round Studs",
  "Tennis Bracelet",
  "Round Eternity Band",
  "Oval Halo Ring with Pear Sides",
  "Tennis Necklace",
  "Fancy-Cut Solitaire Ring",
  "Inside-Out Hoops",
]);
const NEW_IN = new Set([
  "Oval Double-Halo Ring",
  "Pear Chevron Ring",
  "Alternating Hoops",
  "Circle Pendant",
  "Mixed-Shape Tennis Bracelet",
  "Emerald-Cut Ring with Trillion Side Stones",
]);
const READY = new Set([
  "Round Studs",
  "Solitaire Pendant",
  "Tennis Bracelet",
  "Huggie Hoops",
]);

const ctw = (n: number) => `${n % 1 === 0 ? n.toFixed(0) : String(n)} ct`;

function buildCatalog(): Product[] {
  const usedNames = new Set<string>();
  return designs.map((d, i) => {
    const col =
      collections.find(
        (c) =>
          c.name ===
          (d.colours ? "Celeste" : (COLLECTION_OF[d.kind] ?? "Stella")),
      ) ?? collections[0];
    const cat = categoryById[d.category];
    let name = d.name.includes(col.name) ? d.name : `${col.name} ${d.name}`;
    if (usedNames.has(name)) name = `${col.name} Grand ${d.name}`;
    usedNames.add(name);

    const shape: ShapeId = (
      d.shapes[0] === "mixed" ? "round" : d.shapes[0]
    ) as ShapeId;
    const shapeKnown = d.shapes[0] !== "mixed";
    const step = goldStep(d.variants);
    const variants: Variant[] = d.variants.map((v) => ({
      colour: v.colour,
      carat: v.carat,
      prices: pricesFrom(v.p10, v.p14, step),
    }));
    const first = variants[0];
    const fromPrice = Math.min(
      ...variants.flatMap((v) => Object.values(v.prices) as number[]),
    );
    const colours = d.colours;
    const gem = colours ? colourGem(colours[0]) : "diamond";
    const render: ProductRender = {
      set: d.art,
      kind: d.kind,
      file: d.shapes[0],
    };
    const defaultMetal: MetalId = "14k-white";
    const carats = Array.from(new Set(variants.map((v) => v.carat))).sort(
      (a, b) => a - b,
    );
    const caratText =
      carats.length > 1
        ? `${ctw(carats[0])} to ${ctw(carats[carats.length - 1])}`
        : ctw(carats[0]);
    const shapeNames = d.shapes
      .filter((s) => s !== "mixed")
      .map((s) => shapeLabel(s as ShapeId).toLowerCase());
    const stoneWords = colours
      ? `Lab-grown ${colours
          .map((c) => c)
          .join(", ")
          .replace(/, ([^,]*)$/, " or $1")} diamonds`
      : "Lab-grown diamonds";

    const description =
      `${name} is part of our ${col.name} collection, named for ${col.meaning}. ${CRAFT[d.kind] ?? ""} ${stoneWords}${
        d.shapes[0] === "mixed"
          ? " in mixed shapes"
          : shapeNames.length
            ? ` (${shapeNames.join(", ")} cut)`
            : ""
      }, ${caratText} total weight, are hand-set in our workshop, then polished and inspected by hand. Made to order in 10KT, 14KT or 18KT yellow, rose or white gold, 950 platinum or 925 sterling silver, with a complimentary certificate.`
        .replace(/\s+/g, " ")
        .trim();

    const details = [
      { label: "Collection", value: col.name },
      {
        label: "Stone",
        value: colours
          ? `Lab-grown fancy-colour diamonds (${colours.map(colourLabel).join(", ")})`
          : "Lab-grown diamonds",
      },
      {
        label: "Shape",
        value:
          d.shapes[0] === "mixed"
            ? "Mixed shapes"
            : d.shapes.map((s) => shapeLabel(s as ShapeId)).join(", "),
      },
      { label: "Total carat weight", value: caratText },
      {
        label: "Colour / clarity",
        value: colours ? "Fancy colour / VVS–VS" : "D–G / VVS–VS",
      },
      {
        label: "Certification",
        value: certificationFor("lab-diamond", first.carat).label,
      },
      ...(d.category === "necklaces"
        ? [{ label: "Chain", value: '16" or 18", adjustable' }]
        : d.category === "bracelets"
          ? [{ label: "Length", value: '7", other lengths on request' }]
          : []),
    ];

    const tags = [
      cat.label,
      cat.singular,
      d.name,
      d.kind.replace(/-/g, " "),
      "diamond",
      "lab grown lab created",
      ...shapeNames,
      ...(colours
        ? colours.flatMap((c) => [
            `${c} diamond`,
            c,
            "fancy colour",
            "coloured",
          ])
        : ["white diamond"]),
      ...cat.synonyms,
      ...col.motifs,
      ...col.mood,
    ];

    return {
      id: String(i + 1),
      sku: `AV-${String(i + 1).padStart(4, "0")}`,
      slug: slugify(name),
      name,
      designId: slugify(name),
      collection: col.name,
      collectionSlug: slugify(col.name),
      collectionMeaning: col.meaning,
      category: d.category,
      style: d.name,
      shape,
      shapes: d.shapes.filter((s) => s !== "mixed") as ShapeId[],
      shapeKnown,
      stoneType: "lab-diamond",
      gem,
      carat: first.carat,
      variants,
      colours,
      metals: OFFERED,
      defaultMetal,
      prices: first.prices,
      fromPrice,
      image: renderSrc(render, defaultMetal, undefined, first.colour),
      alt: `${name} in 14KT white gold, ${caratText}`,
      render,
      description,
      details,
      tags,
      mood: col.mood,
      bestseller: BESTSELLERS.has(d.name),
      isNew: NEW_IN.has(d.name),
      readyToShip: READY.has(d.name),
      leadDays: 10 + ((i * 7) % 9),
    } satisfies Product;
  });
}

export const products: Product[] = buildCatalog();

/** The variant of a product with this carat weight and stone colour (or the first). */
export function variantFor(p: Product, carat?: number, colour?: StoneColour) {
  return (
    p.variants.find(
      (v) =>
        (carat === undefined || v.carat === carat) &&
        (colour === undefined || v.colour === colour),
    ) ??
    p.variants.find((v) => colour === undefined || v.colour === colour) ??
    p.variants[0]
  );
}

/** Price of a product in a metal, carat weight and stone colour. */
export function priceFor(
  p: Product,
  metal: MetalId,
  carat?: number,
  colour?: StoneColour,
) {
  return variantFor(p, carat, colour).prices[metal] ?? p.fromPrice;
}
export const productBySlug = new Map(products.map((p) => [p.slug, p]));

/**
 * One listing per design: the lab-grown version unless the shopper asked for
 * natural stones. The other origin is offered on the product page.
 */
export function onePerDesign(list: Product[], preferNatural = false) {
  const seen = new Map<string, Product>();
  for (const p of list) {
    const cur = seen.get(p.designId);
    const natural = p.stoneType.startsWith("natural");
    if (!cur) seen.set(p.designId, p);
    else if (
      natural === preferNatural &&
      cur.stoneType.startsWith("natural") !== preferNatural
    )
      seen.set(p.designId, p);
  }
  return list.filter((p) => seen.get(p.designId) === p);
}

export const collectionList = collections.map((c) => ({
  ...c,
  slug: slugify(c.name),
  products: onePerDesign(products.filter((p) => p.collection === c.name)),
}));

export function shapeLabel(id: ShapeId) {
  return shapes.find((s) => s.id === id)?.label ?? id;
}
export function stoneLabel(id: StoneTypeId) {
  return stoneTypes.find((s) => s.id === id)?.label ?? id;
}
