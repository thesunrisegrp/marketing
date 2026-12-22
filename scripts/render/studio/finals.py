"""Takes every still in scenes.py at full size and stores it in the widths the site uses.

  python3 finals.py <folder> [scene ...]
"""
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageFilter

#        scene          size          samples  widths
ALL = {
    "certificate": ((2000, 1333), 128, (700, 1200, 2000)),
    "returns": ((2000, 1333), 128, (700, 1200, 2000)),
    "warranty": ((2000, 1333), 160, (700, 1200, 2000)),
    "metals": ((1800, 2250), 80, (700, 1200, 1800)),
    "metals_wide": ((2600, 1300), 80, (1000, 1600, 2600)),
    "finished": ((1600, 2000), 128, (700, 1200, 1600)),
    "cast": ((1600, 2000), 80, (700, 1200, 1600)),
    "drawn": ((1600, 2000), 12, (700, 1200, 1600)),
}

def calm(im, radius=36, k=4):
    """Evens out the empty wall. Where the picture hardly differs from its own
    wide blur, the blur is used, so no faint patches are left on it."""
    small = im.resize((im.width // k, im.height // k), Image.BOX)
    wide = small.filter(ImageFilter.GaussianBlur(radius / k)).resize(im.size, Image.BICUBIC)
    d = np.abs(np.asarray(im, np.int16) - np.asarray(wide, np.int16)).max(-1)
    busy = Image.fromarray((np.clip((d - 2.5) / 4.5, 0, 1) * 255).astype(np.uint8))
    busy = busy.resize(small.size, Image.BOX).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(5))
    return Image.composite(im, wide, busy.resize(im.size, Image.BICUBIC))


def grain(im, amount=1.6):
    """Fine grain, as in a photograph: it keeps soft shadows free of steps."""
    n = np.random.default_rng(3).normal(0, amount, (im.height, im.width, 1)).astype(np.float32)
    return Image.fromarray(np.clip(np.asarray(im, np.float32) + n + 0.5, 0, 255).astype(np.uint8))


def store(im, out, name, widths):
    im = calm(im)
    for w in widths:
        pic = im if w == im.width else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
        grain(pic).save(os.path.join(out, "%s-%d.webp" % (name.replace("_", "-"), w)), quality=92, method=5)


if __name__ == "__main__":
    import scenes

    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for name in sys.argv[2:] or ALL:
        size, spp, widths = ALL[name]
        t0 = time.time()
        store(Image.fromarray(scenes.SCENES[name](size, spp)), out, name, widths)
        print(name, "%.0fs" % (time.time() - t0), flush=True)
    print("ALL DONE", flush=True)
