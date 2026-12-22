/**
 * The stones of the house: shapes, diamonds and gemstones, their colours, and
 * whether each one is offered lab-grown, natural or both.
 */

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
  | "heart"
  | "trillion"
  | "baguette";

export const shapes: {
  id: ShapeId;
  label: string;
  note: string;
  /** Length and width of a well-cut one carat diamond, in mm. */
  mm: [number, number];
}[] = [
  {
    id: "round",
    label: "Round",
    note: "The most brilliant cut, timeless and endlessly bright.",
    mm: [6.5, 6.5],
  },
  {
    id: "oval",
    label: "Oval",
    note: "Elongates the finger and looks larger for its carat.",
    mm: [7.7, 5.5],
  },
  {
    id: "emerald",
    label: "Emerald",
    note: "Long step facets with a calm, hall-of-mirrors flash.",
    mm: [6.7, 4.8],
  },
  {
    id: "cushion",
    label: "Cushion",
    note: "Soft corners and a romantic, vintage glow.",
    mm: [6.1, 5.5],
  },
  {
    id: "pear",
    label: "Pear",
    note: "A graceful teardrop, part round and part marquise.",
    mm: [8.2, 5.4],
  },
  {
    id: "radiant",
    label: "Radiant",
    note: "Trimmed corners with fiery, brilliant facets.",
    mm: [6.4, 4.9],
  },
  {
    id: "princess",
    label: "Princess",
    note: "Crisp square outline with modern sparkle.",
    mm: [5.5, 5.5],
  },
  {
    id: "marquise",
    label: "Marquise",
    note: "A regal, boat-shaped silhouette that maximises size.",
    mm: [9.6, 4.9],
  },
  {
    id: "heart",
    label: "Heart",
    note: "The most romantic shape, cut with precision.",
    mm: [6.8, 6.4],
  },
  {
    id: "asscher",
    label: "Asscher",
    note: "Art Deco step-cut square with a windmill pattern.",
    mm: [5.6, 5.6],
  },
  {
    id: "trillion",
    label: "Trillion",
    note: "A bold triangle, alone or beside a centre stone.",
    mm: [7.7, 7.4],
  },
  {
    id: "baguette",
    label: "Baguette",
    note: "Slim, straight and clear: made for lines and bands.",
    mm: [9.1, 3.8],
  },
];

export function shapeLabel(id: ShapeId) {
  return shapes.find((s) => s.id === id)?.label ?? id;
}

/** The shape beside other words, where "Emerald" alone could mean the gem. */
export function cutLabel(id: ShapeId) {
  return `${shapeLabel(id)} cut`;
}

/** What a stone of this weight measures: "6.5 mm" or "7.7 × 5.5 mm". */
export function stoneSize(id: ShapeId, carat: number) {
  const { mm } = shapes.find((s) => s.id === id) ?? shapes[0];
  const [long, wide] = mm.map((n) => (n * Math.cbrt(carat)).toFixed(1));
  return long === wide ? `${long} mm` : `${long} × ${wide} mm`;
}

/** How a stone came to be. */
export type Origin = "lab" | "natural";

export const originLabel: Record<Origin, string> = {
  lab: "Lab-grown",
  natural: "Natural",
};

export type StoneTypeId =
  | "lab-diamond"
  | "natural-diamond"
  | "lab-gemstone"
  | "natural-gemstone";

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

export function stoneLabel(id: StoneTypeId) {
  return stoneTypes.find((s) => s.id === id)?.label ?? id;
}

export type Gem = {
  id: string;
  label: string;
  /** Swatch colour. */
  color: string;
  kind: "diamond" | "gemstone";
  origins: Origin[];
  aliases: string[];
};

const BOTH: Origin[] = ["lab", "natural"];
const NATURAL: Origin[] = ["natural"];

export const gems: Gem[] = [
  {
    id: "diamond",
    label: "White Diamond",
    color: "#f4f7fb",
    kind: "diamond",
    origins: BOTH,
    aliases: ["white", "clear", "colourless", "sparkle"],
  },
  {
    id: "pink-diamond",
    label: "Pink Diamond",
    color: "#f07aa6",
    kind: "diamond",
    origins: BOTH,
    aliases: ["pink", "fancy pink", "blush", "coloured diamond"],
  },
  {
    id: "yellow-diamond",
    label: "Yellow Diamond",
    color: "#f5c832",
    kind: "diamond",
    origins: BOTH,
    aliases: ["yellow", "canary", "fancy yellow", "coloured diamond"],
  },
  {
    id: "blue-diamond",
    label: "Blue Diamond",
    color: "#3a86f0",
    kind: "diamond",
    origins: BOTH,
    aliases: ["blue", "fancy blue", "coloured diamond"],
  },
  {
    id: "orange-diamond",
    label: "Orange Diamond",
    color: "#f08a2c",
    kind: "diamond",
    origins: BOTH,
    aliases: ["orange", "fancy orange", "coloured diamond"],
  },
  {
    id: "emerald",
    label: "Emerald",
    color: "#1f8a5b",
    kind: "gemstone",
    origins: BOTH,
    aliases: ["green", "panna", "may birthstone"],
  },
  {
    id: "blue-sapphire",
    label: "Blue Sapphire",
    color: "#1d4fa0",
    kind: "gemstone",
    origins: BOTH,
    aliases: ["blue", "neelam", "september birthstone"],
  },
  {
    id: "ruby",
    label: "Ruby",
    color: "#c01640",
    kind: "gemstone",
    origins: BOTH,
    aliases: ["red", "manik", "july birthstone"],
  },
  {
    id: "pink-sapphire",
    label: "Pink Sapphire",
    color: "#e0609a",
    kind: "gemstone",
    origins: BOTH,
    aliases: ["pink", "magenta"],
  },
  {
    id: "morganite",
    label: "Morganite",
    color: "#f2b8a8",
    kind: "gemstone",
    origins: NATURAL,
    aliases: ["peach", "pink", "blush"],
  },
  {
    id: "aquamarine",
    label: "Aquamarine",
    color: "#7cc4d8",
    kind: "gemstone",
    origins: NATURAL,
    aliases: ["sea blue", "light blue", "march birthstone"],
  },
  {
    id: "tanzanite",
    label: "Tanzanite",
    color: "#4b3fa6",
    kind: "gemstone",
    origins: NATURAL,
    aliases: ["violet", "purple blue", "december birthstone"],
  },
  {
    id: "amethyst",
    label: "Amethyst",
    color: "#8d4fb8",
    kind: "gemstone",
    origins: NATURAL,
    aliases: ["purple", "february birthstone"],
  },
  {
    id: "citrine",
    label: "Citrine",
    color: "#e9a23b",
    kind: "gemstone",
    origins: NATURAL,
    aliases: ["golden", "honey", "november birthstone"],
  },
  {
    id: "garnet",
    label: "Garnet",
    color: "#8c1f2f",
    kind: "gemstone",
    origins: NATURAL,
    aliases: ["deep red", "january birthstone"],
  },
  {
    id: "blue-topaz",
    label: "Blue Topaz",
    color: "#5fb6e0",
    kind: "gemstone",
    origins: NATURAL,
    aliases: ["topaz", "sky blue", "light blue", "november birthstone"],
  },
  {
    id: "tourmaline",
    label: "Pink Tourmaline",
    color: "#d8437f",
    kind: "gemstone",
    origins: NATURAL,
    aliases: ["tourmaline", "pink", "rubellite", "october birthstone"],
  },
];

export const gemById = Object.fromEntries(gems.map((g) => [g.id, g])) as Record<
  string,
  Gem
>;

/** The coloured stones pieces are set with, by the name in the picture file. */
export type StoneColour =
  | "pink"
  | "yellow"
  | "blue"
  | "orange"
  | "emerald"
  | "sapphire"
  | "ruby"
  | "pink-sapphire"
  | "morganite"
  | "aquamarine"
  | "tanzanite"
  | "amethyst"
  | "citrine"
  | "garnet"
  | "topaz"
  | "tourmaline";

const GEM_OF: Partial<Record<StoneColour, string>> = {
  pink: "pink-diamond",
  yellow: "yellow-diamond",
  blue: "blue-diamond",
  orange: "orange-diamond",
  sapphire: "blue-sapphire",
  topaz: "blue-topaz",
};

/** The gem behind a stone colour. */
export const colourGem = (c: StoneColour): Gem => gemById[GEM_OF[c] ?? c];

/** "Pink diamond", "Blue sapphire", "Ruby". */
export const colourLabel = (c: StoneColour) => {
  const l = colourGem(c).label;
  return l[0] + l.slice(1).toLowerCase();
};

/** "a, b or c", or "a, b and c". */
export const orList = (xs: string[], word: "or" | "and" = "or") =>
  xs.length < 2
    ? (xs[0] ?? "")
    : `${xs.slice(0, -1).join(", ")} ${word} ${xs[xs.length - 1]}`;
