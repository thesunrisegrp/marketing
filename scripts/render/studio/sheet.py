"""A contact sheet of small pictures, to look over many designs at once.

  python3 sheet.py out.png kind:shape[:colour] ...

W, H, SPP, COLS and METAL set the size, the samples, the columns and the metal.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import views
from PIL import Image, ImageDraw

W, H = int(os.environ.get("W", "320")), int(os.environ.get("H", "400"))
SPP, COLS = int(os.environ.get("SPP", "40")), int(os.environ.get("COLS", "6"))
METAL = os.environ.get("METAL", "yellow")

if __name__ == "__main__":
    specs = sys.argv[2:]
    sheet = Image.new("RGB", (W * COLS, H * -(-len(specs) // COLS)), "white")
    for i, spec in enumerate(specs):
        kind, shape, colour = (spec.split(":") + [None])[:3]
        im = views.picture(kind, shape, colour, (W, H), SPP, [METAL])[METAL]
        ImageDraw.Draw(im).text((5, 3), spec, fill=(150, 30, 30))
        sheet.paste(im, (i % COLS * W, i // COLS * H))
        print(spec, flush=True)
    sheet.save(sys.argv[1])
