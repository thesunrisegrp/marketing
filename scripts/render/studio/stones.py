"""Loose stones on a transparent ground: the shape browser, filters and guides.

  python3 stones.py [name ...]    writes <OUT>/480/<name>.webp and <OUT>/96/<name>.webp

Names: a shape (a diamond), gem-<gem id>, color-<shape>, or cut-<shallow|ideal|deep>
for the diamond guide. The round diamond is also stored at 1200 pixels.
"""
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench as B
import light as L
import shoot as S
from PIL import Image

OUT = os.environ.get("OUT", "stones")
SPP = int(os.environ.get("SPP", "96"))
# Diamonds are leaned back a little to catch the light. A gemstone is seen
# straight on, so that its colour fills the whole stone.
TILT = {"diamond": 11.0}
SIZES = {"round": (480, 96, 1200)}
SHAPES = ["round", "oval", "emerald", "cushion", "pear", "radiant", "princess", "marquise", "heart", "asscher", "trillion", "baguette"]
# Every stone of the site by its id in src/lib/stones.ts, in the shape and colour
# it is shown in. A lab-created stone gets another shape than the natural one.
GEMS = {
    "lab-diamond": ("oval", "diamond"), "black-diamond": ("round", "jet"), "blue-diamond": ("round", "blue"),
    "brown-diamond": ("pear", "brown"),
    "ruby": ("cushion", "ruby"), "sapphire": ("oval", "sapphire"), "emerald": ("emerald", "emerald"),
    "ceylon-sapphire": ("cushion", "ceylon"), "rainbow-sapphire": ("group", "rainbow"), "pink-sapphire": ("oval", "pink-sapphire"),
    "white-sapphire": ("cushion", "white-sapphire"), "yellow-sapphire": ("oval", "yellow-sapphire"),
    "amethyst": ("oval", "amethyst"), "aquamarine": ("emerald", "aquamarine"), "black-onyx": ("dome-cushion", "onyx"),
    "blue-topaz": ("pear", "topaz"), "citrine": ("radiant", "citrine"), "garnet": ("round", "garnet"), "iolite": ("oval", "iolite"),
    "london-blue-topaz": ("emerald", "london-topaz"), "morganite": ("cushion", "morganite"), "peridot": ("cushion", "peridot"),
    "pink-tourmaline": ("emerald", "tourmaline"), "rose-quartz": ("pear", "rose-quartz"), "smoky-quartz": ("radiant", "smoky-quartz"),
    "tanzanite": ("pear", "tanzanite"), "tsavorite": ("round", "tsavorite"), "turquoise": ("dome-oval", "turquoise"),
    "moonstone": ("dome-round", "moonstone"), "white-topaz": ("radiant", "white-topaz"),
    "alexandrite": ("cushion", "alexandrite"), "moissanite": ("round", "moissanite"), "lab-emerald": ("pear", "emerald"),
    "lab-ruby": ("oval", "ruby"), "lab-sapphire": ("cushion", "sapphire"), "lab-yellow-sapphire": ("radiant", "yellow-sapphire"),
    "lab-yellow-diamond": ("cushion", "yellow"), "lab-blue-diamond": ("oval", "blue"), "lab-pink-diamond": ("radiant", "pink"),
}
# One gemstone per shape, so the row reads as a spectrum.
COLOUR = {
    "round": "ruby", "oval": "sapphire", "emerald": "emerald", "cushion": "pink-sapphire", "pear": "aquamarine",
    "radiant": "citrine", "princess": "amethyst", "marquise": "tanzanite", "heart": "tourmaline", "asscher": "topaz",
    "trillion": "garnet", "baguette": "morganite",
}


CUTS = {"cut-shallow": "round-shallow", "cut-ideal": "round", "cut-deep": "round-deep"}


def names():
    return SHAPES + ["color-" + s for s in SHAPES] + ["gem-" + g for g in GEMS] + list(CUTS)


def what(name):
    if name.startswith("gem-"):
        return GEMS[name[4:]]
    if name.startswith("color-"):
        return name[6:], COLOUR[name[6:]]
    return CUTS.get(name, name), "diamond"


# How dark the dark facets go, how hard the light is, and the exposure. A deep
# colour needs dark facets to glow against; a pale one would only turn grey.
DEEP, CLEAR, PALE = (0.07, 1.5, 1.35), (0.18, 1.3, 1.20), (0.38, 1.1, 1.12)
MOOD = {"blue": CLEAR, "topaz": CLEAR, "aquamarine": PALE, "morganite": PALE, "pink": PALE, "yellow": PALE,
        "ceylon": CLEAR, "yellow-sapphire": PALE, "peridot": CLEAR, "brown": CLEAR, "smoky-quartz": CLEAR, "rose-quartz": PALE,
        "tsavorite": CLEAR, "london-topaz": CLEAR, "alexandrite-day": CLEAR, "alexandrite-evening": CLEAR,
        "orange-sapphire": CLEAR, "green-sapphire": CLEAR, "violet-sapphire": CLEAR}
# Clear stones are lit like a diamond.
WHITE = {"diamond", "moissanite", "white-sapphire", "white-topaz"}
# A smooth dome: its colour, and the light that floats inside a moonstone.
DOMES = {"onyx": ((0.010, 0.010, 0.012), None), "turquoise": ((0.055, 0.47, 0.55), None), "moonstone": ((0.44, 0.49, 0.60), (0.06, 0.20, 0.62))}

# A loose citrine is seen straight through, so it needs less colour than in a ring.
S.COLOURS["citrine"] = ((0.03, 0.34, 1.50), S.COLOURS["citrine"][1])

# The face of a gemstone mirrors only its own two lamps, below.
L.VEIL = L.LAMP = 1.0


def glints():
    """Two softboxes mirrored in the crown: the crisp white flashes of a polished stone."""
    img = L._canvas(base=0.03)
    L._box(img, -140, 31, 15, 9, 9.0, 2)
    L._box(img, 58, 24, 7, 12, 4.5, 2)
    return img


def night():
    """For a black stone: a dark room with many small lamps, one for each flash."""
    img = glints()
    rng = np.random.default_rng(4)
    for _ in range(70):
        L._box(img, rng.uniform(-180, 180), rng.uniform(12, 86), rng.uniform(4, 11), rng.uniform(3, 8), rng.uniform(0.5, 5.0), 1.5)
    return img


def lights(name, mat, floor=0.0, power=1.0):
    """The lamps for one stone, by the angle from the camera."""
    img = L.gem_light()
    h, w = img.shape[:2]
    v, u = np.mgrid[0:h, 0:w]
    th, ph = (v + 0.5) / h * 180, (u + 0.5) / w * 360
    if name in CUTS:
        # Light from the front only, and the shadow of the head that looks on:
        # where a badly cut stone loses the light, it goes dark.
        return (img * np.interp(th, [9, 13, 66, 84], [0.35, 1, 1, 0.04])[..., None]).astype(np.float32)
    if mat == "diamond":
        return img
    img = np.maximum(img, floor)
    img = np.where(img < 3, 1.5 * (img / 1.5) ** power, img)
    rng = np.random.default_rng(9)
    for _ in range(36):                     # small lamps: bright flashes of the stone's own colour
        c, t, r = rng.uniform(0, 360), rng.uniform(18, 75), rng.uniform(1.6, 3.6)
        img[np.hypot(((ph - c + 180) % 360 - 180) * np.sin(np.radians(th)), th - t) < r] = rng.uniform(6, 14)
    return img.astype(np.float32)


def dome(shape, mat, W):
    """A cabochon, drawn from its outline: the same light as on the product pages."""
    from scipy import ndimage as ND

    import site_import
    outline = Image.open(os.path.join(OUT, "480", shape + ".webp")).getchannel("A").resize((W, W), Image.BICUBIC)
    # the faceted outline, rounded off
    cover = np.clip((ND.gaussian_filter(np.asarray(outline, np.float32) / 255, W * 0.012) - 0.5) * W * 0.03 + 0.5, 0, 1)
    d = site_import.dome(cover)
    shade, shine = np.minimum(d / 0.8, 1)[..., None], np.maximum((d - 0.8) / 0.2, 0)[..., None]
    colour, inner = DOMES[mat]
    rgb = np.asarray(colour) * shade ** 1.25 * 1.2 + shine * 0.95
    if inner:
        rgb = rgb + np.asarray(inner) * np.maximum(shade * 1.2 - 0.45, 0) ** 2
    if mat == "moonstone":          # the blue glow that floats across it, and the clear rim
        v, u = np.mgrid[0:W, 0:W] / W - 0.5
        glow = np.exp(-(((u * 0.8 + v * 0.6) + 0.06) / 0.13) ** 2 - ((v * 0.8 - u * 0.6) / 0.30) ** 2)[..., None]
        rgb = rgb * (0.62 + 0.30 * shade) + np.asarray([0.10, 0.27, 0.62]) * glow * 0.85 * (1 - shine)
    rgb = np.where(rgb <= 0.0031308, 12.92 * rgb, 1.055 * np.maximum(rgb, 1e-6) ** (1 / 2.4) - 0.055)
    return Image.fromarray((np.clip(np.dstack([rgb, cover]), 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


RAINBOW = ["ruby", "orange-sapphire", "yellow-sapphire", "green-sapphire", "ceylon", "violet-sapphire"]


def group(g):
    """Seven small round sapphires, laid like a flower."""
    r = 0.355
    g.stone("round", (0, 0, 0), r, (0, 0, 1), 0, "pink-sapphire@%.3f" % r)
    for i, m in enumerate(RAINBOW):
        a = np.pi / 2 - i * np.pi / 3
        g.stone("round", (np.cos(a) * r * 2.06, np.sin(a) * r * 2.06, 0), r, (0, 0, 1), 0, "%s@%.3f" % (m, r))


def shoot(name, W=760, mat=None):
    shape, own = what(name)
    mat = mat or own
    if mat == "alexandrite":        # green by day, and purple by candlelight
        day, evening = (shoot(name, W, "alexandrite-" + t) for t in ("day", "evening"))
        v, u = np.mgrid[0:W, 0:W] / W
        t = np.clip((u + (v - 0.5) * 0.35 - 0.36) / 0.28, 0, 1)
        return Image.composite(evening, day, Image.fromarray((t * t * (3 - 2 * t) * 255).astype(np.uint8)))
    if shape.startswith("dome-"):
        return dome(shape[5:], mat, W)
    white = mat in WHITE
    jet = mat == "jet"
    floor, power, expo = (0.0, 1.0, 1.0) if white else MOOD.get(mat, CLEAR if shape == "group" else DEEP)
    g = B.Piece()
    if shape == "group":
        group(g)
    else:
        g.stone(shape, (0, 0, 0), 1.0, (0, 0, 1), 0, mat)
    a = np.radians(0.0 if name in CUTS else TILT["diamond"] if white or jet else 5.0)
    o = np.array([0, -np.sin(a) * 14, np.cos(a) * 14])
    # the longest shapes fill the frame; the round and square ones sit inside it
    st = S.Studio(g, o, (0, 0, -0.05), 9.0, (W, W), up=(0, 1, 0), spp=SPP,
                  env_g=lights(name, "diamond" if white else mat, floor, power), env_m=night() if jet else None if white else glints(), deep=False)
    lay, al = st.layers()
    # carry the colour a little past the edge, so no dark rim shows on the page
    rgb = S.tone(sum(lay) / np.maximum(al[..., None], 1e-3), expo, keep=0.8 if white or jet else 0.55)
    if jet:                         # black to the eye, with a flash on a few facets
        rgb = np.clip((rgb - 0.19) * 1.55, 0.035, 1) ** 1.12
    return Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


def fit(im, size):
    """Trims to the stone and centres it, keeping the relative sizes of the shapes."""
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 8)
    c = ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)
    r = max(xs.max() - xs.min(), ys.max() - ys.min()) / 2 * 1.03
    box = (c[0] - r, c[1] - r, c[0] + r, c[1] + r)
    p = im.convert("RGBa").transform((size * 2, size * 2), Image.EXTENT, box, Image.BICUBIC)
    return p.resize((size, size), Image.LANCZOS).convert("RGBA")


if __name__ == "__main__":
    t = time.time()
    for n in sys.argv[1:] or names():
        sizes = SIZES.get(n, (480, 96))
        files = [os.path.join(OUT, str(w), n + ".webp") for w in sizes]
        if all(map(os.path.exists, files)) and not os.environ.get("FORCE"):
            continue
        im = shoot(n, round(max(sizes) * 1.58))
        for w, f in zip(sizes, files):
            os.makedirs(os.path.dirname(f), exist_ok=True)
            fit(im, w).save(f, quality=88, method=5, alpha_quality=95)
        print(n, round(time.time() - t), flush=True)
    print("ALL DONE", flush=True)
