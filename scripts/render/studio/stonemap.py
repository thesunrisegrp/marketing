"""Maps for stones that change colour on the page.

  python3 stonemap.py          skips the maps that are already there

The page shows one picture of a design and paints the chosen stone over it.
For that it needs to know, for every point of every stone that can change, how
bright the stone would be if it were clear, half deep and very deep in colour
(PROBE in shoot.py). Any gemstone then follows from its own depth of colour in
red, green and blue. A map is one grey picture of six tiles:

  clear | half deep | deep
  shine | slope     | cover

OUT is the folder and SPP the samples per pixel. stonemaps.json holds the part
of the 1600 x 2000 picture that each map covers.
"""
import json
import math
import os
import re
import sys
import time
import traceback

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = os.environ.get("OUT", "out")
SPP = int(os.environ.get("SPP", "40"))
W, H = 1600, 2000

# Designs whose builder does not ask for a colour. Which stones change:
# every larger stone, one of a pair, or the one in the middle.
EVERY = 0.3
ONE = {"duo-bezel-oval-pear", "duo-bezel-emerald-heart", "duo-bezel-pears", "duo-bezel-petite", "duo-emerald-pear", "duo-radiant-oval"}
MIDDLE = {"bezel-trilogy", "trio-bezel", "duo-garnet-amethyst"}


def _is_gem(key):
    return key[1] and "metal" not in key[0]


def _gems(piece):
    """(material, index, middle, radius) of every stone."""
    out = []
    for key, items in piece.parts.items():
        if _is_gem(key):
            for i, (V, F, _) in enumerate(items):
                c = (V.max(0) + V.min(0)) / 2
                out.append((key, i, c, float(np.linalg.norm(V - c, axis=1).max())))
    return out


def same(a, b):
    A, B_ = _gems(a), _gems(b)
    if len(A) != len(B_):
        return False
    pa, pb = np.sort(np.array([[*g[2], g[3]] for g in A]), 0), np.sort(np.array([[*g[2], g[3]] for g in B_]), 0)
    return bool(np.abs(pa - pb).max() < 0.02)


def choose(piece, kind):
    """Marks the stones that change in a design that has no say in it."""
    gems = _gems(piece)
    big = max(g[3] for g in gems)
    if kind in ONE:
        two = sorted(gems, key=lambda g: -g[3])[:2]
        pick = [min(two, key=lambda g: g[2][0])]
    elif kind in MIDDLE:
        three = [g for g in gems if g[3] > 0.5 * big]
        mid = np.mean([g[2] for g in three], 0)
        pick = [min(three, key=lambda g: abs(g[2][0] - mid[0]) + abs(g[2][1] - mid[1]) * 0.1 - (g[3] > 0.97 * big) * 0.02)]
    else:
        pick = [g for g in gems if g[3] >= EVERY * big]
    gone = {}
    for key, i, _, r in pick:
        gone.setdefault(key, set()).add(i)
        # the radius of the colour is that of the setting, a little less than the reach
        piece.parts.setdefault(("probe@%.2f" % max(0.01, r * 0.80), True), []).append(piece.parts[key][i])
    for key, ids in gone.items():
        piece.parts[key] = [it for i, it in enumerate(piece.parts[key]) if i not in ids]
        if not piece.parts[key]:
            del piece.parts[key]
    return piece


def marked(piece):
    return any(m.startswith("probe") for m, _ in piece.parts)


def build(kind, shape, base, make=None):
    """The design of a picture, with the stones that can change marked."""
    import views
    make = make or views.build
    try:
        piece, view = make(kind, shape, "probe")
    except KeyError:
        piece, view = make(kind, shape, base)
    if not marked(piece) or (base is None and not same(piece, make(kind, shape, None)[0])):
        piece, view = make(kind, shape, base)
        piece = choose(piece, kind)
    return piece, view


def encode(x):
    """Brightness to a byte; bright flashes are kept up to eight times white."""
    return np.clip(np.log1p(24 * np.maximum(x, 0)) / math.log(1 + 24 * 8), 0, 1)


def slope(nrm, right, up, back):
    """How a matt surface at this slope would take the light: a soft key from
    the upper left and an even fill."""
    n = nrm / np.maximum(np.linalg.norm(nrm, axis=-1, keepdims=True), 1e-6)
    x, y, z = n @ right, n @ up, n @ back
    key = np.maximum(-0.42 * x + 0.55 * y + 0.72 * z, 0)
    return np.clip(0.30 + 0.22 * (y * 0.5 + 0.5) + 0.58 * key, 0, 1.2) / 1.2


def tiles(lev, face, cover, nrm, axes):
    """Six tiles; brightness is that of the stone itself, also at its rim."""
    c = np.maximum(cover, 1e-3)
    on = cover > 0.02
    L = np.where(on[..., None], lev / c[..., None], 0)
    R = np.where(on, face / c, 0)
    S = np.where(on, slope(nrm, *axes), 0)
    # spread the values past the rim, so that a coarser picture stays clean there
    from scipy.ndimage import distance_transform_edt
    good = cover > 0.6 if (cover > 0.6).any() else on
    d, idx = distance_transform_edt(~good, return_indices=True)
    fill = (d > 0) & (d < 7)
    for a in (*[L[..., k] for k in range(3)], R, S):
        a[fill] = a[idx[0][fill], idx[1][fill]]
    parts = [encode(L[..., 0]), encode(L[..., 1]), encode(L[..., 2]), encode(R), S, cover]
    return [(np.clip(p, 0, 1) * 255 + 0.5).astype(np.uint8) for p in parts]


def sheet(parts, scale=1.0):
    from PIL import Image
    ims = [Image.fromarray(p) for p in parts]
    w, h = ims[0].size
    if scale != 1:
        w, h = max(2, round(w * scale)), max(2, round(h * scale))
        ims = [i.resize((w, h), Image.LANCZOS if n != 5 else Image.BOX) for n, i in enumerate(ims)]
    out = Image.new("L", (w * 3, h * 2))
    for n, i in enumerate(ims):
        out.paste(i, (n % 3 * w, n // 3 * h))
    return out


def bbox(piece, o, t, up, fov, W, H, pad=6, grid=16):
    """Where the marked stones lie in the picture, rounded out to whole blocks."""
    from scenes import project
    V = np.vstack([v for (m, _), items in piece.parts.items() if m.startswith("probe") for v, _, _ in items])

    class Cam:
        pass
    cam = Cam()
    cam.o, cam.t, cam.up, cam.fov = np.array(o, float), np.array(t, float), up, fov
    q = project(cam, V, W, H)
    x0, y0 = np.floor((q.min(0) - pad) / grid).astype(int) * grid
    x1, y1 = np.ceil((q.max(0) + pad) / grid).astype(int) * grid
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    return int(x0), int(y0), int(x1 - x0), int(y1 - y0)


def axes(o, t, up=(0, 0, 1)):
    b = np.array(o, float) - np.array(t, float)
    b /= np.linalg.norm(b)
    r = np.cross(np.array(up, float), b)
    r /= np.linalg.norm(r)
    return r, np.cross(b, r), b


def make(kind, shape, base, spp=SPP, size=(W, H)):
    import shoot as S
    import views
    piece, view = build(kind, shape, base)
    o, t, fov, _, _ = views.frame(piece, view, size[0] / size[1])
    box = bbox(piece, o, t, (0, 0, 1), fov, *size)
    st = S.Studio(piece, o, t, fov, size, spp=spp, gain=views.BRIGHTER.get(kind, 1.0), crop=box, marks=True, deep=False)
    return tiles(*st.stones(), axes(o, t)), box


def pictures():
    """(kind, shape, colour) of the picture that each map belongs to."""
    import batch
    first = {}
    for kind, shape, colour in batch.wanted():
        if colour != "clear":
            first.setdefault((kind, shape), []).append(colour)
    return [(k, s, None if None in c else c[0]) for (k, s), c in first.items()]


if __name__ == "__main__":
    todo = pictures()
    only = os.environ.get("ONLY")
    if only:
        todo = [t for t in todo if re.search(only, ":".join(map(str, t)))]
    for d in ("stones/1600", "stones/720"):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    book = os.path.join(OUT, "stonemaps.json")
    boxes = json.load(open(book)) if os.path.exists(book) else {}
    t0, done = time.time(), 0
    for i, (kind, shape, base) in enumerate(todo):
        name = "%s-%s" % (kind, shape)
        f = [os.path.join(OUT, "stones", d, name + ".webp") for d in ("1600", "720")]
        if name in boxes and all(map(os.path.exists, f)) and not os.environ.get("FORCE"):
            continue
        try:
            parts, box = make(kind, shape, base)
        except Exception:
            print("FAILED", kind, shape, base, flush=True)
            traceback.print_exc()
            continue
        sheet(parts).save(f[0], quality=84, method=4)
        sheet(parts, 0.45).save(f[1], quality=84, method=4)
        boxes[name] = box
        with open(book + ".part", "w") as h:
            json.dump(boxes, h)
        os.replace(book + ".part", book)
        done += 1
        print("%d/%d %s %s  %.0fs each" % (i + 1, len(todo), kind, shape, (time.time() - t0) / done), flush=True)
    print("ALL DONE", flush=True)
