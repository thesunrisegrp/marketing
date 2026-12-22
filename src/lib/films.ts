/**
 * Campaign films of models wearing fine jewellery, from Pexels and Mixkit
 * (both licences allow free commercial use; credited on /credits). They
 * stream from the providers' CDNs. Swap in our own campaign films when shot.
 */
export type ModelFilm = {
  id: string;
  src: string;
  /** What the film shows, for screen readers. */
  label: string;
  /** Portrait (9:16) or landscape (16:9). */
  orientation: "portrait" | "landscape";
  credit: { name: string; source: "Pexels" | "Mixkit"; url: string };
};

const pexels = (
  id: number,
  file: string,
  label: string,
  name: string,
  slug: string,
  orientation: ModelFilm["orientation"] = "portrait",
): ModelFilm => ({
  id: `pexels-${id}`,
  src: `https://videos.pexels.com/video-files/${id}/${file}`,
  label,
  orientation,
  credit: {
    name,
    source: "Pexels",
    url: `https://www.pexels.com/video/${slug}-${id}/`,
  },
});

const mixkit = (
  id: number,
  label: string,
  slug: string,
  orientation: ModelFilm["orientation"] = "landscape",
): ModelFilm => ({
  id: `mixkit-${id}`,
  src: `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`,
  label,
  orientation,
  credit: {
    name: "Mixkit",
    source: "Mixkit",
    url: `https://mixkit.co/free-stock-video/${slug}-${id}/`,
  },
});

export const films = {
  luxuryIndoors: pexels(
    31405445,
    "13399094_1440_2560_60fps.mp4",
    "A model wearing fine diamond jewellery indoors",
    "Ali Usman",
    "elegant-woman-wearing-luxury-jewelry-indoors",
  ),
  closeUp: pexels(
    31291145,
    "13361148_1440_2560_60fps.mp4",
    "Close-up of a model wearing glamorous jewellery",
    "Ali Usman",
    "elegant-woman-wearing-glamorous-jewelry-close-up",
  ),
  blackDress: pexels(
    31291157,
    "13361142_1440_2560_60fps.mp4",
    "A model in a black dress wearing fine jewellery",
    "Ali Usman",
    "elegant-model-in-black-dress-with-jewelry",
  ),
  modelPose: pexels(
    31291134,
    "13361160_1440_2560_60fps.mp4",
    "A model showing her jewellery against a neutral backdrop",
    "Ali Usman",
    "elegant-fashion-model-with-jewelry-pose",
  ),
  eveningPose: pexels(
    31405447,
    "13399160_1440_2560_60fps.mp4",
    "A model in a black dress and fine jewellery",
    "Ali Usman",
    "elegant-woman-in-black-dress-with-jewelry",
  ),
  necklaceTouch: pexels(
    10737829,
    "10737829-hd_1280_720_25fps.mp4",
    "A hand touching a fine necklace",
    "Ammad Rasool",
    "a-woman-touching-her-necklace",
    "landscape",
  ),
  bridalHands: mixkit(
    5223,
    "A bride's hands with her ring and bouquet",
    "hands-of-a-bride-with-the-ring-and-her-bouquet",
  ),
} satisfies Record<string, ModelFilm>;

export const heroFilms = [films.luxuryIndoors, films.closeUp, films.blackDress];

/** The 30-second homepage reel: five clips of six seconds each. */
export const heroReel = [
  films.luxuryIndoors,
  films.closeUp,
  films.blackDress,
  films.modelPose,
  films.eveningPose,
];
export const HERO_SECONDS = 6;
