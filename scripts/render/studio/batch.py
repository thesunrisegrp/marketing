"""Takes every picture the catalogue needs, in five metals and at two sizes.

  python3 batch.py          skips the pictures that are already there

ONLY=<words> takes some of them, FORCE=1 takes them again, OUT is the folder
and SPP the samples per pixel.
"""
import os
import re
import sys
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = os.environ.get("OUT", "out")
SPP = int(os.environ.get("SPP", "48"))
W, H = 1600, 2000
METALS = ["yellow", "rose", "white", "platinum", "silver"]


def wanted():
    """(design, shape, colour) for each picture; colour is None for diamonds, and
    "clear" where a design was drawn for a coloured stone and also needs one."""
    out = []
    for line in [*open(os.path.join(HERE, "designs2.txt")), *open(os.path.join(HERE, "designs3.txt"))]:
        if line.startswith("#") or not line.strip():
            continue
        _, _, _, kind, shapes, colours, _ = line.strip().split("|")
        for shape in shapes.split(","):
            for colour in colours.split(","):
                out.append((kind, shape, None if colour == "white" else colour))
    for line in open(os.path.join(HERE, "designs1.txt")):
        kind, shape, colour = line.strip().split("|")
        out.append((kind, shape, colour or None))
    out = list(dict.fromkeys(out))
    seen = {(k, s) for k, s, c in out if c is None}
    return out + [(k, s, "clear") for k, s in dict.fromkeys((k, s) for k, s, _ in out) if (k, s) not in seen]


if __name__ == "__main__":
    import views
    from PIL import Image

    todo = wanted()
    only = os.environ.get("ONLY")
    if only:
        todo = [t for t in todo if re.search(only, ":".join(map(str, t)))]
    for d in ("1600", "720"):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    t0, done = time.time(), 0
    for i, (kind, shape, colour) in enumerate(todo):
        tail = "-" + colour if colour and colour != "clear" else ""
        names = {m: "%s-%s-%s%s.webp" % (kind, m, shape, tail) for m in METALS}
        have = all(os.path.exists(os.path.join(OUT, "720", n)) for n in names.values())
        if have and not os.environ.get("FORCE"):
            continue
        try:
            pictures = views.picture(kind, shape, colour, (W, H), SPP, METALS)
        except Exception:
            print("FAILED", kind, shape, colour, flush=True)
            traceback.print_exc()
            continue
        for m, im in pictures.items():
            im.save(os.path.join(OUT, "1600", names[m]), quality=82, method=4)
            im.resize((720, 900), Image.LANCZOS).save(os.path.join(OUT, "720", names[m]), quality=82, method=4)
        done += 1
        print("%d/%d %s %s %s  %.0fs each" % (i + 1, len(todo), kind, shape, colour, (time.time() - t0) / done), flush=True)
    print("ALL DONE", flush=True)
