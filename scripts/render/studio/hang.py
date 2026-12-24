"""Everything that hangs: earrings, pendants, necklaces and bracelets.

Each builder is kind -> (shape, colour) -> (Piece, view). Pieces face the
camera along -y with z up; one unit is 8.25 mm.
"""
import functools
import math

import numpy as np

import bench as B
import cuts
from bench import Local, Piece, unit

UP = (0, 0, 1)
MIX = ["oval", "emerald", "pear", "round", "princess", "marquise"]


# ------------------------------------------------------------- small tools
def rz(a):
    return B.rot((0, 0, 1), a)


def at(g, x=0.0, z=0.0, y=0.0, spin=0.0, yaw=0.0, pitch=0.0):
    """A bench facing the camera, turned by yaw (right) and pitch (up)."""
    a, e = math.radians(yaw), math.radians(pitch)
    return Local(g, (x, y, z), (math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)), spin, UP)


def mirror(p):
    q = Piece()
    f = np.array([-1.0, 1, 1])
    for key, items in p.parts.items():
        q.parts[key] = [(V * f, F[:, [0, 2, 1]], None if N is None else N * f) for V, F, N in items]
    return q


def extent(shape, s, spin=0.0, sx=1.0, pad=0.0):
    P = cuts.outline(shape, 240) * np.array([s * sx, s])
    a = math.radians(spin)
    Q = P @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])
    return Q[:, 0].min() - pad, Q[:, 0].max() + pad, Q[:, 1].min() - pad, Q[:, 1].max() + pad


def torus(g, c, r, wire, normal=(1, 0, 0), mat="metal", squash=1.0, up=UP, m=8, n=40):
    R = B.frame(normal, 0, up)
    a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    P = np.c_[r * np.cos(a), r * squash * np.sin(a), np.zeros(n)] @ R.T + np.asarray(c, float)
    g.sweep(P, wire, mat, closed=True, m=m)


class U:
    """A set stone (or link) ready to be repeated: x runs along the strand."""

    def __init__(self, piece, box):
        self.g, self.box = piece, box
        self._m = None

    def mirrored(self):
        if self._m is None:
            x0, x1, y0, y1 = self.box
            self._m = U(mirror(self.g), (-x1, -x0, y0, y1))
        return self._m


@functools.lru_cache(maxsize=None)
def claw(shape, s, colour="diamond", spin=0.0, where=None, w=0.11, mat="metal", rails=(0.42,), fine=False, sx=1.0):
    p = Piece()
    Local(p, (0, 0, 0), (0, 0, 1), spin, (0, 1, 0)).claws(shape, s, mat, colour or "diamond", where, w, rails, 0.9, sx=sx, fine=fine)
    return U(p, extent(shape, s, spin, sx, w * s * 0.9))


@functools.lru_cache(maxsize=None)
def bezel(shape, s, colour="diamond", spin=0.0, wall=0.16, mat="metal", depth=0.5, sx=1.0, n=132, flare=0.86):
    p = Piece()
    Local(p, (0, 0, 0), (0, 0, 1), spin, (0, 1, 0)).bezel(shape, s, wall, mat, colour or "diamond", depth, sx=sx, n=n, flare=flare)
    return U(p, extent(shape, s, spin, sx, wall * s))


@functools.lru_cache(maxsize=None)
def haloed(shape, s, colour="diamond", spin=0.0, r=0.045, rows=1, set_="claws", mat="metal"):
    p = Piece()
    L = Local(p, (0, 0, 0), (0, 0, 1), spin, (0, 1, 0))
    L.claws(shape, s, mat, colour or "diamond", claw=0.085, rails=(0.5,), fine=s > 0.25)
    off = r * 1.45
    for k in range(rows):
        L.row(shape, s, off, r, mat=mat, z=-0.04 * s - k * r * 0.5, beads=1 if s < 0.25 else 2)
        off += r * 2.25
    return U(p, extent(shape, s, spin, 1.0, off - r * 1.05))


class Strand:
    """A line to set stones along: points P, directions N that face out."""

    def __init__(self, P, N, closed=False):
        P, N = np.asarray(P, float), np.asarray(N, float)
        if closed:
            P, N = np.vstack([P, P[:1]]), np.vstack([N, N[:1]])
        self.P, self.N, self.closed = P, N, closed
        self.s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        self.L = self.s[-1]

    def _i(self, A, d):
        d = np.asarray(d, float)
        if self.closed:
            d = d % self.L
        return np.stack([np.interp(d, self.s, A[:, k]) for k in range(3)], -1)

    def at(self, d):
        p, n = self._i(self.P, d), unit(self._i(self.N, d))
        t = self._i(self.P, d + 0.02) - self._i(self.P, d - 0.02)
        x = unit(t - n * (t @ n))
        return p, np.stack([x, np.cross(n, x), n], 1)

    def sub(self, d0, d1, back=0.0, step=0.03):
        d = np.linspace(d0, d1, max(6, int(abs(d1 - d0) / step)))
        P = self._i(self.P, d)
        return P - unit(self._i(self.N, d)) * back if back else P

    def put(self, g, u, d, k=1.0, spin=0.0, lift=0.0):
        p, R = self.at(d)
        g.place(u.g, R @ rz(spin), p + R[:, 2] * lift, k)

    def hang(self, g, u, d, drop, k=1.0, grav=0.5, ring=True, lift=0.0):
        """A unit that dangles below the strand."""
        p, R = self.at(d)
        dn = unit((1 - grav) * -R[:, 1] + grav * np.array([0, 0, -1.0]))
        n = unit(R[:, 2] - dn * (R[:, 2] @ dn))
        R2 = np.stack([np.cross(-dn, n), -dn, n], 1)
        c = p + dn * (drop + u.box[3] * k) + n * lift
        g.place(u.g, R2, c, k)
        if ring:
            torus(g, p + dn * drop * 0.5, max(drop * 0.62, 0.035), 0.013, R2[:, 0], up=-dn, m=6, n=20)


def fill(g, st, make, gap=0.02, reach=1e9, centre=None, wire=0.0, back=0.10):
    """Sets units edge to edge from the middle outwards, alike on both sides."""
    c = st.L / 2 if centre is None else centre
    u, k = make(0)
    st.put(g, u, c, k)
    ends = {}
    for sg in (1, -1):
        e = c + (u.box[1] if sg > 0 else -u.box[0]) * k * sg
        i = 1
        while i < 400:
            v, j = make(i)
            if v is None:
                break
            lo, hi = -v.box[0] * j, v.box[1] * j
            d = e + sg * (gap + lo)
            if abs(d - c) + hi > reach or not 0 < d + sg * hi < st.L:
                break
            st.put(g, v if sg > 0 else v.mirrored(), d, j)
            e = d + sg * hi
            i += 1
        ends[sg] = e
    if wire:
        g.sweep(st.sub(ends[-1], ends[1], back), wire, m=8)
    return ends[-1], ends[1]


# --------------------------------------------------------------- earrings
def post(g, y=0.28, L=0.78, z=0.0, back=True):
    g.sweep([(0, y, z), (0, y + L * 0.5, z), (0, y + L, z)], 0.040, m=10)
    if back:
        c = y + L * 0.74
        for sg in (-1, 1):
            torus(g, (sg * 0.135, c, z), 0.105, 0.034, (0, 0, 1), up=(0, 1, 0), squash=1.05, m=10)
        g.sweep([(-0.05, c + 0.02, z), (0.05, c + 0.02, z)], 0.075, m=12)


def pair(one, gap, yaws=(-10, 34), view="front-studs", same=False, turn=0.0, drop=(0.0, 0.0)):
    g = Piece()
    g.place(one, rz(yaws[0]), (-gap / 2, 0, drop[0]))
    g.place(one if same else mirror(one), rz(yaws[1]), (gap / 2, 0.0, drop[1]))
    return g, view


SIZES = {"round": 0.43, "oval": 0.50, "emerald": 0.47, "radiant": 0.47, "asscher": 0.42, "princess": 0.43,
         "cushion": 0.43, "pear": 0.54, "marquise": 0.60, "heart": 0.46, "trillion": 0.46}


def studs(shape, colour):
    g = Piece()
    s = SIZES[shape]
    at(g).claws(shape, s, stone=colour or "diamond", where="round" if shape == "round" else None, claw=0.085)
    post(g, B.DEPTH[shape] * s * 0.95)
    return pair(g, s * 3.0)


def martini(shape, colour):
    g = Piece()
    s = 0.45
    L = at(g)
    V, F = cuts.cut("round")
    g.mesh(B.gemmat(colour or "diamond", s), L.w(V * s), F, flat=True)
    dep, cr = B.DEPTH["round"] * s, B.CROWN["round"] * s
    for a in (90, 210, 330):
        e = np.array([math.cos(math.radians(a)), math.sin(math.radians(a))])
        P = [(*(e * 0.02), -dep * 1.45), (*(e * s * 0.52), -dep * 0.80), (*(e * s * 1.045), -0.02 * s), (*(e * s * 1.0), cr * 0.45), (*(e * s * 0.88), cr * 0.86)]
        C = B.bezier(P, 12)
        g.sweep(L.w(C), 0.042 * np.interp(np.linspace(0, 1, len(C)), [0, 0.7, 0.9, 1], [1.0, 1.0, 0.85, 0.55]), m=12)
    q, _, _ = B.offset_outline("round", s * 0.60, 0.0, 120)
    g.sweep(L.w(np.c_[q, np.full(len(q), -dep * 0.66)]), 0.024, closed=True, m=8)
    post(g, dep * 1.40, 0.95)
    return pair(g, 1.34)


def bezel_studs(shape, colour):
    g = Piece()
    s = SIZES[shape] * 0.92
    at(g).bezel(shape, s, wall=0.14, stone=colour or "diamond", depth=0.75)
    post(g, 0.30)
    return pair(g, s * 3.05)


def halo_studs(shape, colour):
    g = Piece()
    s = {"round": 0.36, "oval": 0.40, "heart": 0.36}.get(shape, 0.38)
    L = at(g)
    L.claws(shape, s, stone=colour or "diamond", claw=0.085)
    L.row(shape, s, 0.085, 0.056, z=-0.03)
    if colour:
        L.row(shape, s, 0.222, 0.062, z=-0.06)
    post(g, 0.26)
    return pair(g, s * 3.0 + (0.6 if colour else 0.42))


def cluster_studs(shape, colour):
    g = Piece()
    L = at(g)
    r = 0.175
    L.claws("round", r, stone=colour or "diamond", claw=0.15, rails=(0.4,))
    for i in range(6):
        a = math.radians(60 * i + 30)
        n = unit(np.array([math.cos(a) * 0.20, math.sin(a) * 0.20, 1.0]))
        p = np.array([math.cos(a) * r * 2.12, math.sin(a) * r * 2.12, -0.045])
        Local(g, L.w(p), L.d(n), 60 * i, UP).claws("round", r * 0.98, claw=0.15, rails=(0.4,))
    q, _, _ = B.offset_outline("round", r * 1.6, 0.0, 120)
    g.sweep(L.w(np.c_[q, np.full(len(q), -0.17)]), 0.035, closed=True, m=8)
    post(g, 0.17)
    return pair(g, 1.42)


def illusion(shape, colour):
    g = Piece()
    L = at(g)
    s = 0.177  # the four stones touch, edge to edge
    for i, (x, y) in enumerate([(-1, 1), (1, 1), (-1, -1), (1, -1)]):
        g.stone("princess", L.w((x * s * 1.012, y * s * 1.012, 0)), s, L.d((0, 0, 1)), 0, colour or "diamond", UP)
    P, N, _ = B.offset_outline("princess", s * 2.04, 0.008, 260)
    prof = [(0, 0.05), (0.028, 0.045), (0.046, 0.0), (0.040, -0.16), (0.0, -0.18), (-0.02, -0.05)]
    g.profile_loop(L.w(np.c_[P, np.zeros(260)]), L.d(np.c_[N, np.zeros(260)]), L.d(np.tile([0, 0, 1.0], (260, 1))), prof)
    L.row("princess", s * 2.04, 0.100, 0.050, z=-0.02)
    for x, y in ((-1, 1), (1, 1), (-1, -1), (1, -1)):
        c = np.array([x * s * 1.68, y * s * 1.68, 0.02])
        g.ball(L.w(c), 0.035)
    post(g, 0.20)
    return pair(g, 1.26)


def _hoop(g, R, w, t, dome=0.35, n=220):
    return B.shank(g, R=R, w=w, t=t, dome=dome, n=n)


def hoops(R, r, out, colour=None, inside=True, w=0.17, claws=True):
    g = Piece()
    c = Piece()
    P = _hoop(c, R, w, 0.075)
    pts, side, up, H, A = P
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
    # stones on the outside at the front, on the inside at the back
    pitch = r * 2.10
    n = int(R * math.radians(210 if inside else 200) / pitch)
    da = math.degrees(pitch / (R + 0.075))
    a0 = -100 - (n - 1) / 2 * da if inside else -95 - (n - 1) / 2 * da
    for i in range(n):
        a = math.radians(a0 + i * da)
        o = np.array([math.sin(a), 0, math.cos(a)])
        st = colour if colour and i % 2 == 0 else "diamond"
        u = claw("round", r, st, 45, w=0.17, rails=(0.35,))
        Rm = np.stack([np.cross((0, 1, 0), o), (0, 1, 0), o], 1)
        c.place(u.g, Rm, o * (R + 0.075 + r * 0.42))
    if inside:
        m = int(R * math.radians(118) / pitch)
        db = math.degrees(pitch / R)
        b0 = 92 - (m - 1) / 2 * db
        for i in range(m):
            a = math.radians(b0 + i * db)
            o = np.array([math.sin(a), 0, math.cos(a)])
            st = colour if colour and i % 2 == 0 else "diamond"
            u = claw("round", r, st, 45, w=0.17, rails=(0.35,))
            Rm = np.stack([np.cross((0, 1, 0), -o), (0, 1, 0), -o], 1)
            c.place(u.g, Rm, o * (R - r * 0.42))
    # hinge
    a = math.radians(158)
    o = np.array([math.sin(a), 0, math.cos(a)])
    c.sweep([o * (R + 0.04) + np.array([0, -w * 0.62, 0]), o * (R + 0.04) + np.array([0, w * 0.62, 0])], 0.055, m=12)
    g.place(c, rz(50), (-R * 0.98, 0, 0))
    g.place(mirror(c), rz(-50), (R * 0.98, 0, 0))
    return g, "front-studs"


def huggie_row(shape, s, colour=None, setting="bezel", n=3, R=0.56, spin=90, w=0.20):
    c = Piece()
    _hoop(c, R, w, 0.085, 0.5)
    u = bezel(shape, s, colour or "diamond", spin, 0.15, n=220, depth=0.6) if setting == "bezel" else claw(shape, s, colour or "diamond", spin if shape != "round" else 45, w=0.10, fine=True)
    half = (u.box[1] - u.box[0]) / 2
    da = math.degrees(2 * math.asin(min(0.98, (half + 0.012) / (R + 0.17))))
    for i in range(n):
        a = math.radians(-92 + (i - (n - 1) / 2) * da)
        o = np.array([math.sin(a), 0, math.cos(a)])
        Rm = np.stack([np.cross((0, 1, 0), o), (0, 1, 0), o], 1)
        c.place(u.g, Rm, o * (R + 0.085 + s * 0.24))
    a = math.radians(150)
    o = np.array([math.sin(a), 0, math.cos(a)])
    c.sweep([o * (R + 0.04) + np.array([0, -w * 0.6, 0]), o * (R + 0.04) + np.array([0, w * 0.6, 0])], 0.055, m=12)
    g = Piece()
    g.place(c, rz(56), (-R * 1.22, 0, 0))
    g.place(mirror(c), rz(-56), (R * 1.22, 0, 0))
    return g, "front-studs"


def _top_hoop(g, z, R=0.40, w=0.085, t=0.055, yaw=62, y=None):
    """A small ear hoop whose lowest point sits at height z."""
    c = Piece()
    _hoop(c, R, w, t, 0.7, 160)
    a = math.radians(140)
    o = np.array([math.sin(a), 0, math.cos(a)])
    c.sweep([o * (R + 0.02) + np.array([0, -w * 0.7, 0]), o * (R + 0.02) + np.array([0, w * 0.7, 0])], 0.034, m=10)
    g.place(c, rz(yaw), (0, (R * 0.5 if y is None else y), z + R + t))


def _joint(g, z, r=0.055, wire=0.016, y=0.0):
    torus(g, (0, y, z), r, wire, (1, 0, 0))


def huggie_drops(shape, colour):
    g = Piece()
    s = 0.36
    L = at(g, 0, 0)
    L.claws(shape, s, stone=colour or "diamond", where="round" if shape == "round" else None, claw=0.09)
    top = extent(shape, s)[3]
    _joint(g, top + 0.075, 0.075, 0.020)
    _top_hoop(g, top + 0.10, 0.38, yaw=58, y=0.10)
    return pair(g, 1.22, (-6, 12), "front")


def leverback(shape, colour, set_="claw"):
    g = Piece()
    s = 0.33 if set_ == "claw" else 0.26
    L = at(g)
    if set_ == "claw":
        L.claws(shape, s, stone=colour or "diamond", claw=0.095)
    else:
        L.bezel(shape, s, wall=0.16, stone=colour or "diamond", depth=0.6)
    top = s * (1.10 if set_ == "claw" else 1.18)
    _joint(g, top + 0.065, 0.075, 0.018)
    z0 = top + 0.135
    lever = Piece()
    if set_ != "claw":
        # a kite-shaped plate
        k = np.array([(0, 0.0), (0.105, 0.24), (0.0, 0.34), (-0.105, 0.24)])
        q = np.vstack([np.linspace(k[i], k[(i + 1) % 4], 14, endpoint=False) for i in range(4)])
        rings = np.stack([np.c_[q[:, 0] * f, np.full(len(q), y), (q[:, 1] - 0.18) * f + 0.18] for f, y in ((0.02, -0.050), (0.9, -0.044), (1.0, -0.02), (1.0, 0.02), (0.02, 0.022))])
        V, F = B.grid(rings)
        lever.mesh("metal", V + np.array([0, 0, 0]), F)
        z1 = 0.30
    else:
        z1 = 0.0
    wire = [(0, 0.0, z1), (0, -0.02, z1 + 0.22), (0, 0.0, z1 + 0.52), (0, 0.12, z1 + 0.78), (0, 0.32, z1 + 0.84), (0, 0.50, z1 + 0.68), (0, 0.55, z1 + 0.42), (0, 0.44, z1 + 0.14), (0, 0.24, 0.0), (0, 0.04, -0.02)]
    lever.sweep(B.bezier(wire, 14), 0.030, m=12)
    g.place(lever, rz(-32), (0, 0, z0))
    return pair(g, 1.06, (-4, 10), "front")


def cushion_drops(shape, colour):
    g = Piece()
    L = at(g)
    s = 0.36
    L.bezel("cushion", s, wall=0.20, stone=colour or "diamond", depth=0.72)
    top = extent("cushion", s, pad=0.2 * s)[3]
    r = 0.115
    z = top + r * 1.42
    at(g, 0, z).bezel("round", r, wall=0.22, depth=0.7, n=160)
    g.sweep([(0, 0.05, top - 0.02), (0, 0.05, z - r)], 0.03, m=8)
    hook = [(0, 0.03, z + r * 1.0), (0, 0.0, z + 0.40), (0, 0.10, z + 0.78), (0, 0.34, z + 0.94), (0, 0.56, z + 0.80), (0, 0.62, z + 0.46), (0, 0.56, z + 0.12)]
    c = Piece()
    c.sweep(B.bezier(hook, 14), np.interp(np.linspace(0, 1, 85), [0, 0.35, 1], [0.05, 0.045, 0.028]), m=12)
    g.place(c, rz(-30))
    return pair(g, 1.16, (-5, 12), "front")


def bar_drops(shape, colour):
    g = Piece()
    s = 0.34
    L = at(g)
    L.bezel(shape, s, wall=0.15, stone=colour or "diamond", depth=0.62)
    top = extent(shape, s, pad=0.15 * s)[3]
    r = 0.085
    z = top + 0.95
    at(g, 0, z).bezel("round", r, wall=0.34, depth=0.8, n=120)
    _joint(g, top + 0.045, 0.05, 0.016)
    g.sweep([(0, 0.0, top + 0.09), (0, 0.0, z - r)], 0.021, m=10)
    g.sweep([(0, 0.05, z), (0, 0.60, z)], 0.026, m=8)
    return pair(g, 1.20, (-6, 14), "front", drop=(0.10, -0.10))


def pave_hook(shape, colour):
    g = Piece()
    s = 0.42
    L = at(g)
    L.claws(shape, s, stone=colour or "diamond", claw=0.075)
    top = extent(shape, s)[3]
    s2 = 0.155
    z = top + 0.06 + s2
    at(g, 0, z).claws(shape, s2, claw=0.12, rails=(0.4,))
    hook = B.bezier([(0, 0.02, z + s2 + 0.03), (0, -0.02, z + 0.50), (0, 0.06, z + 0.86), (0, 0.28, z + 1.02), (0, 0.50, z + 0.90), (0, 0.58, z + 0.55)], 20)
    c = Piece()
    c.sweep(hook, np.interp(np.linspace(0, 1, len(hook)), [0, 0.5, 0.75, 1], [0.042, 0.042, 0.03, 0.026]), m=12)
    T = unit(np.gradient(hook, axis=0))
    n = np.cross(T, np.array([1.0, 0, 0]))
    n = n * np.where(n[:, 1:2] > 0, -1, 1)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(hook, axis=0), axis=1))])
    r = 0.044
    k = int(0.90 / (r * 2.12))
    for i in range(k):
        q = (i + 0.6) * r * 2.12
        p = np.array([np.interp(q, d, hook[:, j]) for j in range(3)])
        o = unit(np.array([np.interp(q, d, n[:, j]) for j in range(3)]))
        c.stone("round", p + o * 0.044, r, o, 0, up=UP)
        for sg in (-1, 1):
            t = np.array([np.interp(q + r * 1.06, d, hook[:, j]) for j in range(3)])
            c.ball(t + o * 0.040 + np.array([sg * r * 0.72, 0, 0]), 0.0125, k=6)
    g.place(c, rz(-24))
    return pair(g, 1.24, (-5, 12), "front")


def pear_rim(shape, colour):
    g = Piece()
    s = 0.40
    L = at(g)
    L.bezel(shape, s, wall=0.13, stone=colour or "diamond", depth=0.6)
    P, N, _ = B.offset_outline(shape, s, 0.13, 300)
    Q = np.c_[P, np.full(300, -0.06)]
    prof = [(0.0, 0.05), (0.035, 0.075), (0.075, 0.05), (0.085, -0.02), (0.06, -0.14), (0.0, -0.15), (-0.09, -0.06)]
    g.profile_loop(L.w(Q), L.d(np.c_[N, np.zeros(300)]), L.d(np.tile([0, 0, 1.0], (300, 1))), prof)
    top = P[:, 1].max() + 0.08
    hook = [(0, 0.05, top - 0.02), (0, 0.0, top + 0.28), (0, 0.12, top + 0.62), (0, 0.36, top + 0.74), (0, 0.58, top + 0.58), (0, 0.62, top + 0.22), (0, 0.55, top - 0.12)]
    c = Piece()
    c.sweep(B.bezier(hook, 14), np.interp(np.linspace(0, 1, 85), [0, 0.3, 1], [0.045, 0.036, 0.026]), m=12)
    g.place(c, rz(-28))
    return pair(g, 1.36, (-6, 12), "front")


def pear_huggies(shape, colour):
    g = Piece()
    s = 0.46
    L = at(g)
    L.bezel(shape, s, wall=0.13, stone=colour or "diamond", depth=0.62)
    top = extent(shape, s, pad=0.13 * s)[3]
    loop = [(0, 0.06, top - 0.10), (0, 0.12, top + 0.12), (0, 0.32, top + 0.20), (0, 0.54, top + 0.04), (0, 0.58, top - 0.32), (0, 0.42, top - 0.62), (0, 0.20, top - 0.66)]
    g.sweep(B.bezier(loop, 14), 0.055, m=14)
    return pair(g, 1.30, (-10, 30), "front-studs")


def open_halo(shape, colour):
    g = Piece()
    s = 0.36
    L = at(g)
    L.claws(shape, s, stone=colour or "diamond", claw=0.085)
    L.row(shape, s, 0.175, 0.045, z=-0.04)
    for a in (90, 205, 335) if shape == "pear" else (270, 45, 135):
        e, n = B.edge_at(shape, a)
        L.g.sweep(L.w(np.array([(*(e * s * 0.98), -0.09), (*(e * s + unit(n) * 0.20), -0.09)])), 0.022, m=8)
    post(g, 0.24)
    return pair(g, 1.42)


def double_heart(shape, colour):
    g = Piece()
    s1, s2 = 0.38, 0.27
    at(g, -0.10, -0.16, spin=14).bezel("heart", s1, wall=0.12, stone=colour or "diamond", depth=0.7)
    at(g, 0.40, 0.34, y=0.01, spin=-24).bezel("heart", s2, wall=0.15, depth=0.8)
    post(g, 0.24, z=-0.16)
    return pair(g, 1.62, (-6, 16))


def duo_studs(shape, colour):
    g = Piece()
    if shape == "pear":        # a coloured pear beside an emerald cut
        at(g, 0.30, 0.0, spin=0).claws("emerald", 0.42, claw=0.075)
        at(g, -0.33, -0.03, spin=-38).claws("pear", 0.42, stone=colour or "diamond", claw=0.085)
        post(g, 0.22)
        return pair(g, 1.62, (-6, 14))
    at(g, 0, 0.40).claws("round", 0.36, stone=colour or "diamond", claw=0.09)
    at(g, 0, -0.34).claws("heart", 0.37, where="heart", claw=0.085)
    g.sweep([(0, 0.16, 0.30), (0, 0.16, -0.20)], 0.045, m=10)
    post(g, 0.20, z=0.40)
    return pair(g, 1.36, (-8, 26))


def trio_studs(shape, colour):
    g = Piece()
    at(g, -0.31, 0.22, spin=28).claws("pear", 0.36, claw=0.09)
    at(g, 0.29, 0.20, spin=-24).claws("emerald", 0.33, claw=0.085)
    at(g, 0.0, -0.36).claws("round", 0.28, stone=colour or "diamond", claw=0.10)
    g.sweep([(-0.22, 0.18, 0.14), (0.0, 0.2, -0.05), (0.22, 0.18, 0.14)], 0.04, m=8)
    g.sweep([(0.0, 0.2, -0.05), (0, 0.17, -0.3)], 0.04, m=8)
    post(g, 0.20)
    return pair(g, 1.72, (-6, 16))


def drops(shape, colour):
    g = Piece()
    s = SIZES[shape] * 0.86
    L = at(g)
    L.claws(shape, s, stone=colour or "diamond", claw=0.085)
    top = extent(shape, s)[3]
    r = 0.25
    z = top + 0.16 + r * 1.1
    at(g, 0, z).claws("round", r, claw=0.11)
    _joint(g, top + 0.075, 0.075, 0.018)
    post(g, 0.15, z=z)
    return pair(g, 1.22, (-6, 18), "front")


def drops_colour(shape, colour):
    g = Piece()
    s = 0.30
    L = at(g)
    L.claws("pear", s, stone=colour or "diamond", claw=0.095)
    L.row("pear", s, 0.075, 0.046, z=-0.03)
    top = extent("pear", s, pad=0.13)[3]
    s2 = 0.20
    e = extent("emerald", s2, pad=0.12)
    z = top + 0.12 + e[3]
    M = at(g, 0, z)
    M.claws("emerald", s2, claw=0.11)
    M.row("emerald", s2, 0.062, 0.040, z=-0.03)
    _joint(g, top + 0.06, 0.065, 0.016)
    post(g, 0.15, z=z)
    return pair(g, 1.16, (-6, 18), "front")


# --------------------------------------------------------------- pendants
def necktie(g, left, right, k=1.0, kind="cable", spread=0.52, H=6.0, y=0.02):
    """The chain, rising out of the picture from the two sides of a pendant."""
    for sg, p in ((-1, left), (1, right)):
        u = np.linspace(0, 1, 160)
        x = p[0] + sg * spread * H * k * (u ** 0.94)
        z = p[2] + H * k * (u ** 1.05)
        yy = p[1] + y + 0.25 * k * u ** 2
        P = np.c_[x, yy, z]
        if kind == "cable":
            B.cable_chain(g, P, 0.078 * k, 0.0145 * k)
        elif kind == "bead":
            B.bead_chain(g, P, 0.052 * k, gap=0.18)
        elif kind == "omega":
            g.sweep(P, 0.034 * k, m=14)
        else:
            g.sweep(P, 0.02 * k, m=8)


def framed(g):
    g.focus = g.bounds()
    return g


def bail(g, z, k=1.0, wire=0.024, r=0.085):
    """A slim loop for the chain to run through; returns where the chain sits."""
    torus(g, (0, 0.015, z + 0.045 * k), 0.052 * k, 0.017 * k, (1, 0.15, 0))
    torus(g, (0, 0.02, z + 0.165 * k), r * k, wire * k, (0.92, -0.38, 0), squash=1.15)
    return np.array([0, 0.03, z + 0.225 * k])


def pendant(shape, colour):
    g = Piece()
    s = SIZES[shape] * 1.02
    at(g).claws(shape, s, stone=colour or "diamond", claw=0.085)
    top = bail(g, extent(shape, s, pad=0.05)[3])
    framed(g)
    necktie(g, top, top)
    return g, "pendant"


def pendant_halo(shape, colour):
    g = Piece()
    s = 0.36
    L = at(g)
    L.claws(shape, s, stone=colour or "diamond", claw=0.09)
    L.row(shape, s, 0.085, 0.056, z=-0.03)
    top = bail(g, extent(shape, s, pad=0.15)[3])
    framed(g)
    necktie(g, top, top)
    return g, "pendant"


def cross(shape, colour):
    g = Piece()
    r = 0.082
    p = r * 2.10
    u = claw("round", r, colour or "diamond", 45, w=0.15, rails=())
    R = B.frame((0, -1, 0), 0, UP)
    pts = [(0, 4 * p - i * p) for i in range(11)] + [(i * p, p) for i in (-3, -2, -1, 1, 2, 3)]
    for x, z in pts:
        g.place(u.g, R, (x, 0, z))
    for a, b in (((0, 4.4 * p), (0, -6.4 * p)), ((-3.4 * p, p), (3.4 * p, p))):
        g.sweep(np.linspace((a[0], 0.055, a[1]), (b[0], 0.055, b[1]), 12), 0.062, squash=(1.0, 0.75), power=0.55, m=20, normals=np.tile([0, -1.0, 0], (12, 1)))
    top = bail(g, 4.6 * p)
    framed(g)
    necktie(g, top, top)
    return g, "pendant"


def _outline_strand(shape, s, n=720, up=(0, 0, 1)):
    P, _, _ = B.offset_outline(shape, s, 0.0, n)
    return Strand(np.c_[P[:, 0], np.zeros(n), P[:, 1]], np.tile([0, -1.0, 0], (n, 1)), closed=True)


def open_heart(shape, colour):
    """A heart drawn in stones: rounds, or every cut in turn."""
    g = Piece()
    st = _outline_strand("heart", 0.74)
    if shape == "mixed":
        seq = ["round", "marquise", "emerald", "pear", "round", "oval"]
        sizes = {"round": 0.078, "marquise": 0.125, "emerald": 0.10, "pear": 0.110, "oval": 0.105}
        us = [claw(q, sizes[q], "diamond", 90, w=0.14, rails=()) for q in seq]
    else:
        us = [claw("round", 0.075, colour or "diamond", 45, w=0.15, rails=())]
    tot = sum(u.box[1] - u.box[0] for u in us) / len(us)
    n = int(st.L / (tot * 1.02))
    n -= n % len(us)
    wid = [us[i % len(us)].box[1] - us[i % len(us)].box[0] for i in range(n)]
    gap = (st.L - sum(wid)) / n
    d = 0.0
    for i in range(n):
        d += wid[i] / 2 + gap / 2
        st.put(g, us[i % len(us)], d)
        d += wid[i] / 2 + gap / 2
    g.sweep(st.sub(0, st.L, 0.055)[:-1], 0.030, closed=True, m=10)
    z = float(st.P[np.abs(st.P[:, 0]) < 0.02][:, 2].max())
    top = bail(g, z + 0.09)
    framed(g)
    necktie(g, top, top)
    return g, "pendant"


def circle(shape, colour):
    g = Piece()
    st = _outline_strand("round", 0.60)
    n = 18
    for i in range(n):
        st.put(g, claw("round", 0.098, (colour or "diamond") if i % 2 == 0 else "diamond", 45, w=0.14, rails=(0.4,)), (i + 0.5) * st.L / n)
    g.sweep(st.sub(0, st.L, 0.075)[:-1], 0.032, closed=True, m=10)
    top = bail(g, 0.70)
    framed(g)
    necktie(g, top, top)
    return g, "pendant"


def bezel_pendant(shape, colour):
    g = Piece()
    spin = 90 if shape in ("emerald", "marquise") else 0
    s = SIZES[shape] * 0.95
    at(g, spin=spin).bezel(shape, s, wall=0.13, stone=colour or "diamond", depth=0.72)
    x0, x1, y0, y1 = extent(shape, s, spin, pad=0.10 * s)
    ax, az = (x1 * 0.62, y1 * 0.86) if shape in ("round", "heart", "oval") else (x1 * 0.62, y1 * 0.98)
    for sg in (-1, 1):
        torus(g, (sg * ax, 0.05, az), 0.060, 0.017, (0.3 * sg, 0.95, 0))
    framed(g)
    necktie(g, (-ax - 0.03, 0.05, az + 0.03), (ax + 0.03, 0.05, az + 0.03), spread=0.46)
    return g, "pendant"


def bead_heart(shape, colour):
    g = Piece()
    s = 0.42
    at(g).bezel("heart", s, wall=0.13, stone=colour or "diamond", depth=0.72)
    z = float(cuts.outline("heart", 720)[np.abs(cuts.outline("heart", 720)[:, 0]) < 0.03][:, 1].max()) * s + 0.10
    top = bail(g, z, 1.15, wire=0.030, r=0.095)
    framed(g)
    necktie(g, top, top, kind="bead", spread=0.34)
    return g, "pendant"


def duo_hearts(shape, colour):
    g = Piece()
    at(g, -0.31, 0, spin=8).bezel("heart", 0.36, wall=0.13, stone=colour or "diamond", depth=0.75)
    at(g, 0.36, 0.03, spin=-10).bezel("heart", 0.27, wall=0.15, depth=0.85)
    for x, z in ((-0.66, 0.20), (0.64, 0.17)):
        torus(g, (x, 0.05, z), 0.050, 0.015, (0, 1, 0))
    framed(g)
    necktie(g, (-0.70, 0.05, 0.22), (0.68, 0.05, 0.19), 0.9, spread=0.50)
    return g, "pendant"


def shape_bar(shape, colour):
    g = Piece()
    seq = [("emerald", 0.235, 90), ("round", 0.21, 0), ("heart", 0.225, 0), ("pear", 0.25, 0), ("radiant", 0.225, 0)]
    us = [bezel(q, s, "diamond", sp, 0.15, n=220, depth=0.75) for q, s, sp in seq]
    w = [u.box[1] - u.box[0] for u in us]
    x = -(sum(w) + 0.02 * 4) / 2
    R = B.frame((0, -1, 0), 0, UP)
    for u, k in zip(us, w):
        cx = x + k / 2
        g.place(u.g, R, (cx, 0, 0.10 * cx * cx))
        x += k + 0.02
    e = -(sum(w) + 0.02 * 4) / 2
    for sg in (-1, 1):
        torus(g, (sg * (abs(e) + 0.035), 0.04, 0.20), 0.05, 0.015, (0, 1, 0))
    framed(g)
    necktie(g, (e - 0.08, 0.04, 0.22), (-e + 0.08, 0.04, 0.22), 0.95, spread=0.50)
    return g, "pendant"


def half_bezel_pendant(shape, colour):
    g = Piece()
    s = SIZES[shape] * 0.96
    side = {"round": [(140, 400)], "oval": [(140, 400)]}.get(shape, [(128, 412)])
    span = [(118, 242), (298, 422)] if shape in ("emerald", "radiant", "asscher") else [(140, 220), (320, 400)]
    L = at(g)
    L.bezel(shape, s, wall=0.115, part=span, stone=colour or "diamond", depth=0.55)
    z0 = -extent(shape, s)[2]
    y1 = extent(shape, s)[3]
    # a rail across the back, under the stone
    P, N, _ = B.offset_outline(shape, s * 0.70, 0.0, 200)
    g.sweep(L.w(np.c_[P, np.full(200, -0.20)]), 0.032, closed=True, m=8)
    g.sweep([(0, 0.18, y1 * 0.60), (0, 0.10, y1 + 0.02), (0, 0.02, y1 + 0.04)], 0.032, m=10)
    top = bail(g, y1 + 0.02)
    framed(g)
    necktie(g, top, top, spread=0.42)
    return g, "pendant"


def loop_pendant(shape, colour):
    g = Piece()
    s = 0.42
    at(g).claws(shape, s, stone=colour or "diamond", claw=0.08)
    y1 = extent(shape, s, pad=0.03)[3]
    # a tall polished loop
    a = np.linspace(-0.44 * math.pi, 1.44 * math.pi, 60)
    P = np.c_[0.12 * np.cos(a), np.full(60, 0.03), y1 + 0.26 + 0.25 * np.sin(a)]
    g.sweep(P, 0.040, m=14)
    framed(g)
    p = np.array([0, 0.03, y1 + 0.42])
    necktie(g, p, p, kind="omega", spread=0.62)
    return g, "pendant"


def halo_heart_pendant(shape, colour):
    g = Piece()
    s = 0.36
    L = at(g)
    L.claws("heart", s, stone=colour or "yellow", where="heart5", claw=0.08)
    L.row("heart", s, 0.085, 0.056, z=-0.03)
    z = float(cuts.outline("heart", 720)[np.abs(cuts.outline("heart", 720)[:, 0]) < 0.03][:, 1].max()) * s + 0.16
    top = bail(g, z)
    framed(g)
    necktie(g, top, top)
    return g, "pendant"


# -------------------------------------------------------------- necklaces
def neckline(a=2.62, b=4.75, zc=2.45, k=0.055, deg=128, n=1600):
    """The front of a necklace as it sits below the collarbones."""
    t = np.radians(np.linspace(-deg, deg, n))
    x = a * np.sin(t)
    P = np.c_[x, k * x * x, zc - b * np.cos(t)]
    N = unit(np.c_[2 * k * x, -np.ones(n), np.zeros(n)])
    return Strand(P, N)


def vee(a=2.80, top=5.9, low=-2.05, k=0.055, n=1600, soft=0.55):
    """A finer chain drawn down by a stone in the middle."""
    u = np.linspace(-1, 1, n)
    x = a * np.sin(u * math.pi / 2 * 0.92) * (0.72 + 0.28 * u * u)
    z = low + (top - low) * (np.sqrt(u * u + soft * 0.02) - math.sqrt(soft * 0.02)) ** 1.12
    P = np.c_[x, k * x * x, z]
    N = unit(np.c_[2 * k * x, -np.ones(n), np.zeros(n)])
    return Strand(P, N)


def ends(g, st, e, kind="cable", link=0.062, r=0.040):
    for sg, d in ((-1, e[0]), (1, e[1])):
        lim = 0.02 if sg < 0 else st.L - 0.02
        P = st.sub(d + sg * 0.05, lim, 0.03, 0.02)
        p, R = st.at(d + sg * 0.03)
        torus(g, p - R[:, 2] * 0.03, 0.042, 0.013, R[:, 2], up=R[:, 1], m=6, n=20)
        if kind == "cable":
            B.cable_chain(g, P, link, link * 0.19)
        elif kind == "bead":
            B.bead_chain(g, P, r, gap=0.12)
        elif kind == "leaf":
            leaf = Piece()
            leaf.ball((0, 0, 0), 0.115, k=12, scale=(1.0, 0.42, 0.30))
            q, s = 0.17, abs(lim - d)
            while q < s:
                st.put(g, U(leaf, (0, 0, 0, 0)), d + sg * q)
                q += 0.29
            g.sweep(P, 0.018, m=6)


def tennis_line(shape, s, colour=None, spin=0.0, gap=0.012, w=0.12, grad=None, alt=None, where=None, set_="claw", wall=0.15, reach=1e9, st=None):
    st = st or neckline()

    def make(i):
        c = colour or "diamond"
        if alt and i % 2:
            c = alt
        k = grad(i) if grad else 1.0
        if set_ == "claw":
            return claw(shape, s, c, spin if shape != "round" else 45, where=where, w=w), k
        return bezel(shape, s, c, spin, wall), k
    g = Piece()
    e = fill(g, st, make, gap, reach, wire=s * 0.30, back=s * 0.55)
    return g, st, e


def tennis_necklace(shape, colour):
    g, st, e = tennis_line("round", 0.150, colour)
    return g, "necklace"


def graduated(shape, colour):
    g, st, e = tennis_line("round", 0.262, colour, grad=lambda i: 0.40 + 0.60 * math.exp(-(i / 9.5) ** 1.35))
    return g, "necklace"


def martini_necklace(shape, colour):
    def make(i):
        k = 0.48 + 0.52 * math.exp(-(i / 8.0) ** 1.3)
        return claw("round", 0.235, "diamond", 0, where="trillion", w=0.11), k
    g, st = Piece(), neckline()
    fill(g, st, make, 0.006, wire=0.045, back=0.10)
    return g, "necklace"


def station(shape, colour):
    g, st = Piece(), neckline()
    c = st.L / 2
    seq = MIX if shape == "mixed" else [shape]
    pts = [c + (i - 3.5) * 1.42 for i in range(8)]
    cut = []
    for i, d in enumerate(pts):
        sh = seq[i % len(seq)]
        s = {"round": 0.135, "oval": 0.16, "emerald": 0.155, "pear": 0.17, "princess": 0.135, "marquise": 0.20}[sh]
        u = bezel(sh, s, colour or "diamond", 0 if sh in ("round", "princess") else (90 if i % 2 else -90), 0.20)
        st.put(g, u, d)
        cut.append((d + u.box[0], d + u.box[1]))
    _links(g, st, cut)
    return g, "necklace"


def _links(g, st, cut, link=0.062):
    """Chain between settings, with a jump ring at every end."""
    prev = 0.02
    for a, b in cut + [(st.L - 0.02, None)]:
        B.cable_chain(g, st.sub(prev + 0.045, a - 0.045, 0.03, 0.02), link, link * 0.19)
        for d in (prev + 0.02, a - 0.02):
            if 0.1 < d < st.L - 0.1:
                p, R = st.at(d)
                torus(g, p - R[:, 2] * 0.03, 0.036, 0.012, R[:, 2], up=R[:, 1], m=6, n=20)
        prev = b


def station_centre(shape, colour):
    g, st = Piece(), vee()
    c = st.L / 2
    s = {"emerald": 0.36, "pear": 0.42, "oval": 0.38, "round": 0.33}[shape]
    u = bezel(shape, s, colour or "diamond", 90, 0.13, n=300, depth=0.7)
    st.put(g, u, c)
    cut = [(c + u.box[0], c + u.box[1])]
    v = bezel("round", 0.085, "diamond", 0, 0.24)
    for j in (1, 2, 3):
        for sg in (-1, 1):
            d = c + sg * (0.55 + j * 1.45)
            st.put(g, v, d)
            cut.append((d + v.box[0], d + v.box[1]))
    _links(g, st, sorted(cut))
    return g, "necklace"


def bead_drops(shape, colour):
    g, st = Piece(), neckline()
    B.bead_chain(g, st.sub(0.02, st.L - 0.02), 0.046, gap=0.10)
    c = st.L / 2
    seq = [("pear", 0.20), ("round", 0.155), ("oval", 0.18), ("round", 0.155), ("oval", 0.18)]
    for i, d in enumerate((0, 1, -1, 2, -2)):
        sh, s = [("pear", 0.215), ("oval", 0.185), ("oval", 0.185), ("round", 0.155), ("round", 0.155)][i]
        st.hang(g, bezel(sh, s, colour or "diamond", 0, 0.17), c + d * 1.18, 0.10)
    return g, "necklace"


def shape_drops(shape, colour):
    g, st = Piece(), neckline(b=4.55)
    B.cable_chain(g, st.sub(0.02, st.L - 0.02, 0.02, 0.02), 0.062, 0.012)
    c = st.L / 2
    seq = [("heart", 0.25), ("oval", 0.27), ("emerald", 0.25), ("round", 0.225), ("pear", 0.28)]
    for i, (sh, s) in enumerate(seq):
        for sg in ((0,) if i == 0 else (-1, 1)):
            st.hang(g, bezel(sh, s, colour or "diamond", 0, 0.14, n=200), c + sg * i * 1.06, 0.07, grav=0.35)
    return g, "necklace"


def star_beads(shape, colour):
    """Claw-set rounds that swell and fade between polished beads."""
    g, st = Piece(), neckline()
    bead = Piece()
    bead.ball((0, 0, 0), 0.056, k=10)
    b = U(bead, (-0.056, 0.056, -0.056, 0.056))

    def make(i):
        if i % 2:
            return b, 1.0
        j = i // 2
        k = max(0.42, 1.0 - 0.13 * (j % 8 if j % 8 < 5 else 8 - j % 8))
        return claw("round", 0.185, "diamond", 45, w=0.14, rails=(0.4,)), k
    fill(g, st, make, 0.004, wire=0.020, back=0.02)
    return g, "necklace"


def half(shape, s, spin, reach, kind="cable", set_="bezel", wall=0.15, grad=None, gap=0.02, colour=None, mat="metal", w=0.11):
    g, st = Piece(), neckline()

    def make(i):
        k = grad(i) if grad else 1.0
        sh, q, sp = shape(i) if callable(shape) else (shape, s, spin)
        c = colour or "diamond"
        return (bezel(sh, q, c, sp, wall, mat) if set_ == "bezel" else claw(sh, q, c, sp, w=w)), k
    e = fill(g, st, make, gap, reach, wire=0.030, back=0.07)
    ends(g, st, e, kind)
    return g, "necklace"


def _mixed(i):
    q = ["round", "heart", "oval", "emerald", "pear", "marquise", "cushion"][i % 7]
    s = {"round": 0.175, "heart": 0.18, "oval": 0.20, "emerald": 0.185, "pear": 0.205, "marquise": 0.235, "cushion": 0.175}[q]
    return q, s, {"marquise": 24, "pear": -20, "oval": 14}.get(q, 0)


def half_mixed(shape, colour):
    return half(_mixed, 0, 0, 3.55, colour=colour, gap=0.015)


def half_marquise(shape, colour):
    return half("marquise", 0.30, 90, 3.7, "leaf", grad=lambda i: max(0.62, 1 - 0.055 * i), gap=0.035)


def half_pear(shape, colour):
    return half("pear", 0.285, 90, 3.6, grad=lambda i: max(0.66, 1 - 0.05 * i), gap=0.02)


def half_asscher(shape, colour):
    return half("asscher", 0.175, 0, 3.75, wall=0.17, gap=0.02)


def half_riviera(shape, colour):
    return half("round", 0.235, 0, 3.9, wall=0.13, grad=lambda i: 0.56 + 0.44 * math.exp(-(i / 6.5) ** 1.5), gap=0.01)


def half_emerald(shape, colour):
    return half("emerald", 0.23, 0, 3.75, set_="claw", gap=0.004, w=0.10)


def half_tennis(shape, colour):
    return half("round", 0.118, 45, 3.8, set_="claw", gap=0.006, w=0.14)


def half_centre(shape, colour):
    g, st = Piece(), neckline(b=4.4 if shape == "pear" else 4.75)
    big = {"emerald": 0.34, "pear": 0.36, "oval": 0.36, "cushion": 0.32}[shape]
    drop = shape == "pear"

    def make(i):
        if i == 0 and not drop:
            return bezel(shape, big, colour or "diamond", 90, 0.13, n=300, depth=0.7), 1.0
        return bezel("round", 0.125, "diamond", 0, 0.18), 1.0
    e = fill(g, st, make, 0.012, 3.75, wire=0.030, back=0.06)
    if drop:
        c = st.L / 2
        st.hang(g, bezel(shape, big, colour or "diamond", 0, 0.13, n=300, depth=0.7), c, 0.16, ring=False, lift=0.02)
    ends(g, st, e)
    return g, "necklace"


def hanging(shape, s, n, step, link="bezel", chain="cable", set_="bezel", spin=0.0, where=None, drop=0.085, grav=0.12, colour=None, wall=0.15):
    """A row of drops, each under a small link."""
    g, st = Piece(), neckline(b=4.6)
    c = st.L / 2
    for i in range(n):
        for sg in ((1,) if i == 0 else (-1, 1)):
            d = c + sg * i * step
            sh, q = shape(i) if callable(shape) else (shape, s)
            u = bezel(sh, q, colour or "diamond", spin, wall) if set_ == "bezel" else claw(sh, q, colour or "diamond", spin, where=where, w=0.13)
            st.hang(g, u, d, drop, grav=grav, ring=link == "ring")
            if link == "bezel":
                st.put(g, bezel("round", 0.050, "diamond", 0, 0.30, n=60), d)
            elif link == "ball":
                g.ball(st.at(d)[0], 0.050)
            elif link == "round":
                st.put(g, bezel("round", 0.105, "diamond", 0, 0.19), d)
    r = (n - 1) * step
    if chain == "bead":
        B.bead_chain(g, st.sub(0.02, st.L - 0.02), 0.046, gap=0.10)
    else:
        g.sweep(st.sub(c - r, c + r, 0.02), 0.020, m=8)
        ends(g, st, (c - r - 0.04, c + r + 0.04))
    return g, "necklace"


def half_drops(shape, colour):
    return hanging(shape, 0.205 if shape == "oval" else 0.215, 13, 0.345, colour=colour)


def half_claw_drops(shape, colour):
    return hanging("round", 0.115, 17, 0.27, "ball", set_="claw", where="trillion", drop=0.07)


def bead_rounds(shape, colour):
    return hanging("round", 0.125, 15, 0.31, "ring", "bead", "claw", 45, drop=0.10)


def bead_fringe(shape, colour):
    seq = ["emerald", "round", "pear", "oval", "marquise", "round"]
    size = {"emerald": 0.155, "round": 0.130, "pear": 0.165, "oval": 0.155, "marquise": 0.185}
    return hanging(lambda i: (seq[i % 6], size[seq[i % 6]]), 0, 12, 0.40, "ring", "bead", drop=0.10)


def fringe(shape, colour):
    g, st = Piece(), neckline(b=4.45)
    c, step = st.L / 2, 0.292
    for i in range(16):
        for sg in ((1,) if i == 0 else (-1, 1)):
            d = c + sg * i * step
            st.put(g, claw("round", 0.112, "diamond", 45, w=0.15), d)
            k = 0.30 - 0.0065 * i
            u = bezel("baguette", round(k, 3), colour or "diamond", 0, 0.10, n=100)
            st.hang(g, u, d, 0.145, grav=0.0, ring=False)
    r = 15 * step
    g.sweep(st.sub(c - r, c + r, 0.06), 0.030, m=8)
    ends(g, st, (c - r - 0.12, c + r + 0.12), "bead")
    return g, "necklace"


def noir(shape, colour):
    """Diamonds in blackened rims on a gold chain."""
    if shape == "marquise":
        seq = lambda i: (("marquise", 0.29, 90) if i % 2 == 0 else ("pear", 0.215, 90))
    else:
        seq = lambda i: ("round", 0.205 if i % 3 == 0 else (0.16 if i % 3 == 1 else 0.13), 0)
    g, st = Piece(), neckline()
    link = Piece()
    torus(link, (0, 0, 0), 0.040, 0.014, (0, 0, 1), up=(0, 1, 0), m=6, n=20)
    lk = U(link, (-0.045, 0.045, -0.05, 0.05))

    def make(i):
        if i % 2:
            return lk, 1.0
        sh, s, sp = seq(i // 2)
        return bezel(sh, s, colour or "diamond", sp, 0.26, "blackmetal", 0.45), 1.0
    e = fill(g, st, make, -0.012, 3.6)
    ends(g, st, e)
    return g, "necklace"


def tennis_mixed(shape, colour):
    g, st = Piece(), neckline()
    size = {"round": 0.145, "oval": 0.17, "emerald": 0.155, "pear": 0.175, "princess": 0.145, "marquise": 0.20}
    turn = {"oval": 90, "emerald": 0, "pear": 90, "round": 45, "princess": 0, "marquise": 90}

    def make(i):
        sh = MIX[(i + 3) % 6]
        return claw(sh, size[sh], colour or "diamond", turn[sh], w=0.12), 1.0
    fill(g, st, make, 0.055, wire=0.034, back=0.07)
    return g, "necklace"


def laurel(shape, colour):
    g, st = Piece(), neckline()
    c = st.L / 2
    u = {sg: claw("marquise", 0.215, colour or "diamond", sg * 32, where="marquise2", w=0.12, rails=(0.4,)) for sg in (-1, 1)}
    step = 0.172
    n = int((st.L / 2 - 0.1) / step)
    for i in range(-n, n + 1):
        sg = 1 if i % 2 else -1
        p, R = st.at(c + i * step)
        g.place(u[sg].g, R, p + R[:, 1] * 0.09 * sg)
    g.sweep(st.sub(0.05, st.L - 0.05, 0.10), 0.040, m=8)
    return g, "necklace"


def tennis_bezel(shape, colour):
    s = {"round": 0.142, "asscher": 0.150, "emerald": 0.16}[shape]
    g, st, e = tennis_line(shape, s, colour, 0, 0.016, set_="bezel", wall=0.18)
    return g, "necklace"


def double_row(shape, colour):
    g, st = Piece(), neckline()
    c = st.L / 2
    step = 0.285
    n = int((st.L / 2 - 0.1) / step)
    for i in range(-n, n + 1):
        for off, sh, s, dx in ((0.145, "round", 0.128, 0.0), (-0.135, "round", 0.128, 0.5)):
            p, R = st.at(c + (i + dx) * step)
            g.place(claw(sh, s, "diamond", 45, w=0.14).g, R, p + R[:, 1] * off)
    g.sweep(st.sub(0.05, st.L - 0.05, 0.09), 0.050, m=8)
    return g, "necklace"


def paperclip(shape, colour):
    g, st = Piece(), neckline()
    link = Piece()
    a = np.linspace(0, 2 * math.pi, 48, endpoint=False)
    ca, sa = np.cos(a), np.sin(a)
    P = np.c_[0.165 * np.sign(ca) * np.abs(ca) ** 0.55, 0.095 * np.sign(sa) * np.abs(sa) ** 0.7, np.zeros(48)]
    link.sweep(P, 0.024, closed=True, m=10)
    lk = U(link, (-0.185, 0.185, -0.1, 0.1))

    def make(i):
        if i % 2:
            return lk, 1.0
        return bezel("emerald", 0.225, colour or "diamond", 90, 0.15, n=180), 1.0
    fill(g, st, make, -0.035)
    return g, "necklace"


def marquise_drop(shape, colour):
    g, st = Piece(), vee(low=-1.75, soft=1.6)
    bead = Piece()
    bead.ball((0, 0, 0), 0.050, k=10)
    b = U(bead, (-0.05, 0.05, -0.05, 0.05))

    def make(i):
        if i == 0 or i % 2 == 0:
            return b, 1.0
        return bezel("marquise", 0.185, "diamond", 90, 0.15), 1.0
    fill(g, st, make, 0.002, wire=0.02, back=0.02)
    st.hang(g, claw("marquise", 0.46, colour or "diamond", 0, w=0.075, rails=(0.4, 0.8), fine=True), st.L / 2, 0.10, grav=1.0, lift=0.04)
    return g, "necklace"


# -------------------------------------------------------------- bracelets
def loop(a=3.30, b=2.90, tilt=27, n=1600, gap=0.0):
    """A bracelet standing on the table; the middle of the strand is the front."""
    t = np.radians(np.linspace(90 + gap, 450 - gap, n, endpoint=bool(gap)))
    P = np.c_[a * np.cos(t), b * np.sin(t), np.zeros(n)]
    e = math.radians(tilt)
    o = unit(np.c_[np.cos(t) / a, np.sin(t) / b, np.zeros(n)])
    N = o * math.cos(e) + np.array([0, 0, math.sin(e)])
    return Strand(P, N, closed=not gap)


def around(g, st, make, n=None, gap=0.012, wire=0.05, back=0.10, clasp=True):
    """Fills the whole loop with whole units, sharing out what is left over."""
    us = []
    tot, i = 0.0, 0
    lim = st.L - (0.42 if clasp else 0.0)
    while True:
        u, k = make(i)
        w = (u.box[1] - u.box[0]) * k + gap
        if tot + w > lim:
            break
        us.append((u, k, w))
        tot += w
        i += 1
    extra = (lim - tot) / max(1, len(us))
    # start behind, so the middle unit faces the camera
    d = 0.21 if clasp else 0.0
    for u, k, w in us:
        w += extra
        st.put(g, u, d + w / 2 - (u.box[0] + u.box[1]) / 2 * k, k)
        d += w
    if wire:
        P = st.sub(0, st.L, back)[:-1]
        g.sweep(P, wire, closed=True, m=8)
    if clasp:
        p, R = st.at(0.0)
        c = Piece()
        c.sweep([(-0.20, 0, 0), (0.20, 0, 0)], 0.115, squash=(0.9, 1.1), power=0.4, m=20, normals=[(0, 0, 1.0)] * 2)
        g.place(c, R, p - R[:, 2] * 0.06)
    return us


def bracelet_line(shape, s, spin=0.0, set_="claw", colour=None, alt=None, gap=0.012, w=0.12, wall=0.15, where=None):
    g, st = Piece(), loop()

    def make(i):
        c = colour or "diamond"
        if alt and i % 2:
            c = alt
        return (claw(shape, s, c, spin, where=where, w=w) if set_ == "claw" else bezel(shape, s, c, spin, wall, n=150)), 1.0
    around(g, st, make, gap=gap, wire=s * 0.30, back=s * 0.52)
    return g, "bracelet"


def tennis(shape, colour, other=False):
    """A line of matched stones; with other, every second one is a diamond."""
    if shape == "mixed":
        g, st = Piece(), loop()
        size = {"round": 0.185, "oval": 0.215, "emerald": 0.20, "pear": 0.22, "princess": 0.185, "marquise": 0.25}
        turn = {"oval": 90, "emerald": 0, "pear": 90, "round": 45, "princess": 0, "marquise": 90}
        around(g, st, lambda i: (claw(MIX[i % 6], size[MIX[i % 6]], "diamond", turn[MIX[i % 6]], w=0.11), 1.0), gap=0.03, wire=0.055, back=0.11)
        return g, "bracelet"
    s = {"round": 0.192, "emerald": 0.225, "pear": 0.255, "oval": 0.235, "princess": 0.180, "baguette": 0.27}[shape]
    spin = {"round": 45, "pear": 90}.get(shape, 0)
    return bracelet_line(shape, s, spin, colour=colour, alt="diamond" if other and colour else None)


def tennis_ew(shape, colour):
    return bracelet_line(shape, 0.235, 90, colour=colour, gap=0.02)


def tennis_channel(shape, colour):
    g, st = Piece(), loop()
    u = Piece()
    s = 0.155
    u.stone("round", (0, 0, 0.0), s, (0, 0, 1), 0, colour or "diamond", (0, 1, 0))
    around(g, st, lambda i: (U(u, (-s, s, -s, s)), 1.0), gap=0.008, wire=0.05, back=0.12)
    for sg in (-1, 1):
        P, N = st.P[:-1], unit(st.N[:-1])
        T = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0))
        Y = np.cross(N, T)
        q = P + Y * sg * (s + 0.030) - N * 0.06
        g.sweep(q, 0.052, closed=True, squash=(1.9, 0.72), power=0.5, m=16, normals=N)
    return g, "bracelet"


def bezel_line(shape, colour):
    if shape == "mixed":
        seq = ["heart", "oval", "emerald", "pear", "marquise", "round", "cushion"]
        size = {"heart": 0.245, "oval": 0.265, "emerald": 0.25, "pear": 0.27, "marquise": 0.31, "round": 0.23, "cushion": 0.225}
        g, st = Piece(), loop()
        around(g, st, lambda i: (bezel(seq[i % 7], size[seq[i % 7]], colour or "diamond", {"marquise": 18, "pear": -14}.get(seq[i % 7], 0), 0.15, n=170), 1.0), gap=0.03, wire=0.045, back=0.12)
        return g, "bracelet"
    s = {"heart": 0.24, "oval": 0.25, "marquise": 0.29, "round": 0.215, "asscher": 0.22, "cushion": 0.22, "pear": 0.265}[shape]
    spin = {"marquise": 90, "pear": -28, "heart": 0}.get(shape, 0)
    return bracelet_line(shape, s, spin, "bezel", colour, gap=0.03)


def bar_link(shape, colour):
    return bracelet_line("baguette", 0.30, 90, "bezel", colour, gap=0.05, wall=0.13)


def cup_link(shape, colour):
    g, st = Piece(), loop()
    link = Piece()
    link.sweep([(-0.07, 0, -0.05), (0.07, 0, -0.05)], 0.055, squash=(0.7, 1.2), power=0.5, m=16, normals=[(0, 0, 1.0)] * 2)
    lk = U(link, (-0.045, 0.045, -0.05, 0.05))
    around(g, st, lambda i: ((bezel("round", 0.215, colour or "diamond", 0, 0.13, n=150), 1.0) if i % 2 == 0 else (lk, 1.0)), gap=0.0, wire=0.0)
    return g, "bracelet"


def gem_line(shape, colour):
    """Rounds in a row with a coloured oval every fifth stone."""
    c = colour or "sapphire"
    g, st = Piece(), loop()
    a, b = claw("oval", 0.20, c, 90, w=0.12), claw("round", 0.128, "diamond", 45, w=0.14)
    around(g, st, lambda i: (a if i % 6 == 0 else b, 1.0), gap=0.012, wire=0.045, back=0.08)
    return g, "bracelet"


def _pairs(s=0.108):
    p = Piece()
    for y in (-1, 1):
        for x in (-1, 1):
            q = claw("round", s, "diamond", 45, w=0.16)
            p.place(q.g, None, (x * s * 1.06, y * s * 1.06, 0))
    return U(p, (-s * 2.1, s * 2.1, -s * 2.1, s * 2.1))


def gem_duet(shape, colour):
    c = colour or "sapphire"
    g, st = Piece(), loop()
    a, b = claw("oval", 0.275, c, 90, w=0.10), _pairs()
    around(g, st, lambda i: (a if i % 2 == 0 else b, 1.0), gap=0.03, wire=0.055, back=0.12)
    return g, "bracelet"


def gem_alternate(shape, colour):
    return bracelet_line("round", 0.185, 45, "claw", colour or "ruby", "diamond", gap=0.03)


def gem_eye(shape, colour):
    c = colour or "sapphire"
    g, st = Piece(), loop()
    p = Piece()
    L = Local(p, (0, 0, 0), (0, 0, 1), 90, (0, 1, 0))
    L.claws("oval", 0.185, stone=c, claw=0.12, rails=(0.4,), fine=False)
    P, N, _ = B.offset_outline("marquise", 0.40, 0.0, 200, sx=1.18)
    p.sweep(L.w(np.c_[P, np.full(200, -0.03)]), 0.040, closed=True, m=10)
    eye = U(p, (-0.43, 0.43, -0.26, 0.26))
    b = bezel("round", 0.115, "diamond", 0, 0.22)
    around(g, st, lambda i: (eye if i % 4 == 0 else b, 1.0), gap=0.02, wire=0.035, back=0.09)
    return g, "bracelet"


def gem_halo_link(shape, colour):
    c = colour or "ruby"
    g, st = Piece(), loop()
    a, b = haloed("emerald", 0.205, c, 90, 0.042), claw("round", 0.150, "diamond", 45, w=0.13)
    around(g, st, lambda i: (a if i % 2 == 0 else b, 1.0), gap=0.03, wire=0.05, back=0.11)
    return g, "bracelet"


def heart_row(shape, colour):
    g, st = Piece(), loop()
    c = st.L / 2
    n, u = 11, bezel("heart", 0.235, colour or "diamond", 0, 0.15, n=170)
    w = u.box[1] - u.box[0] + 0.03
    for i in range(n):
        st.put(g, u, c + (i - (n - 1) / 2) * w, spin=0 if i % 2 == 0 else 180)
    r = n * w / 2
    g.sweep(st.sub(c - r + 0.2, c + r - 0.2, 0.12), 0.040, m=8)
    chain_round(g, st, [(c - r, c + r)])
    return g, "bracelet"


def heart_halo_row(shape, colour):
    g, st = Piece(), loop()
    c = st.L / 2
    n, u = 9, haloed("heart", 0.195, colour or "diamond", 0, 0.038)
    w = u.box[1] - u.box[0] + 0.03
    for i in range(n):
        st.put(g, u, c + (i - (n - 1) / 2) * w, spin=0 if i % 2 == 0 else 180)
    r = n * w / 2
    g.sweep(st.sub(c - r + 0.2, c + r - 0.2, 0.12), 0.040, m=8)
    chain_round(g, st, [(c - r, c + r)])
    return g, "bracelet"


def chain_round(g, st, cut, link=0.098):
    prev = 0.0
    for a, b in cut + [(st.L, None)]:
        B.cable_chain(g, st.sub(prev + 0.05, a - 0.05, 0.02, 0.02), link, link * 0.19)
        for d in (prev + 0.02, a - 0.02):
            if 0.1 < d < st.L - 0.1:
                p, R = st.at(d)
                torus(g, p - R[:, 2] * 0.03, 0.055, 0.018, R[:, 2], up=R[:, 1], m=6, n=20)
        prev = b


def chain_solitaire(shape, colour):
    g, st = Piece(), loop()
    c = st.L / 2
    s = {"marquise": 0.50, "emerald": 0.42, "oval": 0.43, "round": 0.38, "pear": 0.47}[shape]
    u = bezel(shape, s, colour or "diamond", 0 if shape == "round" else 90, 0.13, n=320, depth=0.7)
    st.put(g, u, c)
    chain_round(g, st, [(c + u.box[0], c + u.box[1])])
    return g, "bracelet"


def chain_station(shape, colour):
    g, st = Piece(), loop()
    s = {"marquise": 0.29, "emerald": 0.245, "oval": 0.25, "round": 0.215}[shape]
    u = bezel(shape, s, colour or "diamond", 0 if shape == "round" else 90, 0.17, n=200, depth=0.7)
    cut = []
    for i in range(5):
        d = st.L * (i + 0.5) / 5
        st.put(g, u, d)
        cut.append((d + u.box[0], d + u.box[1]))
    chain_round(g, st, cut)
    return g, "bracelet"


def _bangle(g, st, w=0.22, t=0.12, d0=None, d1=None, dome=0.4):
    """A rigid band along the strand."""
    n = 420
    closed = d0 is None
    d = np.linspace(0, st.L, n, endpoint=False) if closed else np.linspace(d0, d1, n)
    P, N = st._i(st.P, d), unit(st._i(st.N, d))
    T = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else unit(np.gradient(P, axis=0))
    Y = np.cross(N, T)
    prof = B.band_profile(w, t, dome, 24)
    g.profile_loop(P - N * t, Y, N, prof, "metal", closed)


def bangle(shape, colour):
    """A flexible bangle: claw-set across the front, polished behind."""
    g, st = Piece(), loop(tilt=17)
    _bangle(g, st, 0.20, 0.11)
    c = st.L / 2
    u = claw("round", 0.158, colour or "diamond", 45, w=0.14)
    n = 27
    for i in range(n):
        st.put(g, u, c + (i - (n - 1) / 2) * 0.335, lift=0.055)
    return g, "bracelet"


def bangle_claw(shape, colour):
    g, st = Piece(), loop(tilt=17)
    _bangle(g, st, 0.15, 0.13, dome=0.6)
    c = st.L / 2
    u = claw("round", 0.225, colour or "diamond", 45, w=0.115, rails=(0.4,))
    n = 19
    for i in range(n):
        st.put(g, u, c + (i - (n - 1) / 2) * 0.475, lift=0.10)
    return g, "bracelet"


def bangle_bar(shape, colour):
    g, st = Piece(), loop(tilt=17)
    _bangle(g, st, 0.24, 0.13, dome=0.12)
    c = st.L / 2
    r, d = 0.082, -4.15
    j = 0
    while d < 4.15:
        for i in range(5):
            p, R = st.at(c + d + r)
            g.stone("round", p + R[:, 2] * 0.012, r, R[:, 2], 0, colour or "diamond", R[:, 1])
            for sg in (-1, 1):
                for q in (-1, 1):
                    g.ball(p + R[:, 0] * q * r * 0.98 + R[:, 1] * sg * r * 0.86 + R[:, 2] * 0.02, 0.020, k=6)
            d += r * 2.12
        # a polished bar between the groups
        p, R = st.at(c + d + 0.06)
        g.sweep([p - R[:, 1] * 0.115 + R[:, 2] * 0.015, p + R[:, 1] * 0.115 + R[:, 2] * 0.015], 0.036, m=12)
        d += 0.125
        j += 1
    return g, "bracelet"


def _beaded(g, st, d0, d1, r=0.092):
    n = int((d1 - d0) / (r * 1.86))
    for i in range(n):
        g.ball(st.at(d0 + (i + 0.5) * (d1 - d0) / n)[0], r, k=10)


def bead_cuff(shape, colour):
    g, st = Piece(), loop(gap=0.0001)
    c = st.L / 2
    # opens at the front: stones on both tips
    _beaded(g, st, 0.0, c - 1.95)
    _beaded(g, st, c + 1.95, st.L)
    u = claw("round", 0.18, colour or "diamond", 45, w=0.13)
    for sg in (-1, 1):
        for i in range(4):
            st.put(g, claw("round", 0.18, colour or "diamond", 45, w=0.13), c + sg * (0.42 + i * 0.40), 1.12 - 0.07 * i, lift=0.03)
        g.sweep(st.sub(c + sg * 0.30, c + sg * 1.98, 0.10), 0.062, m=10)
    return g, "bracelet"


def loop_cuff(shape, colour):
    """Pavé loops that grow towards the opening."""
    g, st = Piece(), loop(gap=0.0001)
    c = st.L / 2
    P = st.sub(0, c - 3.4, 0.0)
    for a, b in ((0.0, c - 3.30), (c + 3.30, st.L)):
        q = st.sub(a, b, 0.0)
        for ph in (0, math.pi):
            s = np.linspace(0, abs(b - a), len(q))
            N = unit(st._i(st.N, np.linspace(a, b, len(q))))
            T = unit(np.gradient(q, axis=0))
            Y = np.cross(N, T)
            w = s * 9.0 + ph
            g.sweep(q + Y * (0.055 * np.sin(w))[:, None] + N * (0.055 * np.cos(w))[:, None], 0.058, m=10)
    for sg in (-1, 1):
        d = 0.30
        for i in range(6):
            r = 0.36 - 0.042 * i
            h = r * 0.60
            p, R = st.at(c + sg * (d + r))
            a = np.linspace(0, 2 * math.pi, 100, endpoint=False)
            C = np.c_[r * np.cos(a), h * np.sin(a), np.zeros(100)] @ R.T + p
            g.sweep(C, 0.046, closed=True, m=10)
            per = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([C, C[:1]]), axis=0), axis=1))])
            m = int(per[-1] / 0.098)
            for j in range(m):
                t = np.interp((j + 0.5) * per[-1] / m, per, np.linspace(0, 2 * math.pi, 101))
                e = np.array([r * math.cos(t), h * math.sin(t), 0.044]) @ R.T + p
                g.stone("round", e, 0.045, R[:, 2], 0, colour or "diamond", R[:, 1])
            d += 2 * r - 0.03
    return g, "bracelet"


def clover_cuff(shape, colour):
    g, st = Piece(), loop(gap=0.0001)
    c = st.L / 2
    _beaded(g, st, 0.0, c - 1.52)
    _beaded(g, st, c + 1.52, st.L)
    for sg in (-1, 1):
        p, R = st.at(c + sg * 0.72)
        for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            u = bezel("round", 0.185, colour or "diamond", 0, 0.16, n=150)
            g.place(u.g, R, p + R[:, 0] * x * 0.265 + R[:, 1] * y * 0.265)
        g.ball(p + R[:, 2] * 0.0, 0.075)
        d = c + sg * 1.34
        st.put(g, bezel("round", 0.115, colour or "diamond", 0, 0.2), d)
        g.sweep(st.sub(c + sg * 0.9, c + sg * 1.55, 0.05), 0.05, m=10)
    return g, "bracelet"


HANG = {
    # earrings
    "studs": studs, "martini-studs": martini, "bezel-studs": bezel_studs, "halo-studs": halo_studs, "cluster-studs": cluster_studs,
    "illusion": illusion, "heart-halo-studs": lambda s, c: open_halo("heart", c),
    "heart-double-halo": lambda s, c: halo_studs("heart", c), "open-halo-studs": open_halo, "double-heart": double_heart,
    "duo-studs": duo_studs, "duo-studs-colour": lambda s, c: duo_studs("pear", c), "trio-studs": trio_studs,
    "hoop-inout": lambda s, c: hoops(0.92, 0.088, True), "hoop-inout-grand": lambda s, c: hoops(1.25, 0.082, True),
    "hoop-inout-colour": lambda s, c: hoops(0.92, 0.088, True, c), "hoop-out": lambda s, c: hoops(0.66, 0.098, True, inside=False, w=0.20),
    "three-stone-huggie": lambda s, c: huggie_row("round", 0.205, c, "claw", 3, 0.56),
    "bezel-huggies": lambda s, c: huggie_row("oval", 0.225, c, "bezel", 3, 0.60),
    "pear-huggies": pear_huggies, "pear-rim-drops": pear_rim, "huggie-drops": huggie_drops,
    "duo-bezel-drops": cushion_drops, "bar-drops": bar_drops, "leverback": leverback,
    "leverback-bezel": lambda s, c: leverback(s, c, "bezel"), "pave-hook-drops": pave_hook, "drop": drops, "drop-colour": drops_colour,
    # pendants
    "pendant-solitaire": pendant, "pendant-halo": pendant_halo, "cross": cross, "heart-outline": open_heart,
    "open-heart-mixed": lambda s, c: open_heart("mixed", c), "circle-colour": circle, "bezel-pendant": bezel_pendant,
    "bead-heart": bead_heart, "duo-heart-pendant": duo_hearts, "five-shape-bar": shape_bar, "half-bezel-pendant": half_bezel_pendant,
    "loop-pendant": loop_pendant, "halo-heart-pendant": halo_heart_pendant,
    # necklaces
    "tennis-necklace": tennis_necklace, "graduated": graduated, "station": station, "station-mixed": lambda s, c: station("mixed", c),
    "station-centre": station_centre, "bead-drops": bead_drops, "shape-drops": shape_drops, "star-beads": star_beads,
    "half-mixed": half_mixed, "half-drops": half_drops, "half-centre": half_centre, "fringe": fringe, "bead-fringe": bead_fringe,
    "half-tennis": half_tennis, "bead-rounds": bead_rounds, "noir-necklace": noir, "half-claw-drops": half_claw_drops,
    "half-marquise": half_marquise, "half-emerald": half_emerald, "half-pear": half_pear, "half-asscher": half_asscher,
    "half-riviera": half_riviera, "tennis-martini": martini_necklace, "tennis-mixed": tennis_mixed, "laurel": laurel,
    "tennis-bezel": tennis_bezel, "double-row": double_row, "paperclip": paperclip, "marquise-drop": marquise_drop,
    # bracelets
    "tennis": tennis, "tennis-alternate": lambda s, c: tennis(s, c, True), "tennis-ew": tennis_ew, "tennis-channel": tennis_channel, "bezel-line": bezel_line, "bar-link": bar_link,
    "cup-link": cup_link, "gem-line": gem_line, "gem-duet": gem_duet, "gem-alternate": gem_alternate, "gem-eye": gem_eye,
    "gem-halo-link": gem_halo_link, "heart-row": heart_row, "heart-halo-row": heart_halo_row, "chain-solitaire": chain_solitaire,
    "chain-station": chain_station, "bangle": bangle, "bangle-claw": bangle_claw, "bangle-bar": bangle_bar, "bead-cuff": bead_cuff,
    "loop-cuff": loop_cuff, "clover-cuff": clover_cuff,
}
