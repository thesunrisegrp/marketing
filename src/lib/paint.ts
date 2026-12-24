/**
 * Paints a gemstone over the studio picture of a piece.
 *
 * The picture shows the piece with clear stones. For every design the studio
 * also made a map of the stones that can change (stonemap.py in
 * scripts/render/studio): six gray tiles that say, for every point of every
 * stone, how bright it is when the stone is clear, half deep and very deep in
 * color, how much its surface mirrors, how a smooth dome would take the light,
 * and where the stone is. A gem is described by how strongly it holds back
 * red, green and blue light; with the map, that gives the color of each point.
 */

type RGB = readonly [red: number, green: number, blue: number];

type Look =
  /** A clear, colored stone. Rich colors keep dark facets to glow against. */
  | { through: RGB; rich?: boolean; milky?: readonly [RGB, number] }
  /** A smooth dome of one color, with an inner glow for a moonstone. */
  | { dome: RGB; glow?: RGB }
  /** So dark that only its facets show. */
  | { black: true }
  /** Several colors along a row of stones. */
  | { run: readonly RGB[] }
  /** One color in daylight and another by candlelight. */
  | { change: readonly [RGB, RGB] };

const ruby: Look = { through: [0.16, 2.7, 1.55], rich: true };
const sapphire: Look = { through: [2.0, 1.08, 0.16], rich: true };
const emerald: Look = { through: [1.95, 0.42, 0.97], rich: true };
const yellowSapphire: Look = { through: [0.02, 0.22, 1.55] };
const blueDiamond: Look = { through: [0.8, 0.3, 0.03] };

/** Every stone that is painted; the others look like the picture itself. */
const LOOKS: Record<string, Look> = {
  "black-diamond": { black: true },
  "blue-diamond": blueDiamond,
  "brown-diamond": { through: [0.36, 0.7, 1.2] },
  ruby,
  sapphire,
  emerald,
  "ceylon-sapphire": { through: [1.2, 0.62, 0.07], rich: true },
  "rainbow-sapphire": {
    run: [
      [0.05, 0.85, 0.36],
      [0.05, 1.35, 1.1],
      [0.02, 0.5, 1.7],
      [0.02, 0.2, 1.5],
      [0.95, 0.14, 1.05],
      [1.25, 0.35, 0.22],
      [2.0, 1.08, 0.16],
      [0.8, 1.1, 0.16],
      [0.05, 0.85, 0.36],
    ],
  },
  "pink-sapphire": { through: [0.05, 0.85, 0.36], rich: true },
  "white-sapphire": { through: [0.05, 0.04, 0.02] },
  "yellow-sapphire": yellowSapphire,
  amethyst: { through: [0.48, 1.15, 0.18], rich: true },
  aquamarine: { through: [0.46, 0.1, 0.045] },
  "black-onyx": { dome: [0.01, 0.01, 0.012] },
  "blue-topaz": { through: [0.95, 0.21, 0.06], rich: true },
  citrine: { through: [0.06, 0.62, 2.2] },
  garnet: { through: [0.36, 2.4, 2.2], rich: true },
  iolite: { through: [1.25, 1.12, 0.38], rich: true },
  "london-blue-topaz": { through: [1.9, 0.72, 0.42], rich: true },
  morganite: { through: [0.01, 0.24, 0.2] },
  peridot: { through: [0.6, 0.13, 1.5] },
  "pink-tourmaline": { through: [0.09, 1.12, 0.5], rich: true },
  "rose-quartz": {
    through: [0.03, 0.26, 0.2],
    milky: [[0.84, 0.56, 0.59], 0.35],
  },
  "smoky-quartz": { through: [0.55, 0.86, 1.25] },
  tanzanite: { through: [0.82, 0.88, 0.14], rich: true },
  tsavorite: { through: [1.5, 0.24, 1.35], rich: true },
  turquoise: { dome: [0.055, 0.47, 0.55] },
  moonstone: { dome: [0.6, 0.65, 0.74], glow: [0.0, 0.08, 0.34] },
  "white-topaz": { through: [0.04, 0.02, 0.01] },
  alexandrite: {
    change: [
      [1.35, 0.42, 0.62],
      [0.55, 1.45, 0.5],
    ],
  },
  "lab-emerald": emerald,
  "lab-ruby": ruby,
  "lab-sapphire": sapphire,
  "lab-yellow-sapphire": yellowSapphire,
  "lab-yellow-diamond": { through: [0, 0.09, 1.05] },
  "lab-blue-diamond": blueDiamond,
  "lab-pink-diamond": { through: [0.02, 0.4, 0.17] },
};

/** Whether this stone is painted over the picture of the piece in diamonds. */
export const isPainted = (stone: string) => stone in LOOKS;

/** The three depths of color in a map, in the same measure as the gems. */
const [NONE, HALF, DEEP] = [0, 0.8, 2.6];
/** A byte of a map as brightness; flashes are kept up to eight times white. */
const LIGHT = Float32Array.from(
  { length: 256 },
  (_, b) => Math.expm1((b / 255) * Math.log(193)) / 24,
);
/** Brightness 0 to 1 as a byte on the screen. */
const SCREEN = Uint8Array.from({ length: 4097 }, (_, i) => {
  const x = i / 4096;
  return Math.round(
    255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055),
  );
});
const byte = (x: number) =>
  SCREEN[x <= 0 ? 0 : x >= 1 ? 4096 : (x * 4096 + 0.5) | 0];
/** How the studio's film takes the light. */
const film = (x: number) =>
  Math.min((x * (1 + x / 14)) / (1 + x * 0.55) / 0.8, 1);

/**
 * How much of each depth in the map makes up this depth of color, along a
 * curve through all three and along the straight line between two of them.
 */
function mix(a: number): number[] {
  const straight =
    a <= HALF
      ? [1 - a / HALF, a / HALF, 0]
      : [0, 1 - (a - HALF) / (DEEP - HALF), (a - HALF) / (DEEP - HALF)];
  return [
    ((a - HALF) * (a - DEEP)) / ((NONE - HALF) * (NONE - DEEP)),
    ((a - NONE) * (a - DEEP)) / ((HALF - NONE) * (HALF - DEEP)),
    ((a - NONE) * (a - HALF)) / ((DEEP - NONE) * (DEEP - HALF)),
    ...straight,
  ];
}

/** Those shares for red, green and blue, along a run of colors. */
function shares(colors: readonly RGB[], steps: number) {
  const out = new Float32Array(steps * 18);
  for (let i = 0; i < steps; i++) {
    const at = steps > 1 ? (i / (steps - 1)) * (colors.length - 1) : 0;
    const k = Math.min(Math.floor(at), Math.max(0, colors.length - 2));
    const next = colors[k + 1] ?? colors[k];
    for (let c = 0; c < 3; c++)
      out.set(
        mix(colors[k][c] + (next[c] - colors[k][c]) * (at - k)),
        i * 18 + c * 6,
      );
  }
  return out;
}

export type StoneMap = {
  width: number;
  height: number;
  /** The map as it was decoded, four bytes for each point. */
  pixels: Uint8ClampedArray;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The stones of a map in this gem, clear everywhere else. */
export function paintStones(
  map: StoneMap,
  stone: string,
  run: "x" | "y" | "loop" = "x",
): ImageData {
  const { width: w, height: h, pixels } = map;
  const out = new ImageData(w, h);
  const to = out.data;
  const look = LOOKS[stone];
  if (!look) return out;

  const stride = w * 3 * 4;
  const colors =
    "through" in look
      ? [look.through]
      : "run" in look
        ? look.run
        : "change" in look
          ? look.change
          : [];
  const steps = colors.length > 1 ? 128 : 1;
  const share = shares(colors.length ? colors : [[0, 0, 0]], steps);
  const rich = !("through" in look) || Boolean(look.rich);
  const milky = "through" in look ? look.milky : undefined;
  const rgb = [0, 0, 0];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const top = y * stride + x * 4;
      const low = (y + h) * stride + x * 4;
      const cover = pixels[low + w * 8];
      if (cover < 3) continue;
      const o = (y * w + x) * 4;
      to[o + 3] = cover;

      const dome = pixels[low + w * 4] / 255;
      if ("dome" in look) {
        const shade = Math.min(dome / 0.8, 1);
        const shine = Math.max(0, (dome - 0.8) / 0.2);
        const glow = look.glow ? Math.max(0, shade * 1.2 - 0.45) ** 2 : 0;
        for (let c = 0; c < 3; c++)
          to[o + c] = byte(
            look.dome[c] * shade ** 1.25 * 1.2 +
              (look.glow?.[c] ?? 0) * glow +
              shine * 0.95,
          );
        continue;
      }

      const deepest = LIGHT[pixels[top + w * 8]];
      const face = Math.min(LIGHT[pixels[low]], deepest);
      const clear = Math.max(LIGHT[pixels[top]] - face, 1e-3);
      const half = Math.min(
        Math.max(LIGHT[pixels[top + w * 4]] - face, 1e-3),
        clear,
      );
      const deep = Math.min(Math.max(deepest - face, 1e-3), half);
      let shine = face;
      if ("black" in look) {
        const x0 = 0.008 + face * 0.9 + Math.min(clear, 3) * 0.032;
        rgb[0] = rgb[1] = x0;
        rgb[2] = x0 * 1.04;
      } else {
        const a = Math.log(clear);
        const b = Math.log(half);
        const d = Math.log(deep);
        let i = 0;
        if ("run" in look) {
          const t =
            run === "loop"
              ? Math.atan2(y / h - 0.5, x / w - 0.5) / (2 * Math.PI) + 0.5
              : run === "y"
                ? y / h
                : x / w;
          i = Math.round(t * (steps - 1)) * 18;
        } else if ("change" in look) {
          // from its daylight color to its evening color across the stone
          const t =
            0.62 - dome * 0.95 + 0.32 * Math.sin((a - b) * 3.2 + 0.6) + 0.12;
          i = Math.round(smooth(0, 0.62, t) * (steps - 1)) * 18;
        }
        let gain = 1;
        if (rich) {
          if (clear < 3)
            gain = Math.min(
              (1.5 * (Math.max(clear, 0.06) / 1.5) ** 1.35) / clear,
              1.4,
            );
          shine *= 0.6;
        }
        for (let c = 0; c < 3; c++, i += 6) {
          const curved = a * share[i] + b * share[i + 1] + d * share[i + 2];
          const straight =
            a * share[i + 3] + b * share[i + 4] + d * share[i + 5];
          rgb[c] = Math.exp(Math.min(curved, straight)) * gain + shine;
        }
        if (milky)
          for (let c = 0; c < 3; c++)
            rgb[c] = rgb[c] * (1 - milky[1]) + milky[0][c] * milky[1];
      }
      // Bright colors keep their hue instead of washing out to white.
      const most = Math.max(rgb[0], rgb[1], rgb[2], 1e-6);
      const scale = film(most) / most;
      for (let c = 0; c < 3; c++)
        to[o + c] = byte(film(rgb[c]) * 0.38 + rgb[c] * scale * 0.62);
    }
  }
  return out;
}

const maps = new Map<string, Promise<StoneMap>>();

/** Loads a map once; the last few dozen are kept for quick changes. */
export function loadMap(src: string): Promise<StoneMap> {
  const known = maps.get(src);
  if (known) return known;
  const job = (async () => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) throw new Error("No canvas");
    g.drawImage(img, 0, 0);
    return {
      width: c.width / 3,
      height: c.height / 2,
      pixels: g.getImageData(0, 0, c.width, c.height).data,
    };
  })();
  maps.set(src, job);
  job.catch(() => maps.delete(src));
  if (maps.size > 48) maps.delete(maps.keys().next().value as string);
  return job;
}
