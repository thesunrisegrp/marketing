"""The last product picture: the piece in its Aurevane box, with its certificate.

  python3 gift.py          skips the pictures that are already there
  python3 gift.py bases    takes the three pictures of box and certificate

Three boxes serve every design: one for rings, a small one with a sloping pad
for earrings and pendants, and a large one for necklaces and bracelets. Each is
photographed once, empty. A design is then a small see-through picture of
itself with its shadow, seen by the same camera, as in worn.py. The lines on
the certificate are written by the page, so they follow the customer's choice:
gift.json holds the matrix that lays them on the paper.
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
import box as X
import hang as H
import scenes as C
import shoot as S
import stonemap as M
import views
import worn as Y
from PIL import Image, ImageDraw

OUT = os.environ.get("OUT", "out")
SPP = int(os.environ.get("SPP", "56"))
W, HGT = 1600, 2000
FOV = 9.0
CARD = (8.4, 11.6)
LIGHT = dict(base=0.27, key=12.5, fill=0.9, top=1.25)

# width and depth of the box, where it stands, how wide the view is and where it looks
SETS = {
    "ring": dict(box=(6.6, 6.2), at=(2.72, -0.9), turn=-13, card=(-2.62, 3.4), view=15.0, look=(0.22, 0.0, 4.95), size=0.88),
    "small": dict(box=(7.0, 6.6), at=(2.78, -0.9), turn=-13, card=(-2.72, 3.6), view=15.6, look=(0.24, 0.0, 5.15), size=0.90),
    "large": dict(box=(10.4, 9.2), at=(3.75, -1.6), turn=-12, card=(-4.0, 5.6), view=21.4, look=(0.34, 0.0, 6.15), size=1.06),
}
EL = 30.0
SLOPE = 26.0            # of the pad


# ---------------------------------------------------------------- lettering
def letters(text, width, font=None, gap=0.30):
    """Text as thin gold: flat letters in the x-y plane, centred, `width` wide."""
    import mapbox_earcut as earcut
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    from fontTools.ttLib import TTFont
    f = TTFont(font or os.path.join(C.FONTS, "LibreCaslonDisplay-Regular.ttf"))
    gs, cmap = f.getGlyphSet(), f.getBestCmap()
    em = f["head"].unitsPerEm
    x, Vs, Fs, n = 0.0, [], [], 0
    for ch in text:
        name = cmap[ord(ch)]
        pen = DecomposingRecordingPen(gs)
        gs[name].draw(pen)
        loops, cur = [], []
        for op, a in pen.value:
            if op == "moveTo":
                cur = [a[0]]
            elif op == "lineTo":
                cur.append(a[0])
            elif op == "qCurveTo":
                p0 = cur[-1]
                pts = list(a)
                for i in range(len(pts) - 1):
                    c = pts[i]
                    e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                    for t in np.linspace(0, 1, 9)[1:]:
                        cur.append(tuple((1 - t) ** 2 * p0[k] + 2 * t * (1 - t) * c[k] + t * t * e[k] for k in (0, 1)))
                    p0 = e
            elif op == "curveTo":
                p0 = cur[-1]
                for t in np.linspace(0, 1, 13)[1:]:
                    cur.append(tuple((1 - t) ** 3 * p0[k] + 3 * t * (1 - t) ** 2 * a[0][k] + 3 * t * t * (1 - t) * a[1][k] + t ** 3 * a[2][k] for k in (0, 1)))
            elif op in ("closePath", "endPath") and len(cur) > 2:
                loops.append(np.array(cur, float))
                cur = []
        area = [0.5 * np.sum(l[:, 0] * np.roll(l[:, 1], -1) - np.roll(l[:, 0], -1) * l[:, 1]) for l in loops]
        if loops:
            big = np.sign(area[int(np.argmax(np.abs(area)))])
            outer = [l for l, a in zip(loops, area) if np.sign(a) == big]
            holes = [l for l, a in zip(loops, area) if np.sign(a) != big]
            for o in outer:
                lo, hi = o.min(0), o.max(0)
                mine = [h for h in holes if (h.min(0) >= lo).all() and (h.max(0) <= hi).all()]
                P = np.vstack([o, *mine])
                ends = np.cumsum([len(o)] + [len(h) for h in mine]).astype(np.uint32)
                T = earcut.triangulate_float64(P, ends).reshape(-1, 3)
                Vs.append(np.c_[P[:, 0] + x, P[:, 1], np.zeros(len(P))])
                Fs.append(T + n)
                n += len(P)
        x += gs[name].width + gap * em
    V, F = np.vstack(Vs), np.vstack(Fs)
    k = width / (V[:, 0].max() - V[:, 0].min())
    V[:, 0] -= (V[:, 0].max() + V[:, 0].min()) / 2
    V[:, 1] -= (V[:, 1].max() + V[:, 1].min()) / 2
    return V * k, F


def stamp(g, text, width, origin, ex, ey, mat="satin-yellow", up=0.012):
    V, F = letters(text, width)
    ex, ey = B.unit(ex), B.unit(ey)
    n = np.cross(ex, ey)
    P = np.asarray(origin) + V[:, :1] * ex + V[:, 1:2] * ey + n * up
    X.put(g, mat, P, F, along=n)


# --------------------------------------------------------------------- box
def pad_top(w, d):
    """The sloping pad: its middle, and its directions right, up and out."""
    a = math.radians(SLOPE)
    y1 = d / 2 - X.WALL - 0.05
    up = np.array([0, math.cos(a), math.sin(a)])
    out = np.array([0, -math.sin(a), math.cos(a)])
    length = 2 * y1 / math.cos(a) * 0.93
    front = np.array([0, -y1, X.BASE - 0.62])
    return front + up * length / 2, np.array([1.0, 0, 0]), up, out, (w - 2 * X.WALL - 0.12, length)


def pillow(g, mat, c, ex, ey, n, size, h=0.42, m=70):
    """A padded sheet with soft edges."""
    u = np.linspace(-1, 1, m)
    u = np.sign(u) * (1 - (1 - np.abs(u)) ** 1.8)
    U, V = np.meshgrid(u, u, indexing="ij")
    z = -h + h * np.power(np.maximum(1 - np.abs(U) ** 12, 0), 1 / 3.0) * np.power(np.maximum(1 - np.abs(V) ** 12, 0), 1 / 3.0)
    P = np.asarray(c) + ex * (U * size[0] / 2)[..., None] + ey * (V * size[1] / 2)[..., None] + n * z[..., None]
    G, F = B.grid(P, close_v=False)
    X.put(g, mat, G, F, along=n)
    # a skirt that closes the space under it
    q = np.linspace(0, 1, 40)
    a, b = ex * size[0] / 2, ey * size[1] / 2
    ring = [c - a - b, c + a - b, c + a + b, c - a + b]
    for i in range(4):
        p0, p1 = ring[i], ring[(i + 1) % 4]
        top = p0 + (p1 - p0) * q[:, None] - n * h
        low = top * [1, 1, 0] + [0, 0, X.BASE - 1.2]
        G, F = B.grid(np.stack([top, low], 1), close_v=False)
        X.put(g, mat, G, F, toward=np.asarray(c) + ((p0 + p1) / 2 - c) * 6)


def case(kind, open_deg=101.0):
    """The open box on its own spot, empty."""
    s = SETS[kind]
    keep = X.W, X.D, X.BASE, X.LID
    X.W, X.D = s["box"]
    try:
        g = B.Piece()
        if kind == "ring":
            g.place(X.box(open_deg))
        else:
            b = B.Piece()
            X.shell(b, X.BASE, "leather", "suede", X.BASE - 0.9)
            X.loft(b, "as-yellow", X.W + 0.012, X.D + 0.012, X.CORNER, [(0.0, X.BASE - 0.30), (-0.006, X.BASE - 0.285), (0.0, X.BASE - 0.27)])
            c, ex, ey, n, size = pad_top(X.W, X.D)
            pillow(b, "suede", c, ex, ey, n, size)
            g.place(b)
            R = B.rot((1, 0, 0), -open_deg)
            hinge = np.array([0, X.D / 2 - 0.04, X.BASE])
            g.place(X.lid(), R, hinge - R @ np.array([0, X.D / 2 - 0.04, 0]))
        c, ex, ey = X.lid_frame(open_deg)
        stamp(g, "AUREVANE", 0.62 * X.W, c + ey * (0.0 if kind == "ring" else 0.12 * X.D), ex, ey, "gilt", 0.03)
        stamp(g, "AUREVANE", 0.44 * X.W, (0, -X.D / 2, X.BASE * 0.44), (1, 0, 0), (0, 0, 1))
        out = B.Piece()
        out.place(g, B.rot((0, 0, 1), s["turn"]), (*s["at"], 0))
        return out
    finally:
        X.W, X.D, X.BASE, X.LID = keep


def in_box(kind, p, R=None):
    """Moves a piece that sits in the box to where the box stands."""
    s = SETS[kind]
    T = B.rot((0, 0, 1), s["turn"])
    g = B.Piece()
    g.place(p, T, (*s["at"], 0))
    return g


# ------------------------------------------------------------- certificate
def paper(w=2100):
    """What is printed for everyone; the page writes the rest."""
    h = round(w * CARD[1] / CARD[0])
    im = Image.new("RGB", (w, h), (251, 249, 243))
    d = ImageDraw.Draw(im)
    m = 92
    d.rectangle((m, m, w - m, h - m), outline=C.GOLD, width=7)
    d.rectangle((m + 24, m + 24, w - m - 24, h - m - 24), outline=C.GOLD, width=2)
    C.spaced(d, (w / 2, 470), "AUREVANE", C.font(170), (150, 112, 52), 46, "m")
    d.line((w / 2 - 150, 560, w / 2 + 150, 560), fill=C.GOLD, width=5)
    d.text((w / 2, 830), "Certificate", font=C.font(250), fill=C.WINE, anchor="ms")
    C.spaced(d, (w / 2, 950), "OF AUTHENTICITY", C.font(58, "InstrumentSans[wdth,wght].ttf", 500), C.INK, 20, "m")
    y = 1210
    f = C.font(62, "InstrumentSans[wdth,wght].ttf", 400)
    for a in ("Design", "Stone", "Weight", "Metal"):
        d.text((m + 150, y), a, font=f, fill=(122, 110, 104), anchor="ls")
        d.line((m + 150, y + 46, w - m - 150, y + 46), fill=(214, 200, 178), width=3)
        y += 172
    # the seal
    c, r = (w / 2, h - 560), 176
    for k, wd in ((1.0, 6), (0.90, 2), (0.66, 2)):
        d.ellipse((c[0] - r * k, c[1] - r * k, c[0] + r * k, c[1] + r * k), outline=C.GOLD, width=wd)
    for i in range(60):
        t = math.radians(i * 6)
        d.line((c[0] + r * 0.72 * math.cos(t), c[1] + r * 0.72 * math.sin(t), c[0] + r * 0.84 * math.cos(t), c[1] + r * 0.84 * math.sin(t)), fill=C.GOLD, width=3)
    d.text((c[0], c[1] + 62), "A", font=C.font(190), fill=(150, 112, 52), anchor="ms")
    C.spaced(d, (w / 2, h - 230), "COMPLIMENTARY WITH YOUR PIECE", C.font(46, "InstrumentSans[wdth,wght].ttf", 500), (122, 110, 104), 12, "m")
    return np.asarray(im, np.float32) / 255


def card(kind):
    """The certificate leaning on nothing but good manners: corner and edges."""
    s = SETS[kind]
    k = s["size"]
    x, y = s["card"]
    lean, turn = 13.0, 9.0
    R = B.rot((0, 0, 1), turn) @ B.rot((1, 0, 0), 90 - lean)
    ex, ey = R @ np.array([CARD[0] * k, 0, 0]), R @ np.array([0, CARD[1] * k, 0])
    corner = np.array([x, y, 0.02]) - ex / 2
    return corner, ex, ey, R


def set_piece(kind):
    corner, ex, ey, R = card(kind)
    g = B.Piece()
    X.sweep_wall(g, "sand", y=17 if kind != "large" else 22)
    k = SETS[kind]["size"]
    C.slab(g, "page", 0, CARD[0] * k, 0, CARD[1] * k, -0.05, 0.05, R, corner)
    return g, (C.linear(paper()[::-1]), corner, ex, ey)


def camera(kind):
    s = SETS[kind]
    t = np.array(s["look"], float)
    dist = s["view"] / 2 / math.tan(math.radians(FOV / 2))
    return t + C.sph(-90, EL) * dist, t


def finish_tone(im, expo=1.10, curve=0.28):
    im = np.clip(S.tone(im, expo), 0, 1)
    return im * (1 - curve) + (im * im * (3 - 2 * im)) * curve


def base(kind, spp=160, size=(W, HGT)):
    g, page = set_piece(kind)
    g.place(case(kind))
    o, t = camera(kind)
    st = S.Studio(g, o, t, FOV, size, spp=spp, env_m=C.room(**LIGHT), page=page, lens=None)
    lay, al = st.layers()
    c = np.array(S.METALS["yellow"], np.float32)
    im = finish_tone(sum(lay[k] * (c ** k) for k in range(len(lay))))
    return Image.fromarray((im * 255 + 0.5).astype(np.uint8))


def matrix(kind):
    """Lays a drawing of 840 x 1160 points on the certificate in the picture."""
    corner, ex, ey, _ = card(kind)
    o, t = camera(kind)

    class Cam:
        pass
    cam = Cam()
    cam.o, cam.t, cam.up, cam.fov = o, t, (0, 0, 1), FOV
    p00, p10, p01, p11 = (C.project(cam, corner + ex * a + ey * b, W, HGT) for a, b in ((0, 1), (1, 1), (0, 0), (1, 0)))
    # the long lens makes this as good as flat: the best straight fit
    u = ((p10 - p00) + (p11 - p01)) / 2 / 840
    v = ((p01 - p00) + (p11 - p10)) / 2 / 1160
    at = (p00 + p10 + p01 + p11) / 4 - u * 420 - v * 580
    return [round(float(x), 5) for x in (*u, *v, *at)]


# ------------------------------------------------------------------ pieces
def boxed_ear(one, gap, yaws=(0, 0), view="front-studs", same=False, turn=0.0, drop=(0.0, 0.0)):
    V = one.bounds()
    w = V[:, 0].max() - V[:, 0].min()
    g = B.Piece()
    x = max(0.95, w / 2 + 0.42, V[:, 0].max() + 0.42)       # a post is not always in the middle
    g.place(one, None, (-x, 0, 0))
    g.place(one if same else H.mirror(one), None, (x, 0, 0))
    return g, view


TUCK = 4.62             # where a necklace goes over the top of its pad


def _tucked(P):
    """A line on the pad whose two ends run over the top edge and down behind."""
    keep = P[P[:, 1] <= TUCK]
    a = np.linspace(0, math.pi / 2, 16)[1:]
    def end(p):
        turn = np.c_[np.full(len(a), p[0]), 0.16 - 0.16 * np.cos(a), p[1] + 0.16 * np.sin(a)]
        run = np.c_[np.full(20, p[0]), np.linspace(0.18, 1.6, 20), np.full(20, p[1] + 0.16)]
        Q = np.vstack([turn, run])
        N = np.vstack([np.c_[np.zeros(len(a)), -np.cos(a), np.sin(a)], np.tile([0, 0, 1.0], (20, 1))])
        return Q, N
    Q0, N0 = end(keep[0])
    Q1, N1 = end(keep[-1])
    mid = np.c_[keep[:, 0], np.zeros(len(keep)), keep[:, 1]]
    return H.Strand(np.vstack([Q0[::-1], mid, Q1]), np.vstack([N0[::-1], np.tile([0, -1.0, 0], (len(keep), 1)), N1]))


def tucked_line(a=2.62, b=4.75, zc=2.45, k=0.055, deg=128, n=1600):
    t = np.radians(np.linspace(-deg, deg, n))
    return _tucked(np.c_[a * np.sin(t), zc - b * np.cos(t)])


def tucked_vee(a=2.80, top=5.9, low=-2.05, k=0.055, n=1600, soft=0.55):
    u = np.linspace(-1, 1, n)
    x = a * np.sin(u * math.pi / 2 * 0.92) * (0.72 + 0.28 * u * u)
    return _tucked(np.c_[x, low + (top - low) * (np.sqrt(u * u + soft * 0.02) - math.sqrt(soft * 0.02)) ** 1.12])


def flat_post(g, y=0.28, L=0.78, z=0.0, back=True):
    pass


_chain = []


def boxed_chain(g, left, right, k=1.0, kind="cable", spread=0.52, H_=6.0, y=0.02):
    _chain.append((np.asarray(left, float), np.asarray(right, float), kind, min(1.0, k)))


def dress(kind, shape, colour):
    keep = {n: getattr(H, n) for n in ("pair", "post", "necktie", "loop", "neckline", "vee")}
    H.pair, H.post, H.necktie, H.neckline, H.vee = boxed_ear, flat_post, boxed_chain, tucked_line, tucked_vee
    H.loop = lambda a=3.30, b=2.90, tilt=27, n=1600, gap=0.0: keep["loop"](a, b, 38, n, gap)
    _chain.clear()
    try:
        return views.build(kind, shape, colour)
    finally:
        for n, f in keep.items():
            setattr(H, n, f)


def lay(piece, view, kind):
    """The piece in its box: (which box, piece where it stands)."""
    if view == "ring":
        g = B.Piece()
        g.place(piece, B.rot((1, 0, 0), 9), (0, -0.1, X.BASE - 0.02 + 1.16 - 1.70))
        return "ring", in_box("ring", g)
    s = "large" if view in ("necklace", "bracelet") else "small"
    w, d = SETS[s]["box"]
    c, ex, ey, n, size = pad_top(w, d)
    R = np.stack([ex, -n, ey], 1)                # x right, -y out of the pad, z up it
    V = piece.bounds()
    g = B.Piece()
    if view == "bracelet":
        # its own table becomes the pad
        T = np.stack([ex, ey, n], 1)
        lo = V[:, 2].min()
        g.place(piece, T, c - n * lo + ey * 0.1)
        return s, in_box(s, g)
    if view == "necklace":
        k = 1.04
        flat = V[V[:, 2] < 3.5]
        g.place(piece, R, c + ey * (size[1] / 2) - R @ np.array([0, np.percentile(flat[:, 1], 97), TUCK + 0.10]) * k, k)
        return s, in_box(s, g)
    if view == "pendant":
        left, right, how, k = _chain[-1]
        P0 = getattr(piece, "focus", V)
        back = P0[:, 1].max()
        body = B.Piece()
        body.place(piece)
        top = size[1] / 2 + 0.10
        shift = -0.55 - (P0[:, 2].min() + P0[:, 2].max()) / 2
        for sg, p in ((-1, left), (1, right)):
            u = np.linspace(0, 1, 260)
            z1 = top - shift
            x = p[0] + sg * (1.62 - abs(p[0])) * u ** 0.92
            z = p[2] + (z1 - p[2]) * u ** 1.03
            yy = p[1] + (back - p[1] - 0.02) * np.clip(u * 5, 0, 1) + np.where(u > 0.93, (u - 0.93) * 6, 0)
            Q = np.c_[x, yy, z]
            if how == "cable":
                B.cable_chain(body, Q, 0.072 * k, 0.0135 * k)
            elif how == "bead":
                B.bead_chain(body, Q, 0.050 * k, gap=0.18)
            elif how == "omega":
                body.sweep(Q, 0.032 * k, m=12)
            else:
                body.sweep(Q, 0.02 * k, m=8)
        g.place(body, R, c + R @ np.array([0, -back - 0.01, shift]))
        return s, in_box(s, g)
    # earrings lie on the pad
    mid = (V.max(0) + V.min(0)) / 2
    back = np.percentile(V[:, 1], 80) if kind in Y.HOOPS else min(V[:, 1].max(), 0.42)
    g.place(piece, R, c + R @ np.array([-mid[0], -back, -mid[2]]))
    return s, in_box(s, g)


def held(piece):
    """The same shape, there only to hide and to be mirrored."""
    g = B.Piece()
    for (mat, flat), items in piece.parts.items():
        m = "hold-" + (mat if mat in S.STUFF else "suede")
        g.parts.setdefault((m, flat), []).extend(items)
    return g


_held = {}


def around(kind):
    if kind not in _held:
        g, _ = set_piece(kind)
        g.place(case(kind))
        _held[kind] = held(g)
    return _held[kind]


KEY = C.sph(-90 - 52, 38)            # where room() has its window, seen from this camera


def place_of(piece, kind, pad, grid=8):
    o, t = camera(kind)

    class Cam:
        pass
    cam = Cam()
    cam.o, cam.t, cam.up, cam.fov = o, t, (0, 0, 1), FOV
    q = C.project(cam, piece.bounds(), W, HGT)
    x0, y0 = np.floor((q.min(0) - pad) / grid).astype(int) * grid
    x1, y1 = np.ceil((q.max(0) + pad) / grid).astype(int) * grid
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(HGT, y1)
    return int(x0), int(y0), int(x1 - x0), int(y1 - y0)


def shadow(piece, kind, box, step=2, rays=64):
    from scipy.ndimage import gaussian_filter
    mi, dr = S.mi, S.dr
    o, t = camera(kind)
    f = B.unit(t - o)
    r = B.unit(np.cross(f, (0, 0, 1.0)))
    u = np.cross(r, f)
    k = math.tan(math.radians(FOV / 2))
    x0, y0, w, h = box
    nx, ny = w // step, h // step
    yy, xx = np.mgrid[0:ny, 0:nx]
    px = (x0 + (xx.ravel() + 0.5) * step) / (W / 2) - 1
    py = (HGT / 2 - y0 - (yy.ravel() + 0.5) * step) / (W / 2)
    d = B.unit(f + r * (px * k)[:, None] + u * (py * k)[:, None])
    ray = mi.Ray3f(mi.Point3f(*map(float, o)), mi.Vector3f(*[mi.Float(d[:, i].astype(np.float32)) for i in range(3)]))
    si = Y._scene(around(kind)).ray_intersect(ray)
    ok = si.is_valid()
    n = mi.Vector3f(si.n)
    n = dr.select(dr.dot(n, ray.d) > 0, -n, n)
    p = si.p + n * 3e-3
    sc = Y._scene(piece)
    fr, kf = mi.Frame3f(n), mi.Frame3f(mi.Vector3f(*map(float, KEY)))
    near, cast = mi.Float(0.0), mi.Float(0.0)
    for i in range(rays):
        pcg = mi.PCG32(size=len(px), initstate=7000 + i)
        q = mi.Point2f(pcg.next_float32(), pcg.next_float32())
        near += dr.select(sc.ray_test(mi.Ray3f(p, fr.to_world(mi.warp.square_to_cosine_hemisphere(q)), 1.3, 0.0, []), ok), 1.0, 0.0)
        q = mi.warp.square_to_uniform_disk_concentric(mi.Point2f(pcg.next_float32(), pcg.next_float32())) * 0.24
        cast += dr.select(sc.ray_test(mi.Ray3f(p, dr.normalize(kf.to_world(mi.Vector3f(q.x, q.y, 1.0))), 14.0, 0.0, []), ok), 1.0, 0.0)
    a, c = np.array(near / rays).reshape(ny, nx), np.array(cast / rays).reshape(ny, nx)
    s = gaussian_filter(1 - (1 - 0.70 * a) * (1 - 0.42 * c), 1.0)
    m = 10
    ey = np.clip(np.minimum(np.arange(ny), ny - 1 - np.arange(ny)) / m, 0, 1)
    ex = np.clip(np.minimum(np.arange(nx), nx - 1 - np.arange(nx)) / m, 0, 1)
    s = s * ey[:, None] * ex[None] * 0.72
    return np.asarray(Image.fromarray(s.astype(np.float32)).resize((w, h), Image.BICUBIC))


DARK = np.array((66, 46, 34), np.float32) / 255


def picture(kind, shape, colour, metals, spp=SPP):
    piece, view = dress(kind, shape, colour)
    name, g = lay(piece, view, kind)
    o, t = camera(name)
    box = place_of(g, name, 48)
    both = B.Piece()
    both.place(g)
    both.place(around(name))
    st = S.Studio(both, o, t, FOV, (W, HGT), spp=spp, crop=box, env_m=C.room(**LIGHT), gain=views.BRIGHTER.get(kind, 1.0), depth=16)
    lay_, al = st.layers()
    sh = shadow(g, name, box)
    ims = {}
    a = al[..., None].astype(np.float32)
    s = np.clip((np.clip(sh, 0, 0.92) - 0.02) / 0.98, 0, 1)[..., None]
    out = a + (1 - a) * s
    for m in metals:
        c = np.array(S.METALS[m], np.float32)
        im = sum(lay_[k] * (c ** k).astype(np.float32) for k in range(len(lay_))) / np.maximum(a, 1e-3)
        col = (finish_tone(im) * a + DARK * (1 - a) * s) / np.maximum(out, 1e-4)
        ims[m] = Image.fromarray((np.clip(np.concatenate([col, out], -1), 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    return name, box, ims


def stones(kind, shape, first, spp=SPP):
    piece, view = M.build(kind, shape, first, make=dress)
    name, g = lay(piece, view, kind)
    o, t = camera(name)
    box = M.bbox(g, o, t, (0, 0, 1), FOV, W, HGT, pad=4, grid=8)
    both = B.Piece()
    both.place(g)
    both.place(around(name))
    st = S.Studio(both, o, t, FOV, (W, HGT), spp=spp, crop=box, env_m=C.room(**LIGHT), gain=views.BRIGHTER.get(kind, 1.0), marks=True, deep=False, depth=16)
    return M.tiles(*st.stones(), M.axes(o, t)), box


if __name__ == "__main__":
    for d in ("gift", "gift/stones"):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    book = os.path.join(OUT, "gift.json")
    places = json.load(open(book)) if os.path.exists(book) else {}
    if sys.argv[1:] == ["bases"]:
        for name in SETS:
            im = base(name)
            im.save(os.path.join(OUT, "gift", name + ".webp"), quality=86, method=5)
            im.resize((720, 900), Image.LANCZOS).save(os.path.join(OUT, "gift", name + "-720.webp"), quality=86, method=5)
            print(name, matrix(name), flush=True)
        raise SystemExit
    import batch
    todo = M.pictures()
    only = os.environ.get("ONLY")
    if only:
        todo = [t for t in todo if re.search(only, ":".join(map(str, t)))]
    t0, done = time.time(), 0
    for i, (kind, shape, first) in enumerate(todo):
        name = "%s-%s" % (kind, shape)
        files = {m: os.path.join(OUT, "gift", "%s-%s-%s.webp" % (kind, m, shape)) for m in batch.METALS}
        grey = os.path.join(OUT, "gift", "stones", name + ".webp")
        if name in places and os.path.exists(grey) and all(map(os.path.exists, files.values())) and not os.environ.get("FORCE"):
            continue
        try:
            where, box, ims = picture(kind, shape, first and "clear", batch.METALS)
            parts, sbox = stones(kind, shape, first)
        except Exception:
            print("FAILED", kind, shape, first, flush=True)
            traceback.print_exc()
            continue
        for m, im in ims.items():
            Y.finish(im, files[m])
        M.sheet(parts).save(grey, quality=84, method=4)
        places[name] = [where, *box, *sbox]
        with open(book + ".part", "w") as h:
            json.dump(places, h)
        os.replace(book + ".part", book)
        done += 1
        print("%d/%d %s %s  %.0fs each" % (i + 1, len(todo), kind, shape, (time.time() - t0) / done), flush=True)
    print("ALL DONE", flush=True)
