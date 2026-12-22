/**
 * Every film on the site. Each one is used in a single place, so no film is
 * ever seen twice. Films of people are free-licence clips that we cut, slowed
 * and colour-graded (credited on /credits); the others are our own studio
 * films. Each film is stored in /public/film as <file>.av1.mp4 for current
 * browsers, <file>.mp4 for the rest, and <file>.webp for its first picture.
 */
export type FilmCredit = { name: string; url: string };

export type Film = {
  file: string;
  /** What the film shows, for screen readers and the credits page. */
  label: string;
  /** Who filmed it. Empty for our own films. */
  credits: FilmCredit[];
};

const pexels = (name: string, slug: string, id: number): FilmCredit => ({
  name,
  url: `https://www.pexels.com/video/${slug}-${id}/`,
});

const usman = (slug: string, id: number) => pexels("Ali Usman", slug, id);

const homeLabel =
  "One film of a model wearing diamond necklaces, earrings, bracelets and rings";
const homeCredits = [
  usman("elegant-model-in-black-dress-with-jewelry", 31291157),
  usman("elegant-woman-wearing-luxury-jewelry-indoors", 31405445),
  usman("elegant-woman-wearing-glamorous-jewelry", 31291163),
  usman("elegant-fashion-model-with-jewelry-pose", 31291134),
  usman("elegant-woman-in-black-dress-with-jewelry", 31405448),
  usman("elegant-woman-wearing-glamorous-jewelry-close-up", 31291145),
  pexels("Moni Rathnak", "a-woman-wearing-jewelry", 20594247),
];

export const films = {
  /** Homepage, first screen: 45 seconds, in a wide and an upright cut. */
  homeWide: { file: "home-wide", label: homeLabel, credits: homeCredits },
  homeTall: { file: "home-tall", label: homeLabel, credits: homeCredits },
  /** Homepage, insured delivery. */
  delivery: {
    file: "delivery",
    label: "An Aurevane presentation box opening on a diamond ring",
    credits: [],
  },
  /** Homepage, made to be lived in. */
  lookRings: {
    file: "look-rings",
    label: "Rings worn on the hand",
    credits: [],
  },
  lookEarrings: { file: "look-earrings", label: "Earrings worn", credits: [] },
  lookNecklaces: {
    file: "look-necklaces",
    label: "A necklace worn",
    credits: [],
  },
  lookBracelets: {
    file: "look-bracelets",
    label: "Bracelets worn on the wrist",
    credits: [],
  },
  /** About us. */
  bench: { file: "bench", label: "A jeweller at the bench", credits: [] },
} satisfies Record<string, Film>;
