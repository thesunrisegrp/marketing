import { asset } from "./asset";
import { type Closure, closureOf, closures } from "./closures";
import { designs, laterPrices } from "./designs";
import { newDesigns } from "./designs-new";
import { ownDesigns } from "./designs-own";
import {
  cutLabel,
  gemById,
  gems,
  isPlainDiamond,
  orList,
  type ShapeId,
  shapeLabel,
  stoneSize,
} from "./stones";
import { ownRender, studioView } from "./studio";

export * from "./stones";

/**
 * The catalog. The launch designs (lib/designs.ts) are priced in US dollars
 * for lab-grown diamonds, by carat weight, in 10, 14 and 18KT gold, platinum
 * and silver. The December designs (lib/designs-new.ts) and our own designs
 * (lib/designs-own.ts) have no prices yet and read "price on request". Every
 * design can be set with the stones that suit it (lib/stones.ts); carat weight
 * and price differ by stone, so those are quoted. Everything is shown with our
 * own studio pictures, one framing per category (scripts/render/studio).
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
      const color = `${family[0].toUpperCase()}${family.slice(1)}`;
      return {
        id: `${karat}k-${family}`,
        label: `${karat}KT ${color} Gold`,
        short: `${karat}KT ${color}`,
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

/** The picture set of a design in a shape: "solitaire-oval". */
export const viewName = (r: ProductRender, shape?: ShapeId) =>
  `${r.kind}-${shape && r.file !== "mixed" ? shape : r.file}`;

/**
 * Path of the studio picture of a piece in a metal and shape. A few stones
 * have a render of their own; for all others this is the piece in diamonds,
 * and the page paints the chosen stone over it (components/StoneLayer.tsx).
 */
export function renderSrc(
  r: ProductRender,
  metal: MetalId,
  shape?: ShapeId,
  stone?: string,
  size: RenderSize = 720,
) {
  const file = shape && r.file !== "mixed" ? shape : r.file;
  const own = stone && ownRender(viewName(r, shape), stone);
  return asset(
    `/studio/${size}/${r.kind}-${metalById[metal].family}-${file}${own ? `-${own}` : ""}.webp`,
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
    synonyms: ["earring", "earrings"],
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
    synonyms: ["necklace", "necklaces", "chain", "choker"],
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
 * The two ways to look at the catalog: every piece in diamonds, or every
 * piece in color. Every category is split this way.
 */
export type Tone = "diamond" | "color";
export const tones: { id: Tone; label: string }[] = [
  { id: "diamond", label: "Diamonds" },
  { id: "color", label: "Color" },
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
      "Aurora is where Aurevane began: a single, exceptional diamond raised on a fine band, so that nothing stands between the stone and the light. Solitaires and trilogy rings, in natural or lab-grown diamonds, or in a gemstone of your choice.",
    motifs: ["dawn", "sunrise", "solitaire", "classic", "signature"],
    mood: ["signature", "classic"],
  },
  {
    name: "Luna",
    meaning: "the moon and the halo of light around it",
    story:
      "Luna frames a center diamond in a halo of smaller stones, the way the moon gathers light around it on a clear night. Halo rings, pendants and studs with a soft, luminous presence.",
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
      "Heirloom draws on the jewelry our grandfathers made: domed bands, broad rims, chandelier lines and statement necklaces, made to be worn at the great occasions and handed down after them.",
    motifs: ["vintage", "heritage", "art deco", "statement", "bridal"],
    mood: ["vintage", "heritage"],
  },
  {
    name: "Eternity",
    meaning: "endless, unbroken: our wedding bands",
    story:
      "Eternity holds our wedding bands: channel, pavé, bezel and prong-set bands made to sit beside an engagement ring and to be worn every day for the rest of a life.",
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
    meaning: "the colors of the sky: our colored stones",
    story:
      "Celeste brings color into the house: ruby, sapphire and emerald, tanzanite and morganite, and lab-grown diamonds in pink, yellow and blue, set alone or beside diamonds.",
    motifs: [
      "color",
      "pink diamond",
      "yellow diamond",
      "blue diamond",
      "gemstone",
    ],
    mood: ["bold", "color"],
  },
];

/** One carat weight of a design in one stone, with its prices. */
export type Variant = {
  stone: string;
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
  /** Drawn for diamonds, or for a colored stone. */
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
  /** Every stone the piece can be set with (ids in lib/stones.ts). */
  stones: string[];
  /** The same for each of its shapes ("mixed" for a piece of several). */
  stonesByShape: Record<string, string[]>;
  /** The stone it is first shown in. */
  stone: string;
  /** The colored stones it was drawn with. */
  drawn: string[];
  /** Other colored stones set in the same piece, beside the chosen one. */
  beside: string[];
  /** How it closes, for earrings. */
  closure?: Closure;
  /** False: price on request. */
  priced: boolean;
  /** Carat weight of the default variant, where weights are listed. */
  carat?: number;
  /** Every carat weight on offer, by stone, with its prices. */
  variants: Variant[];
  /** The carat weights to ask for, where the design has a list of its own. */
  carats?: number[];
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
  tags: string[];
  mood: string[];
  bestseller: boolean;
  isNew: boolean;
  /** Place in the featured order, 0 to 1. */
  rank: number;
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

/**
 * One line on how each launch design is made, by render kind. "The stone" is
 * the one the client chooses.
 */
const CRAFT: Record<string, string> = {
  solitaire:
    "A single stone is raised in fine prongs above a slim band, so the light reaches it from every side.",
  "pave-eng":
    "The center stone sits above a band set halfway around with pavé diamonds.",
  "three-stone":
    "A center stone between two matched side stones: past, present and future.",
  "trillion-side":
    "The center stone is flanked by two triangular trillion diamonds that lengthen the hand.",
  eternity: "Matched stones are set all the way around the band, each by hand.",
  "five-stone":
    "Five matched stones in a shared-prong row across the top of the band.",
  "seven-stone":
    "Seven matched stones in a shared-prong row across the top of the band.",
  "five-stone-color":
    "Colored stones and diamonds take turns in a row of five, each held in fine prongs.",
  "seven-stone-color":
    "Colored stones and diamonds take turns in a row of seven, each held in fine prongs.",
  studs:
    "Four prongs hold each stone high, so the light reaches it from every side.",
  "halo-studs": "Each stud frames its center stone in a halo of diamonds.",
  "cluster-studs": "Small stones gathered into a flower-like cluster.",
  illusion:
    "A bright setting that makes each stud look larger than its weight.",
  "hoop-inout":
    "Stones set inside and outside the hoop, so they show from the front and the side.",
  "hoop-inout-color":
    "Colored stones and diamonds alternate around the hoop, inside and out.",
  "hoop-inout-grand":
    "Larger hoops with stones inside and outside, so they show from the front and the side.",
  "hoop-out": "A close-fitting huggie hoop with a row of stones.",
  "three-stone-huggie": "A small huggie hoop set with three graduated stones.",
  drop: "A fancy-cut drop hangs below a round diamond stud.",
  "drop-color": "A colored drop in a diamond halo, hung below a halo stud.",
  "pendant-solitaire":
    "A single stone on a fine chain, adjustable at 16 and 18 inches.",
  "pendant-halo":
    "The stone is framed by a halo of small diamonds, on a fine chain.",
  cross: "A cross traced in small stones, on a fine chain.",
  "heart-outline": "An open heart traced in small stones, on a fine chain.",
  "circle-color": "A circle of small stones, on a fine chain.",
  "tennis-necklace":
    "A continuous line of matched stones, hand-set link by link.",
  graduated: "Stones graduate in size toward the center of the necklace.",
  station: "Stones set at intervals along a fine chain.",
  tennis:
    "A line of matched stones, each in its own link, with a secure box clasp.",
  "tennis-alternate":
    "Colored stones and diamonds, one after the other, each in its own link, with a secure box clasp.",
  bangle:
    "A flexible bangle set with a line of stones, which opens to slip on.",
  "bridal-oval-double":
    "An oval stone inside two rows of diamonds, on a pavé band.",
  "bridal-radiant-halo":
    "A radiant-cut stone in a double halo, with a trillion diamond on each side.",
  "bridal-radiant-cluster":
    "A radiant-cut stone in a frame of round diamonds, each in its own prongs.",
  "bridal-heart-halo":
    "A heart-cut stone in a halo, with a small pear diamond on each side.",
  "bridal-pear-chevron":
    "A pear-cut stone above a V-shaped pavé band that follows its curve.",
  "bridal-pear-halo": "A pear-cut stone in a halo of diamonds, on a pavé band.",
  "bridal-oval-halo-pears":
    "An oval stone in a halo, with a pear diamond on each side.",
  "bridal-pear-halo-crown":
    "A pear-cut stone in a halo, with a pointed pavé band beneath it like a crown.",
  "bridal-radiant-trapezoid":
    "A radiant-cut stone between two trapezoid diamonds, on a pavé band.",
  "bridal-pear-halo-pears":
    "A pear-cut stone in a halo, with a pear diamond on each side.",
  "bridal-oval-trillion":
    "An oval stone between two trillion diamonds, on a pavé band.",
  "bridal-oval-trapezoid":
    "An oval stone between two trapezoid diamonds, on a pavé band.",
};

/** Bestsellers, by launch design name. */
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

/** Our delivery target: days from payment to door, for every design. */
export const DELIVERY_DAYS = 15;

const ctw = (n: number) => `${n % 1 === 0 ? n.toFixed(0) : String(n)} ct`;

const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

/** "Oval, pear and round". */
const andList = (xs: string[]) =>
  orList(
    xs.map((x, i) => (i ? lower(x) : x)),
    "and",
  );

/** Outlines without straight sides, which a smooth dome can be cut to. */
const CURVED = ["round", "oval", "pear", "marquise", "cushion", "heart"];
/** Stones under this size, in mm across, are pavé and channel stones. */
const PAVE_MM = 2.1;

/**
 * The stones that suit a design in one shape: small settings take only the
 * stones that are also cut small, a rainbow needs a row, and a smooth dome
 * needs an outline without corners. A stone the piece was drawn with is
 * always there.
 */
function stonesFor(view: string, shape: string, drawn: string[]) {
  const { count, across } = studioView(view);
  return gems
    .filter(
      (g) =>
        drawn.includes(g.id) ||
        ((g.small || across >= PAVE_MM) &&
          (!g.row || count >= 5) &&
          (!g.dome || CURVED.includes(shape))),
    )
    .map((g) => g.id);
}

/** The metal that sets off a stone best, for a first look. */
export function firstMetal(collection: string, stone: string): MetalId {
  if (
    [
      "lab-pink-diamond",
      "morganite",
      "pink-sapphire",
      "pink-tourmaline",
      "rose-quartz",
      "brown-diamond",
      "smoky-quartz",
      "garnet",
    ].includes(stone)
  )
    return "14k-rose";
  if (
    /yellow|emerald|ruby|citrine|peridot|tsavorite|turquoise|onyx/.test(stone)
  )
    return "14k-yellow";
  if (!isPlainDiamond(stone)) return "14k-white";
  return ["Linea", "Duetto", "Camellia", "Stella"].includes(collection)
    ? "14k-yellow"
    : "14k-white";
}

function buildCatalog(): Product[] {
  const usedNames = new Set<string>();
  const lists = [designs, newDesigns, ownDesigns];
  // The CAD files and the register go by the numbers of the designs. In the
  // first two lists a number is the place in the list, so these are complete.
  if (designs.length !== 58 || newDesigns.length !== 142)
    throw new Error("Add new designs to lib/designs-own.ts");
  // Pieces drawn in several colors take turns to show each of them.
  let turn = 0;
  return lists.flat().map((d, i) => {
    const sku = d.sku ?? `AV-${String(i + 1).padStart(4, "0")}`;
    const listed = d.variants.length ? d.variants : (laterPrices[sku] ?? []);
    const priced = listed.length > 0;
    const col =
      collections.find((c) => c.name === d.collection) ?? collections[0];
    const cat = categoryById[d.category];
    let name = d.name.includes(col.name) ? d.name : `${col.name} ${d.name}`;
    if (usedNames.has(name)) name = `${col.name} Grand ${d.name}`;
    usedNames.add(name);

    const mixed = d.shapes[0] === "mixed";
    const known = d.shapes.filter((s): s is ShapeId => s !== "mixed");
    const also = d.also ?? [];
    const drawn = d.stones ?? [];
    // Listed prices are for lab-grown diamonds; the rest starts with a diamond.
    const stone = drawn.length
      ? drawn[turn++ % drawn.length]
      : priced
        ? "lab-diamond"
        : "diamond";
    const step = goldStep(listed);
    const variants: Variant[] = listed.map((v) => ({
      stone: v.stone ?? "lab-diamond",
      carat: v.carat,
      prices: pricesFrom(v.p10, v.p14, step),
    }));
    const first = variants.find((v) => v.stone === stone);
    const fromPrice = priced
      ? Math.min(
          ...variants.flatMap((v) => Object.values(v.prices) as number[]),
        )
      : null;
    const render: ProductRender = { kind: d.kind, file: d.shapes[0] };
    const byShape = Object.fromEntries(
      d.shapes.map((s) => [s, stonesFor(`${d.kind}-${s}`, s, drawn)]),
    );
    const stones = gems
      .map((g) => g.id)
      .filter((id) => d.shapes.some((s) => byShape[s].includes(id)));
    const defaultMetal = firstMetal(col.name, stone);
    const shapeNames = known.map((s) => shapeLabel(s).toLowerCase());
    const craft = d.craft ?? CRAFT[d.kind] ?? "";
    const pair = d.category === "earrings";
    const closure = pair ? closures[d.closure ?? closureOf[d.kind]] : undefined;
    if (pair && !closure) throw new Error(`No closure for ${name}`);

    const description = [
      `${name} ${pair ? "belong" : "belongs"} to our ${col.name} collection (${col.meaning}).`,
      craft,
      `Choose ${pair ? "them" : "it"} in a natural or lab-grown diamond, or in any of ${stones.filter((s) => !isPlainDiamond(s)).length} other stones that suit the design${known.length > 1 ? `, in ${orList(shapeNames)} cut` : ""}.`,
      closure?.sentence,
      `Each stone is set by hand in our own workshop, and the ${pair ? "pair" : "piece"} is polished and inspected before it leaves.`,
      `Made to order in 10KT, 14KT or 18KT yellow, rose or white gold, 950 platinum or 925 sterling silver, in about ${DELIVERY_DAYS} days, with a complimentary certificate.`,
    ]
      .filter(Boolean)
      .join(" ");

    const tags = [
      cat.label,
      cat.singular,
      typeLabel(d.category, d.type),
      d.name,
      d.kind.replace(/-/g, " "),
      "lab grown lab created natural",
      ...shapeNames,
      ...also,
      ...cat.synonyms,
      ...col.motifs,
      ...col.mood,
    ];

    const list = lists.find((l) => l.includes(d)) ?? designs;
    return {
      id: String(i + 1),
      sku,
      slug: slugify(name),
      name,
      collection: col.name,
      collectionSlug: slugify(col.name),
      collectionMeaning: col.meaning,
      category: d.category,
      type: d.type,
      tone: drawn.length ? "color" : "diamond",
      style: d.name,
      shape: known[0] ?? "round",
      shapes: known,
      also,
      shapeKnown: !mixed,
      stones,
      stonesByShape: byShape,
      stone,
      drawn,
      beside: d.beside ?? [],
      closure,
      priced,
      carat: first?.carat,
      variants,
      carats: d.carats,
      metals: OFFERED,
      defaultMetal,
      prices: first?.prices ?? {},
      fromPrice,
      image: renderSrc(render, defaultMetal, undefined, stone, 1600),
      alt: `${name} in ${metalName(defaultMetal)}`,
      render,
      description,
      tags,
      mood: col.mood,
      bestseller: priced && BESTSELLERS.has(d.name),
      isNew: list === ownDesigns,
      rank: (list.indexOf(d) + 0.5) / list.length,
    } satisfies Product;
  });
}

export const products: Product[] = buildCatalog();
export const productBySlug = new Map(products.map((p) => [p.slug, p]));

/** Bestsellers first, then launch, December and own designs in turn. */
export const byFeatured = (a: Product, b: Product) =>
  Number(b.bestseller) - Number(a.bestseller) || a.rank - b.rank;

/** The metal that suits a stone best, for a first look at the piece. */
export const metalWith = (p: Product, stone = p.stone) =>
  stone === p.stone ? p.defaultMetal : firstMetal(p.collection, stone);

/** The stones on offer for the piece in this shape. */
export const stonesIn = (p: Product, shape: ShapeId) =>
  p.stonesByShape[p.shapeKnown ? shape : "mixed"] ?? p.stones;

/** The first shape of the piece that this stone can be cut to. */
export const shapeWith = (p: Product, stone = p.stone) =>
  p.shapes.find((s) => p.stonesByShape[s].includes(stone)) ?? p.shape;

/** The colors that the "color" view of the catalog takes in turn. */
const SHOWN_IN = [
  "ruby",
  "sapphire",
  "emerald",
  "pink-sapphire",
  "tanzanite",
  "yellow-sapphire",
  "aquamarine",
  "amethyst",
];

/** The stone a piece is shown in when only a tone is asked for. */
export function stoneInTone(p: Product, tone?: Tone) {
  if (tone === "diamond")
    return isPlainDiamond(p.stone)
      ? p.stone
      : p.variants.some((v) => v.stone === "lab-diamond")
        ? "lab-diamond"
        : "diamond";
  if (tone === "color" && isPlainDiamond(p.stone)) {
    const fit = SHOWN_IN.filter((s) => p.stones.includes(s));
    return fit[Number(p.id) % fit.length] ?? p.stone;
  }
  return p.stone;
}

/** The page of a piece, opened in this stone and metal. */
export function productHref(p: Product, stone?: string, metal?: MetalId) {
  const query = new URLSearchParams();
  if (stone && stone !== p.stone) query.set("stone", stone);
  if (metal && metal !== p.defaultMetal) query.set("metal", metal);
  return `/product/${p.slug}${query.size ? `?${query}` : ""}`;
}

/** The first of these stones that the piece can be set with. */
export const stoneIn = (p: Product, ids: string[]) =>
  ids.find((id) => p.stones.includes(id));

/** The listed carat weight nearest to the one asked for, in this stone. */
export function variantFor(p: Product, carat?: number, stone = p.stone) {
  const own = p.variants.filter((v) => v.stone === stone);
  return own.find((v) => v.carat === carat) ?? (own[0] as Variant | undefined);
}

/**
 * Carat weights to ask for where a design has no price list yet, by category
 * and kind of piece. They guide the quote; they are not a price list.
 */
const WISHES: Record<CategoryId, Partial<Record<TypeId, number[]>>> = {
  rings: {
    solitaire: [1, 1.5, 2, 3],
    halo: [1, 1.5, 2, 3],
    "two-stone": [1, 1.5, 2, 3],
    "three-stone": [1, 1.5, 2, 3],
    band: [0.5, 1, 2, 3],
    open: [0.5, 1, 1.5, 2],
  },
  earrings: {
    studs: [1, 2, 3, 4],
    hoops: [0.5, 1, 2, 3],
    drops: [1, 2, 3, 5],
  },
  necklaces: {
    tennis: [5, 8, 10, 15],
    half: [2, 3, 5, 8],
    station: [1, 2, 3, 5],
    drops: [2, 3, 5, 8],
  },
  bracelets: {
    tennis: [3, 5, 8, 10],
    chain: [0.5, 1, 2, 3],
    cuff: [1, 2, 3, 5],
  },
  pendants: {
    solitaire: [0.5, 1, 1.5, 2],
    halo: [0.5, 1, 1.5, 2],
    heart: [0.25, 0.5, 1, 2],
    motif: [0.25, 0.5, 1, 2],
  },
};

/**
 * The smallest total weight for a kind of piece in one cut, where smaller
 * stones could not be held. The CAD models showed which.
 */
const SMALLEST: Record<string, Partial<Record<ShapeId, number>>> = {
  // Lighter baguettes are too narrow for the two rails.
  "eternity-channel": { baguette: 1.5 },
};

/** The sizes a design is made in, as the carat weights of a diamond. */
export const sizesOf = (p: Product, shape = p.shape) =>
  p.priced
    ? [...new Set(p.variants.map((v) => v.carat))].sort((a, b) => a - b)
    : (p.carats ?? WISHES[p.category][p.type] ?? []).filter(
        (c) => c >= (SMALLEST[p.render.kind]?.[shape] ?? 0),
      );

/**
 * Price of a product in a metal, carat weight and stone, or null for price on
 * request. Only lab-grown diamonds have listed prices: carat weight and price
 * differ from stone to stone, so every other stone is quoted.
 */
export function priceFor(
  p: Product,
  metal: MetalId,
  carat?: number,
  stone = p.stone,
): number | null {
  return variantFor(p, carat, stone)?.prices[metal] ?? null;
}

/** The stones of a piece in a sentence: "natural garnet with amethyst". */
export function stoneText(p: Product, stone = p.stone) {
  const main = gemById[stone].name;
  return p.beside.length
    ? `${main} with ${orList(
        p.beside.map((b) => gemById[b].label.toLowerCase()),
        "and",
      )}`
    : main;
}

/** The same at the start of a line, for cards and lists. */
export function stoneLine(p: Product, stone?: string) {
  // A design without a price is first shown in a diamond of either kind.
  if (!stone && p.stone === "diamond") return "Natural or lab-grown diamond";
  const t = stoneText(p, stone);
  return t[0].toUpperCase() + t.slice(1);
}

/** What a client has chosen on the page of a piece. */
export type Choice = {
  stone: string;
  shape: ShapeId;
  metal: MetalId;
  carat?: number;
  /** As the page shows it, in the sizes of the client's country. */
  size?: string;
  engraving?: string;
};

/** Pieces with one stone, or a matched pair, whose size follows from the weight. */
const SINGLE: Record<string, number> = {
  solitaire: 1,
  "pendant-solitaire": 1,
  studs: 2,
  spiral: 1,
  tulip: 1,
  "sunray-signet": 1,
  "fluted-band": 1,
  "sunray-medallion": 1,
  "fluted-huggies": 2,
};

/** "about 6.5 mm", "each about 5.2 mm": where a weight settles the size. */
export function measureOf(p: Product, shape: ShapeId, carat?: number) {
  const n = SINGLE[p.render.kind];
  return n && carat
    ? `${n > 1 ? "each " : ""}about ${stoneSize(shape, carat / n)}`
    : "";
}

/** The choice in a few words, for the bag, a message or the certificate. */
export function choiceWords(p: Product, c: Omit<Choice, "metal">) {
  const listed = p.variants.some((v) => v.stone === c.stone);
  return [
    stoneLine(p, c.stone),
    p.shapeKnown ? cutLabel(c.shape) : "",
    c.carat
      ? listed || isPlainDiamond(c.stone)
        ? ctw(c.carat)
        : `the size of ${ctw(c.carat)}`
      : "",
    c.size ? `ring size ${c.size}` : "",
    c.engraving ? `engraved “${c.engraving}”` : "",
  ].filter(Boolean);
}

/** The specification of a piece, as chosen. */
export function specsFor(p: Product, c: Choice): [string, string][] {
  const gem = gemById[c.stone];
  const listed = p.variants.some((v) => v.stone === c.stone);
  const measure = measureOf(p, c.shape, c.carat);
  const metal = metalById[c.metal];
  const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
  const rows: [string, string | undefined | false][] = [
    ["Stone", stoneLine(p, c.stone)],
    [
      "Origin",
      gem.origin === "lab" ? "Grown in a laboratory" : "Formed in the earth",
    ],
    [
      "Shape",
      p.shapeKnown
        ? p.also.length
          ? andList([c.shape, ...p.also].map(shapeLabel))
          : shapeLabel(c.shape)
        : andList(p.also.map(shapeLabel)),
    ],
    [
      "Total carat weight",
      !c.carat
        ? "Chosen with you, to suit your size and budget"
        : listed
          ? `${ctw(c.carat)}, approximate. Your certificate states the exact weight`
          : isPlainDiamond(c.stone)
            ? `About ${ctw(c.carat)}, confirmed with your price`
            : `The size of ${ctw(c.carat)} in diamond; its own weight is confirmed with your price`,
    ],
    ["Stone size", measure && upper(measure)],
    ["Metal", metal.label],
    [
      "Purity",
      metal.karat
        ? `${{ 10: "41.7", 14: "58.5", 18: "75" }[metal.karat]}% pure gold`
        : metal.id === "platinum"
          ? "95% pure platinum"
          : "92.5% pure silver",
    ],
    [
      "Finish",
      metal.family === "white" && "Rhodium plated, for a bright white color",
    ],
    ["Ring size", p.category === "rings" && (c.size || "Your choice")],
    [p.closure?.title ?? "", p.closure?.label],
    ["Engraving", c.engraving && `“${c.engraving}”`],
    [
      "Chain",
      (p.category === "necklaces" || p.category === "pendants") &&
        '16" or 18", adjustable',
    ],
    ["Length", p.category === "bracelets" && '7", other lengths on request'],
    ["Collection", p.collection],
    ["Certificate", "Complimentary"],
    ["Item number", p.sku],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}

/** The piece that stands for each collection, all different in kind. */
const COVERS: Record<string, string> = {
  Aurora: "aurora-six-prong-solitaire-ring",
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
