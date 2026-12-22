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


# Nothing shines on the face of a loose gemstone, so only its colour shows.
L.VEIL = L.LAMP = 0.14


def lights(name, mat):
    """The lamps for one stone, by the angle from the camera."""
    img = L.gem_light()
    th = (np.arange(img.shape[0]) + 0.5) / img.shape[0] * 180
    if name in CUTS:
        # Light from the front only, and the shadow of the head that looks on:
        # where a badly cut stone loses the light, it goes dark.
        return img * np.interp(th, [9, 13, 66, 84], [0.35, 1, 1, 0.04])[:, None, None].astype(np.float32)
    # Black cards sharpen a diamond, but turn a pale gemstone grey.
    return img if mat == "diamond" else np.maximum(img, 0.40)


def shoot(name, W=760):
    shape, mat = what(name)
    g = B.Piece()
    g.stone(shape, (0, 0, 0), 1.0, (0, 0, 1), 0, mat)
    a = np.radians(0.0 if name in CUTS else TILT.get(mat, 5.0))
    o = np.array([0, -np.sin(a) * 14, np.cos(a) * 14])
    # the longest shapes fill the frame; the round and square ones sit inside it
    st = S.Studio(g, o, (0, 0, -0.05), 9.0, (W, W), up=(0, 1, 0), spp=SPP, env_g=lights(name, mat))
    lay, al = st.layers()
    im = sum(lay)
    rgb = S.tone(im / np.maximum(al[..., None], 1e-3), 1.0, keep=0.8)
    # carry the colour a little past the edge, so no dark rim shows on the page
    out = np.dstack([rgb, al])
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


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
