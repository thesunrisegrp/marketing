"""The presentation box: a leather ring box with a suede roll and a satin lid.

Units are the bench's (1.0 = 8.25 mm). The box stands on z = 0 with its hinge
at the back (+y); the ring sits in the slot, its stone facing the camera.
"""
import math

import numpy as np

import bench as B

W, D = 6.6, 6.2            # outside, about 54 by 51 mm
BASE, LID = 2.75, 1.75     # heights of the two halves
WALL = 0.26
CORNER, EDGE = 0.55, 0.20


def put(g, mat, V, F, toward=None, along=None):
    """Adds an open surface, turned to face a point or a direction."""
    V, F = np.asarray(V, float), np.asarray(F, int)
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    fn = np.cross(b - a, c - a)
    want = (np.asarray(toward, float) - (a + b + c) / 3) if toward is not None else np.tile(np.asarray(along, float), (len(F), 1))
    if np.einsum("ij,ij->", fn, want) < 0:
        F = F[:, [0, 2, 1]]
    g.parts.setdefault((mat, False), []).append((V, F, B.smooth_normals(V, F)))


def rounded(w, d, r, n=240):
    """A rounded rectangle, evenly spaced, with outward normals."""
    a, b = w / 2 - r, d / 2 - r
    pts = []
    for cx, cy, t0 in ((a, b, 0), (-a, b, 90), (-a, -b, 180), (a, -b, 270)):
        for t in np.radians(np.linspace(t0, t0 + 90, 25)):
            pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    p = np.array(pts)
    c = np.vstack([p, p[:1]])
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
    t = np.linspace(0, s[-1], n, endpoint=False)
    P = np.c_[np.interp(t, s, c[:, 0]), np.interp(t, s, c[:, 1])]
    T = B.unit(np.roll(P, -1, 0) - np.roll(P, 1, 0))
    return P, np.c_[T[:, 1], -T[:, 0]]


def loft(g, mat, w, d, r, profile, cap=None, n=240, toward=None):
    """Rounded-rectangle loops, one for each (inset, height) of the profile."""
    rings = []
    for inset, z in profile:
        P, _ = rounded(w - 2 * inset, d - 2 * inset, max(r - inset, 0.02), n)
        rings.append(np.c_[P, np.full(n, z)])
    R = np.array(rings)
    if cap in ("start", "both"):
        c = R[0].mean(0)
        R = np.concatenate([[c + (R[0] - c) * 0.001], R])
    if cap in ("end", "both"):
        c = R[-1].mean(0)
        R = np.concatenate([R, [c + (R[-1] - c) * 0.001]])
    V, F = B.grid(R)
    if toward is not None:
        put(g, mat, V, F, toward=toward)
    else:
        g.mesh(mat, V, F)


def arc(ci, cz, r, a0, a1, k=8):
    return [(ci - r * math.cos(math.radians(a)), cz + r * math.sin(math.radians(a))) for a in np.linspace(a0, a1, k)]


def shell(g, h, mat, lining, floor, n=240):
    """An open tray, seen from above: outside, rim and inside."""
    # outside: bottom edge, wall, softly rounded rim
    prof = arc(EDGE, EDGE, EDGE, -90, 0) + [(0, h * 0.5)] + arc(0.09, h - 0.09, 0.09, 0, 90) + [(WALL * 0.62, h)]
    loft(g, mat, W, D, CORNER, prof, "start", n)
    inner = [(WALL * 0.62, h), (WALL * 0.74, h - 0.02), (WALL, h - 0.10), (WALL, floor + 0.02), (WALL + 0.02, floor)]
    loft(g, lining, W, D, CORNER, inner, "end", n, toward=(0, 0, h + 1))


def roll(g, mat, x0, x1, y0, y1, z0, h, n=90, soft=3.2):
    """A padded roll: flat along x, plump across y."""
    u = np.linspace(-1, 1, n)
    v = np.linspace(-1, 1, n)
    # denser sampling where the surface turns down
    u = np.sign(u) * (1 - (1 - np.abs(u)) ** 2.0)
    v = np.sign(v) * (1 - (1 - np.abs(v)) ** 1.6)
    U, Vv = np.meshgrid(u, v, indexing="ij")
    z = z0 + h * np.power(np.maximum(1 - np.abs(U) ** 14, 0), 1 / 4.0) * np.power(np.maximum(1 - np.abs(Vv) ** soft, 0), 1 / 2.0)
    P = np.stack([(x0 + x1) / 2 + U * (x1 - x0) / 2, (y0 + y1) / 2 + Vv * (y1 - y0) / 2, z], -1)
    V, F = B.grid(P, close_v=False)
    put(g, mat, V, F, along=(0, 0, 1))


def base(leather="leather", inside="suede", slot=0.0):
    g = B.Piece()
    shell(g, BASE, leather, inside, BASE - 0.9)
    x = W / 2 - WALL - 0.02
    y = D / 2 - WALL - 0.02
    z0, h = BASE - 0.62, 0.60
    roll(g, inside, -x, x, -y, slot - 0.02, z0, h)
    roll(g, inside, -x, x, slot + 0.02, y, z0, h)
    # a fine gold line under the rim
    loft(g, "as-yellow", W + 0.012, D + 0.012, CORNER, [(0.0, BASE - 0.30), (-0.006, BASE - 0.285), (0.0, BASE - 0.27)])
    return g


def lid(leather="leather", inside="satin", panel=None):
    """The lid as if closed: its open side faces down, its rim on z = 0."""
    t = B.Piece()
    shell(t, LID, leather, inside, WALL)
    # a padded panel inside the lid, for the name
    x, y = W / 2 - WALL - 0.03, D / 2 - WALL - 0.03
    pad = B.Piece()
    prof = [(0.0, WALL)] + arc(0.34, WALL + 0.10, 0.34, 0, 90, 10)
    prof = [(i, min(z, WALL + 0.30)) for i, z in prof]
    loft(pad, panel or inside, 2 * x, 2 * y, CORNER - WALL, prof, "end", toward=(0, 0, 50))
    t.place(pad)
    g = B.Piece()
    g.place(t, B.rot((1, 0, 0), 180), (0, 0, LID))
    return g


def box(open_deg=105.0, ring=None, sink=0.62, slot=0.0, lift=0.0, panel=None):
    """The whole box with the lid open by so many degrees."""
    g = B.Piece()
    g.place(base(slot=slot))
    R = B.rot((1, 0, 0), -open_deg)
    hinge = np.array([0, D / 2 - 0.04, BASE])
    # turn about the hinge: closed lid sits on the rim
    g.place(lid(panel=panel), R, hinge - R @ np.array([0, D / 2 - 0.04, 0]))
    if ring is not None:
        z = BASE - 0.02 + 1.16 - sink * 2 + lift
        g.place(ring, None, (0, slot, z))
    return g


def lid_frame(open_deg):
    """Origin and axes of the padded panel inside the lid, for its lettering."""
    R = B.rot((1, 0, 0), -open_deg)
    hinge = np.array([0, D / 2 - 0.04, BASE])
    move = hinge - R @ np.array([0, D / 2 - 0.04, 0])
    c = R @ np.array([0, 0, LID - WALL - 0.30]) + move
    return c, R @ np.array([1.0, 0, 0]), R @ np.array([0, -1.0, 0])


def ground(g, mat="stonetop", size=60.0, z=0.0):
    V = np.array([[-size, -size, z], [size, -size, z], [size, size, z], [-size, size, z]])
    put(g, mat, V, np.array([[0, 1, 2], [0, 2, 3]]), along=(0, 0, 1))


def sweep_wall(g, mat="stonetop", y=16.0, r=7.0, size=60.0, front=-40.0, height=40.0):
    """A studio sweep: floor that curves up into the background."""
    a = np.radians(np.linspace(-90, 0, 40))
    pts = [(front, 0.0)] + [(y - r + r * math.cos(t), r + r * math.sin(t)) for t in a] + [(y, height)]
    P = np.array([[(x, py, pz) for x in (-size, size)] for py, pz in pts])
    V, F = B.grid(P, close_v=False)
    put(g, mat, V, F, along=(0, -1, 1))
