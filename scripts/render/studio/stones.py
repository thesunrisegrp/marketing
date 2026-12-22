"""Loose stones on a transparent ground: the shape browser, filters and guides.

  python3 stones.py [name ...]    writes <OUT>/480/<name>.webp and <OUT>/96/<name>.webp

Names: a shape (white diamond), gem-<gem id>, or colour-<shape>.
"""
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench as B
import shoot as S
from PIL import Image

OUT = os.environ.get("OUT", "/tmp/studio/stones_out")
W, SPP, TILT = 760, int(os.environ.get("SPP", "96")), 11.0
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


def names():
    return SHAPES + ["colour-" + s for s in SHAPES] + ["gem-" + g for g in GEMS]


def what(name):
    if name.startswith("gem-"):
        return GEMS[name[4:]]
    if name.startswith("colour-"):
        return name[7:], COLOUR[name[7:]]
    return name, "diamond"


def shoot(name):
    shape, mat = what(name)
    g = B.Piece()
    g.stone(shape, (0, 0, 0), 1.0, (0, 0, 1), 0, mat)
    a = np.radians(TILT)
    o = np.array([0, -np.sin(a) * 14, np.cos(a) * 14])
    # the longest shapes fill the frame; the round and square ones sit inside it
    st = S.Studio(g, o, (0, 0, -0.05), 9.0, (W, W), up=(0, 1, 0), spp=SPP)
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
    for d in ("480", "96"):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    t = time.time()
    for i, n in enumerate(sys.argv[1:] or names()):
        if os.path.exists(os.path.join(OUT, "480", n + ".webp")) and not os.environ.get("FORCE"):
            continue
        im = shoot(n)
        fit(im, 480).save(os.path.join(OUT, "480", n + ".webp"), quality=86, method=5, alpha_quality=95)
        fit(im, 96).save(os.path.join(OUT, "96", n + ".webp"), quality=88, method=5, alpha_quality=95)
        print(n, round(time.time() - t), flush=True)
    print("ALL DONE", flush=True)
