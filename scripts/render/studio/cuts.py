"""Gem cuts built the way a cutter builds them: every facet is a flat plane.

Each cut is the intersection of its facet planes, so facets are perfectly flat
and meet at true edges. A stone sits with its girdle at z = 0, table facing
+z, and its longest half-width scaled to 1.

    V, F = cut("round")          # triangles, flat-shaded
"""
import math
from functools import lru_cache

import numpy as np
from scipy.spatial import HalfspaceIntersection

GIRDLE = 0.045


# ------------------------------------------------------------- outlines
def _norm(p, about=None):
    p = np.asarray(p, float)
    if about is None:
        c = (p.max(0) + p.min(0)) / 2
        p = p - c
    return p / np.abs(p).max()


def _curve(f, n=1440):
    return np.array([f(2 * math.pi * k / n) for k in range(n)])


def _superellipse(a, b, e):
    def f(t):
        c, s = math.cos(t), math.sin(t)
        return (a * np.sign(c) * abs(c) ** (2 / e), b * np.sign(s) * abs(s) ** (2 / e))
    return f


def _arc_pair(ratio):
    """A marquise: two circular arcs meeting in points at (0, +-1)."""
    w = 1 / ratio
    r = (1 + w * w) / (2 * w)
    cx = r - w
    a = math.asin(1 / r)
    right = [(-cx + r * math.cos(t), r * math.sin(t)) for t in np.linspace(-a, a, 721)]
    left = [(-x, -y) for x, y in right]
    return np.array(right[:-1] + left[:-1])


def _pear(ratio=1.52):
    """Round bottom, straight-ish shoulders to a point at the top."""
    w = 1.0
    h = 2 * ratio - w  # tip height above the centre of the round end
    pts = []
    # Shoulder arcs: tangent to the circle at the widest point, ending at the tip.
    r = (h * h + w * w) / (2 * w)
    a = math.asin(min(1.0, h / r))
    for t in np.linspace(0, a, 480):
        pts.append((w - r + r * math.cos(t), r * math.sin(t)))
    right = pts
    left = [(-x, y) for x, y in reversed(pts[:-1])]
    bottom = [(w * math.cos(t), w * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 720)][1:-1]
    return np.array(right + left + bottom)


def _heart():
    """Two round lobes, gently convex sides and a clean point."""
    pts = []
    r = 0.53
    cx, cy = 0.47, 0.36
    tip = np.array([0.0, -0.98])
    # right lobe from the cleft over the top to the side
    a0 = math.acos(-cx / r) if cx < r else math.pi
    a1 = math.radians(-22)
    for t in np.linspace(a0, a1, 520):
        pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    p0 = np.array(pts[-1])
    d = np.array([math.sin(a1), -math.cos(a1)])  # tangent heading down
    d = np.array([math.cos(a1 - math.pi / 2), math.sin(a1 - math.pi / 2)])
    c1 = p0 + d * 0.52
    c2 = tip + np.array([0.44, 0.46]) * 0.55
    for t in np.linspace(0, 1, 420)[1:]:
        b = (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t * t * c2 + t ** 3 * tip
        pts.append(tuple(b))
    right = np.array(pts)
    left = right[::-1][1:-1] * np.array([-1, 1])
    return np.vstack([right, left])[::-1]


def _poly(pts):
    return np.array(pts, float)


def _cutrect(w, h, c):
    return _poly([(w, -h + c), (w, h - c), (w - c, h), (-w + c, h), (-w, h - c), (-w, -h + c), (-w + c, -h), (w - c, -h)])


OUTLINES = {
    "round": _curve(lambda t: (math.cos(t), math.sin(t))),
    "oval": _curve(lambda t: (0.72 * math.cos(t), math.sin(t))),
    "cushion": _curve(_superellipse(0.9, 1.0, 2.9)),
    "pear": _norm(_pear()),
    "marquise": _arc_pair(1.95),
    "heart": _norm(_heart()),
    "princess": _poly([(1, -1), (1, 1), (-1, 1), (-1, -1)]),
    "emerald": _cutrect(0.71, 1.0, 0.2),
    "asscher": _cutrect(1.0, 1.0, 0.36),
    "radiant": _cutrect(0.76, 1.0, 0.17),
    "baguette": _poly([(0.42, -1), (0.42, 1), (-0.42, 1), (-0.42, -1)]),
    "tapered": _poly([(0.302, -1), (0.453, 1), (-0.453, 1), (-0.302, -1)]),
    "trapezoid": _norm(_poly([(1, -0.62), (0.62, 0.62), (-0.62, 0.62), (-1, -0.62)])),
    "trillion": None,
    "half-moon": None,
}


def _trillion():
    """A triangle with softly bowed sides."""
    pts = []
    v = [np.array([math.cos(a), math.sin(a)]) for a in (math.radians(90), math.radians(210), math.radians(330))]
    for i in range(3):
        a, b = v[i], v[(i + 1) % 3]
        m = (a + b) / 2
        out = m / np.linalg.norm(m)
        for t in np.linspace(0, 1, 240, endpoint=False):
            pts.append(a + (b - a) * t + out * 0.62 * t * (1 - t))
    return _norm(np.array(pts))


OUTLINES["trillion"] = _trillion()


def outline(shape, n=400):
    """n points evenly spaced round the girdle (for bezels, halos, prongs)."""
    p = OUTLINES[shape]
    q = np.vstack([p, p[:1]])
    seg = np.linalg.norm(np.diff(q, axis=0), axis=1)
    cum = np.concatenate([[0], np.cumsum(seg)])
    d = np.linspace(0, cum[-1], n, endpoint=False)
    return np.c_[np.interp(d, cum, q[:, 0]), np.interp(d, cum, q[:, 1])]


# ------------------------------------------------------------ polyhedron
class Planes:
    def __init__(self, inside=(0, 0, -0.1)):
        self.n, self.d = [], []
        self.c = np.array(inside, float)

    def add(self, normal, point):
        n = np.array(normal, float)
        n /= np.linalg.norm(n)
        d = float(n @ np.array(point, float))
        if n @ self.c > d:
            n, d = -n, -d
        self.n.append(n)
        self.d.append(d)

    def through(self, a, b, c):
        a, b, c = (np.array(v, float) for v in (a, b, c))
        self.add(np.cross(b - a, c - a), a)

    def solid(self, drop_x0=False):
        N, D = np.array(self.n), np.array(self.d)
        hs = HalfspaceIntersection(np.c_[N, -D], self.c)
        V = np.unique(np.round(hs.intersections, 7), axis=0)
        polys = []
        for n, d in zip(N, D):
            if drop_x0 and abs(n[0]) > 0.9999 and abs(d) < 1e-6:
                continue
            idx = np.where(np.abs(V @ n - d) < 2e-5)[0]
            if len(idx) < 3:
                continue
            p = V[idx]
            c = p.mean(0)
            u = p[0] - c
            u -= n * (u @ n)
            if np.linalg.norm(u) < 1e-9:
                continue
            u /= np.linalg.norm(u)
            v = np.cross(n, u)
            ang = np.arctan2((p - c) @ v, (p - c) @ u)
            order = np.argsort(ang)
            poly = p[order]
            area = 0.5 * np.linalg.norm(sum(np.cross(poly[i] - poly[0], poly[(i + 1) % len(poly)] - poly[0]) for i in range(1, len(poly) - 1)))
            if area < 1e-8:
                continue
            polys.append(poly)
        return polys


def _tri(polys):
    V, F = [], []
    for p in polys:
        k = len(V)
        V.extend(p)
        for i in range(1, len(p) - 1):
            F.append((k, k + i, k + i + 1))
    return np.array(V), np.array(F)


def _z(p, z):
    return np.array([p[0], p[1], z])


# ------------------------------------------------------- brilliant cuts
def _tangent(P, i):
    n = len(P)
    t = P[(i + 2) % n] - P[(i - 2) % n]
    return t / np.linalg.norm(t)


def _girdle_planes(pl, P, count, half=False):
    n = len(P)
    for k in np.linspace(0, n, count, endpoint=False).astype(int):
        a, b = P[k], P[(k + 1) % n]
        t = b - a
        if np.linalg.norm(t) < 1e-9:
            continue
        t = _tangent(P, k) if np.linalg.norm(P[(k + 2) % n] - P[(k - 2) % n]) > 0 else t
        nrm = np.array([t[1], -t[0], 0])
        pl.add(nrm, _z(P[k], 0))


def _brilliant(P, mains, table=0.57, crown=0.30, pav=0.86, star=0.5, lower=0.77, culet=(0, 0), girdle_n=144, tips=()):
    """Facets of a brilliant laid on any convex outline.

    P       dense outline
    mains   indices into P where the main facets (kites) sit
    tips    main positions that fall on a sharp point of the outline
    """
    pl = Planes((culet[0], culet[1], -0.05))
    c = np.array(culet, float)
    g = GIRDLE / 2
    n = len(P)
    m = len(mains)
    A = [c + table * (P[i] - c) for i in mains]          # table corners
    G = [P[i] for i in mains]                              # girdle under each main
    half = [P[_mid(mains[k], mains[(k + 1) % m], n)] for k in range(m)]
    pl.add((0, 0, 1), (0, 0, crown + g))

    def tan(k):
        i = mains[k]
        if i in tips:
            d = P[i] - c
            return np.array([-d[1], d[0]]) / np.linalg.norm(d)
        return _tangent(P, i)

    crown_main, pav_main = [], []
    cul = np.array([c[0], c[1], -pav])
    for k in range(m):
        t = np.array([*tan(k), 0])
        a = _z(A[k], crown + g)
        b = _z(G[k], g)
        nrm = np.cross(t, a - b)
        crown_main.append((nrm / np.linalg.norm(nrm), b))
        pl.add(nrm, b)
        b2 = _z(G[k], -g)
        nrm2 = np.cross(t, cul - b2)
        pav_main.append((nrm2 / np.linalg.norm(nrm2), b2))
        pl.add(nrm2, b2)

    def on_line(p1, p2, frac_pt):
        """The point on both planes that lies above the direction c -> frac_pt."""
        (n1, q1), (n2, q2) = p1, p2
        d = np.array([frac_pt[0] - c[0], frac_pt[1] - c[1], 0.0])
        # solve point = (c,0) + s*d + z*ez on both planes -> least squares for given s handled by caller
        return n1, q1, n2, q2, d

    for k in range(m):
        k2 = (k + 1) % m
        h = half[k]
        # Intersection line of neighbouring mains, sampled at a chosen reach.
        for (pa, pb), reach, zg, ref in (
            ((crown_main[k], crown_main[k2]), table + (1 - table) * star, g, "c"),
            ((pav_main[k], pav_main[k2]), 1 - lower, -g, "p"),
        ):
            n1, q1 = pa
            n2, q2 = pb
            d = np.cross(n1, n2)
            if np.linalg.norm(d) < 1e-6:
                continue
            d /= np.linalg.norm(d)
            M = np.array([n1, n2, d])
            p0 = np.linalg.solve(M, np.array([n1 @ q1, n2 @ q2, 0]))
            # horizontal distance along the direction to the half point
            hd = h - c
            L = np.linalg.norm(hd)
            u = hd / L
            f0 = (p0[:2] - c) @ u
            fd = d[:2] @ u
            if abs(fd) < 1e-6:
                continue
            s = p0 + d * ((reach * L - f0) / fd)
            if ref == "c":
                pl.through(_z(A[k], crown + g), _z(A[k2], crown + g), s)
                pl.through(s, _z(G[k], g), _z(h, g))
                pl.through(s, _z(G[k2], g), _z(h, g))
            else:
                pl.through(s, _z(G[k], -g), _z(h, -g))
                pl.through(s, _z(G[k2], -g), _z(h, -g))
    _girdle_planes(pl, P, girdle_n)
    return pl


def _mid(i, j, n):
    if j <= i:
        j += n
    return ((i + j) // 2) % n


def _at(P, pts):
    return [int(np.argmin(np.linalg.norm(P - np.array(q), axis=1))) for q in pts]


# ------------------------------------------------------------ step cuts
def _step(P, crown_steps, pav_steps, corner=1.0):
    """Parallel facets on every side: (inset, height) rings up and down."""
    pl = Planes()
    g = GIRDLE / 2
    n = len(P)
    sides = []
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]
        t = (b - a) / np.linalg.norm(b - a)
        nrm = np.array([t[1], -t[0]])
        L = np.linalg.norm(b - a)
        sides.append((nrm, a @ nrm, L))
        pl.add((*nrm, 0), _z(a, 0))
    longest = max(s[2] for s in sides)
    pl.add((0, 0, 1), (0, 0, g + crown_steps[-1][1]))
    for steps, sg in ((crown_steps, 1), (pav_steps, -1)):
        prev = (0.0, 0.0)
        for ins, hgt in steps:
            for nrm, off, L in sides:
                k = corner if (n == 8 and L < 0.72 * longest and abs(nrm[0]) > 0.1 and abs(nrm[1]) > 0.1) else 1.0
                p1 = np.array([*(nrm * (off - prev[0] * k)), sg * (g + prev[1])])
                p2 = np.array([*(nrm * (off - ins * k)), sg * (g + hgt)])
                t = np.array([-nrm[1], nrm[0], 0])
                pl.add(np.cross(t, p2 - p1), p1)
            prev = (ins, hgt)
    return pl


# ------------------------------------------------- princess and radiant
def _chevron(P, profile, crown_steps, corner_pts, culet_z):
    """Square and radiant cuts: pavilion chevrons fanning from the corners."""
    pl = Planes()
    g = GIRDLE / 2
    n = len(P)
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]
        t = (b - a) / np.linalg.norm(b - a)
        nrm = np.array([t[1], -t[0]])
        L = np.linalg.norm(b - a)
        off = a @ nrm
        pl.add((*nrm, 0), _z(a, 0))
        # crown rings
        prev = (0.0, 0.0)
        for ins, hgt in crown_steps:
            tt = np.array([t[0], t[1], 0])
            p1 = np.array([*(nrm * (off - prev[0])), g + prev[1]])
            p2 = np.array([*(nrm * (off - ins)), g + hgt])
            pl.add(np.cross(tt, p2 - p1), p1)
            prev = (ins, hgt)
        big = L > 0.7
        if big:
            mid = nrm * off
            for corner in (a, b):
                pts = [np.array([*(mid * f), -g - z * culet_z]) for f, z in profile]
                for q1, q2 in zip(pts, pts[1:]):
                    pl.through(_z(corner, -g), q1, q2)
        else:
            m = (a + b) / 2
            t3 = np.array([t[0], t[1], 0])
            q = np.array([*(m * 0.45), -g - culet_z * 0.66])
            pl.add(np.cross(t3, q - _z(m, -g)), _z(m, -g))
            pl.add(np.cross(t3, np.array([0, 0, -g - culet_z]) - q), q)
    pl.add((0, 0, 1), (0, 0, g + crown_steps[-1][1]))
    return pl


# --------------------------------------------------------------- catalogue
# A well-cut round, and the two mistakes the diamond guide shows beside it.
ROUND_DEPTH = {"round": 0.865, "round-shallow": 0.62, "round-deep": 1.02}


@lru_cache(None)
def _polys(shape):
    P = OUTLINES[shape.partition("-")[0]]
    n = len(P)
    if shape in ROUND_DEPTH:
        return tuple(_brilliant(P, [n * k // 8 for k in range(8)], 0.56, 0.30, ROUND_DEPTH[shape], 0.52, 0.78, girdle_n=160).solid())
    if shape == "oval":
        return tuple(_brilliant(P, [n * k // 8 for k in range(8)], 0.58, 0.27, 0.70, 0.52, 0.76, girdle_n=160).solid())
    if shape == "cushion":
        return tuple(_brilliant(P, [n * k // 8 for k in range(8)], 0.58, 0.29, 0.82, 0.5, 0.74, girdle_n=160).solid())
    if shape == "pear":
        top = int(np.argmax(P[:, 1]))
        cy = -0.22
        W = np.abs(P[:, 0]).max()
        pts = [(0, 1), (-W * 0.62, 0.36), (-W, -0.25), (-W * 0.72, -0.8), (0, -1), (W * 0.72, -0.8), (W, -0.25), (W * 0.62, 0.36)]
        mains = _at(P, pts)
        mains[0] = top
        return tuple(_brilliant(P, mains, 0.57, 0.26, 0.66, 0.5, 0.74, culet=(0, cy), girdle_n=200, tips={top}).solid())
    if shape == "marquise":
        i0, i1 = int(np.argmax(P[:, 1])), int(np.argmin(P[:, 1]))
        W = np.abs(P[:, 0]).max()
        pts = [(0, 1), (-W * 0.74, 0.5), (-W, 0), (-W * 0.74, -0.5), (0, -1), (W * 0.74, -0.5), (W, 0), (W * 0.74, 0.5)]
        mains = _at(P, pts)
        mains[0], mains[4] = i0, i1
        return tuple(_brilliant(P, mains, 0.57, 0.22, 0.52, 0.5, 0.74, girdle_n=200, tips={i0, i1}).solid())
    if shape == "trillion":
        v = [int(np.argmax(P @ np.array([math.cos(a), math.sin(a)]))) for a in (math.radians(90), math.radians(210), math.radians(330))]
        mains = []
        for i in range(3):
            mains += [v[i], _mid(v[i], v[(i + 1) % 3], n)]
        c = P[v].mean(0)
        return tuple(_brilliant(P, mains, 0.55, 0.24, 0.62, 0.5, 0.72, culet=tuple(c), girdle_n=180, tips=set(v)).solid())
    if shape == "heart":
        return tuple(_heart_polys())
    if shape == "princess":
        prof = [(1, 0), (0.86, 0.22), (0.6, 0.52), (0.3, 0.79), (0, 1)]
        return tuple(_chevron(P, prof, [(0.16, 0.13), (0.33, 0.21)], None, 1.08).solid())
    if shape == "radiant":
        prof = [(1, 0), (0.86, 0.22), (0.6, 0.52), (0.3, 0.79), (0, 1)]
        return tuple(_chevron(P, prof, [(0.12, 0.12), (0.27, 0.205)], None, 0.86).solid())
    if shape == "emerald":
        return tuple(_step(P, [(0.085, 0.09), (0.165, 0.155), (0.25, 0.205)], [(0.17, 0.24), (0.36, 0.45), (0.71, 0.74)]).solid())
    if shape == "asscher":
        return tuple(_step(P, [(0.13, 0.15), (0.26, 0.26), (0.40, 0.335)], [(0.24, 0.32), (0.52, 0.62), (1.0, 1.02)]).solid())
    if shape == "tapered":
        return tuple(_step(P, [(0.06, 0.07), (0.12, 0.11)], [(0.13, 0.19), (0.377, 0.42)]).solid())
    if shape == "baguette":
        return tuple(_step(P, [(0.07, 0.08), (0.14, 0.12)], [(0.14, 0.2), (0.42, 0.44)]).solid())
    if shape == "trapezoid":
        return tuple(_step(P, [(0.09, 0.09), (0.18, 0.15)], [(0.18, 0.22), (0.5, 0.52)]).solid())
    raise KeyError(shape)


def _heart_polys():
    """A heart is two mirrored convex halves joined on the centre line."""
    P = OUTLINES["heart"]
    R = P[P[:, 0] >= -1e-9]
    # order the right half from the tip round to the cleft
    tip = R[np.argmin(R[:, 1])]
    R = R[np.argsort(np.arctan2(R[:, 1] - 0.05, R[:, 0] + 1e-6))]
    cleft = R[-1]
    tip = R[0]
    c = np.array([0.0, -0.02])
    g = GIRDLE / 2
    table, crown, pav = 0.56, 0.27, 0.74
    m = len(R)

    def near(q):
        return R[int(np.argmin(np.linalg.norm(R - np.array(q), axis=1)))]

    top = R[int(np.argmax(R[:, 1]))]
    side = R[int(np.argmax(R[:, 0]))]
    mains = [tip, near((0.56, -0.42)), side, near((0.86, 0.7)), top, cleft]

    def tang(q):
        i = int(np.argmin(np.linalg.norm(R - q, axis=1)))
        a, b = R[max(i - 3, 0)], R[min(i + 3, m - 1)]
        t = b - a
        return t / np.linalg.norm(t)

    pl = Planes((0.25, 0.0, -0.04))
    pl.add((1, 0, 0), (0, 0, 0))
    pl.add((0, 0, 1), (0, 0, crown + g))
    A = [c + table * (q - c) for q in mains]
    cul = np.array([c[0], c[1], -pav])
    cm, pm = [], []
    for k, q in enumerate(mains):
        t2 = np.array([1.0, 0.0]) if k == 0 else tang(q)
        t = np.array([*t2, 0])
        a, b = _z(A[k], crown + g), _z(q, g)
        nr = np.cross(t, a - b)
        cm.append((nr / np.linalg.norm(nr), b))
        b2 = _z(q, -g)
        nr2 = np.cross(t, cul - b2)
        pm.append((nr2 / np.linalg.norm(nr2), b2))
        pl.add(nr, b)
        pl.add(nr2, b2)
    ang = np.arctan2(R[:, 1] - c[1], R[:, 0] - c[0])
    for k in range(len(mains) - 1):
        q1, q2 = mains[k], mains[k + 1]
        i1 = int(np.argmin(np.linalg.norm(R - q1, axis=1)))
        i2 = int(np.argmin(np.linalg.norm(R - q2, axis=1)))
        h = R[(i1 + i2) // 2]
        for (pa, pb), reach, up in (((cm[k], cm[k + 1]), table + (1 - table) * 0.5, True), ((pm[k], pm[k + 1]), 1 - 0.72, False)):
            n1, p1 = pa
            n2, p2 = pb
            d = np.cross(n1, n2)
            if np.linalg.norm(d) < 1e-6:
                continue
            d /= np.linalg.norm(d)
            p0 = np.linalg.solve(np.array([n1, n2, d]), np.array([n1 @ p1, n2 @ p2, 0]))
            hd = h - c
            L = np.linalg.norm(hd)
            u = hd / L
            fd = d[:2] @ u
            if abs(fd) < 1e-6:
                continue
            s = p0 + d * ((reach * L - (p0[:2] - c) @ u) / fd)
            zg = g if up else -g
            if up:
                pl.through(_z(A[k], crown + g), _z(A[k + 1], crown + g), s)
            pl.through(s, _z(q1, zg), _z(h, zg))
            pl.through(s, _z(q2, zg), _z(h, zg))
    for i in np.linspace(1, m - 2, 90).astype(int):
        t = R[min(i + 1, m - 1)] - R[max(i - 1, 0)]
        pl.add((t[1], -t[0], 0), _z(R[i], 0))
    right = pl.solid(drop_x0=True)
    left = [p[::-1] * np.array([-1, 1, 1]) for p in right]
    return right + left


SHAPES = ["round", "oval", "cushion", "emerald", "princess", "pear", "marquise", "radiant", "asscher", "heart", "trillion", "baguette", "tapered", "trapezoid"]


@lru_cache(None)
def cut(shape):
    """Triangles of the cut stone, flat-shaded (vertices are not shared)."""
    return _tri(_polys(shape))


def facets(shape):
    return len(_polys(shape))


if __name__ == "__main__":
    for s in SHAPES:
        V, F = cut(s)
        print("%-10s facets %3d  tris %4d  x %.2f y %.2f  z %.2f..%.2f" % (s, facets(s), len(F), np.abs(V[:, 0]).max(), np.abs(V[:, 1]).max(), V[:, 2].min(), V[:, 2].max()))
