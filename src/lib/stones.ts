/**
 * The stones of the house: the shapes, and the forty diamonds and gemstones
 * that pieces are set with, in the four families the directors list them in.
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
    note: "A regal, boat-shaped silhouette that makes the most of its size.",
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
    note: "A bold triangle, alone or beside a center stone.",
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

/** The four families the stones are listed in. */
export type StoneGroupId = "diamonds" | "precious" | "semi-precious" | "lab";

export const stoneGroups: { id: StoneGroupId; label: string }[] = [
  { id: "diamonds", label: "Diamonds" },
  { id: "precious", label: "Precious" },
  { id: "semi-precious", label: "Semi-precious" },
  { id: "lab", label: "Lab-created" },
];

export type Gem = {
  id: string;
  /** As it stands on its own: "Ceylon Sapphire". */
  label: string;
  /** As it reads in a sentence, with its origin: "natural ruby". */
  name: string;
  group: StoneGroupId;
  kind: "diamond" | "gemstone";
  origin: Origin;
  /** Swatch color. */
  color: string;
  aliases: string[];
  /** Also cut small, for pavé, halos and channel settings. */
  small?: boolean;
  /** Cut as a smooth dome, so only in shapes without straight sides. */
  dome?: boolean;
  /** A run of several shades, so only for pieces with a row of stones. */
  row?: boolean;
  /** The stone color of the studio render that shows it, where one was taken. */
  render?: string;
};

type Row = [
  id: string,
  label: string,
  color: string,
  aliases: string,
  extra?: Partial<Gem>,
];

const SMALL = { small: true };

const diamonds: Row[] = [
  [
    "diamond",
    "Diamond",
    "#f4f7fb",
    "clear, colorless, sparkle, natural diamond, april birthstone",
    SMALL,
  ],
  [
    "lab-diamond",
    "Lab Diamond",
    "#f4f7fb",
    "clear, colorless, lab-grown diamond, cvd, hpht",
    { ...SMALL, origin: "lab", name: "lab-grown diamond" },
  ],
  ["black-diamond", "Black Diamond", "#1d1d20", "black, noir", SMALL],
  [
    "blue-diamond",
    "Blue Diamond",
    "#3a86f0",
    "blue, fancy blue",
    { ...SMALL, render: "blue" },
  ],
  [
    "brown-diamond",
    "Brown Diamond",
    "#a9713c",
    "brown, champagne, cognac, chocolate",
    SMALL,
  ],
];

const precious: Row[] = [
  [
    "ruby",
    "Ruby",
    "#c01640",
    "red, july birthstone",
    { ...SMALL, render: "ruby" },
  ],
  [
    "sapphire",
    "Sapphire",
    "#1d4fa0",
    "blue, blue sapphire, royal blue, september birthstone",
    { ...SMALL, render: "sapphire" },
  ],
  [
    "emerald",
    "Emerald",
    "#1f8a5b",
    "green, may birthstone",
    { ...SMALL, render: "emerald" },
  ],
  [
    "ceylon-sapphire",
    "Ceylon Sapphire",
    "#3f78d6",
    "cornflower, light blue, sri lanka, blue sapphire",
    { ...SMALL, name: "natural Ceylon sapphire" },
  ],
  [
    "rainbow-sapphire",
    "Rainbow Sapphire",
    "conic-gradient(#e0609a,#e23d3d,#f08a2c,#f2c832,#4fae5a,#3f78d6,#7a52c7,#e0609a)",
    "rainbow, multicolor, multi sapphire",
    { ...SMALL, row: true },
  ],
  [
    "pink-sapphire",
    "Pink Sapphire",
    "#e0609a",
    "pink, magenta",
    { ...SMALL, render: "pink-sapphire" },
  ],
  ["white-sapphire", "White Sapphire", "#eef1f4", "clear, colorless", SMALL],
  ["yellow-sapphire", "Yellow Sapphire", "#eebc2f", "yellow, golden", SMALL],
];

const semiPrecious: Row[] = [
  [
    "amethyst",
    "Amethyst",
    "#8d4fb8",
    "purple, february birthstone",
    { ...SMALL, render: "amethyst" },
  ],
  [
    "aquamarine",
    "Aquamarine",
    "#7cc4d8",
    "sea blue, light blue, march birthstone",
    { ...SMALL, render: "aquamarine" },
  ],
  ["black-onyx", "Black Onyx", "#121214", "onyx, black", { dome: true }],
  [
    "blue-topaz",
    "Blue Topaz",
    "#5fb6e0",
    "topaz, sky blue, light blue, november birthstone",
    { ...SMALL, render: "topaz" },
  ],
  [
    "citrine",
    "Citrine",
    "#e9a23b",
    "golden, honey, orange, november birthstone",
    { ...SMALL, render: "citrine" },
  ],
  [
    "garnet",
    "Garnet",
    "#8c1f2f",
    "deep red, january birthstone",
    { ...SMALL, render: "garnet" },
  ],
  ["iolite", "Iolite", "#4a4a9c", "violet blue, water sapphire"],
  [
    "london-blue-topaz",
    "London Blue Topaz",
    "#1f6f8f",
    "topaz, teal, deep blue, dark blue",
    { name: "natural London blue topaz" },
  ],
  [
    "morganite",
    "Morganite",
    "#f2b8a8",
    "peach, pink, blush",
    { render: "morganite" },
  ],
  ["peridot", "Peridot", "#9dc23c", "green, lime, august birthstone", SMALL],
  [
    "pink-tourmaline",
    "Pink Tourmaline",
    "#d8437f",
    "tourmaline, pink, rubellite, october birthstone",
    { render: "tourmaline" },
  ],
  ["rose-quartz", "Rose Quartz", "#eec3cb", "pink, soft pink, blush"],
  ["smoky-quartz", "Smoky Quartz", "#7d6250", "brown, smoke"],
  [
    "tanzanite",
    "Tanzanite",
    "#4b3fa6",
    "violet, purple blue, december birthstone",
    { ...SMALL, render: "tanzanite" },
  ],
  ["tsavorite", "Tsavorite", "#2f9e4f", "green, green garnet", SMALL],
  [
    "turquoise",
    "Turquoise",
    "#46b8bd",
    "blue green, december birthstone",
    { dome: true },
  ],
  [
    "moonstone",
    "Moonstone",
    "#dfe4ee",
    "milky, blue sheen, june birthstone",
    { dome: true },
  ],
  ["white-topaz", "White Topaz", "#f0f3f5", "clear, colorless", SMALL],
];

const labCreated: Row[] = [
  [
    "alexandrite",
    "Alexandrite",
    "linear-gradient(135deg,#2f8f7d 45%,#7d3c8c 55%)",
    "color change, green, purple, june birthstone",
    { ...SMALL, name: "lab-created alexandrite" },
  ],
  [
    "moissanite",
    "Moissanite",
    "#f6f8f4",
    "clear, colorless, fire, sparkle",
    { ...SMALL, name: "lab-created moissanite" },
  ],
  [
    "lab-emerald",
    "Lab Emerald",
    "#1f8a5b",
    "green, created emerald",
    { ...SMALL, render: "emerald" },
  ],
  [
    "lab-ruby",
    "Lab Ruby",
    "#c01640",
    "red, created ruby",
    { ...SMALL, render: "ruby" },
  ],
  [
    "lab-sapphire",
    "Lab Sapphire",
    "#1d4fa0",
    "blue, created sapphire, blue sapphire",
    { ...SMALL, render: "sapphire" },
  ],
  [
    "lab-yellow-sapphire",
    "Lab Yellow Sapphire",
    "#eebc2f",
    "yellow, created sapphire",
    SMALL,
  ],
  [
    "lab-yellow-diamond",
    "Lab Yellow Diamond",
    "#f5c832",
    "yellow, canary, fancy yellow",
    { ...SMALL, render: "yellow", name: "lab-grown yellow diamond" },
  ],
  [
    "lab-blue-diamond",
    "Lab Blue Diamond",
    "#3a86f0",
    "blue, fancy blue",
    { ...SMALL, render: "blue", name: "lab-grown blue diamond" },
  ],
  [
    "lab-pink-diamond",
    "Lab Pink Diamond",
    "#f07aa6",
    "pink, fancy pink, blush",
    { ...SMALL, render: "pink", name: "lab-grown pink diamond" },
  ],
];

const family = (group: StoneGroupId, rows: Row[]) =>
  rows.map(([id, label, color, aliases, extra]): Gem => {
    const words = label.toLowerCase().replace(/^lab /, "");
    return {
      id,
      label,
      name: `${group === "lab" ? "lab-created" : "natural"} ${words}`,
      group,
      kind: id.endsWith("diamond") ? "diamond" : "gemstone",
      origin: group === "lab" ? "lab" : "natural",
      color,
      aliases: aliases.split(", "),
      ...extra,
    };
  });

/** Every stone we set, in the order of the four families. */
export const gems: Gem[] = [
  ...family("diamonds", diamonds),
  ...family("precious", precious),
  ...family("semi-precious", semiPrecious),
  ...family("lab", labCreated),
];

export const gemById = Object.fromEntries(gems.map((g) => [g.id, g])) as Record<
  string,
  Gem
>;

/** The gems of one family. */
export const gemsIn = (group: StoneGroupId) =>
  gems.filter((g) => g.group === group);

/** Diamonds, whichever way they grew, without a color of their own. */
export const isPlainDiamond = (id: string) =>
  id === "diamond" || id === "lab-diamond";

/** "Natural ruby", "Lab-grown diamond": a stone at the start of a line. */
export const stoneTitle = (id: string) => {
  const n = gemById[id].name;
  return n[0].toUpperCase() + n.slice(1);
};

/** "a, b or c", or "a, b and c". */
export const orList = (xs: string[], word: "or" | "and" = "or") =>
  xs.length < 2
    ? (xs[0] ?? "")
    : `${xs.slice(0, -1).join(", ")} ${word} ${xs[xs.length - 1]}`;
