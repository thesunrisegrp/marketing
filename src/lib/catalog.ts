import { type DesignPhoto, designPhotos } from "./photos";

/**
 * Demo catalogue: 200 listings built on real photography (see photos.ts).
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
  | "silver"
  | "platinum";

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
  karat?: 10 | 14 | 18;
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

/** 50 original collection names, each with a meaning and a motif used by search. */
export const collections: {
  name: string;
  meaning: string;
  motifs: string[];
  mood: string[];
}[] = [
  {
    name: "Udaya",
    meaning: "Sanskrit for sunrise; our signature line",
    motifs: ["sunrise", "sun", "dawn", "rays"],
    mood: ["signature", "classic"],
  },
  {
    name: "Chandni",
    meaning: "Hindi for moonlight",
    motifs: ["moon", "moonlight", "night", "crescent"],
    mood: ["romantic", "celestial"],
  },
  {
    name: "Sitara",
    meaning: "Urdu for star",
    motifs: ["star", "starburst", "constellation"],
    mood: ["celestial", "playful"],
  },
  {
    name: "Noorvi",
    meaning: "inspired by noor, the Persian word for light",
    motifs: ["light", "glow", "radiance"],
    mood: ["minimal", "everyday"],
  },
  {
    name: "Kesariya",
    meaning: "the colour of saffron at dusk",
    motifs: ["saffron", "warm", "sunset"],
    mood: ["heritage", "bold"],
  },
  {
    name: "Meherbaan",
    meaning: "Urdu for kindness and grace",
    motifs: ["grace", "gentle", "soft"],
    mood: ["romantic", "classic"],
  },
  {
    name: "Saanjh",
    meaning: "Hindi for twilight",
    motifs: ["twilight", "evening", "dusk"],
    mood: ["evening", "glamour"],
  },
  {
    name: "Arunima",
    meaning: "the red glow of the rising sun",
    motifs: ["glow", "dawn", "blush"],
    mood: ["romantic", "signature"],
  },
  {
    name: "Padmini",
    meaning: "of the lotus",
    motifs: ["lotus", "flower", "petal", "floral"],
    mood: ["floral", "heritage"],
  },
  {
    name: "Mogra",
    meaning: "the jasmine flower worn in braids",
    motifs: ["jasmine", "flower", "bloom", "floral"],
    mood: ["floral", "bridal"],
  },
  {
    name: "Gulnaar",
    meaning: "Persian for pomegranate blossom",
    motifs: ["blossom", "flower", "red", "floral"],
    mood: ["floral", "bold"],
  },
  {
    name: "Kamalini",
    meaning: "a pond of lotuses",
    motifs: ["lotus", "water", "petal"],
    mood: ["floral", "calm"],
  },
  {
    name: "Marea",
    meaning: "Italian for tide",
    motifs: ["wave", "sea", "ocean", "tide"],
    mood: ["nature", "modern"],
  },
  {
    name: "Lucenta",
    meaning: "from the Italian luce, light",
    motifs: ["light", "shine", "sparkle"],
    mood: ["minimal", "modern"],
  },
  {
    name: "Stellare",
    meaning: "Italian for starry",
    motifs: ["star", "night sky", "galaxy"],
    mood: ["celestial", "glamour"],
  },
  {
    name: "Fioralba",
    meaning: "Italian for flower of dawn",
    motifs: ["flower", "dawn", "petal", "floral"],
    mood: ["floral", "romantic"],
  },
  {
    name: "Vellora",
    meaning: "a soft, veiled glow",
    motifs: ["veil", "soft", "halo"],
    mood: ["bridal", "romantic"],
  },
  {
    name: "Serenaia",
    meaning: "serenity, after the Italian sereno",
    motifs: ["calm", "clear sky", "peace"],
    mood: ["minimal", "everyday"],
  },
  {
    name: "Aurevia",
    meaning: "golden path",
    motifs: ["gold", "path", "journey"],
    mood: ["classic", "signature"],
  },
  {
    name: "Solvenne",
    meaning: "where the sun returns",
    motifs: ["sun", "return", "warmth"],
    mood: ["classic", "everyday"],
  },
  {
    name: "Mandira",
    meaning: "the carved stone of old temples",
    motifs: ["temple", "heritage", "carving"],
    mood: ["heritage", "bold"],
  },
  {
    name: "Zariya",
    meaning: "Urdu for a means or a path",
    motifs: ["path", "line", "connection"],
    mood: ["minimal", "modern"],
  },
  {
    name: "Rangrez",
    meaning: "the dyer who colours cloth",
    motifs: ["colour", "rainbow", "multi-colour"],
    mood: ["playful", "bold"],
  },
  {
    name: "Jharokha",
    meaning: "the carved palace window",
    motifs: ["window", "arch", "palace", "geometric"],
    mood: ["art deco", "heritage"],
  },
  {
    name: "Mehrab",
    meaning: "the arch of old Mughal doorways",
    motifs: ["arch", "dome", "architecture"],
    mood: ["art deco", "heritage"],
  },
  {
    name: "Taaj",
    meaning: "Persian for crown",
    motifs: ["crown", "royal", "tiara"],
    mood: ["royal", "glamour"],
  },
  {
    name: "Rajkumari",
    meaning: "Hindi for princess",
    motifs: ["princess", "royal", "crown"],
    mood: ["royal", "bridal"],
  },
  {
    name: "Shehzadi",
    meaning: "Persian for princess",
    motifs: ["royal", "palace", "court"],
    mood: ["royal", "glamour"],
  },
  {
    name: "Ambara",
    meaning: "Sanskrit for sky",
    motifs: ["sky", "cloud", "air"],
    mood: ["celestial", "minimal"],
  },
  {
    name: "Nakshatra",
    meaning: "the lunar constellations",
    motifs: ["constellation", "star", "zodiac"],
    mood: ["celestial", "playful"],
  },
  {
    name: "Kiranya",
    meaning: "from kiran, a ray of light",
    motifs: ["ray", "beam", "light"],
    mood: ["modern", "everyday"],
  },
  {
    name: "Ojasvi",
    meaning: "radiant, full of energy",
    motifs: ["energy", "radiant", "bright"],
    mood: ["bold", "modern"],
  },
  {
    name: "Tarangini",
    meaning: "a river of waves",
    motifs: ["river", "wave", "flow"],
    mood: ["nature", "organic"],
  },
  {
    name: "Vanya",
    meaning: "of the forest",
    motifs: ["leaf", "vine", "forest", "nature"],
    mood: ["nature", "organic"],
  },
  {
    name: "Pallavi",
    meaning: "new leaves",
    motifs: ["leaf", "sprout", "branch", "nature"],
    mood: ["nature", "everyday"],
  },
  {
    name: "Mayura",
    meaning: "the peacock",
    motifs: ["peacock", "feather", "bird"],
    mood: ["heritage", "bold"],
  },
  {
    name: "Hansika",
    meaning: "the swan",
    motifs: ["swan", "bird", "grace"],
    mood: ["romantic", "classic"],
  },
  {
    name: "Titli",
    meaning: "Hindi for butterfly",
    motifs: ["butterfly", "wings"],
    mood: ["playful", "nature"],
  },
  {
    name: "Bindiya",
    meaning: "a small sparkling dot",
    motifs: ["dot", "drop", "tiny"],
    mood: ["minimal", "everyday"],
  },
  {
    name: "Ekaa",
    meaning: "the one",
    motifs: ["single", "one", "solitaire"],
    mood: ["minimal", "classic"],
  },
  {
    name: "Saath",
    meaning: "Hindi for together",
    motifs: ["together", "pair", "couple", "two"],
    mood: ["romantic", "bridal"],
  },
  {
    name: "Vachan",
    meaning: "a promise",
    motifs: ["promise", "vow", "forever"],
    mood: ["bridal", "romantic"],
  },
  {
    name: "Anantya",
    meaning: "endless, infinite",
    motifs: ["infinity", "eternal", "forever"],
    mood: ["bridal", "classic"],
  },
  {
    name: "Milan",
    meaning: "a meeting, a union",
    motifs: ["union", "knot", "interlock"],
    mood: ["bridal", "modern"],
  },
  {
    name: "Rivaayat",
    meaning: "Urdu for tradition",
    motifs: ["tradition", "vintage", "milgrain"],
    mood: ["vintage", "heritage"],
  },
  {
    name: "Purani Haveli",
    meaning: "the old family mansion",
    motifs: ["vintage", "antique", "filigree"],
    mood: ["vintage", "heritage"],
  },
  {
    name: "Deco Lumen",
    meaning: "Art Deco lines in light",
    motifs: ["geometric", "deco", "lines", "1920s"],
    mood: ["art deco", "glamour"],
  },
  {
    name: "Kanchana",
    meaning: "Sanskrit for gold",
    motifs: ["gold", "golden", "polished"],
    mood: ["classic", "bold"],
  },
  {
    name: "Himani",
    meaning: "of the snow",
    motifs: ["snow", "ice", "frost", "winter"],
    mood: ["minimal", "glamour"],
  },
  {
    name: "Ira Leela",
    meaning: "the play of the earth",
    motifs: ["earth", "organic", "pebble"],
    mood: ["organic", "modern"],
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
  "natural-diamond": 4300,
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

function buildCatalog(): Product[] {
  const rand = mulberry32(2026);
  // Interleave categories so collections and the default grid feel varied.
  const byCat = new Map<CategoryId, DesignPhoto[]>();
  for (const d of designPhotos)
    byCat.set(d.category, [...(byCat.get(d.category) ?? []), d]);
  const order: DesignPhoto[] = [];
  while (order.length < designPhotos.length) {
    for (const c of categories) {
      const next = byCat.get(c.id)?.shift();
      if (next) order.push(next);
    }
  }

  const usedNames = new Set<string>();
  const designs = order.map((d, i) => {
    const col = collections[i % collections.length];
    const cat = categoryById[d.category];
    let name = `${col.name} ${d.style}`;
    if (!NOUN.test(name)) name = `${name} ${cat.singular}`;
    if (usedNames.has(name))
      name = `${collections[(i + 17) % collections.length].name} ${name.split(" ").slice(1).join(" ")}`;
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
        ? shapes.map((s) => s.id)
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
    const stoneValue =
      carat *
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
                  ? `${shapeKnown ? shapeName : "Round"} (all 10 shapes available)`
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
            {
              label: "Certificate",
              value: natural
                ? "GIA or IGI for centre stones 0.50 ct+"
                : "IGI for centre stones 0.50 ct+",
            },
          ]
        : [
            {
              label: "Origin",
              value: natural ? "Natural, treatments disclosed" : "Lab-created",
            },
          ]),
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
      sku: `SJ-${String(n).padStart(4, "0")}`,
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

  // Every design in its lab-grown version, then natural versions until 200.
  for (const x of designs) pushListing(x, false);
  for (const x of designs) {
    if (products.length >= 200) break;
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

export const collectionList = collections.map((c) => ({
  ...c,
  slug: slugify(c.name),
  products: products.filter((p) => p.collection === c.name),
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
        (stoneType === "natural-diamond" ? carat ** 1.4 : carat),
  );
}
