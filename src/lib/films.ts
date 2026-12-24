/**
 * Every film on the site. Each one is used in a single place, so no film is
 * ever seen twice. Films of people are free-license clips that we cut, slowed
 * and color-graded (credited on /credits); the others are our own studio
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

const pexels = (name: string, id: number, slug = ""): FilmCredit => ({
  name,
  url: `https://www.pexels.com/video/${slug && `${slug}-`}${id}/`,
});

const homeLabel =
  "A model wearing diamond necklaces, earrings, bracelets and rings";
const homeCredits = [
  31291157, 31291134, 31405445, 31291145, 31405448, 31291163,
].map((id) => pexels("Ali Usman", id));

export const films = {
  /** Homepage, first screen: 44 seconds. One cut for phones, and three that
      stand side by side on a laptop. */
  homeTall: { file: "home-tall", label: homeLabel, credits: homeCredits },
  homeLeft: { file: "home-left", label: homeLabel, credits: homeCredits },
  homeCenter: { file: "home-center", label: homeLabel, credits: homeCredits },
  homeRight: { file: "home-right", label: homeLabel, credits: homeCredits },
  /** Homepage, insured delivery. */
  delivery: {
    file: "delivery",
    label: "An Aurevane presentation box opening on a diamond ring",
    credits: [],
  },
  /** Homepage, made to be lived in: one clip for each category. */
  lookRings: {
    file: "look-rings",
    label: "A woman slipping a diamond ring onto her finger",
    credits: [pexels("Michelle Leman", 6763320, "a-woman-wearing-a-ring")],
  },
  lookEarrings: {
    file: "look-earrings",
    label: "A woman wearing diamond drop earrings",
    credits: [pexels("Moni Rathnak", 20594247)],
  },
  lookNecklaces: {
    file: "look-necklaces",
    label: "A woman wearing a diamond necklace",
    credits: [pexels("Moni Rathnak", 20594249)],
  },
  lookBracelets: {
    file: "look-bracelets",
    label: "Hands wearing bracelets and rings",
    credits: [
      pexels("RDNE Stock project", 8183385, "a-hands-full-of-jewelries"),
    ],
  },
  lookPendants: {
    file: "look-pendants",
    label: "A woman wearing a fine pendant",
    credits: [pexels("Moni Rathnak", 20594253)],
  },
  /** Homepage, video appointments. */
  turning: {
    file: "turning",
    label: "Round, radiant and marquise diamond rings turning in the light",
    credits: [
      pexels(
        "Kat IE",
        34369900,
        "stunning-diamond-rings-on-reflective-black-surface",
      ),
    ],
  },
  /** About us. */
  bench: {
    file: "bench",
    label: "A jeweler polishing a gold ring",
    credits: [
      pexels(
        "Tima Miroshnichenko",
        6262806,
        "close-up-shot-of-a-person-making-jewelry",
      ),
    ],
  },
} satisfies Record<string, Film>;
