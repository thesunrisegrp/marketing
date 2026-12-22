/**
 * What the gemstone guide says about each stone. Hardness is on the Mohs
 * scale; treatments follow the GIA and IGS summaries for each gem.
 */
export type GemNote = {
  /** Gem id in lib/stones.ts. */
  id: string;
  colour: string;
  hardness: string;
  /** Where it sits on the hardness scale. */
  at: number;
  month?: string;
  treatment: string;
};

export const gemNotes: GemNote[] = [
  {
    id: "blue-sapphire",
    colour: "Royal to cornflower blue, deep but never black",
    hardness: "9",
    at: 9,
    month: "September",
    treatment: "Most natural sapphires are gently heated to even the colour.",
  },
  {
    id: "ruby",
    colour: "Pure red with a warm inner glow",
    hardness: "9",
    at: 9,
    month: "July",
    treatment: "Nearly all natural rubies are heated.",
  },
  {
    id: "emerald",
    colour: "Lush green, often with a ‘garden’ of fine marks inside",
    hardness: "7.5 to 8",
    at: 7.75,
    month: "May",
    treatment: "Nearly all natural emeralds are oiled to soften fine marks.",
  },
  {
    id: "pink-sapphire",
    colour: "From soft rose to vivid magenta",
    hardness: "9",
    at: 9,
    month: "September",
    treatment: "Often heated to brighten the pink.",
  },
  {
    id: "morganite",
    colour: "Peach to blush pink, made for rose gold",
    hardness: "7.5 to 8",
    at: 7.75,
    treatment: "Commonly heated to a cleaner pink.",
  },
  {
    id: "aquamarine",
    colour: "Clear sea blue, light and calm",
    hardness: "7.5 to 8",
    at: 7.75,
    month: "March",
    treatment: "Usually heated, which takes away any yellow tint.",
  },
  {
    id: "tanzanite",
    colour: "Violet blue that shifts as it turns",
    hardness: "6 to 7",
    at: 6.5,
    month: "December",
    treatment: "Almost always heated; that is what brings out the blue.",
  },
  {
    id: "amethyst",
    colour: "Lilac to deep royal purple",
    hardness: "7",
    at: 7,
    month: "February",
    treatment: "Usually left as it is; now and then heated to lighten it.",
  },
  {
    id: "citrine",
    colour: "Honey, gold and warm amber",
    hardness: "7",
    at: 7,
    month: "November",
    treatment: "Most citrine is amethyst turned golden by heat.",
  },
  {
    id: "garnet",
    colour: "Deep red, like wine held to the light",
    hardness: "6.5 to 7.5",
    at: 7.1,
    month: "January",
    treatment: "Rarely treated at all.",
  },
  {
    id: "blue-topaz",
    colour: "Bright sky blue, crisp and clear",
    hardness: "8",
    at: 8,
    month: "November",
    treatment:
      "Colourless topaz, turned blue for good by irradiation and heat.",
  },
  {
    id: "tourmaline",
    colour: "Raspberry to bright, sweet pink",
    hardness: "7 to 7.5",
    at: 7.25,
    month: "October",
    treatment: "Some are heated or irradiated to deepen the pink.",
  },
];
