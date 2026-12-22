"""Studio renders of the catalogue pieces that the ring studio (ring.py) does
not cover: fancy-cut eternity bands, multi-stone rings, coloured-diamond
rings, earrings, pendants, necklaces and bracelets.

Usage: python3 pieces.py kind:shape[:colour] ...
  colour pink | yellow | blue (fancy-colour centre or accent stones)
Output: /tmp/r2/pieces/<kind>-<metal>-<shape>[-<colour>].webp (900x1125 tile)
for metal in white, yellow, rose, platinum and silver: the piece is rendered
once in white metal and the other metals are tinted through a metal matte.

Every piece is built from the same cut-stone meshes as stones.py, lit by the
ring studio's environment and rendered in three passes for fire.
"""
import math
import os
import sys

import numpy as np
import mitsuba as mi

mi.set_variant(os.environ.get("VARIANT", "llvm_ad_rgb"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, "/tmp/r2")
import stones as S  # noqa: E402
import ring as RG  # noqa: E402

T = mi.ScalarTransform4f
OUT = os.environ.get("OUT", "/tmp/r2/pieces")
METALS = {"yellow": (1.0, 0.79, 0.42), "rose": (1.0, 0.74, 0.66), "white": (0.93, 0.93, 0.94)}
COLOURS = {"pink": (0.98, 0.50, 0.68), "yellow": (1.0, 0.84, 0.22), "blue": (0.22, 0.52, 0.96)}

# A trillion (rounded triangle) and a trapezoid for side stones.
S.outlines["trillion"] = S.norm(S.curve(lambda t: (
    math.cos(t) * (1 + 0.12 * math.cos(3 * t)), math.sin(t) * (1 + 0.12 * math.cos(3 * t)))))
S.outlines["trillion"] = S.norm([(math.cos(a) * 1.0, math.sin(a) * 1.0) for a in np.linspace(0, 2 * math.pi, 3, endpoint=False) + math.pi / 2])
S.outlines["trillion"] = S.norm(S.resample(S.outlines["trillion"], 240))
S.outlines["trapezoid"] = S.norm([(-1, -0.6), (1, -0.6), (0.62, 0.6), (-0.62, 0.6)])
S.STEP.add("trapezoid")


_UID = [0]


def _uid():
    _UID[0] += 1
    return "%d_%d" % (os.getpid(), _UID[0])


class Scene:
    def __init__(self, metal, ior, mask=False):
        self.col = METALS[metal]
        self.ior = ior
        self.mask = mask
        self.d = {
            "type": "scene",
            "integrator": {"type": "path", "max_depth": 14, "hide_emitters": True},
            "env": {"type": "envmap", "filename": "/tmp/r2/env_ring.exr", "to_world": T().rotate([1, 0, 0], 90)},
        }
        self.metal = {"type": "roughconductor", "material": "none", "alpha": 0.05,
                      "specular_reflectance": {"type": "rgb", "value": self.col}}
        if mask:
            # Metal white, stones black, flat light: a matte of where the metal is.
            self.metal = {"type": "diffuse", "reflectance": {"type": "rgb", "value": [1, 1, 1]}}
            self.d["env"] = {"type": "constant", "radiance": {"type": "rgb", "value": [1, 1, 1]}}
            self.d["integrator"] = {"type": "path", "max_depth": 2, "hide_emitters": True}
        self.k = 0
        self.groups = set()

    def add(self, d):
        self.d["o%d" % self.k] = d
        self.k += 1

    def _group(self, shape, colour):
        gid = "g_%s_%s" % (shape, colour or "w")
        if gid not in self.groups:
            V, F = S.build(shape)
            p = "/tmp/r2/pc_%s.obj" % shape
            if not os.path.exists(p):
                S.write_obj(V, F, p)
            bsdf = {"type": "dielectric", "int_ior": self.ior}
            if colour:
                bsdf["specular_transmittance"] = {"type": "rgb", "value": COLOURS[colour]}
            if self.mask:
                bsdf = {"type": "diffuse", "reflectance": {"type": "rgb", "value": [0, 0, 0]}}
            self.d[gid] = {"type": "shapegroup", "s": {"type": "obj", "filename": p, "face_normals": True, "bsdf": bsdf}}
            self.groups.add(gid)
        return gid

    def stone(self, shape, pos, size, normal=(0, 0, 1), spin=0.0, colour=None, sx=1.0):
        """A cut stone: table facing `normal`, turned `spin` degrees about it."""
        n = np.array(normal, float)
        n /= np.linalg.norm(n)
        z = np.array([0, 0, 1.0])
        ax = np.cross(z, n)
        ang = math.degrees(math.acos(np.clip(np.dot(z, n), -1, 1)))
        x = T().translate(list(map(float, pos)))
        if np.linalg.norm(ax) > 1e-6:
            x = x @ T().rotate(list(ax / np.linalg.norm(ax)), ang)
        elif ang > 90:
            x = x @ T().rotate([1, 0, 0], 180)
        x = x @ T().rotate([0, 0, 1], spin) @ T().scale([size * sx, size, size])
        self.add({"type": "instance", "shapegroup": {"type": "ref", "id": self._group(shape, colour)}, "to_world": x})

    def rod(self, p0, p1, r):
        self.add({"type": "cylinder", "p0": list(map(float, p0)), "p1": list(map(float, p1)), "radius": r, "bsdf": self.metal})
        self.add({"type": "sphere", "center": list(map(float, p1)), "radius": r * 1.1, "bsdf": self.metal})
        self.add({"type": "sphere", "center": list(map(float, p0)), "radius": r, "bsdf": self.metal})

    def ball(self, c, r):
        self.add({"type": "sphere", "center": list(map(float, c)), "radius": r, "bsdf": self.metal})

    def tube(self, pts, r, closed=False, m=10):
        """A metal tube along a polyline (chains, wires, frames)."""
        pts = np.array(pts, float)
        n = len(pts)
        V, F = [], []
        for i in range(n):
            a = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
            b = pts[(i + 1) % n] if (closed or i < n - 1) else pts[i]
            t = b - a
            t /= np.linalg.norm(t) + 1e-9
            up = np.array([0, 0, 1.0]) if abs(t[2]) < 0.9 else np.array([1.0, 0, 0])
            u = np.cross(t, up)
            u /= np.linalg.norm(u)
            v = np.cross(t, u)
            for j in range(m):
                b2 = 2 * math.pi * j / m
                V.append(pts[i] + r * (math.cos(b2) * u + math.sin(b2) * v))
        segs = n if closed else n - 1
        for i in range(segs):
            for j in range(m):
                a = i * m + j
                b = ((i + 1) % n) * m + j
                c = ((i + 1) % n) * m + (j + 1) % m
                d = i * m + (j + 1) % m
                F.append((a, c, b))
                F.append((a, d, c))
        p = "/tmp/r2/mesh/tube_%s.obj" % _uid()
        S.write_obj(np.array(V), np.array(F), p)
        self.add({"type": "obj", "filename": p, "bsdf": self.metal})

    def band(self, R, w, t, xf=None, name="b"):
        p = RG.band_mesh(R, w=w, t=t, taper=0, path="/tmp/r2/mesh/band_%s_%s.obj" % (name, _uid()))
        d = {"type": "obj", "filename": p, "bsdf": self.metal}
        if xf is not None:
            d["to_world"] = xf
        self.add(d)

    def setting(self, shape, pos, size, normal, spin=0.0, colour=None, prongs=4, sx=1.0):
        """Stone with prongs that reach just over the girdle."""
        self.stone(shape, pos, size, normal, spin, colour, sx)
        n = np.array(normal, float)
        n /= np.linalg.norm(n)
        z = np.array([0, 0, 1.0])
        out = S.resample(S.outlines[shape], 240)
        ax = np.cross(z, n)
        ang = math.acos(np.clip(np.dot(z, n), -1, 1))
        R = _rot(ax, ang) if np.linalg.norm(ax) > 1e-6 else (np.diag([1, -1, -1.0]) if ang > 1.5 else np.eye(3))
        sp = math.radians(spin)
        Rz = np.array([[math.cos(sp), -math.sin(sp), 0], [math.sin(sp), math.cos(sp), 0], [0, 0, 1]])
        for i in range(prongs):
            u = (i + 0.5) / prongs if prongs == 4 else i / prongs
            if shape == "pear" and prongs == 4:
                u = [0.25, 0.5, 0.75, 0.0][i]
            q = out[int(u * 240) % 240]
            loc_tip = np.array([q[0] * size * sx * 1.03, q[1] * size * 1.03, size * 0.12])
            loc_base = np.array([q[0] * size * sx * 0.7, q[1] * size * 0.7, -size * 0.9])
            tip = np.array(pos) + R @ (Rz @ loc_tip)
            base = np.array(pos) + R @ (Rz @ loc_base)
            self.rod(base, tip, size * 0.075)

    def camera(self, origin, target, fov, res, spp, up=(0, 0, 1)):
        self.d["sensor"] = {
            "type": "perspective", "fov": fov,
            "to_world": T().look_at(origin=list(origin), target=list(target), up=list(up)),
            "film": {"type": "hdrfilm", "width": res, "height": res, "pixel_format": "rgba", "rfilter": {"type": "gaussian"}},
            "sampler": {"type": "independent", "sample_count": spp},
        }


def _rot(ax, ang):
    ax = ax / np.linalg.norm(ax)
    K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + math.sin(ang) * K + (1 - math.cos(ang)) * K @ K


ELONG = {"oval", "emerald", "pear", "marquise", "radiant"}
RING_CAM = ([4.6, -4.4, 3.8], [0, 0, 0.42], 27)


# ---------------------------------------------------------------- rings
def ring_band(g, w=0.16, t=0.11):
    g.band(1.0, w, t, name="ring")
    return 1.0 + t


def ring_head(g, shape, colour, size=0.40, halo=0, sides=None, side_size=0.18, side_colour=None, cluster=False):
    top = 1.11
    zc = top + size * 0.9
    spin = 90 if shape in ELONG else 0
    g.setting(shape, (0, 0, zc), size, (0, 0, 1), spin, colour, prongs=6 if shape == "round" and not halo else 4)
    g.band(size * 0.55, 0.03, 0.03, T().translate([0, 0, zc - size * 0.35]) @ T().rotate([1, 0, 0], 90), name="basket")
    out = S.resample(S.outlines[shape], 400)
    for h in range(halo):
        scale = 1.18 + 0.16 * h
        pts = []
        for i in range(400):
            q = out[i]
            if spin:
                q = np.array([-q[1], q[0]])
            pts.append((q[0] * size * scale, q[1] * size * scale, zc - 0.02 - 0.015 * h))
        g.tube(pts[::4], 0.022, closed=True)
        per = sum(np.linalg.norm(np.array(pts[(i + 1) % 400]) - np.array(pts[i])) for i in range(400))
        nst = int(per / 0.085)
        idx = np.linspace(0, 400, nst, endpoint=False).astype(int)
        for i in idx:
            g.stone("round", pts[i], 0.038, (0, 0, 1))
    if cluster:
        for i in range(10):
            a = 2 * math.pi * i / 10
            r = size * 1.42
            g.stone("round", (r * math.cos(a) * (0.8 if spin else 1), r * math.sin(a), zc - 0.04), 0.1, (math.cos(a) * 0.3, math.sin(a) * 0.3, 1))
    if sides:
        for sg in (-1, 1):
            a = math.radians(sg * (16 + 20 * size))
            r = top + side_size * 0.75
            pos = (r * math.sin(a), 0, r * math.cos(a))
            sspin = 0
            if sides == "pear":
                sspin = -90 * sg
            if sides == "trillion":
                sspin = 90 * sg
            if sides == "trapezoid":
                sspin = -90 * sg
            g.setting(sides, pos, side_size, (math.sin(a), 0, math.cos(a)), sspin, side_colour, prongs=3 if sides == "trillion" else 4)
    return zc


def pave_band(g, span=150, size=0.038, R=1.0, z=0.12, shape="round", colour=None, alt=None):
    n = int(span / 360 * 2 * math.pi * (R + z) / (size * 2.2))
    for i in range(n):
        a = math.radians(-span / 2 + span * (i + 0.5) / n)
        r = R + z + 0.004
        c = colour
        if alt and i % 2 == 0:
            c = alt
        g.stone(shape, (r * math.sin(a), 0, r * math.cos(a)), size, (math.sin(a), 0, math.cos(a)), 90 if shape in ELONG else 0, c)


def kind_ring(g, kind, shape, colour):
    if kind == "eternity":
        g.band(1.0, 0.24, 0.12, name="et")
        size = {"round": 0.1, "oval": 0.11, "emerald": 0.11, "radiant": 0.11}.get(shape, 0.1)
        n = int(2 * math.pi * 1.13 / (size * (1.55 if shape in ELONG else 2.15)))
        for i in range(n):
            a = 2 * math.pi * i / n
            r = 1.0 + 0.12 + size * 0.15
            pos = (r * math.sin(a), 0, r * math.cos(a))
            nrm = (math.sin(a), 0, math.cos(a))
            g.stone(shape, pos, size, nrm, 0, None)
            for sgn in (-1, 1):
                ang2 = a + sgn * math.pi / n
                g.ball((r * math.sin(ang2), size * 0.75, r * math.cos(ang2)), 0.016)
                g.ball((r * math.sin(ang2), -size * 0.75, r * math.cos(ang2)), 0.016)
        return
    if kind in ("five-stone", "seven-stone", "five-stone-colour", "seven-stone-colour"):
        ring_band(g, 0.14, 0.1)
        n = 5 if kind.startswith("five") else 7
        size = 0.21 if n == 5 else 0.165
        span = (n - 1) * size * 2.15 / 1.25
        for i in range(n):
            a = -span / 2 + span * i / (n - 1)
            r = 1.1 + size * 0.55
            c = None
            if colour and i % 2 == 0:
                c = colour
            g.setting("round", (r * math.sin(a), 0, r * math.cos(a)), size, (math.sin(a), 0, math.cos(a)), 0, c)
        return
    if kind == "trillion-side":
        ring_band(g)
        ring_head(g, shape, colour, 0.36, sides="trillion", side_size=0.17)
        pave_band(g, 120, 0.034, colour=None)
        return
    # Coloured-diamond bridal rings: one fancy-colour centre, white accents.
    spec = {
        "bridal-oval-double": dict(shape="oval", halo=2),
        "bridal-radiant-halo": dict(shape="radiant", halo=2, sides="trillion"),
        "bridal-radiant-cluster": dict(shape="radiant", cluster=True),
        "bridal-heart-halo": dict(shape="heart", halo=1, sides="pear"),
        "bridal-pear-chevron": dict(shape="pear", halo=0),
        "bridal-pear-halo": dict(shape="pear", halo=1),
        "bridal-oval-halo-pears": dict(shape="oval", halo=1, sides="pear"),
        "bridal-pear-halo-crown": dict(shape="pear", halo=1),
        "bridal-radiant-trapezoid": dict(shape="radiant", sides="trapezoid"),
        "bridal-pear-halo-pears": dict(shape="pear", halo=1, sides="pear"),
        "bridal-oval-trillion": dict(shape="oval", sides="trillion"),
        "bridal-oval-trapezoid": dict(shape="oval", sides="trapezoid"),
    }[kind]
    ring_band(g)
    ring_head(g, spec["shape"], colour, 0.40, halo=spec.get("halo", 0), sides=spec.get("sides"),
              side_size=0.15, cluster=spec.get("cluster", False))
    pave_band(g, 130, 0.034)
    if kind in ("bridal-pear-chevron", "bridal-pear-halo-crown"):
        # A contoured pave band set against the ring, dipping into a V under
        # the centre stone, like a matched wedding band.
        n = 34
        pts = []
        for i in range(n):
            a = math.radians(-80 + 160 * i / (n - 1))
            v = max(0.0, 1 - abs(a) / 0.45)
            y = -0.13 - 0.13 * v
            r = 1.0 + 0.06
            pts.append((r * math.sin(a), y, r * math.cos(a)))
        g.tube(pts, 0.03)
        for (x, y, z) in pts[1:-1]:
            nrm = (x, 0, z)
            g.stone("round", (x * 1.035, y, z * 1.035), 0.034, nrm)


# ------------------------------------------------------------- earrings
def stud(g, shape, colour, x, size=0.5, halo=0, prongs=4):
    spin = 0
    g.setting(shape, (x, 0, 0), size, (0, -1, 0.12), spin, colour, prongs=6 if shape == "round" and prongs == 6 else 4)
    out = S.resample(S.outlines[shape], 400)
    for h in range(halo):
        scale = 1.22 + 0.2 * h
        pts = [(x + q[0] * size * scale, 0.02 + 0.03 * h, q[1] * size * scale) for q in out]
        g.tube(pts[::4], 0.03, closed=True)
        per = sum(np.linalg.norm(np.array(pts[(i + 1) % 400]) - np.array(pts[i])) for i in range(400))
        nst = int(per / 0.11)
        for i in np.linspace(0, 400, nst, endpoint=False).astype(int):
            g.stone("round", pts[i], 0.05, (0, -1, 0.12))


def kind_earring(g, kind, shape, colour):
    gap = 1.5
    for e, x in enumerate((-gap / 2, gap / 2)):
        if kind == "studs":
            stud(g, shape, colour, x, 0.5)
        elif kind == "halo-studs":
            stud(g, shape, colour, x, 0.42, halo=1 if not colour else 2)
        elif kind == "cluster-studs":
            g.setting("round", (x, 0, 0), 0.2, (0, -1, 0.1), 0, None)
            for i in range(6):
                a = 2 * math.pi * i / 6
                g.setting("round", (x + 0.38 * math.cos(a), 0.03, 0.38 * math.sin(a)), 0.18, (0.25 * math.cos(a), -1, 0.25 * math.sin(a)), 0, None)
        elif kind == "illusion":
            g.setting("princess", (x, 0, 0), 0.2, (0, -1, 0.1), 45, None)
            for i in range(4):
                a = math.pi / 4 + i * math.pi / 2
                g.stone("marquise", (x + 0.36 * math.cos(a), 0.02, 0.36 * math.sin(a)), 0.22, (0, -1, 0.1), math.degrees(a) + 90, None, sx=0.9)
            pts = [(x + 0.6 * math.cos(t), 0.04, 0.6 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 80, endpoint=False)]
            g.tube(pts, 0.035, closed=True)
        elif kind in ("hoop-inout", "hoop-out", "hoop-inout-colour", "three-stone-huggie"):
            R = 0.62 if kind != "three-stone-huggie" else 0.42
            th = 0.08 if kind == "hoop-inout" or kind == "hoop-inout-colour" else 0.12
            # hoop seen at three-quarter: a circle in a plane turned 35 degrees
            tilt = math.radians(40 if e == 0 else -40)
            ctr = np.array([x, 0, 0])
            ring_pts = []
            for t in np.linspace(0, 2 * math.pi, 120, endpoint=False):
                p = np.array([R * math.cos(t) * math.cos(tilt), R * math.cos(t) * math.sin(tilt), R * math.sin(t)])
                ring_pts.append(ctr + p)
            g.tube(ring_pts, th * 0.5, closed=True)
            n = 13 if kind != "three-stone-huggie" else 3
            span = 1.6 * math.pi if kind != "three-stone-huggie" else 0.9
            for i in range(n):
                t = -math.pi / 2 - span / 2 + span * (i + 0.5) / n + (0 if kind != "three-stone-huggie" else math.pi)
                if kind == "three-stone-huggie":
                    t = math.pi / 2 - 0.45 + 0.45 * i
                p = np.array([R * math.cos(t) * math.cos(tilt), R * math.cos(t) * math.sin(tilt), R * math.sin(t)])
                # stones face the viewer on the front of the hoop
                nrm = np.array([-math.sin(tilt), -math.cos(tilt) * 1.0, 0]) * 0.6 + p / R * 0.8
                if kind in ("hoop-out",):
                    nrm = p / R
                c = colour if (colour and i % 2 == 0) else None
                sz = 0.11 if kind != "three-stone-huggie" else 0.19
                g.setting("round", ctr + p * (1 + th / R * 0.6), sz, nrm, 0, c)
        elif kind == "drop":
            g.setting("round", (x, 0, 0.55), 0.22, (0, -1, 0.1), 0, None)
            g.rod((x, 0.02, 0.33), (x, 0.02, 0.18), 0.025)
            sz = 0.36
            g.setting(shape, (x, 0, -0.2 - sz * 0.4), sz, (0, -1, 0.1), 180 if shape == "pear" else 0, None)
        elif kind == "drop-colour":
            stud(g, "emerald", None, x, 0.26, halo=1)
            g.rod((x, 0.02, -0.38), (x, 0.02, -0.55), 0.025)
            # pear halo below
            sz = 0.28
            zc = -0.95
            g.setting("pear", (x, 0, zc), sz, (0, -1, 0.1), 180, colour)
            out = S.resample(S.outlines["pear"], 400)
            pts = [(x - q[0] * sz * 1.3, 0.03, zc - q[1] * sz * 1.3) for q in out]
            g.tube(pts[::4], 0.025, closed=True)
            for i in np.linspace(0, 400, 26, endpoint=False).astype(int):
                g.stone("round", pts[i], 0.045, (0, -1, 0.12))


# ------------------------------------------------------------- pendants
def chain(g, top_y, bail, spread=1.4, droop=0.0):
    for sgn in (-1, 1):
        pts = []
        for i in range(40):
            u = i / 39
            x = bail[0] + sgn * spread * u
            z = bail[2] + (top_y - bail[2]) * (u ** 0.9)
            pts.append((x, 0.05, z))
        g.tube(pts, 0.018)


def kind_pendant(g, kind, shape, colour):
    if kind == "pendant-solitaire":
        g.setting("round", (0, 0, 0), 0.5, (0, -1, 0.1), 45, colour)
        g.tube([(0, 0.05, 0.55), (0, 0.1, 0.7), (0, 0.05, 0.85)], 0.04)
        chain(g, 2.2, (0, 0, 0.75))
    elif kind == "pendant-halo":
        stud(g, "round", colour, 0, 0.42, halo=1)
        g.tube([(0, 0.06, 0.66), (0, 0.12, 0.82), (0, 0.06, 0.98)], 0.04)
        chain(g, 2.3, (0, 0, 0.9))
    elif kind == "cross":
        for i in range(11):
            g.stone("round", (0, 0, 0.7 - i * 0.17), 0.08, (0, -1, 0.08))
        for i in range(-3, 4):
            if i:
                g.stone("round", (i * 0.17, 0, 0.36), 0.08, (0, -1, 0.08))
        g.add({"type": "cube", "to_world": T().translate([0, 0.1, -0.15]) @ T().scale([0.065, 0.03, 0.95]), "bsdf": g.metal})
        g.add({"type": "cube", "to_world": T().translate([0, 0.1, 0.36]) @ T().scale([0.6, 0.03, 0.065]), "bsdf": g.metal})
        g.tube([(0, 0.05, 0.8), (0, 0.1, 0.95), (0, 0.05, 1.1)], 0.035)
        chain(g, 2.4, (0, 0, 1.0), 1.0)
    elif kind == "heart-outline":
        out = S.resample(S.outlines["heart"], 400)
        pts = [(q[0] * 0.8, 0.02, q[1] * 0.8) for q in out]
        g.tube(pts[::4], 0.025, closed=True)
        for i in np.linspace(0, 400, 22, endpoint=False).astype(int):
            g.setting("round", (pts[i][0], 0, pts[i][2]), 0.075, (0, -1, 0.1), 0, None)
        chain(g, 2.0, (0, 0, 0.62), 1.6)
    elif kind == "circle-colour":
        n = 16
        for i in range(n):
            a = 2 * math.pi * i / n
            c = colour if i % 2 == 0 else None
            g.setting("round", (0.6 * math.cos(a), 0, 0.6 * math.sin(a)), 0.1, (0, -1, 0.1), 0, c)
        pts = [(0.6 * math.cos(t), 0.04, 0.6 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 80, endpoint=False)]
        g.tube(pts, 0.03, closed=True)
        chain(g, 2.0, (0, 0, 0.72), 1.2)


def necklace_curve(n, w=1.6, h=1.5):
    """A necklace laid out as a soft U, seen from the front."""
    pts = []
    for i in range(n):
        t = -1 + 2 * i / (n - 1)
        pts.append((w * math.sin(t * 1.25), 0.0, -h * math.cos(t * 1.25) + 0.2 * t * t))
    return pts


def kind_necklace(g, kind, shape, colour):
    if kind in ("tennis-necklace", "graduated"):
        n = 46
        pts = necklace_curve(n, 1.3, 1.2)
        for i, p in enumerate(pts):
            u = abs(i - (n - 1) / 2) / ((n - 1) / 2)
            sz = 0.07 if kind == "tennis-necklace" else 0.045 + 0.075 * (1 - u) ** 2
            g.stone("round", p, sz, (0, -1, 0.15))
            g.ball((p[0], 0.03, p[2]), sz * 0.9)
    elif kind == "station":
        pts = necklace_curve(120)
        g.tube(pts, 0.012)
        for i in np.linspace(8, 111, 8).astype(int):
            p = pts[i]
            g.stone("round", p, 0.06, (0, -1, 0.15))
            ring = [(p[0] + 0.07 * math.cos(t), 0.01, p[2] + 0.07 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 24, endpoint=False)]
            g.tube(ring, 0.014, closed=True)


# ------------------------------------------------------------- bracelets
def kind_bracelet(g, kind, shape, colour):
    a, b = 1.3, 1.0
    n = {"tennis": 30, "bangle": 44}[kind if kind in ("tennis", "bangle") else "tennis"]
    shapes = ["round"] * n
    if shape == "mixed":
        cyc = ["oval", "emerald", "pear", "round", "princess", "marquise"]
        shapes = [cyc[i % len(cyc)] for i in range(n)]
    elif shape != "round":
        shapes = [shape] * n
        n = 24 if shape in ("oval", "pear") else 26
        shapes = shapes[:n]
    size = 0.125 if kind == "tennis" else 0.075
    if shape in ("oval", "pear", "emerald"):
        size = 0.13
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        pts.append((a * math.cos(t), b * math.sin(t), 0.0))
    # bracelet lies tilted, seen from three-quarter above
    rail = [(a * math.cos(t), b * math.sin(t), 0.0) for t in np.linspace(0, 2 * math.pi, 200, endpoint=False)]
    for off in (-0.6, 0.6):
        g.tube([(p[0], p[1], p[2] + off * size - size * 0.6) for p in rail], size * 0.18, closed=True)
    for i, p in enumerate(pts):
        t = 2 * math.pi * i / n
        nrm = (math.cos(t) * 0.55, math.sin(t) * 0.55, 1)
        c = colour if (colour and i % 2 == 0) else None
        sh = shapes[i]
        spin = math.degrees(t) + (90 if shape in ("oval", "pear") else 0)
        if shape == "emerald":
            spin = math.degrees(t)
        g.stone(sh, p, size, nrm, spin, c)
        for sgn in (-1, 1):
            tt = t + sgn * math.pi / n * 0.85
            g.ball((a * math.cos(tt) * 1.0, b * math.sin(tt), size * 0.35), size * 0.22)
    if kind == "tennis":
        g.add({"type": "cube", "to_world": T().translate([0, -b - 0.05, -size * 0.4]) @ T().scale([size * 1.4, size * 0.5, size * 0.9]), "bsdf": g.metal})


CATS = {
    "ring": kind_ring, "earring": kind_earring, "pendant": kind_pendant,
    "necklace": kind_necklace, "bracelet": kind_bracelet,
}
KIND_CAT = {}
for k in ["eternity", "five-stone", "seven-stone", "five-stone-colour", "seven-stone-colour", "trillion-side",
          "bridal-oval-double", "bridal-radiant-halo", "bridal-radiant-cluster", "bridal-heart-halo",
          "bridal-pear-chevron", "bridal-pear-halo", "bridal-oval-halo-pears", "bridal-pear-halo-crown",
          "bridal-radiant-trapezoid", "bridal-pear-halo-pears", "bridal-oval-trillion", "bridal-oval-trapezoid"]:
    KIND_CAT[k] = "ring"
for k in ["studs", "halo-studs", "cluster-studs", "illusion", "hoop-inout", "hoop-out", "hoop-inout-colour",
          "three-stone-huggie", "drop", "drop-colour"]:
    KIND_CAT[k] = "earring"
for k in ["pendant-solitaire", "pendant-halo", "cross", "heart-outline", "circle-colour"]:
    KIND_CAT[k] = "pendant"
for k in ["tennis-necklace", "graduated", "station"]:
    KIND_CAT[k] = "necklace"
for k in ["tennis", "bangle"]:
    KIND_CAT[k] = "bracelet"


def build(kind, metal, shape, colour, spp, res, ior, mask=False):
    g = Scene(metal, ior, mask)
    cat = KIND_CAT[kind]
    CATS[cat](g, kind, shape, colour)
    if cat == "ring":
        g.camera(*RING_CAM, res, spp)
    elif cat in ("earring", "pendant"):
        g.camera((0, -9, 1.6), (0, 0, 0.1 if cat == "earring" else 0.5), 24, res, spp)
    elif cat == "necklace":
        g.camera((0, -9, 2.2), (0, 0, -0.5), 30, res, spp)
    else:
        g.camera((0, -3.6, 5.6), (0, 0, 0), 32, res, spp)
    return g.d


# Linear tints applied to the white-metal render where the matte says "metal".
TINTS = {
    "white": (1.0, 1.0, 1.0),
    "yellow": (1.12, 0.82, 0.38),
    "rose": (1.12, 0.76, 0.64),
    "platinum": (0.92, 0.93, 0.95),
    "silver": (1.03, 1.03, 1.04),
}


def _pass(kind, shape, colour, spp, res, ior, mask=False):
    return np.array(mi.render(mi.load_dict(build(kind, "white", shape, colour, spp, res, ior, mask=mask))))


def _matte(kind, shape, colour, res):
    """Where the metal is: 1 on metal, 0 on stones and background."""
    m = _pass(kind, shape, colour, 16, res, 2.417, mask=True)
    return np.clip(m[..., :3].mean(-1) / np.maximum(m[..., 3], 1e-4), 0, 1), m[..., 3]


def _lum(im):
    return im[..., :3].mean(-1)


def render(kind, shape, colour, stem, spp, res, tries=4):
    """One white-metal render with fire, then every metal by tinting.

    Each refractive-index pass is checked against the others on the metal,
    which does not change with the index: a pass that disagrees there (a rare
    glitch that shows as a coloured band) is rendered again.
    """
    iors = (-0.025, 0.0, 0.032)
    matte, malpha = _matte(kind, shape, colour, res)
    metal = (matte > 0.85) & (malpha > 0.9)
    passes = [_pass(kind, shape, colour, spp, res, 2.417 + d) for d in iors]
    for _ in range(tries):
        lums = np.stack([_lum(p) for p in passes])
        med = np.median(lums, axis=0)
        bad = []
        for k in range(3):
            diff = np.abs(lums[k] - med)[metal]
            if diff.size and (diff > 0.08 + 0.25 * med[metal]).mean() > 0.01:
                bad.append(k)
        # Metal that came out black in every pass is a glitch too.
        dark = (_lum(passes[1])[metal] < 0.04).mean() if metal.any() else 0
        if not bad and dark > 0.03:
            bad = [0, 1, 2]
        if not bad:
            break
        print("  redo pass", bad, kind, shape, colour or "", flush=True)
        for k in bad:
            passes[k] = _pass(kind, shape, colour, spp, res, 2.417 + iors[k])
    alpha = passes[1][..., 3]
    fire = np.dstack([passes[k][..., k] for k in range(3)])
    # Metal has no fire: take it from the middle pass, so it stays neutral.
    mid = passes[1][..., :3]
    mt = matte[..., None]
    base = fire * (1 - mt) + mid * mt
    for metal_name, tint in TINTS.items():
        rgb = base * (1 - mt) + base * mt * np.array(tint)
        RG.finish(np.dstack([rgb, alpha]), stem.replace("{metal}", metal_name), size=int(os.environ.get("OUTSZ", "900")))


def check(kind, shape, colour, stem, res):
    """Score an existing render: coloured pixels on the metal of the silver version."""
    from PIL import Image
    matte, malpha = _matte(kind, shape, colour, res)
    tile = "/tmp/r2/_matte.webp"
    inv = np.dstack([1 - matte] * 3 + [malpha])
    RG.finish(inv, tile, size=int(os.environ.get("OUTSZ", "900")))
    t = np.asarray(Image.open(tile).convert("L"), float) / 255
    im = Image.open(stem.replace("{metal}", "silver")).convert("RGB")
    hsv = np.asarray(im.convert("HSV"), float) / 255
    region = t < 0.12
    if not region.any():
        return 0.0
    sat = (hsv[..., 1] > 0.25) & (hsv[..., 2] > 0.2)
    return float(sat[region].mean() * 100)


if __name__ == "__main__":
    os.makedirs("/tmp/r2/mesh", exist_ok=True)
    if not os.path.exists("/tmp/r2/env_ring.exr"):
        RG.make_env("/tmp/r2/env_ring.exr")
    os.makedirs(OUT, exist_ok=True)
    spp = int(os.environ.get("SPP", "64"))
    res = int(os.environ.get("RES", "700"))
    for spec in sys.argv[1:]:
        parts = spec.split(":")
        kind, shape = parts[:2]
        colour = parts[2] if len(parts) > 2 else None
        stem = os.path.join(OUT, "%s-{metal}-%s%s.webp" % (kind, shape, "-" + colour if colour else ""))
        if os.environ.get("CHECK"):
            print("score %.2f %s" % (check(kind, shape, colour, stem, res), spec), flush=True)
            continue
        if os.path.exists(stem.replace("{metal}", "silver")) and not os.environ.get("FORCE"):
            continue
        render(kind, shape, colour, stem, spp, res)
        print("done", spec, flush=True)
