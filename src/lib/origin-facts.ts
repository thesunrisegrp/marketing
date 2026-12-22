import type { StoneTypeId } from "./stones";

/**
 * Lab-grown beside natural, once for diamonds and once for gemstones. Used on
 * the homepage and in the diamond and gemstone guides.
 */
export type OriginFact = { topic: string; lab: string; natural: string };

export type OriginGuide = {
  id: "diamonds" | "gemstones";
  title: string;
  intro: string;
  /** Stone picture shown above each column. */
  pictures: { lab: string; natural: string };
  types: { lab: StoneTypeId; natural: StoneTypeId };
  facts: OriginFact[];
};

export const originGuides: OriginGuide[] = [
  {
    id: "diamonds",
    title: "Diamonds",
    intro:
      "Both are real diamonds, with the same hardness and the same fire. They differ in where they formed, how rare they are and what they cost.",
    pictures: { lab: "round", natural: "oval" },
    types: { lab: "lab-diamond", natural: "natural-diamond" },
    facts: [
      {
        topic: "What it is",
        lab: "Pure carbon, the same crystal as a natural diamond",
        natural: "Pure carbon, in the crystal the earth made",
      },
      {
        topic: "Where it forms",
        lab: "Above ground, in a matter of weeks",
        natural: "Deep in the earth, over one to three billion years",
      },
      {
        topic: "How it looks",
        lab: "Full brilliance and fire; the eye cannot tell the two apart",
        natural: "Full brilliance and fire, with natural marks of its own",
      },
      {
        topic: "Hardness",
        lab: "10 out of 10, for every day",
        natural: "10 out of 10, for every day",
      },
      {
        topic: "Price",
        lab: "A fraction of the price of a natural diamond",
        natural: "Higher, because it is rare",
      },
      {
        topic: "Certificate",
        lab: "Complimentary, stating that it is lab-grown",
        natural: "Complimentary, stating that it is natural",
      },
      {
        topic: "Choose it for",
        lab: "A larger or finer stone within your budget",
        natural: "Rarity, heritage and tradition",
      },
    ],
  },
  {
    id: "gemstones",
    title: "Gemstones",
    intro:
      "A lab-grown sapphire, ruby or emerald is the same mineral as a natural one, not an imitation. Colour, character and price are what set them apart.",
    pictures: { lab: "gem-blue-sapphire", natural: "gem-emerald" },
    types: { lab: "lab-gemstone", natural: "natural-gemstone" },
    facts: [
      {
        topic: "What it is",
        lab: "True sapphire, ruby or emerald, grown from the same minerals",
        natural:
          "Sapphire, ruby, emerald and other gems as the earth made them",
      },
      {
        topic: "Where it forms",
        lab: "Above ground, in days to months",
        natural: "In the earth, over millions of years",
      },
      {
        topic: "How it looks",
        lab: "Vivid, even colour with very few marks",
        natural: "Living colour, with small marks that make each stone unique",
      },
      {
        topic: "Hardness",
        lab: "9 for sapphire and ruby, 7.5 to 8 for emerald",
        natural: "The same, and 6 to 8 for most other gems",
      },
      {
        topic: "Price",
        lab: "Far less than a natural stone of the same colour",
        natural: "Set by the stone, its colour and its rarity",
      },
      {
        topic: "Certificate",
        lab: "Complimentary, stating that it is lab-grown",
        natural: "Complimentary, with any treatment disclosed",
      },
      {
        topic: "Choose it for",
        lab: "Intense colour within your budget",
        natural: "Birthstones, rarity and a stone like no other",
      },
    ],
  },
];
