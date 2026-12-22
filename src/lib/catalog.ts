import { asset } from "./asset";
import { certificationFor } from "./certification";
import { type DesignPhoto, designPhotos } from "./photos";

/**
 * Demo catalogue: about 60 curated designs, each in lab-grown and (where it
 * exists) natural stones, built on photography and studio renders.
 * Everything here is generated deterministically, so the same build always
 * produces the same products, names and prices. Replace with real inventory
 * (or a commerce backend) when ready.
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

export type RenderStyle =
  | "solitaire"
  | "halo"
  | "hidden-halo"
  | "three-stone"
  | "pave-eng"
  | "plain"
  | "pave"
  | "eternity";

/** The centre-stone shapes we offer when a ring is personalised. */
export const ATELIER_SHAPES: ShapeId[] = [
  "round",
  "oval",
  "cushion",
  "emerald",
  "pear",
  "radiant",
];

export function renderFor(
  category: CategoryId,
  style: string,
  gem: string,
  shape: ShapeId,
): { style: RenderStyle; shape: ShapeId } | undefined {
  if (gem !== "diamond") return undefined;
  const st = style.toLowerCase();
  if (category === "engagement-rings") {
    if (st.includes("bridal")) return undefined;
    const r: RenderStyle = st.includes("hidden")
      ? "hidden-halo"
      : st.includes("halo")
        ? "halo"
        : st.includes("three")
          ? "three-stone"
          : st.includes("pav") ||
              st.includes("cluster") ||
              st.includes("vintage")
            ? "pave-eng"
            : st.includes("baguette")
              ? "three-stone"
              : "solitaire";
    return { style: r, shape };
  }
  if (category === "wedding-bands") {
    if (st.includes("stack") || st.includes("two-tone")) return undefined;
    const r: RenderStyle = st.includes("eternity")
      ? "eternity"
      : st.includes("pav") || st.includes("diamond")
        ? "pave"
        : "plain";
    return { style: r, shape: "round" };
  }
  return undefined;
}

/** Path of a studio render for a style, shape and metal. */
export function renderSrc(
  r: { style: RenderStyle; shape: ShapeId },
  metal: MetalId,
) {
  const family = metal.endsWith("rose")
    ? "rose"
    : metal.endsWith("yellow")
      ? "yellow"
      : metal.endsWith("black")
        ? "black"
        : metal === "platinum"
          ? "platinum"
          : "white";
  const shape = ["plain", "pave", "eternity"].includes(r.style)
    ? "round"
    : r.shape;
  return asset(`/rings/${r.style}-${family}-${shape}.webp`);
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
    label: "Fashion Rings",
    singular: "Ring",
    blurb: "Cocktail, stacking and signet rings for every day and every party.",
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
      "Luna frames a centre diamond in a halo of smaller stones, the way the moon gathers light around it on a clear night. Halo and hidden-halo rings and pendants with a soft, luminous presence.",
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
    meaning: "the colours of the sky: our coloured gemstones",
    story:
      "Celeste brings colour into the house: emeralds, sapphires, rubies and aquamarines, natural or lab-grown, each identified and graded by a gemologist and set with diamonds in gold.",
    motifs: ["gemstone", "colour", "emerald", "sapphire", "ruby"],
    mood: ["bold", "colour"],
  },
];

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
  /** Primary shape (shown in the photo when known). */
  shape: ShapeId;
  /** Shapes this design can be made in. */
  shapes: ShapeId[];
  shapeKnown: boolean;
  stoneType: StoneTypeId;
  gem: string;
  carat: number;
  metals: MetalId[];
  defaultMetal: MetalId;
  /** Metal colour shown in the photo, when the photo's description names it. */
  shownMetal?: MetalFamily;
  prices: Partial<Record<MetalId, number>>;
  fromPrice: number;
  photo: number;
  alt: string;
  /**
   * For engagement rings and wedding bands: the studio render set (style and
   * shape) used instead of the photograph, so every ring sits on the same
   * background and changes colour with the chosen metal.
   */
  render?: { style: RenderStyle; shape: ShapeId };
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

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Indicative USD per carat of finished stones (centre and accents). */
const PER_CARAT: Record<StoneTypeId, number> = {
  "lab-diamond": 620,
  "natural-diamond": 5200,
  "lab-gemstone": 240,
  "natural-gemstone": 1150,
};

const ALL_GOLD: MetalId[] = metals.filter((m) => m.karat).map((m) => m.id);
const roundPrice = (n: number) =>
  n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50;

const NOUN =
  /(Ring|Rings|Band|Bands|Set|Earrings|Studs|Hoops|Drops|Necklace|Pendant|Collar|Chain|Pendants|Bracelet|Bangle)$/;

const caratFor = (cat: CategoryId, style: string, r: number) => {
  const s = style.toLowerCase();
  const range: [number, number] =
    cat === "engagement-rings"
      ? s.includes("statement")
        ? [2.0, 3.5]
        : [0.9, 2.2]
      : cat === "wedding-bands"
        ? [0.25, 1.5]
        : cat === "rings"
          ? [0.6, 2.5]
          : cat === "earrings"
            ? s.includes("statement") || s.includes("chandelier")
              ? [1.5, 3.5]
              : [0.4, 1.6]
            : cat === "necklaces"
              ? s.includes("set") ||
                s.includes("collar") ||
                s.includes("statement") ||
                s.includes("heritage")
                ? [3.0, 9.0]
                : s.includes("chain")
                  ? [0.1, 0.3]
                  : [0.3, 1.5]
              : s.includes("tennis") || s.includes("line")
                ? [2.0, 6.0]
                : [0.5, 2.5];
  return Math.round((range[0] + r * (range[1] - range[0])) * 20) / 20;
};

/**
 * The launch edit: about 60 hero designs (the panel asked for fewer, better
 * pieces). Each entry takes the next photo with that style.
 */
const CURATED: Record<CategoryId, string[]> = {
  "engagement-rings": [
    "Solitaire",
    "Halo",
    "Three-Stone",
    "Hidden Halo",
    "Solitaire",
    "Pavé",
    "Vintage Halo",
    "Solitaire",
    "Cathedral",
    "Solitaire",
    "Baguette",
    "Statement Solitaire",
    "Solitaire",
    "Halo",
  ],
  "wedding-bands": [
    "Classic Band",
    "Eternity Band",
    "Pavé Band",
    "Half Eternity Band",
    "Comfort Band",
    "Diamond Band",
    "Two-Tone Band",
    "Diamond Bands",
  ],
  rings: [
    "Emerald Halo Ring",
    "Sapphire Halo Ring",
    "Ruby Cocktail Ring",
    "Emerald Solitaire Ring",
    "Sapphire Three-Stone Ring",
    "Aquamarine Halo Ring",
    "Yellow Sapphire Ring",
    "Diamond Cocktail Ring",
  ],
  earrings: [
    "Diamond Studs",
    "Halo Studs",
    "Diamond Drops",
    "Diamond Hoops",
    "Teardrop Earrings",
    "Floral Studs",
    "Huggie Hoops",
    "Sapphire Drops",
    "Chandelier Earrings",
    "Heart Studs",
  ],
  necklaces: [
    "Solitaire Pendant",
    "Halo Pendant",
    "Diamond Collar",
    "Emerald Pendant Necklace",
    "Statement Necklace",
    "Flower Pendant",
    "Sapphire Set",
    "Ruby Pendant",
    "Heritage Necklace",
    "Layered Pendants",
  ],
  bracelets: [
    "Tennis Bracelet",
    "Diamond Bangle",
    "Sapphire Tennis Bracelet",
    "Line Bracelet",
    "Tennis Bracelet",
    "Station Bracelet",
    "Statement Bracelet",
    "Heart Bracelet",
    "Diamond Bracelet",
    "Gold Diamond Bracelet",
  ],
};

function collectionFor(d: DesignPhoto) {
  const st = d.style.toLowerCase();
  const name =
    d.gem !== "diamond"
      ? "Celeste"
      : d.category === "wedding-bands" || st.includes("bridal")
        ? "Eternity"
        : /tennis|line|station|bangle|bracelet/.test(st)
          ? "Riviera"
          : /vintage|cathedral|baguette|heritage|chandelier|collar|statement|cluster|cocktail/.test(
                st,
              )
            ? "Heirloom"
            : /floral|flower|heart|rose/.test(st)
              ? "Camellia"
              : st.includes("halo")
                ? "Luna"
                : d.category === "engagement-rings" ||
                    /solitaire|three|pav/.test(st)
                  ? "Aurora"
                  : "Stella";
  return collections.find((c) => c.name === name) ?? collections[0];
}

/** Short, clear form names: "Solitaire", "Tennis Bracelet", "Studs". */
function formName(d: DesignPhoto, cat: Category) {
  let f =
    d.category === "wedding-bands"
      ? d.style
      : d.style
          .replace(/^(Diamond|Gold Diamond|Gold) /, "")
          .replace(/^Diamond$/, cat.singular);
  if (d.category === "engagement-rings" && f === "Pavé") f = "Pavé Solitaire";
  if (d.category === "engagement-rings" && f === "Baguette")
    f = "Baguette Trilogy";
  if (f === "Three-Stone") f = "Trilogy";
  if (!NOUN.test(f) && d.category !== "engagement-rings")
    f = `${f} ${cat.singular}`;
  return f;
}

const SOLITAIRE_SHAPES: ShapeId[] = [
  "round",
  "oval",
  "cushion",
  "radiant",
  "pear",
];

function buildCatalog(): Product[] {
  const rand = mulberry32(2026);
  const pool = new Map<CategoryId, DesignPhoto[]>();
  for (const d of designPhotos)
    pool.set(d.category, [...(pool.get(d.category) ?? []), d]);
  const picked: DesignPhoto[] = [];
  for (const c of categories) {
    const left = [...(pool.get(c.id) ?? [])];
    for (const style of CURATED[c.id]) {
      const i = left.findIndex((d) => d.style === style);
      if (i >= 0) picked.push(...left.splice(i, 1));
    }
  }
  // Interleave categories so the default grid feels varied.
  const byCat = new Map<CategoryId, DesignPhoto[]>();
  for (const d of picked)
    byCat.set(d.category, [...(byCat.get(d.category) ?? []), d]);
  const order: DesignPhoto[] = [];
  while (order.length < picked.length) {
    for (const c of categories) {
      const next = byCat.get(c.id)?.shift();
      if (next) order.push(next);
    }
  }

  const usedNames = new Set<string>();
  let solitaireShape = 0;
  const designs = order.map((d0, i) => {
    let d = d0;
    // Unknown solitaire shapes get a distinct classic shape each.
    if (
      d.category === "engagement-rings" &&
      !d.shape &&
      /solitaire/i.test(d.style)
    ) {
      d = {
        ...d,
        shape: SOLITAIRE_SHAPES[solitaireShape++ % SOLITAIRE_SHAPES.length],
      };
    }
    const col = collectionFor(d);
    const cat = categoryById[d.category];
    const form = formName(d, cat);
    const shapeWord =
      d.shape && d.category === "engagement-rings"
        ? `${d.shape[0].toUpperCase()}${d.shape.slice(1)} `
        : "";
    // "Eternity Eternity Band" reads as "Eternity Band".
    let name = form.startsWith(col.name) ? form : `${col.name} ${form}`;
    if (usedNames.has(name)) name = `${col.name} ${shapeWord}${form}`;
    if (usedNames.has(name)) name = `${col.name} Grand ${form}`;
    if (usedNames.has(name)) name = `${col.name} Petite ${form}`;
    usedNames.add(name);
    return { d, col, cat, name, idx: i };
  });

  const products: Product[] = [];
  const pushListing = (x: (typeof designs)[number], natural: boolean) => {
    const { d, col, cat, name } = x;
    const gem = gemById[d.gem] ?? gemById.diamond;
    const isDiamond = gem.id === "diamond";
    const stoneType: StoneTypeId = isDiamond
      ? natural
        ? "natural-diamond"
        : "lab-diamond"
      : natural || !gem.lab
        ? "natural-gemstone"
        : "lab-gemstone";
    const n = products.length + 1;
    const carat = caratFor(d.category, d.style, rand());
    const shapeKnown = Boolean(d.shape);
    const shape: ShapeId = d.shape ?? "round";
    const shapesAvail: ShapeId[] =
      d.category === "engagement-rings" && !d.style.includes("Baguette")
        ? Array.from(new Set([shape, ...ATELIER_SHAPES]))
        : [shape];

    let available: MetalId[] = [...ALL_GOLD, "platinum"];
    if (
      ["rings", "earrings", "necklaces"].includes(d.category) &&
      stoneType !== "natural-diamond" &&
      carat < 3
    ) {
      available = ["silver", ...available];
    }
    if (d.category === "bracelets" || carat > 4)
      available = available.filter(
        (m) => m !== "platinum" || d.category !== "bracelets",
      );

    const shown = d.metal;
    const defaultMetal: MetalId =
      shown === "yellow"
        ? "14k-yellow"
        : shown === "rose"
          ? "14k-rose"
          : "14k-white";
    // Natural centre stones rise faster than carat weight (1.5 ct around
    // US$9,500 for the stone alone); accent diamonds are priced per carat.
    const centre =
      stoneType === "natural-diamond" &&
      (d.category === "engagement-rings" || d.category === "rings");
    const stoneValue =
      (centre
        ? carat ** 1.5
        : stoneType === "natural-diamond"
          ? carat * 0.55
          : carat) *
      PER_CARAT[stoneType] *
      (isDiamond
        ? 1
        : gem.id === "emerald" ||
            gem.id === "ruby" ||
            gem.id === "blue-sapphire"
          ? 1.1
          : 0.7);
    const grams = cat.grams * (carat > 4 && d.category === "necklaces" ? 3 : 1);
    const prices: Partial<Record<MetalId, number>> = {};
    for (const m of available) {
      const metal = metalById[m];
      const silver = m === "silver";
      prices[m] = roundPrice(
        cat.labour * (silver ? 0.55 : 1) +
          grams * metal.rate * (m === "platinum" ? 1.35 : 1) +
          stoneValue * (silver ? 0.85 : 1),
      );
    }
    const fromPrice = Math.min(
      ...Object.values(prices).map((p) => p ?? Infinity),
    );
    const origin = stoneType.startsWith("lab") ? "Lab-grown" : "Natural";
    const gemWord = isDiamond ? "diamonds" : gem.label.toLowerCase();
    const shapeName = shapes.find((s) => s.id === shape)?.label ?? "";

    const description = `${name} is part of our ${col.name} collection, named for ${col.meaning}. ${origin} ${gemWord}${
      shapeKnown ? ` (${shapeName.toLowerCase()} cut)` : ""
    } totalling about ${carat.toFixed(2)} ct are hand-set in our workshop, then polished and inspected by hand. Made to order in your choice of ${available.length} metals${
      shapesAvail.length > 1
        ? ", and with your choice of centre-stone shape"
        : ""
    }.`;

    const details = [
      { label: "Collection", value: col.name },
      { label: "Style", value: d.style },
      {
        label: "Stone",
        value: `${origin} ${isDiamond ? "diamond" : gem.label.toLowerCase()}`,
      },
      ...(shapeKnown || shapesAvail.length > 1
        ? [
            {
              label: "Shape",
              value:
                shapesAvail.length > 1
                  ? `${shapeKnown ? shapeName : "Round"} (${shapesAvail.length} shapes available)`
                  : shapeName,
            },
          ]
        : []),
      { label: "Total carat weight", value: `approx. ${carat.toFixed(2)} ct` },
      ...(isDiamond
        ? [
            {
              label: "Colour / clarity",
              value: natural ? "G–H / VS2 or better" : "E–F / VS1 or better",
            },
          ]
        : [
            {
              label: "Origin",
              value: natural ? "Natural, treatments disclosed" : "Lab-created",
            },
          ]),
      {
        label: "Certification",
        value: certificationFor(stoneType, carat).label,
      },
      { label: "Approx. metal weight", value: `${grams.toFixed(1)} g in 14KT` },
    ];

    const tags = [
      cat.label,
      cat.singular,
      d.style,
      gem.label,
      ...gem.aliases,
      origin,
      stoneType.startsWith("lab") ? "lab grown lab created" : "natural mined",
      ...(shapeKnown ? [shapeName] : []),
      ...(shown ? [`${shown} gold`] : []),
      ...cat.synonyms,
      ...col.motifs,
      ...col.mood,
      ...d.alt.split(" "),
    ];

    const slug = slugify(
      `${name} ${stoneType.startsWith("lab") ? "lab-grown" : "natural"}`,
    );
    products.push({
      id: String(n),
      sku: `AV-${String(n).padStart(4, "0")}`,
      slug,
      name,
      designId: slugify(name),
      collection: col.name,
      collectionSlug: slugify(col.name),
      collectionMeaning: col.meaning,
      category: d.category,
      style: d.style,
      shape,
      shapes: shapesAvail,
      shapeKnown,
      stoneType,
      gem: gem.id,
      carat,
      metals: available,
      defaultMetal,
      shownMetal: shown,
      prices,
      fromPrice,
      photo: d.id,
      alt: d.alt,
      render: renderFor(d.category, d.style, gem.id, shape),
      description,
      details,
      tags,
      mood: col.mood,
      bestseller: false,
      isNew: false,
      readyToShip: false,
      leadDays: 12 + Math.floor(rand() * 9),
    });
  };

  // Every design in its lab-grown version, and natural where it exists. The
  // two share a design and are shown as one piece with an origin choice.
  for (const x of designs) pushListing(x, false);
  for (const x of designs) {
    const gem = gemById[x.d.gem];
    if (gem && !gem.lab && gem.id !== "diamond") continue;
    pushListing(x, true);
  }

  // Merchandising flags, deterministic.
  products.forEach((p, i) => {
    p.bestseller = i % 9 === 0 || i % 13 === 4;
    p.isNew = i % 11 === 3;
    p.readyToShip = i % 5 === 2;
  });
  return products;
}

export const products: Product[] = buildCatalog();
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

/** Indicative price for a diamond engagement ring built in the ring builder. */
export function builderPrice(
  stoneType: "lab-diamond" | "natural-diamond",
  carat: number,
  metal: MetalId,
) {
  const cat = categoryById["engagement-rings"];
  const m = metalById[metal];
  return roundPrice(
    cat.labour +
      cat.grams * m.rate * (metal === "platinum" ? 1.35 : 1) +
      // Natural diamond prices rise faster than carat weight.
      PER_CARAT[stoneType] *
        (stoneType === "natural-diamond" ? carat ** 1.5 : carat),
  );
}
