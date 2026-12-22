"""Studio stills that are not catalogue pictures.

  python3 scenes.py <scene> [width] [samples] [out.png]
"""
import math
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench as B
import box as X
import cuts
import light as L
import rings as R
import shoot as S
from PIL import Image, ImageDraw, ImageFont

FONTS = os.environ.get("FONTS", "/tmp/fonts")


# ------------------------------------------------------------------- light
def room(base=0.42, key=9.0, fill=1.0, warm=(1.0, 0.965, 0.90), az=-52, el=38, size=(15, 13), top=1.7):
    """Window light from the left, a gentle fill and dark cards for the metal."""
    img = L._canvas(base=base)
    h = img.shape[0]
    e = 90 - (np.arange(h) + 0.5) / h * 180
    img *= np.interp(e, [-90, 0, 20, 90], [0.5, 0.8, 1.0, 1.35])[:, None, None].astype(np.float32)
    L._box(img, 0, 90, 180, 20, top * fill, 6)
    L._box(img, az, el, size[0], size[1], key, 2.0, warm)
    L._box(img, 74, 30, 9, 26, 2.6 * fill, 2.0)
    L._box(img, 150, 30, 28, 14, 1.8 * fill, 4)
    L._box(img, 34, 16, 7, 22, 0.04, 2.5)
    L._box(img, -100, 16, 9, 22, 0.05, 2.5)
    L._box(img, 112, 8, 8, 14, 0.06, 3)
    return img


def sph(az, el):
    a, e = math.radians(az), math.radians(el)
    return np.array([math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)])


def develop(st, expo=1.0, seed=0, metal="yellow", keep=0.62, curve=0.0):
    lay, al = st.layers(seed)
    c = np.array(S.METALS[metal], np.float32)
    im = np.clip(S.tone(sum(lay[k] * (c ** k) for k in range(len(lay))), expo, keep), 0, 1)
    if curve:                      # a little more depth, blacks and whites stay put
        im = im * (1 - curve) + (im * im * (3 - 2 * im)) * curve
    return (im * 255 + 0.5).astype(np.uint8)


def shot(piece, target, az, el, dist, fov, size, spp, focus=None, aperture=0.0, **k):
    t = np.array(target, float)
    o = t + sph(az, el) * dist
    lens = (aperture, float(np.linalg.norm(o - np.array(t if focus is None else focus, float)))) if aperture else None
    return S.Studio(piece, o, t, fov, size, spp=spp, lens=lens, **k)


def project(st, p, w, h):
    """Where a point in the scene lands in the picture."""
    f = B.unit(st.t - st.o)
    r = B.unit(np.cross(f, np.array(st.up, float)))
    u = np.cross(r, f)
    q = np.asarray(p, float) - st.o
    z = q @ f
    t = math.tan(math.radians(st.fov / 2))
    return np.stack([(q @ r / z / t + 1) * w / 2, h / 2 - (q @ u / z / t) * w / 2], -1)


# -------------------------------------------------------------------- props
def lying(ring, az, half=None):
    """A ring lying on the table (z = 0), its stone turned towards `az`."""
    V = ring.bounds()
    # The ring's own axis is y. Lay it down: y becomes up, +z points outwards.
    R1 = B.rot((1, 0, 0), 90)            # z -> -y
    P = V @ R1.T
    lo, hi = P[:, 1].min(), P[:, 1].max()
    head = P[P[:, 1] < lo + 0.35 * (hi - lo)][:, 2].min()
    back = P[P[:, 1] > hi - 0.25 * (hi - lo)][:, 2].min()
    tilt = math.degrees(math.atan2(back - head, (hi - lo) * 0.72))
    R2 = B.rot((1, 0, 0), -tilt)
    Q = P @ R2.T
    R3 = B.rot((0, 0, 1), az + 90)
    g = B.Piece()
    g.place(ring, R3 @ R2 @ R1, (0, 0, -Q[:, 2].min()))
    return g


def loose(shape, size, az, colour="diamond", z=0.0, at=(0, 0)):
    """A loose stone resting on a pavilion facet, its table turned to `az`."""
    g = B.Piece()
    g.stone(shape, size, (0, 0, 0), stone=colour) if hasattr(g, "stone") else None
    V = g.bounds()
    # lean until the pavilion lies flat
    lean = 41.0
    axis = np.array([-math.sin(math.radians(az)), math.cos(math.radians(az)), 0])
    Rm = B.rot(axis, lean)
    Q = V @ Rm.T
    out = B.Piece()
    out.place(g, Rm, (at[0], at[1], z - Q[:, 2].min()))
    return out


def strip(g, mat, P, side, width, thick=0.03):
    """A ribbon along points P; `side` is its width direction at each point."""
    P = np.asarray(P, float)
    n = len(P)
    side = np.broadcast_to(np.asarray(side, float), P.shape)
    width = np.broadcast_to(np.asarray(width, float), (n,))
    T = B.unit(np.gradient(P, axis=0))
    sd = B.unit(side - T * np.einsum("ij,ij->i", side, T)[:, None])
    nm = np.cross(T, sd)
    v = np.linspace(-1, 1, 13)
    rows = []
    for k in list(v) + list(v[::-1]):
        rows.append((k, 1.0))
    top = [P + sd * (width / 2 * k)[:, None] + nm * thick / 2 * (1 - abs(k) ** 8) for k in v]
    bot = [P + sd * (width / 2 * k)[:, None] - nm * thick / 2 * (1 - abs(k) ** 8) for k in v[::-1]]
    G = np.stack(top + bot, 1)
    V, F = B.grid(G)
    g.mesh(mat, V, F)


def bow(mat="ribbon", w=0.62, seed=3):
    """A soft satin bow lying on z = 0, its loops along x."""
    g = B.Piece()
    for s in (1, -1):
        # the loop: out along the top, back underneath
        k = np.array([[0.05, 0.22], [0.55, 0.62], [1.20, 0.92], [1.78, 0.74], [1.92, 0.40], [1.55, 0.12], [0.90, 0.10], [0.05, 0.16]])
        C = B.bezier(np.c_[k[:, 0] * s, np.zeros(len(k)), k[:, 1]], 16)
        t = np.linspace(0, 1, len(C))
        C[:, 1] += 0.16 * s * np.sin(t * math.pi)
        pinch = 0.42 + 0.58 * np.clip(np.sin(t * math.pi) * 1.5, 0, 1)
        side = np.c_[0.18 * s * np.sin(t * 2 * math.pi), np.ones(len(C)), 0.22 * np.sin(t * math.pi) * s]
        strip(g, mat, C, side, w * 1.15 * pinch)
        # the tail
        k = np.array([[0.05, -0.05, 0.16], [0.42, -0.62, 0.20], [0.85, -1.25, 0.05], [1.12, -1.85, 0.045], [1.45, -2.45, 0.05]])
        C = B.bezier(k * [s, 1, 1], 16)
        t = np.linspace(0, 1, len(C))
        side = np.c_[np.full(len(C), 0.9), np.full(len(C), 0.45 * s), 0.25 * np.cos(t * 5) * (1 - t)]
        strip(g, mat, C, side, w * (0.45 + 0.55 * np.clip(t * 2.4, 0, 1)))
    a = np.linspace(0, 2 * math.pi, 40)
    C = np.c_[0.21 * np.cos(a), np.zeros(40), 0.20 + 0.19 * np.sin(a)]
    strip(g, mat, C, (0, 1, 0), w * 0.62, 0.06)
    return g


def tied(h, w=6.6, d=6.2, mat="ribbon", rw=0.62):
    """Two ribbon bands around a closed box and a bow on top."""
    g = B.Piece()
    for span, across in ((w, 0), (d, 1)):
        a, r = span / 2 + 0.02, 0.12
        pts = [(-a, 0.0), (-a, h * 0.5), (-a, h - r)] + [(-a + r - r * math.cos(t), h - r + (r + 0.02) * math.sin(t)) for t in np.linspace(0.2, math.pi / 2, 6)]
        pts += [(x, h + 0.02) for x in np.linspace(-a + 0.4, a - 0.4, 12)]
        pts += [(a - r + r * math.sin(t), h - r + (r + 0.02) * math.cos(t)) for t in np.linspace(0, math.pi / 2 - 0.2, 6)] + [(a, h - r), (a, h * 0.5), (a, 0.0)]
        P = np.array([(x, 0, z) if not across else (0, x, z) for x, z in pts])
        strip(g, mat, P, (0, 1, 0) if not across else (1, 0, 0), rw)
    b = B.Piece()
    b.place(bow(mat, rw), B.rot((0, 0, 1), 20), (0, 0, h + 0.03), 1.12)
    g.place(b)
    return g


# ------------------------------------------------------------------- scenes
def scene_box(size, spp, open_deg=104.0):
    """Insured delivery: the box, open on a six-claw ring."""
    g = B.Piece()
    X.sweep_wall(g, "stonetop", y=15)
    g.place(X.box(open_deg, R.RINGS["six-claw"]("round", None)))
    st = shot(g, (0.0, 0.0, 3.55), -78, 17, 22, 15.5, size, spp, focus=(0, 0, 3.9), aperture=0.13,
              env_m=room(0.20, 13, 0.75, top=1.0))
    return develop(st, 1.0, curve=0.25)


def scene_returns(size, spp):
    """30-day returns: the tied box, and the ring in front of it."""
    g = B.Piece()
    X.sweep_wall(g, "stonetop", y=15)
    b = B.Piece()
    b.place(X.box(0.0))
    b.place(tied(X.BASE + X.LID))
    g.place(b, B.rot((0, 0, 1), 24), (1.7, 2.2, 0))
    g.place(lying(R.RINGS["halo-pave"]("oval", None), -100), None, (-3.0, -3.6, 0))
    st = shot(g, (-0.3, -0.6, 2.0), -92, 22, 30, 21, size, spp, focus=(-3.0, -4.4, 0.4), aperture=0.12,
              env_m=room(0.20, 13, 0.75, top=1.0))
    return develop(st, 1.0, curve=0.25)


def scene_warranty(size, spp):
    """Lifetime warranty: a close look at the claws."""
    g = B.Piece()
    X.sweep_wall(g, "stonetop", y=15)
    g.place(R.RINGS["halo-pave"]("round", None), B.rot((0, 0, 1), 24), (0, 0, 1.16))
    st = shot(g, (0.12, 0, 2.28), -84, 24, 12, 13.5, size, spp, focus=(0, -0.35, 2.4), aperture=0.10,
              env_m=room(0.26, 11, 0.8, top=1.1))
    return develop(st, 1.0, curve=0.25)


SCENES = {k[6:]: v for k, v in list(globals().items()) if k.startswith("scene_")}

if __name__ == "__main__":
    name = sys.argv[1]
    w = int(sys.argv[2]) if len(sys.argv) > 2 else 600
    spp = int(sys.argv[3]) if len(sys.argv) > 3 else 32
    out = sys.argv[4] if len(sys.argv) > 4 else "/tmp/studio/scene_%s.png" % name
    t0 = time.time()
    im = SCENES[name]((w, w * 2 // 3), spp)
    Image.fromarray(im).save(out)
    print(name, "%.1fs" % (time.time() - t0))
