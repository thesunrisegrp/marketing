/**
 * What we say about each stone: one line for the page of a piece, and the
 * facts for the gemstone guide. Hardness is on the Mohs scale; treatments
 * follow the GIA and IGS summaries for each gem.
 */
export type GemNote = {
  /** One line on how the stone looks and wears. */
  note: string;
  hardness: string;
  /** Where it sits on the hardness scale. */
  at: number;
  month?: string;
  treatment: string;
};

const corundum = { hardness: "9", at: 9 };
const diamond = { hardness: "10", at: 10 };
const beryl = { hardness: "7.5 to 8", at: 7.75 };
const quartz = { hardness: "7", at: 7 };
const topaz = { hardness: "8", at: 8 };

export const gemNotes: Record<string, GemNote> = {
  // Diamonds
  diamond: {
    note: "Formed deep in the earth over a billion years or more, and the hardest of all gems.",
    ...diamond,
    month: "April",
    treatment: "Not treated.",
  },
  "lab-diamond": {
    note: "The same crystal as a mined diamond, with the same fire, grown in weeks above ground.",
    ...diamond,
    month: "April",
    treatment: "Grown by the CVD or HPHT method, as your certificate states.",
  },
  "black-diamond": {
    note: "Opaque and mysterious, with a metallic shine on every facet.",
    ...diamond,
    treatment: "Most are heated to reach a deep, even black.",
  },
  "blue-diamond": {
    note: "Ice to deep ocean blue, crisp in platinum and white gold.",
    ...diamond,
    treatment:
      "An untreated blue is extremely rare, and most blue diamonds are color-treated. We tell you which yours is.",
  },
  "brown-diamond": {
    note: "Champagne to cognac, warm by day and glowing by candlelight.",
    ...diamond,
    treatment: "Usually left just as nature made it.",
  },

  // Precious
  ruby: {
    note: "Pure red with a warm inner glow, hard enough to wear every day.",
    ...corundum,
    month: "July",
    treatment: "Nearly all natural rubies are heated.",
  },
  sapphire: {
    note: "Royal blue, deep but never black, and second only to diamond in hardness.",
    ...corundum,
    month: "September",
    treatment: "Most natural sapphires are gently heated to even the color.",
  },
  emerald: {
    note: "Lush green, often with a ‘garden’ of fine marks inside. Wear it with a little care.",
    ...beryl,
    month: "May",
    treatment: "Nearly all natural emeralds are oiled to soften fine marks.",
  },
  "ceylon-sapphire": {
    note: "The bright cornflower blue that made the sapphires of Sri Lanka famous.",
    ...corundum,
    month: "September",
    treatment: "Often heated to brighten the blue.",
  },
  "rainbow-sapphire": {
    note: "Sapphires in every shade, matched by eye so that one color melts into the next.",
    ...corundum,
    month: "September",
    treatment: "Most of the stones are heated to clear their color.",
  },
  "pink-sapphire": {
    note: "From soft rose to vivid magenta, and as hard as any sapphire.",
    ...corundum,
    month: "September",
    treatment: "Often heated to brighten the pink.",
  },
  "white-sapphire": {
    note: "Clear and quietly bright: a softer gleam than diamond.",
    ...corundum,
    month: "September",
    treatment: "Sometimes heated to clear any tint.",
  },
  "yellow-sapphire": {
    note: "Lemon to deep gold, like sunlight held in a stone.",
    ...corundum,
    month: "September",
    treatment: "Often heated to deepen the yellow.",
  },

  // Semi-precious
  amethyst: {
    note: "Lilac to deep royal purple.",
    ...quartz,
    month: "February",
    treatment: "Usually left as it is; now and then heated to lighten it.",
  },
  aquamarine: {
    note: "Clear sea blue, light and calm.",
    ...beryl,
    month: "March",
    treatment: "Usually heated, which takes away any green tint.",
  },
  "black-onyx": {
    note: "Smooth, solid black with a soft polish. Best away from hard knocks.",
    hardness: "6.5 to 7",
    at: 6.75,
    treatment: "Nearly always dyed to an even black.",
  },
  "blue-topaz": {
    note: "Bright sky blue, crisp and clear.",
    ...topaz,
    month: "November",
    treatment: "Colorless topaz, turned blue for good by irradiation and heat.",
  },
  citrine: {
    note: "Honey, gold and warm amber.",
    ...quartz,
    month: "November",
    treatment: "Most citrine is amethyst turned golden by heat.",
  },
  garnet: {
    note: "Deep red, like wine held to the light.",
    hardness: "6.5 to 7.5",
    at: 7.1,
    month: "January",
    treatment: "Rarely treated at all.",
  },
  iolite: {
    note: "Violet blue that shifts to a paler shade as it turns.",
    hardness: "7 to 7.5",
    at: 7.25,
    treatment: "Not usually treated.",
  },
  "london-blue-topaz": {
    note: "A deep, inky blue with a hint of teal.",
    ...topaz,
    month: "November",
    treatment:
      "Colorless topaz, turned deep blue for good by irradiation and heat.",
  },
  morganite: {
    note: "Peach to blush pink, made for rose gold.",
    ...beryl,
    treatment: "Commonly heated to a cleaner pink.",
  },
  peridot: {
    note: "Fresh, sunlit green. Best in earrings and pendants.",
    hardness: "6.5 to 7",
    at: 6.75,
    month: "August",
    treatment: "Not usually treated.",
  },
  "pink-tourmaline": {
    note: "Raspberry to bright, sweet pink.",
    hardness: "7 to 7.5",
    at: 7.25,
    month: "October",
    treatment: "Some are heated or irradiated to deepen the pink.",
  },
  "rose-quartz": {
    note: "Milky, gentle pink with an inner haze.",
    ...quartz,
    treatment: "Usually left as it is.",
  },
  "smoky-quartz": {
    note: "Transparent brown, from pale smoke to dark coffee.",
    ...quartz,
    treatment: "Some are irradiated to deepen the brown.",
  },
  tanzanite: {
    note: "Violet blue that changes as it turns. Best in earrings and pendants.",
    hardness: "6 to 7",
    at: 6.5,
    month: "December",
    treatment: "Almost always heated; that is what brings out the blue.",
  },
  tsavorite: {
    note: "A vivid, pure green from the garnet family, brighter than most emeralds.",
    hardness: "7 to 7.5",
    at: 7.25,
    treatment: "Not usually treated.",
  },
  turquoise: {
    note: "Opaque robin’s-egg blue, cut as a smooth dome. Keep it from water and perfume.",
    hardness: "5 to 6",
    at: 5.5,
    month: "December",
    treatment: "Often stabilized with clear resin or wax to protect the color.",
  },
  moonstone: {
    note: "A smooth, milky dome with a blue light that floats inside. Wear it gently.",
    hardness: "6 to 6.5",
    at: 6.25,
    month: "June",
    treatment: "Not usually treated.",
  },
  "white-topaz": {
    note: "Clear as water, with a cool, clean sparkle.",
    ...topaz,
    month: "November",
    treatment: "Usually left as it is.",
  },

  // Lab-created
  alexandrite: {
    note: "Green in daylight, purple by candlelight: two gems in one.",
    hardness: "8.5",
    at: 8.5,
    month: "June",
    treatment: "Lab-created. The change of color is its own, not a treatment.",
  },
  moissanite: {
    note: "Clear, with even more rainbow fire than diamond, and almost as hard.",
    hardness: "9.25",
    at: 9.25,
    treatment: "Lab-created. In nature it is almost never found.",
  },
  "lab-emerald": {
    note: "The same mineral as a mined emerald, in the same green, usually with fewer marks.",
    ...beryl,
    month: "May",
    treatment: "Lab-created, so it rarely needs oil.",
  },
  "lab-ruby": {
    note: "The same mineral as a mined ruby: pure, even red and just as hard.",
    ...corundum,
    month: "July",
    treatment: "Lab-created, with its color from the start.",
  },
  "lab-sapphire": {
    note: "The same mineral as a mined sapphire: clear, even blue and just as hard.",
    ...corundum,
    month: "September",
    treatment: "Lab-created, with its color from the start.",
  },
  "lab-yellow-sapphire": {
    note: "Bright, even yellow, with the hardness of any sapphire.",
    ...corundum,
    month: "September",
    treatment: "Lab-created, with its color from the start.",
  },
  "lab-yellow-diamond": {
    note: "Lemon to canary, and brighter still in yellow gold.",
    ...diamond,
    treatment: "Lab-created. A trace of nitrogen gives the yellow.",
  },
  "lab-blue-diamond": {
    note: "Clear, electric blue with all the sparkle of a diamond.",
    ...diamond,
    treatment: "Lab-created. A trace of boron gives the blue.",
  },
  "lab-pink-diamond": {
    note: "From blush to bubble-gum: our most asked-for color.",
    ...diamond,
    treatment:
      "Lab-created. The pink is set after growth with radiation and heat, and stays for good.",
  },
};
