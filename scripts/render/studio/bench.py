"""The jeweller's bench: metal and stones as geometry.

Units: 1.0 is the inside radius of a ring (8.25 mm), so 0.394 is the radius of
a 1 ct round. Everything of one material is gathered into a single mesh.
"""
import math

import numpy as np

import cuts


def rot(axis, deg):
    a = unit(axis)
    t = math.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K


def unit(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def frame(normal, spin=0.0, up=(0, 1, 0)):
    """Rotation whose z axis is `normal`; local y leans to `up`, turned by spin degrees."""
    z = unit(normal)
    y = np.array(up, float)
    y = y - z * (y @ z)
    if np.linalg.norm(y) < 1e-6:
        y = np.array([0.0, 0, 1]) - z * z[2]
        if np.linalg.norm(y) < 1e-6:
            y = np.array([1.0, 0, 0])
    y = unit(y)
    x = np.cross(y, z)
    a = math.radians(spin)
    x2 = x * math.cos(a) + y * math.sin(a)
    y2 = -x * math.sin(a) + y * math.cos(a)
    return np.stack([x2, y2, z], 1)


def smooth_normals(V, F):
    n = np.zeros_like(V)
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    fn = np.cross(b - a, c - a)
    for k in range(3):
        np.add.at(n, F[:, k], fn)
    return unit(n)


def grid(P, close_u=False, close_v=True):
    """Triangles over an (nu, nv, 3) grid of points."""
    nu, nv, _ = P.shape
    iu = np.arange(nu if close_u else nu - 1)
    iv = np.arange(nv if close_v else nv - 1)
    a, b = np.meshgrid(iu, iv, indexing="ij")
    a2, b2 = (a + 1) % nu, (b + 1) % nv
    i00, i01, i10, i11 = a * nv + b, a * nv + b2, a2 * nv + b, a2 * nv + b2
    F = np.concatenate([np.stack([i00, i10, i11], -1).reshape(-1, 3), np.stack([i00, i11, i01], -1).reshape(-1, 3)])
    return P.reshape(-1, 3), F


def bezier(pts, n=24):
    """A smooth curve through the given points (Catmull-Rom)."""
    p = np.asarray(pts, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(p[-2])
    return np.array(out)


def gemmat(name, size):
    """Coloured stones carry their size, so a small one is as rich as a large one."""
    if name == "diamond" or "@" in name:
        return name
    return "%s@%.2f" % (name, size)


class Piece:
    def __init__(self):
        self.parts = {}

    # ---------------------------------------------------------- raw meshes
    def mesh(self, mat, V, F, N=None, flat=False):
        V = np.asarray(V, float)
        F = np.asarray(F, int)
        a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
        if np.einsum("ij,ij->", a, np.cross(b, c)) < 0:      # turned inside out
            F = F[:, [0, 2, 1]]
            N = None if N is None else N
        if flat:
            N = None
        elif N is None:
            N = smooth_normals(V, F)
        self.parts.setdefault((mat, flat), []).append((V, F, N))

    def merged(self):
        for (mat, flat), items in self.parts.items():
            off, Vs, Fs, Ns = 0, [], [], []
            for V, F, N in items:
                Vs.append(V)
                Fs.append(F + off)
                off += len(V)
                if not flat:
                    Ns.append(N)
            yield mat, np.vstack(Vs), np.vstack(Fs), (None if flat else np.vstack(Ns))

    def place(self, other, R=None, t=(0, 0, 0), k=1.0):
        """Add a copy of another piece, turned by R, scaled and moved."""
        R = np.eye(3) if R is None else np.asarray(R, float)
        t = np.asarray(t, float)
        for (mat, flat), items in other.parts.items():
            for V, F, N in items:
                self.parts.setdefault((mat, flat), []).append(((V * k) @ R.T + t, F, None if N is None else N @ R.T))

    def bounds(self):
        V = np.vstack([v for items in self.parts.values() for v, _, _ in items])
        return V

    def tidy(self, small=0.1, limit=0.13):
        """Takes out the small stones that cut into another one, where two rows
        of pave meet or pass under a larger stone."""
        from scipy.spatial import cKDTree
        found = [(key, i) for key, items in self.parts.items() if key[1] and "metal" not in key[0] for i, it in enumerate(items) if len(it[1]) > 8]
        shapes = [self.parts[k][i][:2] for k, i in found]
        if len(shapes) < 2:
            return self
        mid = np.array([V.mean(0) for V, _ in shapes])
        rad = np.array([np.linalg.norm(V - c, axis=1).max() for (V, _), c in zip(shapes, mid)])
        faces, points = [], []
        for (V, F), c in zip(shapes, mid):
            a, b, d = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
            n = np.cross(b - a, d - a)
            size = np.linalg.norm(n, axis=1)
            n, a = n[size > 1e-12] / size[size > 1e-12, None], a[size > 1e-12]
            h = np.einsum("ij,ij->i", n, a)
            sg = np.where(h - n @ c < 0, -1.0, 1.0)
            faces.append((n * sg[:, None], h * sg))
            points.append(np.vstack([V, V[F].mean(1), (V[F[:, 0]] + V[F[:, 1]]) / 2]))
        near = cKDTree(mid)
        meets = {i: set() for i in range(len(shapes))}
        for i in np.flatnonzero(rad < small):
            for j in near.query_ball_point(mid[i], rad[i] + rad.max()):
                if j == i or np.linalg.norm(mid[i] - mid[j]) > rad[i] + rad[j]:
                    continue
                depth = max((-(points[x] @ faces[y][0].T - faces[y][1]).max(1)).max() for x, y in ((i, j), (j, i)))
                if depth > limit * min(rad[i], rad[j]):
                    meets[i].add(j)
        gone = set()
        while True:
            left = {i: len(m - gone) for i, m in meets.items() if i not in gone}
            i = max(left, key=left.get)
            if not left[i]:
                break
            gone.add(i)
        for key in {found[i][0] for i in gone}:
            out = {found[i][1] for i in gone if found[i][0] == key}
            self.parts[key] = [it for i, it in enumerate(self.parts[key]) if i not in out]
        return self

    # --------------------------------------------------------------- metal
    def sweep(self, path, radius, mat="metal", closed=False, m=14, squash=(1.0, 1.0), normals=None, caps=True, power=1.0):
        """A tube along a path. radius: number or one per point."""
        P = np.asarray(path, float)
        n = len(P)
        r = np.broadcast_to(np.asarray(radius, float), (n,)).copy()
        if closed:
            T = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0))
        else:
            T = unit(np.gradient(P, axis=0))
        if normals is not None:
            U = np.asarray(normals, float)
            U = unit(U - T * np.sum(U * T, 1, keepdims=True))
        else:
            U = np.zeros_like(P)
            u = np.array([0, 0, 1.0]) if abs(T[0][2]) < 0.9 else np.array([1.0, 0, 0])
            for i in range(n):
                u = u - T[i] * (u @ T[i])
                u = unit(u)
                U[i] = u
        W = np.cross(T, U)
        a = np.linspace(0, 2 * math.pi, m, endpoint=False)
        ca, sa = np.cos(a), np.sin(a)
        if power != 1.0:
            ca, sa = np.sign(ca) * np.abs(ca) ** power, np.sign(sa) * np.abs(sa) ** power
        rings = P[:, None] + r[:, None, None] * (squash[0] * ca[None, :, None] * U[:, None] + squash[1] * sa[None, :, None] * W[:, None])
        if not closed and caps:
            # rounded ends
            k = 5
            head, tail = [], []
            for j in range(1, k + 1):
                f = math.cos(j / k * math.pi / 2)
                g = math.sin(j / k * math.pi / 2)
                head.append(P[0] - T[0] * r[0] * g * min(squash) + (rings[0] - P[0]) * max(f, 0.02))
                tail.append(P[-1] + T[-1] * r[-1] * g * min(squash) + (rings[-1] - P[-1]) * max(f, 0.02))
            rings = np.concatenate([np.array(head[::-1]), rings, np.array(tail)])
        V, F = grid(rings, close_u=closed)
        self.mesh(mat, V, F)

    def ball(self, c, r, mat="metal", k=10, scale=(1, 1, 1)):
        th = np.linspace(0.02, math.pi - 0.02, k)
        ph = np.linspace(0, 2 * math.pi, k * 2, endpoint=False)
        T, P = np.meshgrid(th, ph, indexing="ij")
        S = np.stack([np.sin(T) * np.cos(P) * scale[0], np.sin(T) * np.sin(P) * scale[1], np.cos(T) * scale[2]], -1)
        V, F = grid(S)
        self.mesh(mat, V * r + np.asarray(c, float), F, unit(V / np.array(scale)))

    def profile_loop(self, path, N2, B2, profile, mat="metal", closed=True, sharp=None):
        """Sweep a profile (a, b) along a path with per-point axes N2 (a) and B2 (b)."""
        P, A, B = np.asarray(path, float), np.asarray(N2, float), np.asarray(B2, float)
        pr = np.asarray(profile, float)
        if pr.ndim == 2:
            pr = np.broadcast_to(pr, (len(P),) + pr.shape)
        rings = P[:, None] + pr[..., 0:1] * A[:, None] + pr[..., 1:2] * B[:, None]
        if not closed:
            # close the ends by drawing the section in to a point
            ends = []
            for i in (0, len(P) - 1):
                c = rings[i].mean(0)
                ends.append((c + (rings[i] - c) * 0.985, c + (rings[i] - c) * 0.01))
            rings = np.concatenate([[ends[0][1], ends[0][0]], rings, [ends[1][0], ends[1][1]]])
        V, F = grid(rings, close_u=closed)
        self.mesh(mat, V, F)

    # -------------------------------------------------------------- stones
    def stone(self, shape, pos, size, normal=(0, 0, 1), spin=0.0, mat="diamond", up=(0, 1, 0), sx=1.0, light=False):
        V, F = cuts.cut(shape)
        R = frame(normal, spin, up)
        S = np.array([size * sx, size, size])
        self.mesh(gemmat(mat, size), (V * S) @ R.T + np.asarray(pos, float), F, flat=True)


# ------------------------------------------------------------- outlines
def outline(shape, size, n=360, sx=1.0):
    """Girdle points and outward normals, corners rounded for metalwork."""
    P = cuts.outline(shape, n) * np.array([size * sx, size])
    T = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0))
    N = np.stack([T[:, 1], -T[:, 0]], 1)
    return P, N


def offset_outline(shape, size, d, n=360, sx=1.0):
    """The girdle line moved outwards by d, with round corners."""
    from shapely.geometry import Polygon
    p = Polygon(cuts.outline(shape, 720) * np.array([size * sx, size])).buffer(d, quad_segs=24)
    q = np.array(p.exterior.coords)[:-1]
    if np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]) < 0:
        q = q[::-1]
    # start at angle 0, even spacing
    k = int(np.argmin(np.abs(np.arctan2(q[:, 1], q[:, 0]))))
    q = np.roll(q, -k, 0)
    c = np.vstack([q, q[:1]])
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
    t = np.linspace(0, s[-1], n, endpoint=False)
    P = np.c_[np.interp(t, s, c[:, 0]), np.interp(t, s, c[:, 1])]
    T = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0))
    return P, np.stack([T[:, 1], -T[:, 0]], 1), s[-1]


DEPTH = {s: -cuts.cut(s)[0][:, 2].min() for s in cuts.SHAPES}
CROWN = {s: cuts.cut(s)[0][:, 2].max() for s in cuts.SHAPES}

# Where claws go, as directions from the centre (degrees; 90 is the point / long end).
CLAWS = {
    "round": [45, 135, 225, 315], "round6": [0, 60, 120, 180, 240, 300],
    "oval": [52, 128, 232, 308], "oval6": [52, 128, 180, 232, 308, 0],
    "cushion": [48, 132, 228, 312], "radiant": [53, 127, 233, 307], "emerald": [55, 125, 235, 305],
    "asscher": [45, 135, 225, 315], "princess": [45, 135, 225, 315],
    "pear": [90, 205, 335, 270], "pear5": [90, 158, 22, 232, 308], "marquise": [90, 270, 158, 22, 202, 338],
    "marquise2": [90, 270], "marquise4": [90, 270, 180, 0], "heart": [270, 45, 135], "heart5": [270, 38, 142, 200, 340],
    "trillion": [90, 210, 330], "baguette": [66, 114, 246, 294], "trapezoid": [38, 142, 212, 328],
}
POINTED = {("pear", 90), ("marquise", 90), ("marquise", 270), ("heart", 270), ("trillion", 90), ("trillion", 210), ("trillion", 330),
           ("princess", 45), ("princess", 135), ("princess", 225), ("princess", 315)}


def edge_at(shape, deg):
    """The girdle point seen from the centre in a direction, with its outward normal."""
    P = cuts.outline(shape, 720)
    a = np.degrees(np.arctan2(P[:, 1], P[:, 0])) % 360
    i = int(np.argmin(np.abs((a - deg + 180) % 360 - 180)))
    if (shape, deg) in POINTED:
        d = np.array([math.cos(math.radians(deg)), math.sin(math.radians(deg))])
        j = int(np.argmax(P @ d))
        return P[j], d
    t = P[(i + 4) % 720] - P[(i - 4) % 720]
    t /= np.linalg.norm(t)
    n = np.array([t[1], -t[0]])
    if shape in ("emerald", "radiant", "asscher"):
        n = P[i] / np.linalg.norm(P[i])
    return P[i], n


class Local:
    """A little workbench placed somewhere on the piece."""

    def __init__(self, piece, pos=(0, 0, 0), normal=(0, 0, 1), spin=0.0, up=(0, 1, 0)):
        self.g = piece
        self.o = np.asarray(pos, float)
        self.R = frame(normal, spin, up)

    def w(self, p):
        return np.asarray(p, float) @ self.R.T + self.o

    def d(self, v):
        return np.asarray(v, float) @ self.R.T

    # ---- stone with claws in a basket
    def claws(self, shape, s, mat="metal", stone="diamond", where=None, claw=0.075, rails=(0.34, 0.86), foot=1.0, tip="claw", sx=1.0, fine=True):
        g = self.g
        V, F = cuts.cut(shape)
        g.mesh(gemmat(stone, s), self.w(V * np.array([s * sx, s, s])), F, flat=True)
        dep, cr = DEPTH[shape] * s, CROWN[shape] * s
        angs = CLAWS[where or shape]
        r = claw * s
        for deg in angs:
            e, n = edge_at(shape, deg)
            e = e * np.array([s * sx, s])
            n = unit(n)
            inner = e * 0.985
            z0 = -dep * foot
            path = [
                (*(e * 0.40), z0),
                (*(e * 0.74 + n * r * 0.55), -dep * 0.48),
                (*(e + n * r * 0.75), -0.02 * s),
                (*(inner + n * r * 0.10), cr * 0.42),
                (*(e - n * s * 0.115), cr * 0.80),
            ]
            C = bezier(path, 10 if fine else 4)
            u = np.linspace(0, 1, len(C))
            rad = r * np.interp(u, [0, 0.45, 0.72, 0.9, 1], [0.92, 1.0, 1.0, 0.80, 0.52])
            g.sweep(self.w(C), rad, mat, m=12 if fine else 7)
        for f in rails:
            k = 1 - f
            P, N, _ = offset_outline(shape, s * (k + 0.03), 0.02 * s, 200 if fine else 48, sx)
            Q = np.c_[P, np.full(len(P), -dep * f)]
            g.sweep(self.w(Q), r * 0.72, mat, closed=True, m=10 if fine else 6)

    # ---- bezel: a wall that follows the stone
    def bezel(self, shape, s, wall=0.10, mat="metal", stone="diamond", depth=0.62, lip=0.05, part=None, sx=1.0, flare=0.82, tall=0.0, round_=0.5, n=420):
        g = self.g
        V, F = cuts.cut(shape)
        g.mesh(gemmat(stone, s), self.w(V * np.array([s * sx, s, s])), F, flat=True)
        dep = max(DEPTH[shape] * s * depth, 0.2 * s)
        cr = CROWN[shape] * s
        P, N, per = offset_outline(shape, s, 0.004 * s, n, sx)
        t = wall * s
        top = min(cr * 0.38, 0.12 * s) + tall * s
        # profile (outward, up), going round the wall: lip, top, outside, bottom, inside
        k = 6
        arc = [(t * 0.5 + t * (0.5 + 0.0) * math.cos(a) - (lip * s) * (1 if math.cos(a) < -0.2 else 0) * -math.cos(a), top - t * round_ + t * round_ * math.sin(a))
               for a in np.linspace(math.pi, 0, 2 * k + 1)]
        prof = arc + [(t, -0.10 * s), (t * flare - (1 - flare) * 0.6 * s, -dep), (-0.24 * s, -dep), (-0.02 * s, -0.10 * s), (0.0, 0.0)]
        # soften the outside bottom edge
        prof = np.array(prof)
        idx = np.arange(n)
        if part:
            a = np.degrees(np.arctan2(P[:, 1], P[:, 0])) % 360
            for a0, a1 in part:
                sel = idx[((a - a0) % 360) <= ((a1 - a0) % 360)]
                # keep them in running order
                cutp = np.where(np.diff(sel) > 1)[0]
                if len(cutp):
                    sel = np.roll(sel, -(cutp[0] + 1))
                self._wall(P[sel], N[sel], prof, mat, False)
        else:
            self._wall(P, N, prof, mat, True)

    def _wall(self, P, N, prof, mat, closed):
        Q = np.c_[P, np.zeros(len(P))]
        A = np.c_[N, np.zeros(len(N))]
        B = np.tile(np.array([0, 0, 1.0]), (len(P), 1))
        self.g.profile_loop(self.w(Q), self.d(A), self.d(B), prof, mat, closed)

    # ---- small stones on a line, held by beads
    def row(self, shape, s, off, r, count=None, mat="metal", stone="diamond", z=0.0, sx=1.0, lean=0.0, gap=0.10, rim=True, part=None, beads=2):
        """A halo: round stones on the girdle line moved out by `off`."""
        g = self.g
        P, N, per = offset_outline(shape, s, off, 720, sx)
        n = count or max(6, int(round(per / (r * (2 + gap)))))
        step = 720 / n
        zz = z
        Q = np.c_[P, np.full(720, zz)]
        # a flat seat under the stones
        wd = r * 1.10
        seat = [(-wd, -0.05 * r), (-wd * 0.98, 0.10 * r), (wd * 0.98, 0.10 * r), (wd, -0.05 * r), (wd * 0.86, -1.0 * r), (-wd * 0.86, -1.0 * r)]
        A = np.c_[N * math.cos(lean), np.full(720, -math.sin(lean))]
        B = np.c_[N * math.sin(lean), np.full(720, math.cos(lean))]
        g.profile_loop(self.w(Q[::2]), self.d(A[::2]), self.d(B[::2]), seat, mat, True)
        for i in range(n):
            j = int(i * step + step / 2) % 720
            c = Q[j] + B[j] * r * 0.16
            g.stone("round", self.w(c), r, self.d(B[j]), 0, stone)
            h = int(i * step) % 720
            for sg in ((-1, 1) if beads == 2 else (1,)):
                b = Q[h] + A[h] * sg * r * 0.74 + B[h] * r * 0.24
                g.ball(self.w(b), r * 0.23, mat, 6)


# --------------------------------------------------------------- ring band
def band_profile(w, t, dome=0.55, m=28, inner=0.12, knife=0.0):
    """(across, out) cross-section: comfortable inside, domed outside."""
    a = np.linspace(0, 2 * math.pi, m, endpoint=False)
    if knife:
        x = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** 0.62 * w / 2
        up = np.sin(a) > 0
        ridge = 1 - np.sqrt((np.abs(x) / (w / 2)) ** 2 + 0.004) * knife
        base = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** 0.62
        out = np.where(up, np.minimum(base, 1.0) * np.clip(ridge, 0.05, 1), base)
        return np.c_[x, (out + 1) / 2 * t]
    x = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** 0.62 * w / 2
    y = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** 0.62
    dome_drop = 1 - dome * (np.abs(x) / (w / 2)) ** 2.2
    out = np.where(y > 0, y * dome_drop, y * (1 - inner * (np.abs(x) / (w / 2)) ** 2))
    return np.c_[x, (out + 1) / 2 * t]


def shank(g, R=1.0, w=0.20, t=0.16, dome=0.5, mat="metal", a0=-180, a1=180, y=None, r=None, wf=None, tf=None, n=260, m=28, knife=0.0):
    """A ring band. Angles run from the top (0) round the finger.

    y, r, wf, tf: functions of the angle in degrees giving the sideways shift,
    the lift away from the finger and multipliers for width and thickness.
    """
    closed = abs(a1 - a0) >= 359.9
    A = np.linspace(a0, a1, n, endpoint=not closed)
    rad = np.radians(A)
    Y = np.array([y(a) if y else 0.0 for a in A])
    L = np.array([r(a) if r else 0.0 for a in A])
    out = np.c_[np.sin(rad), np.zeros(n), np.cos(rad)]
    P = out * (R + L)[:, None] + np.c_[np.zeros(n), Y, np.zeros(n)]
    # tilt the section with the path so that crossing bands keep their width
    T = np.gradient(P, axis=0) if not closed else np.roll(P, -1, 0) - np.roll(P, 1, 0)
    T = unit(T)
    side = unit(np.cross(T, out))
    side = side * np.sign(side[:, 1:2] + 1e-9)
    up = unit(np.cross(side, T))
    up = up * np.sign(np.sum(up * out, 1, keepdims=True))
    base = band_profile(1.0, 1.0, dome, m, knife=knife)
    W = np.array([w * (wf(a) if wf else 1.0) for a in A])
    H = np.array([t * (tf(a) if tf else 1.0) for a in A])
    prof = np.stack([base[None, :, 0] * W[:, None], base[None, :, 1] * H[:, None]], -1)
    rings = P[:, None] + prof[..., 0:1] * side[:, None] + prof[..., 1:2] * up[:, None]
    if not closed:
        k = 6
        head, tail = [], []
        for j in range(1, k + 1):
            f, h = math.cos(j / k * math.pi / 2), math.sin(j / k * math.pi / 2)
            for ring, Tn, lst, sg in ((rings[0], T[0], head, -1), (rings[-1], T[-1], tail, 1)):
                c = ring.mean(0)
                lst.append(c + (ring - c) * max(f, 0.02) + Tn * sg * h * min(W[0], H[0]) * 0.5)
        rings = np.concatenate([np.array(head[::-1]), rings, np.array(tail)])
    V, F = grid(rings, close_u=closed)
    g.mesh(mat, V, F)
    return P, side, up, H, A


def pave(g, P, side, up, H, A, a0, a1, r, mat="metal", stone="diamond", gap=0.08, beads=True, sink=0.10, alt=None, across=0.0, shape="round", step=None):
    """Small round stones let into the top of a band between two angles."""
    sel = np.where((A >= min(a0, a1)) & (A <= max(a0, a1)))[0]
    if len(sel) < 3:
        return
    top = P + up * H[:, None] + side * across
    T = top[sel]
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(T, axis=0), axis=1))])
    n = max(1, int(s[-1] / (step or r * (2 + gap))))
    pitch = s[-1] / n

    def at(arr, d):
        q = np.array([np.interp(d, s, arr[sel][:, k]) for k in range(3)])
        return q

    for i in range(n):
        d = (i + 0.5) * pitch
        c, u = at(top, d), unit(at(up, d))
        st = stone if not alt or i % 2 else alt
        g.stone(shape, c - u * r * sink + u * r * 0.02, r, u, 0, st)
    if beads:
        for i in range(n + 1):
            d = i * pitch
            c, u, sd = at(top, d), unit(at(up, d)), unit(at(side, d))
            for sg in (-1, 1):
                g.ball(c + sd * sg * r * 0.72 + u * r * 0.10, r * 0.23, mat, 6)


# ------------------------------------------------------------------ chains
def cable_chain(g, path, link=0.075, wire=0.012, mat="metal"):
    """Interlocking oval links along a path."""
    P = np.asarray(path, float)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    pitch = link * 1.42
    n = int(s[-1] / pitch)
    a = np.linspace(0, 2 * math.pi, 16, endpoint=False)
    m = 6
    b = np.linspace(0, 2 * math.pi, m, endpoint=False)
    # one link in the local x (along) / y (across) plane
    cx, cy = link * np.cos(a), link * 0.62 * np.sin(a)
    C = np.c_[cx, cy, np.zeros(16)]
    T = unit(np.roll(C, -1, 0) - np.roll(C, 1, 0))
    Nn = np.c_[T[:, 1], -T[:, 0], np.zeros(16)]
    ring = C[:, None] + wire * (np.cos(b)[None, :, None] * Nn[:, None] + np.sin(b)[None, :, None] * np.array([0, 0, 1.0]))
    V0, F0 = grid(ring, close_u=True)
    N0 = unit(np.repeat(np.cos(b)[None, :, None] * Nn[:, None] + np.sin(b)[None, :, None] * np.array([0, 0, 1.0]), 1, 0)).reshape(-1, 3)
    Vs, Fs, Ns = [], [], []
    ref = np.array([0.0, 1.0, 0.0])
    for i in range(n):
        d = (i + 0.5) * pitch
        c = np.array([np.interp(d, s, P[:, k]) for k in range(3)])
        e = np.array([np.interp(min(d + pitch * 0.5, s[-1]), s, P[:, k]) for k in range(3)])
        f = np.array([np.interp(max(d - pitch * 0.5, 0), s, P[:, k]) for k in range(3)])
        x = unit(e - f)
        y = ref - x * (ref @ x)
        y = unit(y)
        z = np.cross(x, y)
        ang = math.radians(45 if i % 2 else -45)
        y2 = y * math.cos(ang) + z * math.sin(ang)
        z2 = np.cross(x, y2)
        R = np.stack([x, y2, z2], 1)
        Vs.append(V0 @ R.T + c)
        Ns.append(N0 @ R.T)
        Fs.append(F0 + i * len(V0))
    if Vs:
        g.mesh(mat, np.vstack(Vs), np.vstack(Fs), np.vstack(Ns))


def bead_chain(g, path, r=0.045, mat="metal", gap=0.25):
    P = np.asarray(path, float)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    n = int(s[-1] / (r * (2 + gap)))
    g.sweep(P[:: max(1, len(P) // 200)], r * 0.22, mat, m=6)
    for i in range(n):
        d = (i + 0.5) * s[-1] / n
        g.ball([np.interp(d, s, P[:, k]) for k in range(3)], r, mat, 8)
