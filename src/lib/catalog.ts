/**
 * Demo catalogue: 200 pieces across 50 named collections.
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
  collection: string;
  collectionSlug: string;
  collectionMeaning: string;
  category: CategoryId;
  style: string;
  shape: ShapeId;
  stoneType: StoneTypeId;
  gem: string;
  carat: number;
  metals: MetalId[];
  defaultMetal: MetalId;
  /** Price in USD for each available metal. */
  prices: Partial<Record<MetalId, number>>;
  fromPrice: number;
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

const PER_CARAT: Record<StoneTypeId, number> = {
  "lab-diamond": 650,
  "natural-diamond": 4200,
  "lab-gemstone": 260,
  "natural-gemstone": 1100,
};

const CATEGORY_COUNTS: [CategoryId, number][] = [
  ["engagement-rings", 40],
  ["wedding-bands", 25],
  ["rings", 35],
  ["earrings", 40],
  ["necklaces", 35],
  ["bracelets", 25],
];

const ALL_GOLD: MetalId[] = metals.filter((m) => m.karat).map((m) => m.id);

const roundPrice = (n: number) => {
  if (n < 1000) return Math.round(n / 10) * 10;
  return Math.round(n / 50) * 50;
};

function buildCatalog(): Product[] {
  const rand = mulberry32(1985);
  const pick = <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];

  // Round-robin category slots so each collection gets a varied set of pieces.
  const remaining = new Map(CATEGORY_COUNTS);
  const slots: CategoryId[] = [];
  while (slots.length < 200) {
    for (const [id] of CATEGORY_COUNTS) {
      const left = remaining.get(id) ?? 0;
      if (left > 0) {
        slots.push(id);
        remaining.set(id, left - 1);
      }
    }
  }

  const usedNames = new Set<string>();
  const products: Product[] = [];

  slots.forEach((categoryId, i) => {
    const col = collections[Math.floor(i / 4)];
    const cat = categoryById[categoryId];
    let style = cat.styles[(i * 7 + Math.floor(i / 4)) % cat.styles.length];
    let name = `${col.name} ${style}`;
    let guard = 0;
    while (usedNames.has(name) && guard < cat.styles.length) {
      style = cat.styles[(cat.styles.indexOf(style) + 1) % cat.styles.length];
      name = `${col.name} ${style}`;
      guard++;
    }
    if (usedNames.has(name)) name = `${name} II`;
    usedNames.add(name);
    if (
      !/(Ring|Band|Earrings|Studs|Hoops|Necklace|Pendant|Lariat|Bracelet|Bangle|Cuff|Climbers)$/.test(
        name,
      )
    ) {
      name = `${name} ${cat.singular}`;
    }

    // Stone mix: about 45% lab diamond, 20% natural diamond, 20% lab gem, 15% natural gem.
    const r = rand();
    const stoneType: StoneTypeId =
      r < 0.45
        ? "lab-diamond"
        : r < 0.65
          ? "natural-diamond"
          : r < 0.85
            ? "lab-gemstone"
            : "natural-gemstone";
    const gemPool =
      stoneType === "lab-gemstone"
        ? gems.filter((g) => g.lab && g.id !== "diamond")
        : stoneType === "natural-gemstone"
          ? gems.filter((g) => g.id !== "diamond")
          : [gemById.diamond];
    const gem = pick(gemPool);
    const shape = shapes[(i * 3 + Math.floor(i / 7)) % shapes.length].id;

    const caratRanges: Record<CategoryId, [number, number]> = {
      "engagement-rings": [0.7, 3.0],
      "wedding-bands": [0.3, 2.5],
      rings: [0.25, 2.2],
      earrings: [0.3, 2.0],
      necklaces: [0.25, 3.0],
      bracelets: [1.0, 7.0],
    };
    const [lo, hi] = caratRanges[categoryId];
    const carat = Math.round((lo + rand() * (hi - lo)) * 20) / 20;

    // Metal availability: fine pieces in all golds and platinum; lighter
    // fashion pieces also in sterling silver; heavy pieces skip platinum.
    let available: MetalId[] = [...ALL_GOLD, "platinum"];
    if (
      ["rings", "earrings", "necklaces"].includes(categoryId) &&
      stoneType !== "natural-diamond"
    ) {
      available = ["silver", ...available];
    }
    if (categoryId === "bracelets" && rand() < 0.5) {
      available = available.filter((m) => m !== "platinum");
    }

    const stoneValue =
      carat * PER_CARAT[stoneType] * (gem.id === "diamond" ? 1 : 0.9);
    const prices: Partial<Record<MetalId, number>> = {};
    for (const m of available) {
      const metal = metalById[m];
      const labour = metal.id === "silver" ? cat.labour * 0.55 : cat.labour;
      const stone = metal.id === "silver" ? stoneValue * 0.85 : stoneValue;
      prices[m] = roundPrice(
        labour + cat.grams * metal.rate * (m === "platinum" ? 1.35 : 1) + stone,
      );
    }
    const defaultMetal: MetalId = available.includes("14k-yellow")
      ? "14k-yellow"
      : available[0];
    const fromPrice = Math.min(
      ...Object.values(prices).map((p) => p ?? Infinity),
    );

    const stoneLabel = stoneTypes.find((s) => s.id === stoneType)?.label ?? "";
    const gemName = gem.id === "diamond" ? "diamond" : gem.label.toLowerCase();
    const shapeLabel = shapes.find((s) => s.id === shape)?.label ?? "";
    const description = `${name} belongs to our ${col.name} collection, named for ${col.meaning}. A ${shapeLabel.toLowerCase()}-cut ${stoneType.startsWith("lab") ? "lab-grown" : "natural"} ${gemName} of ${carat.toFixed(2)} ct is ${
      categoryId === "bracelets" || categoryId === "wedding-bands"
        ? "spread across a row of hand-set stones"
        : "hand-set"
    } in a ${style.toLowerCase()} design, finished and polished by hand in our family workshop. Available in ${available.length} metals, from 10KT gold to platinum.`;

    const details = [
      { label: "Collection", value: col.name },
      { label: "Style", value: style },
      {
        label: "Stone",
        value: `${stoneLabel}${gem.id === "diamond" ? "" : ` · ${gem.label}`}`,
      },
      { label: "Shape", value: shapeLabel },
      { label: "Total carat weight", value: `${carat.toFixed(2)} ct` },
      ...(gem.id === "diamond"
        ? [
            {
              label: "Colour / clarity",
              value: stoneType === "lab-diamond" ? "E–F / VS1+" : "F–G / VS2+",
            },
            {
              label: "Certification",
              value:
                stoneType === "lab-diamond"
                  ? "IGI certified (centre stones 0.50 ct+)"
                  : "GIA or IGI certified (centre stones 0.50 ct+)",
            },
          ]
        : [
            {
              label: "Treatment",
              value:
                stoneType === "lab-gemstone"
                  ? "Lab-created, untreated"
                  : "Natural, standard heat treatment disclosed",
            },
          ]),
      {
        label: "Approx. metal weight",
        value: `${cat.grams.toFixed(1)} g in 14KT`,
      },
      { label: "SKU", value: `SG-${String(i + 1).padStart(4, "0")}` },
    ];

    const tags = [
      cat.label,
      cat.singular,
      style,
      shapeLabel,
      gem.label,
      ...gem.aliases,
      stoneLabel,
      stoneType.startsWith("lab") ? "lab grown" : "natural",
      stoneType.startsWith("lab") ? "lab created" : "mined",
      ...cat.synonyms,
      ...col.motifs,
      ...col.mood,
    ];

    products.push({
      id: String(i + 1),
      sku: `SG-${String(i + 1).padStart(4, "0")}`,
      slug: slugify(name),
      name,
      collection: col.name,
      collectionSlug: slugify(col.name),
      collectionMeaning: col.meaning,
      category: categoryId,
      style,
      shape,
      stoneType,
      gem: gem.id,
      carat,
      metals: available,
      defaultMetal,
      prices,
      fromPrice,
      description,
      details,
      tags,
      mood: col.mood,
      bestseller: rand() < 0.14,
      isNew: i >= 168 || rand() < 0.06,
      readyToShip: rand() < 0.35,
      leadDays: 12 + Math.floor(rand() * 10),
    });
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
