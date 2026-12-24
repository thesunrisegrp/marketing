"""The same piece, worn: every design laid onto a photograph of a model.

  python3 worn.py          skips the pictures that are already there
  python3 worn.py bases    writes the four photographs the pieces go on

The photograph never changes, so a design only needs a small see-through
picture of itself, seen by a camera that matches the photograph, with its soft
shadow on the skin. A plain shape stands in for the finger, wrist, ear or neck:
it hides what lies behind it and is mirrored in the metal, but is not in the
picture. worn.json holds the place of each picture on its 1600 x 2000 base.

PHOTOS is the folder with the model photographs (see BODIES for their names).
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
import bench as B
import cad
import hang as H
import stonemap as M
import shoot as S
import views
from PIL import Image, ImageEnhance, ImageOps

mi, dr = S.mi, S.dr
OUT = os.environ.get("OUT", "out")
SPP = int(os.environ.get("SPP", "64"))
PHOTOS = os.environ.get("PHOTOS", "photos")
W, HGT = 1600, 2000
FAR = 110.0
UP = np.array([0, 0, 1.0])
unit = B.unit


# Each body: the photograph, whether to mirror it, the part to keep (left, top,
# width in its own pixels), picture points per unit of 8.25 mm, and how the
# piece is lit so that it belongs there.
BODIES = {
    "hand": dict(photo="hands.jpg", flip=True, crop=(761, 1270, 1480), scale=194.6, expo=1.06, key=(-0.42, -0.62, 0.66), shade=0.40, dark=(128, 58, 48), warm=(1.0, 0.99, 0.985)),
    "wrist": dict(photo="wrist.jpg", flip=False, crop=(1194, 0, 1760), scale=88.0, expo=0.80, key=(-0.45, -0.45, 0.77), shade=0.66, warm=(1.0, 0.985, 0.955), grade=((1.14, 1.09, 1.02), 1.0)),
    "ear": dict(photo="ear.jpg", flip=False, crop=(935, 1491, 1950), scale=265.0, expo=0.94, key=(-0.55, -0.62, 0.56), shade=0.44, warm=(1.0, 0.975, 0.93)),
    "neck": dict(photo="neck.jpg", flip=False, crop=(857, 675.74, 1732), scale=95.8, expo=0.88, key=(-0.52, -0.60, 0.61), shade=0.62, warm=(1.0, 0.985, 0.96)),
    "chest": dict(photo="neck.jpg", flip=False, crop=(1127, 1172, 1154), scale=143.7, expo=0.88, key=(-0.52, -0.60, 0.61), shade=0.62, warm=(1.0, 0.985, 0.96)),
}


def base(name):
    b = BODIES[name]
    im = Image.open(os.path.join(PHOTOS, b["photo"])).convert("RGB")
    if b["flip"]:
        im = ImageOps.mirror(im)
    x, y, w = b["crop"]
    h = w * HGT / W
    im = im.resize((W, HGT), Image.LANCZOS, box=(x, y, x + w, y + h))
    if name == "ear":                  # the skin closes over the old piercing
        im = heal(im, (672, 882), 22)
    if "grade" in b:
        tint, sat = b["grade"]
        a = np.asarray(im).astype(np.float32)
        a = 255 * (1 - (1 - np.clip(a / 255, 0, 1)) ** np.array(tint, np.float32))
        im = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8))
        im = ImageEnhance.Color(im).enhance(sat)
    return im


def heal(im, at, r):
    """Covers a small mark with the skin around it."""
    import cv2
    a = np.asarray(im)[..., ::-1].copy()
    x, y = at
    m = np.zeros(a.shape[:2], np.uint8)
    cv2.circle(m, (x, y), r, 255, -1)
    box = (slice(y - 90, y + 90), slice(x - 90, x + 90))
    a[box] = cv2.inpaint(a[box], m[box], 5, cv2.INPAINT_TELEA)
    n = np.random.default_rng(3).normal(0, 2.2, a[box].shape[:2] + (1,))
    a[box] = np.where(m[box][..., None] > 0, np.clip(a[box] + n, 0, 255), a[box]).astype(np.uint8)
    return Image.fromarray(a[..., ::-1])


def world(name, px, py, y=0.0):
    """The point of the scene that lands on a point of the base picture."""
    s = BODIES[name]["scale"]
    return np.array([(px - W / 2) / s, y, (HGT / 2 - py) / s])


# ------------------------------------------------------------ stand-in bodies
def tube(axis, c, a, b, side, l0, l1, taper=0.0, n=72, m=24):
    """A limb: an oval tube along `axis` through c; a is its half width along `side`."""
    axis, side = unit(axis), unit(side)
    back = np.cross(axis, side)
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    rows = []
    for l in np.linspace(l0, l1, m):
        k = 1 + taper * l
        rows.append(np.asarray(c) + axis * l + side * (a * k * np.cos(t))[:, None] + back * (b * k * np.sin(t))[:, None])
    g = B.Piece()
    V, F = B.grid(np.stack(rows))
    g.mesh("skin", V, F)
    return g


def blob(c, r):
    """An oval pad: the ear lobe."""
    g = B.Piece()
    n, m = 48, 24
    u = np.linspace(0, 2 * math.pi, n, endpoint=False)
    v = np.linspace(0.02, math.pi - 0.02, m)
    P = np.stack([np.c_[r[0] * np.sin(a) * np.cos(u), r[1] * np.sin(a) * np.sin(u), np.full(n, r[2] * math.cos(a))] for a in v]) + np.asarray(c)
    V, F = B.grid(P)
    g.mesh("skin", V, F)
    return g


# ------------------------------------------------------------ rings: the hand
FINGER = dict(at=(800, 800), lean=-45.0, tilt=8.0, roll=17.0)


def on_hand(piece):
    f = FINGER
    a, t = math.radians(f["lean"]), math.radians(f["tilt"])
    tip = np.array([math.sin(a) * math.cos(t), math.sin(t), math.cos(a) * math.cos(t)])
    face = np.array([0, -1.0, 0])
    face = unit(face - tip * (face @ tip))
    face = B.rot(tip, f["roll"]) @ face
    R = np.stack([np.cross(tip, face), tip, face], 1)
    c = world("hand", *f["at"], y=0.0)
    g = B.Piece()
    g.place(piece, R, c)
    return g, tube(tip, c, 0.985, 0.985, np.cross(tip, face), -5, 5)


# ------------------------------------------------------- bracelets: the wrist
ARM = dict(at=(800, 905), lean=24.5, tilt=13.0, hang=9.0, a=3.14, b=2.72, taper=0.036)


def wrist_loop(a=3.30, b=2.90, tilt=27, n=1600, gap=0.0):
    t = np.radians(np.linspace(90 + gap, 450 - gap, n, endpoint=bool(gap)))
    P = np.c_[a * np.cos(t), b * np.sin(t), np.zeros(n)]
    N = unit(np.c_[np.cos(t) / a, np.sin(t) / b, np.zeros(n)])
    st = H.Strand(P, N, closed=not gap)
    st.skin = off_wrist
    return st


def arm():
    """The frame of the arm (side, back, towards the elbow) and that of a bracelet on it."""
    a = math.radians(ARM["lean"])
    axis = np.array([math.cos(a), 0, math.sin(a)])
    back = np.array([0, 1.0, 0])
    R = np.stack([np.cross(back, axis), back, axis], 1)
    return R, B.rot((0, 1, 0), ARM["hang"]) @ R @ B.rot((1, 0, 0), ARM["tilt"])


def off_wrist(P):
    """How far points of a bracelet lie above the skin, and the way out."""
    f = ARM
    R, T = arm()
    q = P @ T.T @ R
    k = 1 + f["taper"] * q[:, 2]
    n = np.c_[q[:, 0] / (f["a"] * k) ** 2, q[:, 1] / (f["b"] * k) ** 2, np.zeros(len(P))]
    s = np.linalg.norm(n, axis=1)
    return ((q * n).sum(1) - 1) / (2 * s), (n / s[:, None]) @ R.T @ T


def on_wrist(piece):
    f = ARM
    R, T = arm()
    c = world("wrist", *f["at"], y=0.0)
    g = B.Piece()
    g.place(piece, T, c)
    return g, tube(R[:, 2], c, f["a"], f["b"], R[:, 0], -9, 9, f["taper"])


# --------------------------------------------------------- earrings: the ear
LOBE = dict(at=(672, 880), yaw=-16.0, thick=0.26)
_post = []


def one_ear(one, gap, yaws=(-10, 34), view="front-studs", same=False, turn=0.0, drop=(0.0, 0.0)):
    return one, view


def pin(g, y=0.28, L=0.78, z=0.0, back=True):
    """The pin only marks where the ear is pierced; the lobe hides it."""
    _post.append((y, z))
    g.sweep([(0, y, z), (0, y + 0.3, z)], 0.040, m=8)


def on_ear(piece, kind):
    V = piece.bounds()
    if kind == "bar-drops":            # its small top stone sits on the ear
        _post.append((0.05, V[:, 2].max() - 0.115))
    if _post:
        y, z = _post[-1]
        hole, yaw, gap = np.array([0, y + 0.02, z]), LOBE["yaw"], 0.0
    else:
        top = V[V[:, 2] > V[:, 2].max() - 0.05]
        hole, yaw, gap = np.array([top[:, 0].mean(), top[:, 1].mean(), V[:, 2].max() - 0.03]), 0.0, LOBE["thick"]
    turn = {"hoop-inout": 0, "hoop-inout-grand": 0, "hoop-inout-colour": 0, "hoop-out": 0}.get(kind, 0) + yaw
    c = world("ear", *LOBE["at"], y=0.0)
    R = B.rot((0, 0, 1), turn)
    g = B.Piece()
    g.place(piece, R, c - R @ hole)
    # the lobe hangs a little below the hole
    lobe = blob(c + np.array([0.10, (0.0 if gap else LOBE["thick"]), 0.02]), (0.92, LOBE["thick"], 1.0))
    # the neck behind it catches the shadow of a long earring
    return g, lobe


# ------------------------------------------------- necklaces and pendants
NECK = dict(at=(814, 1053), a=6.80, r=7.6, drop=8.05, under=0.17)
CHAIN = [(0.0, 0.0), (1.35, 2.05), (3.20, 4.95), (4.95, 7.70), (6.10, 9.60), (6.62, 10.70)]


def skin_y(x, r):
    return r - np.sqrt(np.maximum(r * r - np.minimum(np.abs(x), r * 0.985) ** 2, 0))


def lay(x, z, r):
    """A line on the skin, with the directions that face out."""
    n = len(x)
    e = np.clip(np.abs(x) / r, 0, 0.985)
    P = np.c_[x, skin_y(x, r), z]
    N = unit(np.c_[np.sign(x) * e, -np.sqrt(1 - e * e), 0.10 + 0.30 * e * e])
    st = H.Strand(P, N)
    st.skin = off_neck
    return st


def off_neck(P):
    """How far points of a necklace lie above the skin, and the way out."""
    q = P[:, :2] - (0, NECK["r"] + NECK["under"])
    s = np.linalg.norm(q, axis=1)
    return s - NECK["r"], np.c_[q / s[:, None], np.zeros(len(P))]


def around_neck(a=2.62, b=4.75, zc=2.45, k=0.055, deg=128, n=2600):
    """The neckline of the studio picture, as it lies on a real neck."""
    f = NECK
    low = (4.75 - b) * 1.1
    t = np.radians(np.linspace(-90, 90, n))
    x = f["a"] * np.sin(t)
    z = f["drop"] * (1 - np.maximum(np.cos(t), 0) ** 0.92) - low * np.cos(t)
    return lay(x, z, f["r"])


def drawn(a=2.80, top=5.9, low=-2.05, k=0.055, n=2600, soft=0.55):
    """A finer chain drawn down by a stone in the middle."""
    from scipy.interpolate import PchipInterpolator
    q = np.array(CHAIN)
    u = np.linspace(-1, 1, n)
    s = np.linspace(0, 1, len(q))
    f = PchipInterpolator(s, q)
    p = f(np.abs(u))
    z = np.sqrt((p[:, 1] * 0.92) ** 2 + 0.10) - math.sqrt(0.10)
    z = z / z.max() * (NECK["drop"] + 0.9) - 0.9
    return lay(np.sign(u) * p[:, 0] / q[-1, 0] * NECK["a"], z, NECK["r"])


_chain = []


def hung_chain(g, left, right, k=1.0, kind="cable", spread=0.52, H_=6.0, y=0.02):
    """The chain of a pendant is laid later, on the skin."""
    _chain.append((np.asarray(left, float), np.asarray(right, float), kind, min(1.0, k)))


def on_neck(piece):
    c = world("neck", *NECK["at"], y=0.0)
    g = B.Piece()
    g.place(piece, None, c)
    r = NECK["r"]
    neck = tube(UP, c + np.array([0, r + NECK["under"], 0]), r, r, (1, 0, 0), -6, 14, n=180, m=4)
    return g, neck


def on_chest(piece):
    from scipy.interpolate import PchipInterpolator
    left, right, kind, k = _chain[-1]
    c = world("chest", 838, 1215, y=0.0)
    r = NECK["r"]
    low = (left + right) / 2
    back = getattr(piece, "focus", piece.bounds())[:, 1].max()
    g = B.Piece()
    body = B.Piece()
    body.place(piece, None, -low)
    q = np.array(CHAIN)
    f = PchipInterpolator(np.linspace(0, 1, len(q)), q)
    u = np.linspace(0, 1, 900)
    for sg, p in ((-1, left - low), (1, right - low)):
        w = f(u)
        x = np.abs(p[0]) + w[:, 0] * (1 - np.abs(p[0]) / q[-1, 0])
        z = w[:, 1] + p[2] * np.clip(1 - 2 * u, 0, 1)
        P = np.c_[sg * x, skin_y(x, r) + (back - low[1] - 0.03) * np.clip(u * 9, 0, 1) + p[1] * np.clip(1 - 9 * u, 0, 1), z]
        if kind == "cable":
            B.cable_chain(body, P, 0.070 * k, 0.0135 * k)
        elif kind == "bead":
            B.bead_chain(body, P, 0.048 * k, gap=0.18)
        elif kind == "omega":
            body.sweep(P, 0.030 * k, m=12)
        else:
            body.sweep(P, 0.018 * k, m=8)
    g.place(body, None, c)
    chest = tube(UP, c + np.array([0, r + back - low[1] + 0.03, 0]), r, r, (1, 0, 0), -5, 14, n=180, m=4)
    return g, chest


# ----------------------------------------------------------------- building
def _worn(fn):
    """Runs a builder with the worn neckline, wrist and ear in place."""
    keep = {n: getattr(H, n) for n in ("neckline", "vee", "loop", "pair", "post", "necktie", "mirror")}
    H.neckline, H.vee, H.loop, H.pair, H.post, H.necktie = around_neck, drawn, wrist_loop, one_ear, pin, hung_chain
    _post.clear()
    _chain.clear()
    cad.LEFT_EAR = True
    try:
        return fn()
    finally:
        cad.LEFT_EAR = False
        for n, f in keep.items():
            setattr(H, n, f)


HOOPS = ("hoop-inout", "hoop-inout-grand", "hoop-inout-colour", "hoop-out", "three-stone-huggie", "bezel-huggies", *cad.HOOPS)


def dress(kind, shape, colour):
    """(piece, view) as a pair of hands would lay it on the model."""
    def go():
        if kind in HOOPS:
            H.mirror = lambda p: B.Piece()        # one ear shows one hoop
        return views.build(kind, shape, colour)
    return _worn(go)


def put_on(piece, view, kind):
    if view == "ring":
        return "hand", *on_hand(piece)
    if view == "bracelet":
        return "wrist", *on_wrist(piece)
    if view == "necklace":
        return "neck", *on_neck(piece)
    if view == "pendant":
        return "chest", *on_chest(piece)
    return "ear", *on_ear(piece, kind)


# ------------------------------------------------------------------ picture
def _scene(piece):
    d = {"type": "scene", "b": {"type": "diffuse"}}
    bsdf = mi.load_dict({"type": "diffuse"})
    for i, (mat, V, F, N) in enumerate(piece.merged()):
        d["s%d" % i] = S.to_mesh("s%d" % i, V, F, N, bsdf)
    d.pop("b")
    return mi.load_dict(d)


def shadow(piece, skin, name, box, step=2, rays=72, seed=3):
    """How much light the piece takes from the skin under it."""
    from scipy.ndimage import gaussian_filter
    b = BODIES[name]
    s = b["scale"]
    x0, y0, w, h = box
    nx, ny = w // step, h // step
    yy, xx = np.mgrid[0:ny, 0:nx]
    px = x0 + (xx.ravel() + 0.5) * step
    py = y0 + (yy.ravel() + 0.5) * step
    q = np.c_[(px - W / 2) / s, np.zeros(len(px)), (HGT / 2 - py) / s]
    o = np.array([0, -FAR, 0])
    d = unit(q - o)
    ray = mi.Ray3f(mi.Point3f(*map(float, o)), mi.Vector3f(*[mi.Float(d[:, k].astype(np.float32)) for k in range(3)]))
    si = _scene(skin).ray_intersect(ray)
    ok = si.is_valid()
    n = mi.Vector3f(si.n)
    n = dr.select(dr.dot(n, ray.d) > 0, -n, n)
    p = si.p + n * 2e-3
    sc = _scene(piece)
    fr = mi.Frame3f(n)
    key = unit(np.array(b["key"], float))
    kf = mi.Frame3f(mi.Vector3f(*map(float, key)))
    near, cast = mi.Float(0.0), mi.Float(0.0)
    for i in range(rays):
        pcg = mi.PCG32(size=len(px), initstate=seed * 1000 + i)
        u = mi.Point2f(pcg.next_float32(), pcg.next_float32())
        dl = fr.to_world(mi.warp.square_to_cosine_hemisphere(u))
        near += dr.select(sc.ray_test(mi.Ray3f(p, dl, 1.1, 0.0, []), ok), 1.0, 0.0)
        u = mi.Point2f(pcg.next_float32(), pcg.next_float32())
        c = mi.warp.square_to_uniform_disk_concentric(u) * 0.30
        dl = dr.normalize(kf.to_world(mi.Vector3f(c.x, c.y, 1.0)))
        cast += dr.select(sc.ray_test(mi.Ray3f(p, dl, 14.0, 0.0, []), ok), 1.0, 0.0)
    lit = dr.maximum(dr.dot(n, mi.Vector3f(*map(float, key))), 0)
    a = np.array(near / rays).reshape(ny, nx)
    c = np.array(cast / rays * dr.minimum(lit * 1.6, 1)).reshape(ny, nx)
    k = 1 - (1 - 0.72 * a) * (1 - 0.50 * c)
    k = gaussian_filter(k, 1.1) * b["shade"] / 0.62
    # it fades out before the picture ends
    m = 14
    ey = np.clip(np.minimum(np.arange(ny), ny - 1 - np.arange(ny)) / m, 0, 1)
    ex = np.clip(np.minimum(np.arange(nx), nx - 1 - np.arange(nx)) / m, 0, 1)
    k = k * (ey * ey * (3 - 2 * ey))[:, None] * (ex * ex * (3 - 2 * ex))[None]
    return np.asarray(Image.fromarray(k.astype(np.float32)).resize((w, h), Image.BICUBIC))


def place_of(piece, name, pad, grid=8):
    s = BODIES[name]["scale"]
    V = piece.bounds()
    k = FAR / (FAR + V[:, 1])
    x = V[:, 0] * k * s + W / 2
    y = HGT / 2 - V[:, 2] * k * s
    x0, y0 = max(0, x.min() - pad), max(0, y.min() - pad)
    x1, y1 = min(W, x.max() + pad), min(HGT, y.max() + pad)
    x0, y0 = int(x0 // grid * grid), int(y0 // grid * grid)
    x1, y1 = int(min(W, -(-x1 // grid) * grid)), int(min(HGT, -(-y1 // grid) * grid))
    return x0, y0, x1 - x0, y1 - y0


def camera(name):
    s = BODIES[name]["scale"]
    return np.array([0, -FAR, 0.0]), np.zeros(3), math.degrees(2 * math.atan(W / 2 / s / FAR))


DARK = (64, 28, 17)


def cut_out(lay_, alpha, sh, metal, name):
    """The piece and its shadow as one see-through picture."""
    b = BODIES[name]
    c = np.array(S.METALS[metal], np.float32)
    a = alpha[..., None].astype(np.float32)
    im = sum(lay_[k] * (c ** k).astype(np.float32) for k in range(len(lay_)))
    im = im / np.maximum(a, 1e-3) * np.array(b["warm"], np.float32)
    rgb = S.tone(im, b["expo"])
    s = np.clip(sh, 0, 0.92)[..., None]
    s = np.clip((s - 0.02) / 0.98, 0, 1)
    out = a + (1 - a) * s
    dark = np.array(b.get("dark", DARK), np.float32) / 255
    col = (rgb * a + dark * (1 - a) * s) / np.maximum(out, 1e-4)
    return Image.fromarray((np.clip(np.concatenate([col, out], -1), 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


def picture(kind, shape, colour, metals, spp=SPP, probe=None):
    """Pictures for each metal with their place, and the map of the stones."""
    piece, view = dress(kind, shape, colour)
    name, g, skin = put_on(piece, view, kind)
    o, t, fov = camera(name)
    box = place_of(g, name, 72)
    both = B.Piece()
    both.place(g)
    both.place(skin)
    gain = views.BRIGHTER.get(kind, 1.0)
    st = S.Studio(both, o, t, fov, (W, HGT), spp=spp, crop=box, gain=gain, depth=16)
    lay_, al = st.layers()
    sh = shadow(g, skin, name, box)
    ims = {m: cut_out(lay_, al, sh, m, name) for m in metals}
    return name, box, ims


def stones(kind, shape, base_colour, spp=SPP):
    piece, view = M.build(kind, shape, base_colour, make=dress)
    name, g, skin = put_on(piece, view, kind)
    o, t, fov = camera(name)
    box = M.bbox(g, o, t, (0, 0, 1), fov, W, HGT, pad=4, grid=8)
    both = B.Piece()
    both.place(g)
    both.place(skin)
    st = S.Studio(both, o, t, fov, (W, HGT), spp=spp, crop=box, gain=views.BRIGHTER.get(kind, 1.0), marks=True, deep=False, depth=16)
    return M.tiles(*st.stones(), M.axes(o, t)), box


def finish(im, f):
    im.save(f, quality=86, alpha_quality=92, method=4)


if __name__ == "__main__":
    for d in ("worn", "worn/stones"):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    if sys.argv[1:] == ["bases"]:
        for name in BODIES:
            im = base(name)
            im.save(os.path.join(OUT, "worn", name + ".webp"), quality=84, method=5)
            im.resize((720, 900), Image.LANCZOS).save(os.path.join(OUT, "worn", name + "-720.webp"), quality=84, method=5)
        raise SystemExit
    import batch
    todo = M.pictures()
    only = os.environ.get("ONLY")
    if only:
        todo = [t for t in todo if re.search(only, ":".join(map(str, t)))]
    book = os.path.join(OUT, "worn.json")
    places = json.load(open(book)) if os.path.exists(book) else {}
    t0, done = time.time(), 0
    for i, (kind, shape, first) in enumerate(todo):
        name = "%s-%s" % (kind, shape)
        files = {m: os.path.join(OUT, "worn", "%s-%s-%s.webp" % (kind, m, shape)) for m in batch.METALS}
        grey = os.path.join(OUT, "worn", "stones", name + ".webp")
        if name in places and os.path.exists(grey) and all(map(os.path.exists, files.values())) and not os.environ.get("FORCE"):
            continue
        try:
            body, box, ims = picture(kind, shape, first and "clear", batch.METALS)
            parts, sbox = stones(kind, shape, first)
        except Exception:
            print("FAILED", kind, shape, first, flush=True)
            traceback.print_exc()
            continue
        for m, im in ims.items():
            finish(im, files[m])
        M.sheet(parts).save(grey, quality=84, method=4)
        places[name] = [body, *box, *sbox]
        with open(book + ".part", "w") as h:
            json.dump(places, h)
        os.replace(book + ".part", book)
        done += 1
        print("%d/%d %s %s  %.0fs each" % (i + 1, len(todo), kind, shape, (time.time() - t0) / done), flush=True)
    print("ALL DONE", flush=True)
