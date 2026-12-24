import type { CategoryId, ShapeId, TypeId } from "./catalog";
import type { ClosureId } from "./closures";

/**
 * The launch catalog (December 2026): every design the directors chose,
 * with its carat weights and our prices in USD for 10KT and 14KT gold.
 * 18KT gold, platinum and silver are priced from these in catalog.ts
 * (pricesFrom). The designs that came later, without prices, are in
 * designs-new.ts and designs-own.ts. Pieces are shown with our own studio
 * renders (scripts/render/studio).
 */
export type DesignVariant = {
  /** The stone these prices are for: a lab-grown diamond unless it says so. */
  stone?: string;
  /** Total carat weight. */
  carat: number;
  p10: number;
  p14: number;
};

export type Design = {
  /** Its number, "AV-0201" (or its place in the first two lists). */
  sku?: string;
  name: string;
  category: CategoryId;
  /** Kind of piece within its category (solitaire, studs, tennis…). */
  type: TypeId;
  /** Studio picture set: public/studio/<size>/<kind>-<metal>-<shape>.webp. */
  kind: string;
  /** Shapes on offer; "mixed" for a piece set with several shapes. */
  shapes: (ShapeId | "mixed")[];
  /** Other shapes set in the same piece, for search and the specification. */
  also?: ShapeId[];
  /** The colored stones it was drawn with; it is first shown in one of them. */
  stones?: string[];
  /** Other colored stones set in the same piece, beside the one on offer. */
  beside?: string[];
  collection: string;
  /** One line on how the piece is made (or CRAFT in catalog.ts, by kind). */
  craft?: string;
  /** How an earring closes (or closureOf in closures.ts, by kind). */
  closure?: ClosureId;
  /** Total carat weights to ask for (or WISHES in catalog.ts, by type). */
  carats?: number[];
  /** Carat weights with their prices. None: price on request. */
  variants: DesignVariant[];
};

/**
 * Prices for designs of the later lists, by number ("AV-0059"). A design stays
 * in its list when it gets a price: its number follows from its place, and the
 * CAD files and the register go by that number.
 */
export const laterPrices: Record<string, DesignVariant[]> = {};

export const designs: Design[] = [
  {
    name: "Solitaire Ring",
    category: "rings",
    type: "solitaire",
    kind: "solitaire",
    shapes: ["round"],
    collection: "Aurora",
    variants: [
      {
        carat: 0.5,
        p10: 518,
        p14: 738,
      },
      {
        carat: 0.75,
        p10: 658,
        p14: 778,
      },
      {
        carat: 1.0,
        p10: 778,
        p14: 918,
      },
      {
        carat: 1.5,
        p10: 918,
        p14: 1178,
      },
      {
        carat: 2.0,
        p10: 1178,
        p14: 1358,
      },
      {
        carat: 3.0,
        p10: 1558,
        p14: 1818,
      },
      {
        carat: 4.0,
        p10: 1958,
        p14: 2338,
      },
    ],
  },
  {
    name: "Round Studs",
    category: "earrings",
    type: "studs",
    kind: "studs",
    shapes: ["round"],
    collection: "Stella",
    variants: [
      {
        carat: 0.5,
        p10: 258,
        p14: 338,
      },
      {
        carat: 0.75,
        p10: 398,
        p14: 478,
      },
      {
        carat: 1.0,
        p10: 478,
        p14: 518,
      },
      {
        carat: 1.5,
        p10: 518,
        p14: 658,
      },
      {
        carat: 2.0,
        p10: 778,
        p14: 778,
      },
      {
        carat: 3.0,
        p10: 1038,
        p14: 1178,
      },
      {
        carat: 4.0,
        p10: 1698,
        p14: 1958,
      },
      {
        stone: "lab-pink-diamond",
        carat: 1.0,
        p10: 518,
        p14: 658,
      },
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1178,
        p14: 1298,
      },
      {
        stone: "lab-pink-diamond",
        carat: 3.0,
        p10: 1698,
        p14: 1818,
      },
      {
        stone: "lab-pink-diamond",
        carat: 4.0,
        p10: 2598,
        p14: 2858,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 1.0,
        p10: 518,
        p14: 658,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1178,
        p14: 1298,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 3.0,
        p10: 1818,
        p14: 1958,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 4.0,
        p10: 2738,
        p14: 2998,
      },
      {
        stone: "lab-blue-diamond",
        carat: 1.0,
        p10: 518,
        p14: 658,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1038,
        p14: 1038,
      },
      {
        stone: "lab-blue-diamond",
        carat: 3.0,
        p10: 1558,
        p14: 1698,
      },
      {
        stone: "lab-blue-diamond",
        carat: 4.0,
        p10: 2478,
        p14: 2738,
      },
    ],
  },
  {
    name: "Flex Bangle",
    category: "bracelets",
    type: "cuff",
    kind: "bangle",
    shapes: ["round"],
    collection: "Riviera",
    variants: [
      {
        carat: 1.5,
        p10: 1450,
        p14: 2020,
      },
      {
        carat: 3.0,
        p10: 1818,
        p14: 2478,
      },
      {
        carat: 5.0,
        p10: 2478,
        p14: 3258,
      },
      {
        carat: 7.0,
        p10: 3118,
        p14: 4038,
      },
      {
        carat: 10.0,
        p10: 4418,
        p14: 5458,
      },
    ],
  },
  {
    name: "Solitaire Pendant",
    category: "pendants",
    type: "solitaire",
    kind: "pendant-solitaire",
    shapes: ["round"],
    collection: "Stella",
    variants: [
      {
        carat: 0.5,
        p10: 410,
        p14: 560,
      },
      {
        carat: 0.75,
        p10: 470,
        p14: 630,
      },
      {
        carat: 1.0,
        p10: 530,
        p14: 690,
      },
      {
        carat: 1.5,
        p10: 660,
        p14: 820,
      },
      {
        carat: 2.0,
        p10: 860,
        p14: 950,
      },
      {
        carat: 3.0,
        p10: 1298,
        p14: 1438,
      },
      {
        carat: 4.0,
        p10: 1818,
        p14: 1958,
      },
      {
        carat: 5.0,
        p10: 2218,
        p14: 2478,
      },
    ],
  },
  {
    name: "Three-Stone Ring",
    category: "rings",
    type: "three-stone",
    kind: "three-stone",
    shapes: ["round"],
    collection: "Aurora",
    variants: [
      {
        carat: 1.0,
        p10: 918,
        p14: 1178,
      },
      {
        carat: 1.5,
        p10: 1038,
        p14: 1298,
      },
      {
        carat: 2.0,
        p10: 1298,
        p14: 1558,
      },
    ],
  },
  {
    name: "Five-Stone Ring",
    category: "rings",
    type: "band",
    kind: "five-stone",
    shapes: ["round"],
    collection: "Eternity",
    variants: [
      {
        carat: 1.0,
        p10: 658,
        p14: 918,
      },
      {
        carat: 1.5,
        p10: 758,
        p14: 1038,
      },
      {
        carat: 2.0,
        p10: 918,
        p14: 1098,
      },
    ],
  },
  {
    name: "Seven-Stone Ring",
    category: "rings",
    type: "band",
    kind: "seven-stone",
    shapes: ["round"],
    collection: "Eternity",
    variants: [
      {
        carat: 1.0,
        p10: 658,
        p14: 918,
      },
      {
        carat: 1.5,
        p10: 758,
        p14: 1038,
      },
      {
        carat: 2.0,
        p10: 918,
        p14: 1098,
      },
    ],
  },
  {
    name: "Station Necklace",
    category: "necklaces",
    type: "station",
    kind: "station",
    shapes: ["round"],
    collection: "Riviera",
    variants: [
      {
        carat: 1.0,
        p10: 918,
        p14: 1298,
      },
      {
        carat: 2.0,
        p10: 1298,
        p14: 1818,
      },
    ],
  },
  {
    name: "Tennis Necklace",
    category: "necklaces",
    type: "tennis",
    kind: "tennis-necklace",
    shapes: ["round"],
    collection: "Riviera",
    variants: [
      {
        carat: 5.0,
        p10: 3518,
        p14: 4678,
      },
      {
        carat: 7.0,
        p10: 4158,
        p14: 5598,
      },
      {
        carat: 10.0,
        p10: 4678,
        p14: 6378,
      },
    ],
  },
  {
    name: "Tennis Bracelet",
    category: "bracelets",
    type: "tennis",
    kind: "tennis",
    shapes: ["round"],
    collection: "Riviera",
    variants: [
      {
        carat: 1.0,
        p10: 1178,
        p14: 1698,
      },
      {
        carat: 2.0,
        p10: 1230,
        p14: 1600,
      },
      {
        carat: 3.0,
        p10: 1470,
        p14: 1860,
      },
      {
        carat: 5.0,
        p10: 1958,
        p14: 2598,
      },
      {
        carat: 7.0,
        p10: 2598,
        p14: 3378,
      },
    ],
  },
  {
    name: "Graduated Necklace",
    category: "necklaces",
    type: "tennis",
    kind: "graduated",
    shapes: ["round"],
    collection: "Heirloom",
    variants: [
      {
        carat: 7.0,
        p10: 4818,
        p14: 6498,
      },
      {
        carat: 10.0,
        p10: 5198,
        p14: 7278,
      },
      {
        carat: 15.0,
        p10: 6638,
        p14: 8578,
      },
      {
        carat: 20.0,
        p10: 8378,
        p14: 11058,
      },
    ],
  },
  {
    name: "Cross Pendant",
    category: "pendants",
    type: "motif",
    kind: "cross",
    shapes: ["round"],
    collection: "Camellia",
    variants: [
      {
        carat: 0.5,
        p10: 520,
        p14: 710,
      },
      {
        carat: 0.75,
        p10: 600,
        p14: 810,
      },
      {
        carat: 1.0,
        p10: 680,
        p14: 910,
      },
      {
        carat: 1.5,
        p10: 840,
        p14: 1090,
      },
      {
        carat: 2.0,
        p10: 990,
        p14: 1270,
      },
    ],
  },
  {
    name: "Heart Pendant",
    category: "pendants",
    type: "heart",
    kind: "heart-outline",
    shapes: ["round"],
    collection: "Camellia",
    variants: [
      {
        carat: 0.25,
        p10: 460,
        p14: 650,
      },
      {
        carat: 0.5,
        p10: 540,
        p14: 740,
      },
      {
        carat: 1.0,
        p10: 700,
        p14: 940,
      },
      {
        carat: 1.5,
        p10: 860,
        p14: 1120,
      },
    ],
  },
  {
    name: "Round Eternity Band",
    category: "rings",
    type: "band",
    kind: "eternity",
    shapes: ["round"],
    collection: "Eternity",
    variants: [
      {
        carat: 1.0,
        p10: 518,
        p14: 698,
      },
      {
        carat: 2.0,
        p10: 658,
        p14: 838,
      },
      {
        carat: 3.0,
        p10: 1018,
        p14: 1278,
      },
      {
        carat: 4.0,
        p10: 1378,
        p14: 1698,
      },
      {
        carat: 5.0,
        p10: 1698,
        p14: 2078,
      },
    ],
  },
  {
    name: "Pavé Solitaire Ring",
    category: "rings",
    type: "solitaire",
    kind: "pave-eng",
    shapes: ["round"],
    collection: "Aurora",
    variants: [
      {
        carat: 1.0,
        p10: 778,
        p14: 918,
      },
      {
        carat: 1.5,
        p10: 918,
        p14: 1038,
      },
      {
        carat: 2.0,
        p10: 1178,
        p14: 1298,
      },
      {
        carat: 3.0,
        p10: 1698,
        p14: 1958,
      },
    ],
  },
  {
    name: "Cluster Studs",
    category: "earrings",
    type: "studs",
    kind: "cluster-studs",
    shapes: ["round"],
    collection: "Camellia",
    variants: [
      {
        carat: 0.25,
        p10: 398,
        p14: 518,
      },
      {
        carat: 0.5,
        p10: 518,
        p14: 658,
      },
      {
        carat: 1.0,
        p10: 658,
        p14: 918,
      },
      {
        carat: 1.5,
        p10: 778,
        p14: 1038,
      },
      {
        carat: 2.0,
        p10: 1038,
        p14: 1358,
      },
    ],
  },
  {
    name: "Inside-Out Hoops",
    category: "earrings",
    type: "hoops",
    kind: "hoop-inout",
    shapes: ["round"],
    collection: "Stella",
    variants: [
      {
        carat: 2.0,
        p10: 1298,
        p14: 1818,
      },
      {
        carat: 3.0,
        p10: 1438,
        p14: 1898,
      },
    ],
  },
  {
    name: "Grand Inside-Out Hoops",
    category: "earrings",
    type: "hoops",
    kind: "hoop-inout-grand",
    shapes: ["round"],
    collection: "Stella",
    variants: [
      {
        carat: 2.0,
        p10: 1080,
        p14: 1390,
      },
      {
        carat: 3.0,
        p10: 1350,
        p14: 1680,
      },
      {
        carat: 4.0,
        p10: 1670,
        p14: 2070,
      },
      {
        carat: 5.0,
        p10: 1980,
        p14: 2430,
      },
    ],
  },
  {
    name: "Huggie Hoops",
    category: "earrings",
    type: "hoops",
    kind: "hoop-out",
    shapes: ["round"],
    collection: "Stella",
    variants: [
      {
        carat: 2.0,
        p10: 1558,
        p14: 2078,
      },
      {
        carat: 3.0,
        p10: 2218,
        p14: 2998,
      },
      {
        carat: 4.0,
        p10: 2338,
        p14: 3258,
      },
      {
        carat: 5.0,
        p10: 2998,
        p14: 3898,
      },
    ],
  },
  {
    name: "Emerald-Cut Eternity Band",
    category: "rings",
    type: "band",
    kind: "eternity",
    shapes: ["emerald"],
    collection: "Eternity",
    variants: [
      {
        carat: 2.0,
        p10: 1038,
        p14: 1178,
      },
      {
        carat: 3.0,
        p10: 1298,
        p14: 1558,
      },
    ],
  },
  {
    name: "Radiant-Cut Eternity Band",
    category: "rings",
    type: "band",
    kind: "eternity",
    shapes: ["radiant"],
    collection: "Eternity",
    variants: [
      {
        carat: 2.0,
        p10: 1038,
        p14: 1178,
      },
      {
        carat: 3.0,
        p10: 1298,
        p14: 1558,
      },
    ],
  },
  {
    name: "Emerald-Cut Tennis Bracelet",
    category: "bracelets",
    type: "tennis",
    kind: "tennis",
    shapes: ["emerald"],
    collection: "Riviera",
    variants: [
      {
        carat: 5.0,
        p10: 3638,
        p14: 4678,
      },
      {
        carat: 7.0,
        p10: 4038,
        p14: 5198,
      },
      {
        carat: 10.0,
        p10: 4938,
        p14: 6118,
      },
    ],
  },
  {
    name: "Oval Eternity Band",
    category: "rings",
    type: "band",
    kind: "eternity",
    shapes: ["oval"],
    collection: "Eternity",
    variants: [
      {
        carat: 2.0,
        p10: 1038,
        p14: 1178,
      },
      {
        carat: 3.0,
        p10: 1298,
        p14: 1558,
      },
      {
        carat: 4.0,
        p10: 2078,
        p14: 2598,
      },
    ],
  },
  {
    name: "Pear Tennis Bracelet",
    category: "bracelets",
    type: "tennis",
    kind: "tennis",
    shapes: ["pear"],
    collection: "Riviera",
    variants: [
      {
        carat: 5.0,
        p10: 3118,
        p14: 4158,
      },
      {
        carat: 7.0,
        p10: 3378,
        p14: 4298,
      },
    ],
  },
  {
    name: "Oval Tennis Bracelet",
    category: "bracelets",
    type: "tennis",
    kind: "tennis",
    shapes: ["oval"],
    collection: "Riviera",
    variants: [
      {
        carat: 5.5,
        p10: 2858,
        p14: 3518,
      },
      {
        carat: 7.5,
        p10: 3518,
        p14: 4418,
      },
      {
        carat: 10.0,
        p10: 5198,
        p14: 6498,
      },
    ],
  },
  {
    name: "Fancy-Cut Solitaire Ring",
    category: "rings",
    type: "solitaire",
    kind: "solitaire",
    shapes: ["radiant", "pear", "oval", "princess"],
    collection: "Aurora",
    variants: [
      {
        carat: 1.0,
        p10: 658,
        p14: 778,
      },
      {
        carat: 2.0,
        p10: 1038,
        p14: 1178,
      },
      {
        carat: 3.0,
        p10: 1558,
        p14: 1818,
      },
      {
        carat: 4.0,
        p10: 1958,
        p14: 2218,
      },
      {
        carat: 5.0,
        p10: 2338,
        p14: 2598,
      },
    ],
  },
  {
    name: "Emerald-Cut Ring with Trillion Side Stones",
    category: "rings",
    type: "three-stone",
    kind: "trillion-side",
    shapes: ["emerald"],
    also: ["trillion"],
    collection: "Aurora",
    variants: [
      {
        carat: 3.0,
        p10: 1818,
        p14: 2218,
      },
    ],
  },
  {
    name: "Radiant Three-Stone Ring",
    category: "rings",
    type: "three-stone",
    kind: "three-stone",
    shapes: ["radiant"],
    collection: "Aurora",
    variants: [
      {
        carat: 1.0,
        p10: 918,
        p14: 1298,
      },
      {
        carat: 2.0,
        p10: 1298,
        p14: 1558,
      },
    ],
  },
  {
    name: "Fancy-Cut Studs",
    category: "earrings",
    type: "studs",
    kind: "studs",
    shapes: ["princess", "oval", "radiant", "heart"],
    collection: "Stella",
    variants: [
      {
        carat: 1.0,
        p10: 518,
        p14: 658,
      },
      {
        carat: 2.0,
        p10: 1038,
        p14: 1298,
      },
      {
        carat: 3.0,
        p10: 1298,
        p14: 1438,
      },
      {
        carat: 4.0,
        p10: 1698,
        p14: 1818,
      },
      {
        carat: 5.0,
        p10: 2338,
        p14: 2478,
      },
    ],
  },
  {
    name: "Oval Ring with Trillion Side Stones",
    category: "rings",
    type: "three-stone",
    kind: "trillion-side",
    shapes: ["oval"],
    also: ["trillion"],
    collection: "Aurora",
    variants: [
      {
        carat: 3.0,
        p10: 1818,
        p14: 2218,
      },
    ],
  },
  {
    name: "Oval Three-Stone Ring",
    category: "rings",
    type: "three-stone",
    kind: "three-stone",
    shapes: ["oval"],
    collection: "Aurora",
    variants: [
      {
        carat: 1.0,
        p10: 918,
        p14: 1298,
      },
      {
        carat: 2.0,
        p10: 1298,
        p14: 1698,
      },
    ],
  },
  {
    name: "Halo Pendant",
    category: "pendants",
    type: "halo",
    kind: "pendant-halo",
    shapes: ["round"],
    collection: "Luna",
    variants: [
      {
        carat: 0.5,
        p10: 398,
        p14: 658,
      },
      {
        carat: 1.0,
        p10: 620,
        p14: 810,
      },
      {
        carat: 1.5,
        p10: 658,
        p14: 1038,
      },
    ],
  },
  {
    name: "Halo Studs",
    category: "earrings",
    type: "studs",
    kind: "halo-studs",
    shapes: ["round"],
    collection: "Luna",
    variants: [
      {
        carat: 1.0,
        p10: 778,
        p14: 1038,
      },
      {
        carat: 1.5,
        p10: 1038,
        p14: 1298,
      },
      {
        carat: 2.0,
        p10: 1118,
        p14: 1438,
      },
    ],
  },
  {
    name: "Three-Stone Huggies",
    category: "earrings",
    type: "hoops",
    kind: "three-stone-huggie",
    shapes: ["round"],
    collection: "Stella",
    variants: [
      {
        carat: 1.0,
        p10: 918,
        p14: 1178,
      },
      {
        carat: 1.5,
        p10: 1178,
        p14: 1438,
      },
      {
        carat: 2.0,
        p10: 1298,
        p14: 1698,
      },
    ],
  },
  {
    name: "Illusion Studs",
    category: "earrings",
    type: "studs",
    kind: "illusion",
    shapes: ["princess"],
    collection: "Heirloom",
    variants: [
      {
        carat: 1.0,
        p10: 630,
        p14: 810,
      },
      {
        carat: 2.0,
        p10: 930,
        p14: 1140,
      },
      {
        carat: 3.0,
        p10: 1200,
        p14: 1440,
      },
      {
        carat: 5.0,
        p10: 1720,
        p14: 1990,
      },
    ],
  },
  {
    name: "Emerald and Round Drops",
    category: "earrings",
    type: "drops",
    kind: "drop",
    shapes: ["emerald"],
    also: ["round"],
    collection: "Heirloom",
    variants: [
      {
        carat: 4.0,
        p10: 1558,
        p14: 1698,
      },
      {
        carat: 5.0,
        p10: 2078,
        p14: 2338,
      },
    ],
  },
  {
    name: "Oval and Round Drops",
    category: "earrings",
    type: "drops",
    kind: "drop",
    shapes: ["oval"],
    also: ["round"],
    collection: "Heirloom",
    variants: [
      {
        carat: 4.0,
        p10: 1558,
        p14: 1818,
      },
      {
        carat: 6.0,
        p10: 2338,
        p14: 2738,
      },
    ],
  },
  {
    name: "Pear and Round Drops",
    category: "earrings",
    type: "drops",
    kind: "drop",
    shapes: ["pear"],
    also: ["round"],
    collection: "Heirloom",
    variants: [
      {
        carat: 4.0,
        p10: 1558,
        p14: 1698,
      },
      {
        carat: 6.0,
        p10: 2478,
        p14: 2738,
      },
    ],
  },
  {
    name: "Mixed-Shape Tennis Bracelet",
    category: "bracelets",
    type: "tennis",
    kind: "tennis",
    shapes: ["mixed"],
    also: ["oval", "emerald", "pear", "round", "princess", "marquise"],
    collection: "Riviera",
    variants: [
      {
        carat: 7.0,
        p10: 2998,
        p14: 3778,
      },
      {
        carat: 9.0,
        p10: 3898,
        p14: 4818,
      },
    ],
  },
  {
    name: "Alternating Five-Stone Ring",
    category: "rings",
    type: "band",
    kind: "five-stone-color",
    shapes: ["round"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 1.0,
        p10: 918,
        p14: 1178,
      },
      {
        stone: "lab-pink-diamond",
        carat: 1.5,
        p10: 918,
        p14: 1298,
      },
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1178,
        p14: 1438,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 1.0,
        p10: 918,
        p14: 1178,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 1.5,
        p10: 1038,
        p14: 1298,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1178,
        p14: 1558,
      },
      {
        stone: "lab-blue-diamond",
        carat: 1.0,
        p10: 1178,
        p14: 1558,
      },
      {
        stone: "lab-blue-diamond",
        carat: 1.5,
        p10: 918,
        p14: 1178,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1178,
        p14: 1438,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Alternating Hoops",
    category: "earrings",
    type: "hoops",
    kind: "hoop-inout-color",
    shapes: ["round"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1438,
        p14: 1818,
      },
      {
        stone: "lab-pink-diamond",
        carat: 3.0,
        p10: 2078,
        p14: 2738,
      },
      {
        stone: "lab-pink-diamond",
        carat: 4.0,
        p10: 2858,
        p14: 3778,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1438,
        p14: 1958,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 3.0,
        p10: 2078,
        p14: 2738,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 4.0,
        p10: 2858,
        p14: 3778,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1298,
        p14: 1818,
      },
      {
        stone: "lab-blue-diamond",
        carat: 3.0,
        p10: 1958,
        p14: 2598,
      },
      {
        stone: "lab-blue-diamond",
        carat: 4.0,
        p10: 2738,
        p14: 3638,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Alternating Seven-Stone Ring",
    category: "rings",
    type: "band",
    kind: "seven-stone-color",
    shapes: ["round"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 1.0,
        p10: 918,
        p14: 1178,
      },
      {
        stone: "lab-pink-diamond",
        carat: 1.5,
        p10: 1038,
        p14: 1298,
      },
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1178,
        p14: 1558,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 1.0,
        p10: 778,
        p14: 1038,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 1.5,
        p10: 1038,
        p14: 1298,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1178,
        p14: 1298,
      },
      {
        stone: "lab-blue-diamond",
        carat: 1.0,
        p10: 778,
        p14: 1038,
      },
      {
        stone: "lab-blue-diamond",
        carat: 1.5,
        p10: 918,
        p14: 1178,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1038,
        p14: 1438,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Oval Halo Studs",
    category: "earrings",
    type: "studs",
    kind: "halo-studs",
    shapes: ["oval"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1298,
        p14: 1558,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1298,
        p14: 1558,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1298,
        p14: 1558,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Halo Drop Earrings",
    category: "earrings",
    type: "drops",
    kind: "drop-color",
    shapes: ["emerald"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 4.0,
        p10: 2078,
        p14: 2598,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 4.0,
        p10: 2078,
        p14: 2598,
      },
      {
        stone: "lab-blue-diamond",
        carat: 4.0,
        p10: 2078,
        p14: 2598,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Circle Pendant",
    category: "pendants",
    type: "motif",
    kind: "circle-color",
    shapes: ["round"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 1.0,
        p10: 670,
        p14: 880,
      },
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1040,
        p14: 1200,
      },
      {
        stone: "lab-pink-diamond",
        carat: 3.0,
        p10: 1438,
        p14: 1698,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 1.0,
        p10: 670,
        p14: 880,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1038,
        p14: 1298,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 3.0,
        p10: 1558,
        p14: 1818,
      },
      {
        stone: "lab-blue-diamond",
        carat: 1.0,
        p10: 670,
        p14: 880,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 950,
        p14: 1200,
      },
      {
        stone: "lab-blue-diamond",
        carat: 3.0,
        p10: 1298,
        p14: 1558,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Alternating Tennis Bracelet",
    category: "bracelets",
    type: "tennis",
    kind: "tennis-alternate",
    shapes: ["round"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1558,
        p14: 2218,
      },
      {
        stone: "lab-pink-diamond",
        carat: 3.0,
        p10: 1698,
        p14: 2338,
      },
      {
        stone: "lab-pink-diamond",
        carat: 4.0,
        p10: 1698,
        p14: 2338,
      },
      {
        stone: "lab-pink-diamond",
        carat: 5.0,
        p10: 2338,
        p14: 3118,
      },
      {
        stone: "lab-pink-diamond",
        carat: 7.0,
        p10: 2998,
        p14: 3898,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1558,
        p14: 2218,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 3.0,
        p10: 1698,
        p14: 2338,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 4.0,
        p10: 1698,
        p14: 2338,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 5.0,
        p10: 2478,
        p14: 3118,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 7.0,
        p10: 3118,
        p14: 3898,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1558,
        p14: 2218,
      },
      {
        stone: "lab-blue-diamond",
        carat: 3.0,
        p10: 1698,
        p14: 2338,
      },
      {
        stone: "lab-blue-diamond",
        carat: 4.0,
        p10: 1698,
        p14: 2338,
      },
      {
        stone: "lab-blue-diamond",
        carat: 5.0,
        p10: 2218,
        p14: 2998,
      },
      {
        stone: "lab-blue-diamond",
        carat: 7.0,
        p10: 2858,
        p14: 3638,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Oval Double-Halo Ring",
    category: "rings",
    type: "halo",
    kind: "bridal-oval-double",
    shapes: ["oval"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 3.0,
        p10: 2598,
        p14: 3258,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 3.0,
        p10: 2598,
        p14: 3258,
      },
      {
        stone: "lab-blue-diamond",
        carat: 3.0,
        p10: 2218,
        p14: 2738,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Radiant Halo Ring with Side Stones",
    category: "rings",
    type: "halo",
    kind: "bridal-radiant-halo",
    shapes: ["radiant"],
    also: ["trillion"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 3.5,
        p10: 2078,
        p14: 2598,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 3.5,
        p10: 2078,
        p14: 2598,
      },
      {
        stone: "lab-blue-diamond",
        carat: 3.5,
        p10: 2078,
        p14: 2598,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Radiant Cluster Ring",
    category: "rings",
    type: "halo",
    kind: "bridal-radiant-cluster",
    shapes: ["radiant"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 5.0,
        p10: 2598,
        p14: 3258,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 5.0,
        p10: 2598,
        p14: 3258,
      },
      {
        stone: "lab-blue-diamond",
        carat: 5.0,
        p10: 2598,
        p14: 3258,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Heart Halo Ring",
    category: "rings",
    type: "halo",
    kind: "bridal-heart-halo",
    shapes: ["heart"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.5,
        p10: 2338,
        p14: 2858,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.5,
        p10: 2338,
        p14: 2858,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.5,
        p10: 2218,
        p14: 2738,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Pear Chevron Ring",
    category: "rings",
    type: "solitaire",
    kind: "bridal-pear-chevron",
    shapes: ["pear"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 3.0,
        p10: 2218,
        p14: 2598,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 3.0,
        p10: 2218,
        p14: 2598,
      },
      {
        stone: "lab-blue-diamond",
        carat: 3.0,
        p10: 2078,
        p14: 2478,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Pear Halo Ring",
    category: "rings",
    type: "halo",
    kind: "bridal-pear-halo",
    shapes: ["pear"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.5,
        p10: 1698,
        p14: 2078,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.5,
        p10: 1698,
        p14: 2078,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.5,
        p10: 1698,
        p14: 2078,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Oval Halo Ring with Pear Sides",
    category: "rings",
    type: "halo",
    kind: "bridal-oval-halo-pears",
    shapes: ["oval"],
    also: ["pear"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Pear Halo Crown Ring",
    category: "rings",
    type: "halo",
    kind: "bridal-pear-halo-crown",
    shapes: ["pear"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 3.0,
        p10: 2078,
        p14: 2738,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 3.0,
        p10: 2078,
        p14: 2738,
      },
      {
        stone: "lab-blue-diamond",
        carat: 3.0,
        p10: 2078,
        p14: 2738,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Radiant Ring with Trapezoid Sides",
    category: "rings",
    type: "three-stone",
    kind: "bridal-radiant-trapezoid",
    shapes: ["radiant"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.5,
        p10: 2078,
        p14: 2598,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.5,
        p10: 2078,
        p14: 2598,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.5,
        p10: 2078,
        p14: 2598,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Pear Halo Ring with Pear Sides",
    category: "rings",
    type: "halo",
    kind: "bridal-pear-halo-pears",
    shapes: ["pear"],
    also: ["pear"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Oval Ring with Trillion Sides",
    category: "rings",
    type: "three-stone",
    kind: "bridal-oval-trillion",
    shapes: ["oval"],
    also: ["trillion"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.0,
        p10: 1818,
        p14: 2338,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
  {
    name: "Oval Ring with Trapezoid Sides",
    category: "rings",
    type: "three-stone",
    kind: "bridal-oval-trapezoid",
    shapes: ["oval"],
    collection: "Celeste",
    variants: [
      {
        stone: "lab-pink-diamond",
        carat: 2.5,
        p10: 2338,
        p14: 2858,
      },
      {
        stone: "lab-yellow-diamond",
        carat: 2.5,
        p10: 2478,
        p14: 2998,
      },
      {
        stone: "lab-blue-diamond",
        carat: 2.5,
        p10: 2338,
        p14: 2858,
      },
    ],
    stones: ["lab-pink-diamond", "lab-yellow-diamond", "lab-blue-diamond"],
  },
];
