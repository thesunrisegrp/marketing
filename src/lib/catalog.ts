import { asset } from "./asset";
import { certificationFor } from "./certification";
import { designs } from "./designs";
import { newDesigns } from "./designs-new";
import {
  colourGem,
  colourLabel,
  gemById,
  type Origin,
  orList,
  type ShapeId,
  type StoneColour,
  type StoneTypeId,
  shapeLabel,
} from "./stones";

export * from "./stones";

/**
 * The catalogue. The launch designs (lib/designs.ts) come in every carat
 * weight and stone colour on offer, priced for 10, 14 and 18KT gold, platinum
 * and silver. The December designs (lib/designs-new.ts) have no prices yet
 * and read "price on request". Everything is shown with our own studio
 * pictures, one framing per category (scripts/render/studio).
 */

export type CategoryId =
  | "rings"
  | "earrings"
  | "necklaces"
  | "bracelets"
  | "pendants";

/** The kind of piece within a category. */
export type TypeId =
  | "solitaire"
  | "halo"
  | "three-stone"
  | "two-stone"
  | "band"
  | "open"
  | "studs"
  | "hoops"
  | "drops"
  | "tennis"
  | "station"
  | "half"
  | "chain"
  | "cuff"
  | "heart"
  | "motif";

export type MetalId =
  | "10k-yellow"
  | "10k-rose"
  | "10k-white"
  | "14k-yellow"
  | "14k-rose"
  | "14k-white"
  | "18k-yellow"
  | "18k-rose"
  | "18k-white"
  | "platinum"
  | "silver";

export type Karat = 10 | 14 | 18;

export type MetalFamily = "yellow" | "rose" | "white" | "platinum" | "silver";

export type Metal = {
  id: MetalId;
  label: string;
  short: string;
  family: MetalFamily;
  karat?: Karat;
};

/** The metals every piece is offered in. */
export const metals: Metal[] = [
  ...([10, 14, 18] as const).flatMap((karat) =>
    (["yellow", "rose", "white"] as const).map((family): Metal => {
      const colour = `${family[0].toUpperCase()}${family.slice(1)}`;
      return {
        id: `${karat}k-${family}`,
        label: `${karat}KT ${colour} Gold`,
        short: `${karat}KT ${colour}`,
        family,
        karat,
      };
    }),
  ),
  {
    id: "platinum",
    label: "950 Platinum",
    short: "Platinum",
    family: "platinum",
  },
  {
    id: "silver",
    label: "925 Sterling Silver",
    short: "Silver",
    family: "silver",
  },
];

/** "14KT yellow gold", "950 platinum": a metal inside a sentence. */
export const metalName = (id: MetalId) =>
  metalById[id].label.replace(/ [A-Z]/g, (c) => c.toLowerCase());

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
    id: "platinum",
    label: "Platinum",
    swatch: "linear-gradient(135deg,#eef0f2,#9aa0a7)",
  },
  {
    id: "silver",
    label: "Sterling Silver",
    swatch: "linear-gradient(135deg,#f4f6f8,#aeb5bd)",
  },
];

/** Studio pictures come in two sizes: 720 and 1600 pixels wide. */
export type RenderSize = 720 | 1600;

/** Path of the studio picture of a piece in a metal, shape and stone colour. */
export function renderSrc(
  r: ProductRender,
  metal: MetalId,
  shape?: ShapeId,
  colour?: StoneColour,
  size: RenderSize = 720,
) {
  const file = shape && r.file !== "mixed" ? shape : r.file;
  const tail = colour ? `-${colour}` : "";
  return asset(
    `/studio/${size}/${r.kind}-${metalById[metal].family}-${file}${tail}.webp`,
  );
}

export type Category = {
  id: CategoryId;
  label: string;
  singular: string;
  blurb: string;
  /** The kinds of piece in the category, in the order shown. */
  types: { id: TypeId; label: string }[];
  synonyms: string[];
};

export const categories: Category[] = [
  {
    id: "rings",
    label: "Rings",
    singular: "Ring",
    blurb:
      "Solitaires, halos, two and three stone rings, and bands to wear beside them.",
    types: [
      { id: "solitaire", label: "Solitaire" },
      { id: "halo", label: "Halo" },
      { id: "two-stone", label: "Two-stone" },
      { id: "three-stone", label: "Three-stone" },
      { id: "band", label: "Bands & eternity" },
      { id: "open", label: "Open" },
    ],
    synonyms: ["ring", "rings"],
  },
  {
    id: "earrings",
    label: "Earrings",
    singular: "Earrings",
    blurb: "Studs, huggies, hoops and drops that catch the light as you move.",
    types: [
      { id: "studs", label: "Studs" },
      { id: "hoops", label: "Hoops & huggies" },
      { id: "drops", label: "Drops" },
    ],
    synonyms: ["earring", "earrings", "jhumka", "tops"],
  },
  {
    id: "necklaces",
    label: "Necklaces",
    singular: "Necklace",
    blurb:
      "Tennis necklaces, half necklaces, stations and drops that sit just below the collarbone.",
    types: [
      { id: "tennis", label: "Tennis" },
      { id: "half", label: "Half necklaces" },
      { id: "station", label: "Station" },
      { id: "drops", label: "Drops & fringe" },
    ],
    synonyms: ["necklace", "necklaces", "chain", "choker", "haar"],
  },
  {
    id: "bracelets",
    label: "Bracelets",
    singular: "Bracelet",
    blurb: "Tennis bracelets, fine chains, bangles and cuffs.",
    types: [
      { id: "tennis", label: "Tennis & line" },
      { id: "chain", label: "Chain" },
      { id: "cuff", label: "Bangles & cuffs" },
    ],
    synonyms: ["bracelet", "bracelets", "wrist"],
  },
  {
    id: "pendants",
    label: "Pendants",
    singular: "Pendant",
    blurb: "One stone, a heart or a symbol on a fine chain, close to the skin.",
    types: [
      { id: "solitaire", label: "Solitaire" },
      { id: "halo", label: "Halo" },
      { id: "heart", label: "Hearts" },
      { id: "motif", label: "Symbols" },
    ],
    synonyms: ["pendant", "pendants", "locket", "necklace", "chain"],
  },
];
export const categoryById = Object.fromEntries(
  categories.map((c) => [c.id, c]),
) as Record<CategoryId, Category>;

export const typeLabel = (category: CategoryId, type: TypeId) =>
  categoryById[category].types.find((t) => t.id === type)?.label ?? type;

/**
 * Pieces set with coloured stones, or with white diamonds only: every
 * category is split this way.
 */
export type Tone = "white" | "colour";
export const tones: { id: Tone; label: string }[] = [
  { id: "white", label: "White diamonds" },
  { id: "colour", label: "Colour" },
];

/** The signature collections, each with its own story (used for SEO and search). */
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
      "Luna frames a centre diamond in a halo of smaller stones, the way the moon gathers light around it on a clear night. Halo rings, pendants and studs with a soft, luminous presence.",
    motifs: ["moon", "halo", "glow", "romantic"],
    mood: ["romantic", "celestial"],
  },
  {
    name: "Duetto",
    meaning: "a duet: two stones, side by side",
    story:
      "Duetto sets two diamonds side by side, often in two different shapes: an oval with a pear, an emerald cut with a heart. One for you and one for the person you are thinking of.",
    motifs: ["duet", "two stone", "toi et moi", "pair", "love"],
    mood: ["romantic", "modern"],
  },
  {
    name: "Linea",
    meaning: "the line: smooth bezels and clean, modern shapes",
    story:
      "Linea is the modern side of the house. Diamonds sit in smooth, polished bezels with nothing to catch, turned east to west or lined up along the wrist, for pieces that go with everything you wear.",
    motifs: ["line", "bezel", "modern", "geometric", "smooth"],
    mood: ["modern", "minimal"],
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
      "Riviera is the art of the line: tennis necklaces, line bracelets and bangles set with matched diamonds, each one set by hand so the row flows without a break.",
    motifs: ["tennis", "line", "riviera", "bracelet", "coast"],
    mood: ["classic", "glamour"],
  },
  {
    name: "Heirloom",
    meaning: "pieces made to be handed down",
    story:
      "Heirloom draws on the jewellery our grandfathers made: domed bands, broad rims, chandelier lines and statement necklaces, made to be worn at the great occasions and handed down after them.",
    motifs: ["vintage", "heritage", "art deco", "statement", "bridal"],
    mood: ["vintage", "heritage"],
  },
  {
    name: "Eternity",
    meaning: "endless, unbroken: our wedding bands",
    story:
      "Eternity holds our wedding bands: channel, pavé, bezel and claw-set bands made to sit beside an engagement ring and to be worn every day for the rest of a life.",
    motifs: ["wedding", "eternity", "band", "forever", "vow"],
    mood: ["bridal", "classic"],
  },
  {
    name: "Camellia",
    meaning: "the winter rose, for floral and romantic pieces",
    story:
      "Camellia is our garden: flowers, hearts and leaves traced in diamonds, light and romantic, for gifts and for the pleasure of wearing something beautiful.",
    motifs: ["flower", "floral", "heart", "petal", "romantic"],
    mood: ["floral", "romantic"],
  },
  {
    name: "Celeste",
    meaning: "the colours of the sky: our coloured stones",
    story:
      "Celeste brings colour into the house: pink, yellow and blue diamonds, and gemstones from sapphire, ruby and emerald to morganite and tanzanite, set alone or beside white diamonds.",
    motifs: [
      "colour",
      "pink diamond",
      "yellow diamond",
      "blue diamond",
      "gemstone",
    ],
    mood: ["bold", "colour"],
  },
];

/** One carat weight (and, for coloured pieces, one stone colour) of a design. */
export type Variant = {
  colour?: StoneColour;
  carat: number;
  prices: Partial<Record<MetalId, number>>;
};

/** Which studio picture shows a product. */
export type ProductRender = {
  kind: string;
  /** Shape token in the file name (a ShapeId, or "mixed"). */
  file: string;
};

export type Product = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  collection: string;
  collectionSlug: string;
  collectionMeaning: string;
  category: CategoryId;
  type: TypeId;
  /** White diamonds only, or set with coloured stones. */
  tone: Tone;
  style: string;
  /** Primary shape (shown in the picture). */
  shape: ShapeId;
  /** Shapes this design can be made in. */
  shapes: ShapeId[];
  /** Other shapes set in the same piece. */
  also: ShapeId[];
  /** False for a piece set with several shapes at once. */
  shapeKnown: boolean;
  /** Stone types the piece can be made with. */
  stoneTypes: StoneTypeId[];
  /** Gem ids on offer (lib/stones.ts). */
  gems: string[];
  /** Stone colours on offer, for coloured pieces. */
  colours?: StoneColour[];
  /** The stone colour a coloured piece is first shown in. */
  defaultColour?: StoneColour;
  /** Other coloured stones set in the same piece. */
  beside: StoneColour[];
  /** False: price on request. */
  priced: boolean;
  /** Carat weight of the default variant, where weights are listed. */
  carat?: number;
  /** Every carat weight (and stone colour) on offer, with its prices. */
  variants: Variant[];
  metals: MetalId[];
  defaultMetal: MetalId;
  /** Prices of the default variant. */
  prices: Partial<Record<MetalId, number>>;
  /** Lowest price in USD, or null for price on request. */
  fromPrice: number | null;
  /** Studio picture of the default variant in the default metal. */
  image: string;
  alt: string;
  render: ProductRender;
  description: string;
  details: { label: string; value: string }[];
  tags: string[];
  mood: string[];
  bestseller: boolean;
  isNew: boolean;
  /** Place in the featured order, 0 to 1. */
  rank: number;
  readyToShip: boolean;
  leadDays: number;
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const OFFERED: MetalId[] = metals.map((m) => m.id);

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
  "hoop-inout-grand":
    "Larger hoops with diamonds inside and outside, so they show from the front and the side.",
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
  "bridal-oval-double":
    "A coloured oval diamond inside two rows of white diamonds, on a pavé band.",
  "bridal-radiant-halo":
    "A coloured radiant-cut diamond in a double halo, with a trillion diamond on each side.",
  "bridal-radiant-cluster":
    "A coloured radiant-cut diamond in a frame of round white diamonds, each in its own claws.",
  "bridal-heart-halo":
    "A coloured heart diamond in a halo, with a small pear on each side.",
  "bridal-pear-chevron":
    "A coloured pear diamond above a V-shaped pavé band that follows its curve.",
  "bridal-pear-halo":
    "A coloured pear diamond in a halo of white diamonds, on a pavé band.",
  "bridal-oval-halo-pears":
    "A coloured oval diamond in a halo, with a white pear on each side.",
  "bridal-pear-halo-crown":
    "A coloured pear diamond in a halo, with a pointed pavé band beneath it like a crown.",
  "bridal-radiant-trapezoid":
    "A coloured radiant-cut diamond between two white trapezoids, on a pavé band.",
  "bridal-pear-halo-pears":
    "A coloured pear diamond in a halo, with a white pear on each side.",
  "bridal-oval-trillion":
    "A coloured oval diamond between two white trillions, on a pavé band.",
  "bridal-oval-trapezoid":
    "A coloured oval diamond between two white trapezoids, on a pavé band.",
};

/** Bestsellers and ready-to-ship pieces, by launch design name. */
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
const READY = new Set([
  "Round Studs",
  "Solitaire Pendant",
  "Tennis Bracelet",
  "Huggie Hoops",
]);

const ctw = (n: number) => `${n % 1 === 0 ? n.toFixed(0) : String(n)} ct`;

/** The stone types a gem comes in: lab-grown, natural or both. */
const stoneTypesOf = (gem: string): StoneTypeId[] => {
  const g = gemById[gem];
  return g.origins.map((o): StoneTypeId => `${o}-${g.kind}`);
};

/** "Oval, pear and round". */
const andList = (xs: string[]) =>
  orList(
    xs.map((x, i) => (i ? lower(x) : x)),
    "and",
  );

const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

/** "lab-grown or natural diamonds"; "lab-grown or natural emerald, sapphire or ruby". */
function stonePhrase(colours?: StoneColour[], beside: StoneColour[] = []) {
  if (!colours) return "lab-grown or natural diamonds";
  const both = colours.filter((c) => colourGem(c).origins.length > 1);
  const natural = colours.filter((c) => colourGem(c).origins.length === 1);
  const phrase = [
    both.length
      ? `lab-grown or natural ${orList(both.map((c) => lower(colourLabel(c))))}`
      : "",
    natural.length
      ? `natural ${orList(natural.map((c) => lower(colourLabel(c))))}`
      : "",
  ]
    .filter(Boolean)
    .join(", or ");
  return andList([phrase, ...beside.map(colourLabel)]);
}

/** The metal a design is first shown in. */
export function firstMetal(collection: string, c?: StoneColour): MetalId {
  if (c) {
    if (c === "pink" || c === "morganite" || c === "pink-sapphire")
      return "14k-rose";
    if (
      ["yellow", "emerald", "ruby", "citrine", "garnet", "orange"].includes(c)
    )
      return "14k-yellow";
    return "14k-white";
  }
  return ["Linea", "Duetto", "Camellia", "Stella"].includes(collection)
    ? "14k-yellow"
    : "14k-white";
}

function buildCatalog(): Product[] {
  const usedNames = new Set<string>();
  const count = { launch: designs.length, new: newDesigns.length };
  // Pieces that come in several colours take turns to show each of them.
  let turn = 0;
  return [...designs, ...newDesigns].map((d, i) => {
    const priced = d.variants.length > 0;
    const col =
      collections.find((c) => c.name === d.collection) ?? collections[0];
    const cat = categoryById[d.category];
    let name = d.name.includes(col.name) ? d.name : `${col.name} ${d.name}`;
    if (usedNames.has(name)) name = `${col.name} Grand ${d.name}`;
    usedNames.add(name);

    const mixed = d.shapes[0] === "mixed";
    const known = d.shapes.filter((s): s is ShapeId => s !== "mixed");
    const also = d.also ?? [];
    const step = goldStep(d.variants);
    const variants: Variant[] = d.variants.map((v) => ({
      colour: v.colour,
      carat: v.carat,
      prices: pricesFrom(v.p10, v.p14, step),
    }));
    const colours = d.colours;
    const defaultColour = colours?.[turn++ % colours.length];
    const first = variants.find((v) => v.colour === defaultColour);
    const fromPrice = priced
      ? Math.min(
          ...variants.flatMap((v) => Object.values(v.prices) as number[]),
        )
      : null;
    const beside = d.beside ?? [];
    const main = colours ? colours.map((c) => colourGem(c).id) : ["diamond"];
    const gems = [...main, ...beside.map((c) => colourGem(c).id)];
    const stoneTypes = [...new Set(main.flatMap(stoneTypesOf))];
    const render: ProductRender = { kind: d.kind, file: d.shapes[0] };
    const defaultMetal = firstMetal(col.name, defaultColour);
    const carats = [...new Set(variants.map((v) => v.carat))].sort(
      (a, b) => a - b,
    );
    const caratText = !carats.length
      ? ""
      : carats.length > 1
        ? `${ctw(carats[0])} to ${ctw(carats[carats.length - 1])}`
        : ctw(carats[0]);
    const shapeNames = known.map((s) => shapeLabel(s).toLowerCase());
    const craft = d.craft ?? CRAFT[d.kind] ?? "";

    const description = [
      `${name} belongs to our ${col.name} collection (${col.meaning}).`,
      craft,
      `Made with ${stonePhrase(colours, beside)}${
        known.length > 1 ? `, in ${orList(shapeNames)} cut` : ""
      }${caratText ? `, ${caratText} in total` : ""}.`,
      "Each stone is set by hand in our workshop, then the piece is polished and inspected by hand.",
      "Made to order in 10KT, 14KT or 18KT yellow, rose or white gold, 950 platinum or 925 sterling silver, with a complimentary certificate.",
    ].join(" ");

    const details = [
      { label: "Collection", value: col.name },
      {
        label: "Stone",
        value: stonePhrase(colours, beside).replace(/^./, (c) =>
          c.toUpperCase(),
        ),
      },
      {
        label: "Shape",
        value: mixed
          ? andList(also.map(shapeLabel))
          : also.length
            ? andList([...known, ...also].map(shapeLabel))
            : known.map(shapeLabel).join(", "),
      },
      {
        label: "Total carat weight",
        value: caratText || "Chosen with you, to suit your size and budget",
      },
      {
        label: "Certification",
        value: certificationFor(stoneTypes[0]).label,
      },
      ...(d.category === "necklaces" || d.category === "pendants"
        ? [{ label: "Chain", value: '16" or 18", adjustable' }]
        : d.category === "bracelets"
          ? [{ label: "Length", value: '7", other lengths on request' }]
          : []),
    ];

    const tags = [
      cat.label,
      cat.singular,
      typeLabel(d.category, d.type),
      d.name,
      d.kind.replace(/-/g, " "),
      "lab grown lab created natural",
      ...shapeNames,
      ...also,
      ...gems.flatMap((g) => [gemById[g].label, ...gemById[g].aliases]),
      ...cat.synonyms,
      ...col.motifs,
      ...col.mood,
    ];

    const n = priced ? i : i - count.launch;
    return {
      id: String(i + 1),
      sku: `AV-${String(i + 1).padStart(4, "0")}`,
      slug: slugify(name),
      name,
      collection: col.name,
      collectionSlug: slugify(col.name),
      collectionMeaning: col.meaning,
      category: d.category,
      type: d.type,
      tone: colours ? "colour" : "white",
      style: d.name,
      shape: known[0] ?? "round",
      shapes: known,
      also,
      shapeKnown: !mixed,
      stoneTypes,
      gems,
      colours,
      defaultColour,
      beside,
      priced,
      carat: first?.carat,
      variants,
      metals: OFFERED,
      defaultMetal,
      prices: first?.prices ?? {},
      fromPrice,
      image: renderSrc(render, defaultMetal, undefined, defaultColour, 1600),
      alt: `${name} in ${metalName(defaultMetal)}`,
      render,
      description,
      details,
      tags,
      mood: col.mood,
      bestseller: priced && BESTSELLERS.has(d.name),
      isNew: !priced,
      rank: (n + 0.5) / (priced ? count.launch : count.new),
      readyToShip: priced && READY.has(d.name),
      leadDays: 12 + ((i * 7) % 9),
    } satisfies Product;
  });
}

export const products: Product[] = buildCatalog();
export const productBySlug = new Map(products.map((p) => [p.slug, p]));

/** Bestsellers first, then launch and new designs in turn. */
export const byFeatured = (a: Product, b: Product) =>
  Number(b.bestseller) - Number(a.bestseller) || a.rank - b.rank;

/** The metal that suits a stone colour best, for a first look. */
export const metalWith = (p: Product, colour?: StoneColour) =>
  colour && colour !== p.defaultColour
    ? firstMetal(p.collection, colour)
    : p.defaultMetal;

/** The page of a piece, opened in this stone and metal. */
export function productHref(p: Product, colour?: StoneColour, metal?: MetalId) {
  const query = new URLSearchParams();
  if (colour && colour !== p.defaultColour) query.set("stone", colour);
  if (metal && metal !== p.defaultMetal) query.set("metal", metal);
  return `/product/${p.slug}${query.size ? `?${query}` : ""}`;
}

/** The first of these gems that the piece comes in, as its stone colour. */
export const colourIn = (p: Product, gemIds: string[]) =>
  gemIds
    .map((id) => p.colours?.find((c) => colourGem(c).id === id))
    .find((c) => c !== undefined);

/** The variant of a product with this carat weight and stone colour (or the nearest). */
export function variantFor(p: Product, carat?: number, colour?: StoneColour) {
  return (
    p.variants.find(
      (v) =>
        (carat === undefined || v.carat === carat) &&
        (colour === undefined || v.colour === colour),
    ) ??
    p.variants.find((v) => colour === undefined || v.colour === colour) ??
    (p.variants[0] as Variant | undefined)
  );
}

/**
 * Price of a product in a metal, carat weight, stone colour and origin, or
 * null for price on request. The prices we list are for lab-grown stones;
 * natural stones are quoted one by one.
 */
export function priceFor(
  p: Product,
  metal: MetalId,
  carat?: number,
  colour?: StoneColour,
  origin: Origin = "lab",
): number | null {
  if (!p.priced || origin === "natural") return null;
  return variantFor(p, carat, colour)?.prices[metal] ?? p.fromPrice;
}

/** Where the piece's stone can come from, for the chosen colour. */
export function originsFor(p: Product, colour?: StoneColour): Origin[] {
  const gem = colour ? colourGem(colour) : gemById[p.gems[0]];
  return gem.origins;
}

/** "Ruby", "Garnet and amethyst": the coloured stones of a piece. */
export const colourText = (p: Product, colour: StoneColour) =>
  andList([colour, ...p.beside].map(colourLabel));

/** "Lab-grown or natural ruby", "Natural garnet and amethyst". */
export function originText(p: Product, colour: StoneColour) {
  const both = colourGem(colour).origins.length > 1;
  return `${both ? "Lab-grown or natural" : "Natural"} ${lower(colourText(p, colour))}`;
}

/** The stones a piece comes in, in a few words: for cards and lists. */
export function stoneLine(p: Product) {
  if (!p.colours) return "Lab-grown or natural diamonds";
  const names = p.colours.map((c) => colourLabel(c));
  if (names.length > 1 && names.every((n) => n.endsWith(" diamond")))
    return `${orList(names.map((n, i) => (i ? lower(n) : n).replace(/ diamond$/, "")))} diamond`;
  if (names.length === 1) return originText(p, p.colours[0]);
  return orList(names.map((n, i) => (i ? lower(n) : n)));
}

/** The piece that stands for each collection, all different in kind. */
const COVERS: Record<string, string> = {
  Aurora: "aurora-six-claw-solitaire-ring",
  Luna: "luna-halo-studs",
  Duetto: "duetto-emerald-cut-and-heart-ring",
  Linea: "linea-bezel-tennis-bracelet",
  Stella: "stella-grand-inside-out-hoops",
  Riviera: "riviera-mixed-shape-tennis-necklace",
  Heirloom: "heirloom-emerald-cut-pave-drops",
  Eternity: "emerald-cut-eternity-band",
  Camellia: "camellia-open-heart-pendant",
  Celeste: "celeste-emerald-cut-halo-ring",
};

export const collectionList = collections.map((c) => {
  const own = products.filter((p) => p.collection === c.name).sort(byFeatured);
  return {
    ...c,
    slug: slugify(c.name),
    products: own,
    cover: own.find((p) => p.slug === COVERS[c.name]) ?? own[0],
  };
});
