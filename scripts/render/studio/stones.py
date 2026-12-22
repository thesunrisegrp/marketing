"""Loose stones on a transparent ground: the shape browser, filters and guides.

  python3 stones.py [name ...]    writes <OUT>/480/<name>.webp and <OUT>/96/<name>.webp

Names: a shape (white diamond), gem-<gem id>, colour-<shape>, or cut-<shallow|ideal|deep>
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
GEMS = {
    "pink-diamond": ("radiant", "pink"), "yellow-diamond": ("cushion", "yellow"), "blue-diamond": ("round", "blue"),
    "orange-diamond": ("pear", "orange"), "emerald": ("emerald", "emerald"), "blue-sapphire": ("oval", "sapphire"),
    "ruby": ("cushion", "ruby"), "pink-sapphire": ("oval", "pink-sapphire"), "morganite": ("cushion", "morganite"),
    "aquamarine": ("emerald", "aquamarine"), "tanzanite": ("pear", "tanzanite"), "amethyst": ("oval", "amethyst"),
    "citrine": ("radiant", "citrine"), "garnet": ("round", "garnet"), "blue-topaz": ("pear", "topaz"),
    "tourmaline": ("emerald", "tourmaline"),
}
# One gemstone per shape, so the row reads as a spectrum.
COLOUR = {
    "round": "ruby", "oval": "sapphire", "emerald": "emerald", "cushion": "pink-sapphire", "pear": "aquamarine",
    "radiant": "citrine", "princess": "amethyst", "marquise": "tanzanite", "heart": "tourmaline", "asscher": "topaz",
    "trillion": "garnet", "baguette": "morganite",
}


CUTS = {"cut-shallow": "round-shallow", "cut-ideal": "round", "cut-deep": "round-deep"}


def names():
    return SHAPES + ["colour-" + s for s in SHAPES] + ["gem-" + g for g in GEMS] + list(CUTS)


def what(name):
    if name.startswith("gem-"):
        return GEMS[name[4:]]
    if name.startswith("colour-"):
        return name[7:], COLOUR[name[7:]]
    return CUTS.get(name, name), "diamond"


# How dark the dark facets go, how hard the light is, and the exposure. A deep
# colour needs dark facets to glow against; a pale one would only turn grey.
DEEP, CLEAR, PALE = (0.07, 1.5, 1.35), (0.18, 1.3, 1.20), (0.38, 1.1, 1.12)
MOOD = {"blue": CLEAR, "orange": CLEAR, "topaz": CLEAR, "aquamarine": PALE, "morganite": PALE, "pink": PALE, "yellow": PALE}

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


def shoot(name, W=760):
    shape, mat = what(name)
    white = mat == "diamond"
    floor, power, expo = (0.0, 1.0, 1.0) if white else MOOD.get(mat, DEEP)
    g = B.Piece()
    g.stone(shape, (0, 0, 0), 1.0, (0, 0, 1), 0, mat)
    a = np.radians(0.0 if name in CUTS else TILT.get(mat, 5.0))
    o = np.array([0, -np.sin(a) * 14, np.cos(a) * 14])
    # the longest shapes fill the frame; the round and square ones sit inside it
    st = S.Studio(g, o, (0, 0, -0.05), 9.0, (W, W), up=(0, 1, 0), spp=SPP,
                  env_g=lights(name, mat, floor, power), env_m=None if white else glints(), deep=False)
    lay, al = st.layers()
    # carry the colour a little past the edge, so no dark rim shows on the page
    rgb = S.tone(sum(lay) / np.maximum(al[..., None], 1e-3), expo, keep=0.8 if white else 0.55)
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
