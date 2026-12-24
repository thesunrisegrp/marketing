"""The house's own designs, AV-0201 on: the very models they are cast from.

They were drawn for casting, in millimeters, with a program that is kept apart
from this repository. For each design and cut it hands over one file: the
polished metal with its normals, the stones, the rings that a chain runs
through, the pins and the place of every casting. Here they are only posed,
and get the chain, the post or the clasp that a jeweler buys.

CAD is the folder with the files, <design>-<cut>.npz.
"""
import functools
import json
import math
import os

import numpy as np

import bench as B
import cuts
import hang as H
from bench import Piece, unit

CAD = os.environ.get("CAD", os.path.join(os.path.dirname(os.path.abspath(__file__)), "cad"))
MM = 1 / 8.25                                               # a millimeter in the unit of these pictures
FACE = np.array([[1.0, 0, 0], [0, 0, -1], [0, 1, 0]])       # from lying on the bench to facing the camera
I3, O3 = np.eye(3), np.zeros(3)


# --------------------------------------------------------------- the models
def sound(V, F, N):
    """Without the slivers that have no area: they would leave black specks."""
    P = V[F]
    edge = np.linalg.norm(P - np.roll(P, 1, 1), axis=2).min(1)
    area = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1)
    return V, F[(edge > 4e-6) & (area > 1e-10)], N


class Casting:
    def __init__(self, d, i, info):
        q = info["castings"][i]
        self.name, self.cuts = q["name"], info["cuts"]
        self.metal = sound(d["V%d" % i].astype(float) * MM, d["F%d" % i].astype(int), d["N%d" % i].astype(float))
        self.S = d["S%d" % i].astype(float)
        self.places = [(p[:9].reshape(3, 3).astype(float), p[9:] * MM) for p in d["P%d" % i]]
        self.rings = [(n, np.array(c) * MM) for n, *c in q["rings"]]
        self.pins = [(np.array(p[:3]) * MM, np.array(p[3:6]), max(0.02, (p[6] - 1.0) * MM), p[7] * MM) for p in q["pins"]]
        self.post = None if q["post"] is None else np.array(q["post"]) * MM
        self._made = {}

    def piece(self, colour):
        """Metal and stones; the colour is that of the stones a client chooses."""
        if colour not in self._made:
            g = Piece()
            g.parts[("metal", False)] = [self.metal]
            for c, a, h, r in self.pins:
                g.sweep([c - a * h, c - a * h * 0.4, c + a * h * 0.4, c + a * h], r * 0.94, m=12)
            for s in self.S:
                V, F = cuts.cut(self.cuts[int(s[0])])
                R = s[5:14].reshape(3, 3)
                mat = B.gemmat(colour or "diamond", s[3] * MM) if s[1] else "diamond"
                g.mesh(mat, (V * s[2:5] @ R.T + s[14:17]) * MM, F, flat=True)
            self._made[colour] = g
        return self._made[colour]

    def ring(self, side=None, name="loop"):
        """The middle of a ring: the one furthest left (-1) or right (1)."""
        q = [c for n, c in self.rings if name in n.lower() or (side and "side" in n.lower())]
        return None if not q else q[0] if side is None else max(q, key=lambda c: side * c[0])


class Model:
    def __init__(self, kind, shape):
        with np.load(os.path.join(CAD, "%s-%s.npz" % (kind, shape))) as f:
            d = {k: f[k] for k in f.files}
        self.info = json.loads(str(d["info"]))
        self.all = [Casting(d, i, self.info) for i in range(len(self.info["castings"]))]
        self.length = self.info.get("length", 0) * MM

    def __getitem__(self, start):
        """The casting whose name starts like this, or None."""
        return next((c for c in self.all if c.name.startswith(start)), None)

    def placed(self):
        return [(c, R, t) for c in self.all for R, t in c.places]


@functools.lru_cache(maxsize=8)
def model(kind, shape):
    return Model(kind, shape)


def ring(kind, shape, colour):
    g = Piece()
    g.place(model(kind, shape).all[0].piece(colour))
    return g


# ----------------------------------------------------------------- earrings
LEFT_EAR = False            # the model in worn.py shows her left ear


def one_of(m, colour, own=0.0):
    """The earring on the left of a pair, which is that of the right ear, with
    its post (or its middle) at x = 0, facing the camera; and its post."""
    g, post, xs, rings = Piece(), None, [], []
    pair = any(c.name.startswith("Left") for c in m.all)
    for c in m.all:
        if c.name.startswith("Left"):                       # the mirror of the right one
            continue
        for R, t in c.places[:max(1, len(c.places) // 2)]:
            g.place(c.piece(colour), R, t)
            xs.append(t[0])
            rings += [(R @ q + t) for n, q in c.rings]
            if c.post is not None:
                post = R @ c.post + t
    x = post[0] if post is not None else float(np.median(xs))
    out = Piece()
    out.place(g, FACE, (-x, 0, 0))
    if own:                                                 # a piece of chain between two far rings
        low, high = sorted((FACE @ (q - [x, 0, 0]) for q in rings), key=lambda q: q[2])
        B.cable_chain(out, np.linspace(high + [0, 0, 0.02], low - [0, 0, 0.02], 80), own, own * 0.19)
    if pair and LEFT_EAR:
        out = H.mirror(out)
    return out, None if post is None else FACE @ (post - [x, 0, 0])


def wide(g):
    V = g.bounds()
    return V[:, 0].max() - V[:, 0].min(), V[:, 2].max() - V[:, 2].min(), V[:, 0].max()


def earrings(kind, shape, colour, own=0.0):
    one, post = one_of(model(kind, shape), colour, own)
    w, h, right = wide(one)
    H.post(one, post[1], 0.78, post[2])
    if h > 1.5 * w:                                         # long ones hang almost straight, further apart
        return H.pair(one, 2 * right + max(0.62, 0.26 * h), (-6, 14), "front")
    return H.pair(one, max(2 * right + max(0.34, 0.34 * w), right + 1.0), (-10, 34), "front-studs")


def hoops(kind, shape, colour):
    one, _ = one_of(model(kind, shape), colour)
    one = turned(one, FACE.T)                               # a hoop keeps the axes of the bench
    V = one.bounds()
    R = (V[:, 2].max() - V[:, 2].min()) / 2
    g = Piece()
    g.place(one, H.rz(50), (-R * 0.98, 0, 0))
    g.place(H.mirror(one), H.rz(-50), (R * 0.98, 0, 0))
    return g, "front-studs"


def leverback(kind, shape, colour):
    """The bought finding: a hook through the ear, a lever that closes it."""
    c = model(kind, shape).all[0]
    top = c.ring(name="ring")
    one, _ = one_of(model(kind, shape), colour)
    p = FACE @ (top if top is not None else O3)
    z = p[2] + 0.10
    H.torus(one, (0, p[1], z), 0.075, 0.026, (1, 0, 0), m=10)
    z += 0.10
    hook = [(0, p[1] - 0.02, z), (0, p[1] - 0.05, z + 0.42), (0, p[1] + 0.10, z + 0.98), (0, p[1] + 0.42, z + 1.16), (0, p[1] + 0.68, z + 0.86), (0, p[1] + 0.62, z + 0.44)]
    one.sweep(B.bezier(hook, 14), 0.040, m=12)
    back = [(0, p[1] - 0.02, z), (0, p[1] + 0.30, z + 0.02), (0, p[1] + 0.56, z + 0.20), (0, p[1] + 0.62, z + 0.46)]
    one.sweep(B.bezier(back, 12), 0.044, m=12, squash=(1.0, 1.5))
    one.ball((0, p[1] - 0.02, z), 0.062)
    w, h, _ = wide(one)
    return H.pair(one, w * 1.42, (-10, 34), "front")


# ----------------------------------------------------------------- pendants
def turned(g, R=FACE):
    out = Piece()
    out.place(g, R)
    return out


def pendants(kind, shape, colour):
    m = model(kind, shape)
    g = Piece()
    for c, R, t in m.placed():
        g.place(c.piece(colour), R, t)
    g = turned(g)
    b = m["Bail"]
    if b:
        t = b.places[0][1]
        left = right = FACE @ (t + np.array([0, 1.42, 0.05]) * MM)
    else:
        left, right = (FACE @ m.all[0].ring(sg) for sg in (-1, 1))
        for sg, p in ((-1, left), (1, right)):              # a small ring joins loop and chain
            H.torus(g, p + np.array([sg * 0.055, 0, 0.055]), 0.075, 0.020, (0.25 * sg, -1, 0), m=8, n=28)
        left, right = left + [-0.10, 0, 0.10], right + [0.10, 0, 0.10]
    H.framed(g)
    H.necktie(g, left, right)
    return g, "pendant"


# ------------------------------------------------------------- along a line
def nearest(st, p):
    """How far along the strand a point lies."""
    return float(st.s[np.argmin(((st.P - p) ** 2).sum(1))])


ROOM = 0.03                                                 # from the skin to the middle of a chain or loop


def lifted(st, p):
    """Points of a strand that is worn, moved out until they lie on the skin."""
    skin = getattr(st, "skin", None)
    if skin is None:
        return p
    d, n = skin(np.atleast_2d(p))
    return p + (n * np.maximum(ROOM - d, 0)[:, None]).reshape(np.shape(p))


def laid(g, st, items, colour, c, k=1.0, step=None, ref=0.0):
    """Castings put along a strand; x of the bench runs along it, k is their size
    and step how much of the space between them is kept. Returns, from left to
    right, the loops at both ends of each: (how far along, the point, frame)."""
    out = []
    for q, R, t in items:
        p, S = st.at(c + (t[0] - ref) * (step or k))
        o = p + S @ np.array([0, t[1], t[2]]) * k
        rings = [q.ring(sg * R[0, 0]) for sg in (-1, 1)]    # a link may lie the other way round
        rings = [a if a is None else S @ (R @ a) * k for a in rings]
        o = o + max((lifted(st, o + a) - o - a for a in rings if a is not None), key=np.linalg.norm, default=0.0)
        g.place(q.piece(colour), S @ R, o, k)
        out.append((t[0], *(a if a is None else (nearest(st, o + a), o + a, S) for a in rings)))
    return [q[1:] for q in sorted(out, key=lambda q: q[0])]


def chain(g, st, a, b, link, back=0.03):
    """Chain between two places on the strand. a, b: how far along, and the
    point where it is caught (or None)."""
    P = st.sub(a[0], b[0], back, 0.02)
    s = np.linspace(0, abs(b[0] - a[0]), len(P))[:, None]
    far = max(1e-6, min(s[-1, 0], 2.6))                     # further away the chain lies where it always does
    for q, w, here in ((a, 1 - s / far, P[0]), (b, 1 - (s[-1] - s) / far, P[-1])):
        if q[1] is not None:
            w = np.clip(w, 0, 1)
            P = P + (q[1] - here) * (w * w * (3 - 2 * w))
    B.cable_chain(g, lifted(st, P), link, link * 0.19)


def jump(g, p, S, r=0.045, wire=0.013):
    H.torus(g, p, r, wire, S[:, 2], up=S[:, 1], m=6, n=20)


def joined(g, st, at, link):
    """The chain between the loops of neighbors, and out to both ends."""
    r = link * 0.72
    prev = (0.02, None)
    for l, e in at:
        if l is not None:
            x = l[2][:, 0] * r
            if prev[1] is not None and l[0] - prev[0] < 0.22:
                jump(g, (l[1] + prev[1]) / 2, l[2], max(r, np.linalg.norm(l[1] - prev[1]) * 0.62), 0.016)
            else:
                chain(g, st, prev, (l[0] - r, l[1] - x), link)
                jump(g, l[1] - x * 0.6, l[2], r)
        if e is not None:
            x = e[2][:, 0] * r
            prev = (e[0] + r, e[1] + x)
            jump(g, e[1] + x * 0.6, e[2], r)
    chain(g, st, prev, (st.L - 0.02, None), link)


def row_ends(g, st, c, half, k, link):
    """A row of hinged links: its chain starts from the hinge of the last one."""
    for sg in (-1, 1):
        d = c + sg * half
        p, S = st.at(d)
        q = lifted(st, p - S[:, 2] * 0.19 * k)
        jump(g, q + S[:, 0] * sg * 0.045, S, 0.055, 0.015)
        a, b = (d + sg * 0.10, q + S[:, 0] * sg * 0.10), (0.02 if sg < 0 else st.L - 0.02, None)
        chain(g, st, *((a, b) if sg > 0 else (b, a)), link)


def shown(m, room):
    """The castings of a row that find room, alike on both sides of the middle."""
    items = sorted(m.placed(), key=lambda q: q[2][0])
    while len(items) > 2 and items[-1][2][0] - items[0][2][0] > room:
        items = items[1:-1]
    return items


def necklace(kind, shape, colour, most=0.72, size=1.0, link=0.062, line=None):
    """Castings along the neckline with chain between their loops, or one row
    of links with a chain at both ends. A picture in the studio shows a smaller
    loop than a neck, so pieces move closer and the longest rows end sooner."""
    m = model(kind, shape)
    g, st = Piece(), H.neckline(**(line or {}))
    c, room = st.L / 2, most * st.L
    if m.all[0].rings:
        at = laid(g, st, m.placed(), colour, c, min(1.0, max(size, room / m.length)) if m.length else size, min(1.0, room / m.length) if m.length else None)
        joined(g, st, at, link)
    else:
        items = shown(m, room)
        laid(g, st, items, colour, c)
        span = lambda q: max(t[0] for _, _, t in q) - min(t[0] for _, _, t in q)
        width = m.length - span(m.placed())                      # of one link
        row_ends(g, st, c, (span(items) + width) / 2, 1.0, link)
    return g, "necklace"


def drops(kind, shape, colour):
    """Pieces that hang from the chain, each on a ring of its own."""
    m = model(kind, shape)
    g, st = Piece(), H.neckline(b=4.2)
    k = min(1.0, st.L / 20)
    B.cable_chain(g, st.sub(0.02, st.L - 0.02, 0.02, 0.02), 0.062, 0.012)
    for c, R, t in m.placed():
        p, S = st.at(st.L / 2 + t[0] * k)
        dn = unit(0.45 * -S[:, 1] + 0.55 * np.array([0, 0, -1.0]))
        n = unit(S[:, 2] - dn * (S[:, 2] @ dn))
        Q = np.stack([np.cross(-dn, n), -dn, n], 1)
        g.place(c.piece(colour), Q, p + dn * 0.085 - Q @ c.ring(name="ring") * k, k)
        H.torus(g, p + dn * 0.040, 0.062, 0.014, Q[:, 0], up=-dn, m=8, n=24)
    return g, "necklace"


def lariat(kind, shape, colour, link=0.062):
    """One end of the chain is fixed to the circle, the other slips through it."""
    m = model(kind, shape)
    q = m.info["lariat"]
    ring_, dot, drop = m.all
    g, st = Piece(), H.vee(low=0.62, soft=1.2)
    c = st.L / 2
    low, _ = st.at(c)
    o = low + np.array([0.0, -0.02, -0.30])
    g.place(ring_.piece(colour), FACE, o)
    e = o + FACE @ ring_.ring(name="ring")
    chain(g, st, (0.02, None), (c - 0.62, e + np.array([-0.05, 0, 0.05])), link)
    # over the rim on the right, through the middle, and down behind the lower rim
    r = q["r"] * MM
    y0 = dot.places[0][1][1] * 0.42
    top = o + FACE @ np.array([0, y0, 0]) + np.array([0, 0.02, 0])
    up, dn = (top + FACE @ np.array([0, sg * (q["dot"][1] + 0.7) * MM, -0.55 * MM]) for sg in (1, -1))
    P = B.bezier([o + np.array([r * 1.10, -0.20, r * 1.02]), o + np.array([r * 0.62, -0.19, r * 0.55]), o + np.array([r * 0.22, 0.02, 0.0]), o + np.array([r * 0.06, 0.22, -r * 0.85]), o + np.array([0.02, 0.18, -r * 1.7]), up + np.array([0, 0.04, 0.30]), up + np.array([0, 0, 0.03])], 40)
    d = nearest(st, P[0])
    chain(g, st, (d, P[0]), (st.L - 0.02, None), link)
    B.cable_chain(g, P, link, link * 0.19)
    g.place(dot.piece(colour), FACE, top)
    z = drop.ring(name="ring")
    end = dn + np.array([0, 0, -0.62]) - FACE @ z
    B.cable_chain(g, np.linspace(dn + np.array([0, 0, -0.02]), end + FACE @ z + np.array([0, 0, 0.02]), 60), link, link * 0.19)
    g.place(drop.piece(colour), FACE, end)
    return g, "necklace"


def y_line(kind, shape, colour, link=0.062):
    """Small bezels along the chain; the middle one carries a line of drops."""
    m = model(kind, shape)
    g, st = Piece(), H.vee(low=-0.05, soft=1.2)
    c = st.L / 2
    low, _ = st.at(c)
    far = [q for q in m.placed() if abs(q[2][0]) > 1.0]
    for q, R, t in m.placed():
        if abs(t[0]) <= 1.0:
            g.place(q.piece(colour), FACE @ R, low + FACE @ t)
    mid = m["Middle"]
    left, right = (low + FACE @ mid.ring(sg) for sg in (-1, 1))
    k = min(1.0, 0.70 * st.L / 2 / max(t[0] for _, _, t in far))
    at = laid(g, st, far, colour, c, 1.0, k)
    h = len(at) // 2
    S = np.stack([(1.0, 0, 0), (0, 0, 1.0), (0, -1.0, 0)], 1)
    joined(g, st, at[:h] + [((nearest(st, left), left, S), (nearest(st, right), right, S))] + at[h:], link)
    return g, "necklace"


# --------------------------------------------------------------- bracelets
def clasp(g, st, d=0.0, k=1.0):
    """The box clasp, at the back."""
    p, R = st.at(d)
    c = Piece()
    c.sweep([(-0.20, 0, 0), (0.20, 0, 0)], 0.115, squash=(0.9, 1.1), power=0.4, m=20, normals=[(0, 0, 1.0)] * 2)
    g.place(c, R, p - R[:, 2] * 0.06, k)


def line_bracelet(kind, shape, colour):
    """Links all around, closed with a box clasp."""
    m = model(kind, shape)
    g, st = Piece(), H.loop()
    k = (st.L - 0.44) / m.length
    laid(g, st, m.placed(), colour, st.L / 2, k)
    clasp(g, st)
    return g, "bracelet"


def chain_bracelet(kind, shape, colour, link=0.090):
    """Castings across the front, chain around the back."""
    m = model(kind, shape)
    g, st = Piece(), H.loop()
    c = st.L / 2
    if m.all[0].rings:
        joined(g, st, laid(g, st, m.placed(), colour, c), link)
    else:
        laid(g, st, m.placed(), colour, c)
        row_ends(g, st, c, m.length / 2, 1.0, link)
    p, S = st.at(0.0)
    H.torus(g, p - S[:, 2] * 0.03, 0.085, 0.026, S[:, 2], up=S[:, 1], m=8, n=24)
    return g, "bracelet"


def bolo(kind, shape, colour, link=0.080):
    """The chain slides through one bead at the back; its two ends lie inside."""
    m = model(kind, shape)
    g, st = Piece(), H.loop()
    c = st.L / 2
    line, end = m.all
    laid(g, st, [(line, R, t) for R, t in line.places], colour, c)
    row_ends(g, st, c, m.length / 2, 1.0, link)
    p, S = st.at(0.0)
    g.ball(p, 0.25, k=16)
    z = end.ring(name="ring")
    for sg in (-1, 1):
        P = B.bezier([p + np.array([sg * 0.06, 0, 0]), p + np.array([sg * 0.16, -0.42, -0.06]), p + np.array([sg * 0.42, -0.95, -0.10]), p + np.array([sg * 0.52, -1.55, -0.10])], 30)
        B.cable_chain(g, P, link, link * 0.19)
        d = unit(P[-1] - P[-8])
        up = np.array([0, 0, 1.0])
        R = np.stack([np.cross(-d, up), -d, up], 1)
        g.place(end.piece(colour), R, P[-1] + d * 0.03 - R @ z)
    return g, "bracelet"


def half_line(kind, shape, colour, turn=2.4):
    """Half stones, half long links; turned so that the change shows."""
    m = model(kind, shape)
    g, st = Piece(), H.loop()
    lo, hi = (x * MM for x in m.info["span"])
    k = (st.L - 0.95) / (hi - lo)
    c = st.L / 2 - turn
    laid(g, st, m.placed(), colour, c + (lo + hi) / 2 * -k, k)
    # the clasp between the last stone and the first long link
    a, b = c + hi * k, c + lo * k + st.L
    p, S = st.at((a + b) / 2)
    q = Piece()
    q.sweep(B.bezier([(-0.24, 0, 0), (-0.05, 0.10, 0), (0.17, 0.07, 0), (0.20, -0.06, 0), (0.0, -0.09, 0), (-0.22, -0.02, 0)], 10), 0.036, m=10)
    g.place(q, S, p - S[:, 2] * 0.06)
    for d in (a + 0.06, b - 0.10):
        p, S = st.at(d)
        jump(g, p - S[:, 2] * 0.06, S, 0.085, 0.022)
    return g, "bracelet"


OVAL = (28.6, 24.6)         # half axes of the inside of a bangle, in millimeters


def bangle(kind, shape, colour, wall=1.85, tilt=17):
    """A rigid bangle or cuff, laid on the oval that all these pictures share."""
    m = model(kind, shape)
    g, st = Piece(), H.loop(tilt=tilt)
    A, C = (OVAL[0] + wall) * MM, (OVAL[1] + wall) * MM
    a = np.linspace(-math.pi, math.pi, 4001)
    E = np.c_[A * np.sin(a), C * np.cos(a)]
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(E, axis=0), axis=1))]
    s -= s[-1] / 2
    k = st.L / (s[-1] - s[0])

    def bend(V):
        """Points of the model: where they go, and how the space around them turns."""
        x, z = V[:, 0], V[:, 2]
        t = np.arctan2(x / A, z / C)
        for _ in range(8):                                  # the foot of each point on the oval
            f = (x - A * np.sin(t)) * A * np.cos(t) - (z - C * np.cos(t)) * C * np.sin(t)
            d = -(A * np.cos(t)) ** 2 - (C * np.sin(t)) ** 2 - (x - A * np.sin(t)) * A * np.sin(t) - (z - C * np.cos(t)) * C * np.cos(t)
            t = t - np.clip(f / np.where(np.abs(d) < 1e-9, -1e-9, d), -0.3, 0.3)
        out = unit(np.c_[C * np.sin(t), np.zeros(len(t)), A * np.cos(t)])
        along = np.c_[out[:, 2], np.zeros(len(t)), -out[:, 0]]
        h = (x - A * np.sin(t)) * out[:, 0] + (z - C * np.cos(t)) * out[:, 2]
        d = st.L / 2 + np.interp(t, a, s) * k
        P, N = st._i(st.P, d), unit(st._i(st.N, d))
        T = st._i(st.P, d + 0.02) - st._i(st.P, d - 0.02)
        X = unit(T - N * np.sum(T * N, 1, keepdims=True))
        Y = np.cross(N, X)
        old = np.stack([along, np.tile([0, 1.0, 0], (len(t), 1)), out], 2)
        return P + (Y * V[:, 1:2] + N * h[:, None]) * k, np.stack([X, Y, N], 2) @ old.transpose(0, 2, 1)

    for q in m.all:
        for (mat, flat), items in q.piece(colour).parts.items():
            for V, F, N in items:
                if flat:                                    # a stone turns as one
                    P, R = bend(V.mean(0)[None])
                    g.parts.setdefault((mat, flat), []).append(((V - V.mean(0)) * k @ R[0].T + P, F, None))
                else:
                    P, R = bend(V)
                    g.parts.setdefault((mat, flat), []).append((P, F, np.einsum("nij,nj->ni", R, N)))
    return g, "bracelet"


# ---------------------------------------------------------------- the table
SPECIAL = {
    "chain-drops": functools.partial(earrings, own=0.055), "fan-drops": leverback, "crescent-hoops": hoops, "oval-hoops": hoops, "crossover-hoops": hoops, "fluted-huggies": hoops,
    "fan-necklace": drops, "lariat": lariat, "y-necklace": y_line,
    "circle-necklace": functools.partial(necklace, most=0.50, size=0.60, line=dict(b=4.0)),
    "crescent-necklace": functools.partial(necklace, size=0.72, line=dict(b=4.2)),
    "constellation-necklace": functools.partial(necklace, size=0.80),
    "blossom-necklace": functools.partial(necklace, size=0.90),
    "wave-bracelet": line_bracelet, "dot-dash-bracelet": line_bracelet, "deco-link": line_bracelet,
    "vine-bracelet": chain_bracelet, "constellation-bracelet": chain_bracelet, "bolo": bolo, "half-tennis-bracelet": half_line,
    "crossover-bangle": bangle, "duo-cuff": bangle, "crescent-bangle": bangle,
}
HOOPS = tuple(k for k, f in SPECIAL.items() if f is hoops)


def has(kind, shape):
    return os.path.exists(os.path.join(CAD, "%s-%s.npz" % (kind, shape)))


def build(kind, shape, colour):
    """(piece, view) for the studio."""
    if kind in SPECIAL:
        return SPECIAL[kind](kind, shape, colour)
    what = model(kind, shape).info["category"]
    if what == "rings":
        return ring(kind, shape, colour), "ring"
    return {"earrings": earrings, "pendants": pendants, "necklaces": necklace}[what](kind, shape, colour)
