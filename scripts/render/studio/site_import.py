"""Brings what the studio made into the site.

  python3 site_import.py maps       the stone maps, with a dome in every stone
  python3 site_import.py worn       the pieces laid into the model photographs
  python3 site_import.py gift       the pieces laid into the Aurevane box
  python3 site_import.py pictures   the studio pictures themselves
  python3 site_import.py sizes      measures every stone (studio.json needs it)
  python3 site_import.py book       writes src/lib/studio.json, worn.json and gift.json

IN is the folder with the output of batch.py, stonemap.py, worn.py and gift.py
(several folders are joined with a colon). Pictures go to public/studio. Designs
that are not in it keep the pictures and the places they have; ONLY=<words>
measures some of the designs and keeps the sizes of the others.
"""
import glob
import json
import math
import os
import re
import shutil
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ND

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.environ.get("SITE") or os.path.abspath(os.path.join(HERE, "..", "..", ".."))
IN = [d for d in os.environ.get("IN", "out").split(":") if d]
PUBLIC = os.path.join(SITE, "public", "studio")
LIB = os.path.join(SITE, "src", "lib")
SHAPES = "round|oval|cushion|emerald|princess|pear|marquise|radiant|asscher|heart|trillion|baguette|mixed"
SIZES = os.path.join(HERE, "stones.json")


def found(pattern):
    return sorted(f for d in IN for f in glob.glob(os.path.join(d, pattern)))


def spelled(name):
    """Names of older renders, spelled as the site spells them."""
    return name.replace("colour", "color").replace("centre", "center")


# ---------------------------------------------------------------- domes
def dome(cover):
    """The light on a smooth dome in the outline of every stone. Up to 0.8 it
    is the shade of the surface, above that the highlight."""
    on = cover > 0.5
    if not on.any():
        return np.zeros_like(cover)
    lab, n = ND.label(on)
    d = ND.distance_transform_edt(on)
    most = ND.maximum(d, lab, np.arange(1, n + 1))
    top = np.zeros(n + 1, np.float32)
    top[1:] = most
    D = np.maximum(top[lab], 1)
    h = np.sqrt(np.clip(1 - (1 - np.clip(d / D, 0, 1)) ** 2, 0, 1)) * D * 0.75
    h = ND.gaussian_filter(h, max(1.0, float(np.median(most)) * 0.18))
    gy, gx = np.gradient(h)
    nz = 1 / np.sqrt(1 + gx * gx + gy * gy)
    nx, ny = -gx * nz, gy * nz
    key = np.maximum(-0.42 * nx + 0.50 * ny + 0.76 * nz, 0)
    shade = 0.34 + 0.20 * (ny * 0.5 + 0.5) + 0.50 * key
    shine = np.exp(-(1 - np.clip(-0.36 * nx + 0.42 * ny + 0.83 * nz, 0, 1)) / 0.012)
    out = np.clip(np.minimum(shade, 1.0) * 0.8 + shine * 0.2, 0, 1)
    # spread past the rim, so that a coarser picture stays clean there
    far, at = ND.distance_transform_edt(~on, return_indices=True)
    return np.where(far < 6, out[at[0], at[1]], 0)


def with_dome(src, dst):
    im = np.asarray(Image.open(src).convert("L")).copy()
    h, w = im.shape[0] // 2, im.shape[1] // 3
    cover = im[h:, 2 * w:].astype(np.float32) / 255
    im[h:, w:2 * w] = (dome(cover) * 255 + 0.5).astype(np.uint8)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.fromarray(im).save(dst, quality=84, method=4)


def newer(src, dst):
    return not os.path.exists(dst) or os.path.getmtime(src) > os.path.getmtime(dst)


def maps(folder, to):
    """The maps of a folder, a few at a time."""
    from concurrent.futures import ProcessPoolExecutor
    todo = []
    for f in found(os.path.join(folder, "*.webp")):
        dst = os.path.join(PUBLIC, to, spelled(os.path.basename(f)))
        if newer(f, dst):
            todo.append((f, dst))
    with ProcessPoolExecutor(int(os.environ.get("JOBS", "2"))) as pool:
        list(pool.map(with_dome, *zip(*todo)) if todo else [])
    print(folder, len(todo), "maps")


def pieces(folder):
    """The see-through pieces of a scene, and the pictures they are laid into."""
    n = 0
    for f in found(os.path.join(folder, "*.webp")):
        dst = os.path.join(PUBLIC, folder, spelled(os.path.basename(f)))
        if newer(f, dst):
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(f, dst)
            n += 1
    print(folder, n, "pictures")
    maps(os.path.join(folder, "stones"), os.path.join(folder, "stones"))


# ---------------------------------------------------------------- the books
def sizes():
    """How many stones can change in every design, how large they are and how
    they run: from side to side, down, or around. For a pair of earrings also
    the part of the picture that holds the left one."""
    sys.path.insert(0, HERE)
    import stonemap as M
    import views
    from scenes import project

    class Cam:
        up = (0, 0, 1)

    only, out = os.environ.get("ONLY"), {}
    with open(SIZES) as f:
        known = json.load(f)
    for kind, shape, base in M.pictures():
        design = spelled("%s-%s" % (kind, shape))
        try:
            if only and not re.search(only, ":".join(map(str, (kind, shape, base)))):
                raise KeyError(design)
            piece, view = M.build(kind, shape, base)
        except KeyError:                    # not asked for, or its model is not at hand
            if design in known:
                out[design] = known[design]
            continue
        stones = []
        for (name, gem), items in piece.parts.items():
            if name.startswith("probe"):
                radius = float(name.split("@")[1]) if "@" in name else None
                for V, _, _ in items:
                    c = (V.max(0) + V.min(0)) / 2
                    stones.append((c, radius or float(np.linalg.norm(V - c, axis=1).max()) * 0.8))
        o, t, fov, _, _ = views.frame(piece, view, 0.8)
        Cam.o, Cam.t, Cam.fov = np.array(o, float), np.array(t, float), fov
        q = project(Cam, np.array([c for c, _ in stones]), 1600, 2000)
        lo, hi = q.min(0), q.max(0)
        run = "x" if hi[0] - lo[0] >= (hi[1] - lo[1]) * 0.8 else "y"
        if len(stones) >= 8:
            e = (q - (lo + hi) / 2) / np.maximum((hi - lo) / 2, 1)
            a = np.sort(np.arctan2(e[:, 1], e[:, 0]))
            if np.hypot(*e.T).min() > 0.5 and np.diff(np.r_[a, a[0] + 2 * math.pi]).max() < 2.1:
                run = "loop"
        small = min(r for _, r in stones) * 2 * 8.25
        out[design] = [len(stones), round(small, 1), run]
        if view not in ("ring", "bracelet", "necklace", "pendant"):
            V = np.vstack([V for items in piece.parts.values() for V, _, _ in items if V[:, 0].mean() < 0])
            q = project(Cam, V, 1600, 2000)
            lo, hi = np.floor(q.min(0)), np.ceil(q.max(0))
            out[design].append([int(v) for v in (*lo, *(hi - lo))])
    rows_to(SIZES, out)
    print(len(out), "designs measured")


def rows_to(path, book):
    """One line for each design, so that a change is easy to read."""
    with open(path, "w") as f:
        rows = ",\n".join("  %s: %s" % (json.dumps(k), json.dumps(book[k])) for k in sorted(book))
        f.write("{\n%s\n}\n" % rows)


def written(name, new):
    """The book with its new rows; designs that are gone from the lists leave it."""
    sys.path.insert(0, HERE)
    import batch
    there = {spelled("%s-%s" % (k, s)) for k, s, _ in batch.wanted()}
    path = os.path.join(LIB, name)
    book = {}
    if os.path.exists(path):
        with open(path) as f:
            book = json.load(f)
    book = {k: v for k, v in {**book, **new}.items() if k in there}
    rows_to(path, book)
    print(name, len(book))


def joined(name):
    out = {}
    for f in found(name):
        with open(f) as h:
            out.update({spelled(k): v for k, v in json.load(h).items()})
    return out


def head(design, box):
    """The part a close-up of a ring keeps whole: its stones, and what stands
    above them (a halo, the rim of a signet, a prong)."""
    kind, shape = re.match(r"(.+)-(%s)$" % SHAPES, design).groups()
    im = Image.open(os.path.join(PUBLIC, "720", "%s-yellow-%s.webp" % (kind, shape)))
    a = np.asarray(im.convert("RGB")).astype(np.int16)
    piece = np.abs(a - np.median(a[:40], axis=(0, 1))).max(axis=2) > 26
    top = int(np.flatnonzero(piece.sum(axis=1) > 2)[0] * 2000 / im.height)
    x, y, w, h = box
    top = min(top, y)
    return [x, top, w, y + h - top]


def books():
    for scene in ("worn", "gift"):
        book = joined(scene + ".json")
        if book:
            written(scene + ".json", book)
    with open(os.path.join(LIB, "worn.json")) as f:
        rings = {k for k, v in json.load(f).items() if v[0] == "hand"}
    own = {}
    for f in glob.glob(os.path.join(PUBLIC, "720", "*-white-*.webp")):
        m = re.match(r"(.+)-white-(%s)(?:-(.+))?$" % SHAPES, os.path.basename(f)[:-5])
        if m and m[3]:
            own.setdefault("%s-%s" % (m[1], m[2]), []).append(m[3])
    boxes = joined("stonemaps.json")
    with open(SIZES) as f:
        stones = json.load(f)
    colors = {k: " ".join(sorted(own.get(k, []))) for k in stones}
    path = os.path.join(LIB, "studio.json")
    with open(path) as f:                   # a design without new maps keeps its place
        boxes = {**{k: v[:4] for k, v in json.load(f).items()}, **boxes}
    keep = {k: [head(k, boxes[k])] if k in rings else v[3:] for k, v in stones.items() if k in boxes}
    written("studio.json", {k: [*boxes[k], *stones[k][:3], colors[k], *v] for k, v in keep.items()})


if __name__ == "__main__":
    for job in sys.argv[1:]:
        if job == "maps":
            maps("stones/1600", "stones/1600")
            maps("stones/720", "stones/720")
        elif job in ("worn", "gift"):
            pieces(job)
        elif job == "pictures":
            for size in ("1600", "720"):
                for f in found(size + "/*.webp"):
                    dst = os.path.join(PUBLIC, size, spelled(os.path.basename(f)))
                    if newer(f, dst):
                        shutil.copy2(f, dst)
        elif job == "sizes":
            sizes()
        elif job == "book":
            books()
        else:
            sys.exit(__doc__)
