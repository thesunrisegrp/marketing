"""Every ring in the catalogue, modelled on the bench."""
import math

import numpy as np

import bench as B

R0, T0 = 1.0, 0.16
TOP = R0 + T0
# Half the longest side of a centre stone, by shape.
SIZE = {"round": 0.43, "oval": 0.52, "emerald": 0.50, "pear": 0.55, "marquise": 0.63, "radiant": 0.50, "cushion": 0.45,
        "princess": 0.37, "asscher": 0.39, "heart": 0.43, "trillion": 0.42, "baguette": 0.4}
CLAW = {"round": "round6", "pear": "pear5", "oval": "oval", "heart": "heart5"}


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def seat(shape, s, k=0.93):
    """Height of the girdle so that the stone sits down into the band."""
    return TOP + B.DEPTH[shape] * s * k - 0.02


def at(deg, r, y=0.0):
    a = math.radians(deg)
    return np.array([r * math.sin(a), y, r * math.cos(a)]), np.array([math.sin(a), 0, math.cos(a)])


def shoulders(g, z, x, a=36, r=0.055, mat="metal", y=0.0):
    """Cathedral arches from the band up to the head."""
    for sg in (-1, 1):
        p0, _ = at(sg * a, TOP - 0.05)
        p1, _ = at(sg * (a * 0.62), TOP + (z - TOP) * 0.18 + 0.03)
        p2 = np.array([sg * x, y, z])
        C = B.bezier([p0, p1, p2], 14)
        u = np.linspace(0, 1, len(C))
        g.sweep(C, r * np.interp(u, [0, 0.5, 1], [1.25, 1.0, 0.8]), mat, m=14, squash=(1.0, 1.35), normals=np.tile([0.0, 0, 1], (len(C), 1)))


def head(g, shape, s=None, spin=0.0, mat="metal", stone="diamond", where=None, claw=0.072, pos=None, normal=(0, 0, 1), rails=(0.36, 0.84)):
    s = s or SIZE[shape]
    p = (0, 0, seat(shape, s)) if pos is None else pos
    loc = B.Local(g, p, normal, spin)
    loc.claws(shape, s, mat, stone, where or CLAW.get(shape, shape), claw, rails)
    return loc


def plain(g, **k):
    d = dict(w=0.19, t=T0, dome=0.5)
    d.update(k)
    return B.shank(g, **d)


def pave_band(g, span=62, r=0.062, w=0.19, stone="diamond", dome=0.12, **k):
    P = plain(g, w=w, dome=dome, **k)
    for sg in (-1, 1):
        B.pave(g, *P, sg * 14, sg * span, r, stone=stone)
    return P


# ------------------------------------------------------------ solitaires
def solitaire(shape, colour=None, **k):
    g = B.Piece()
    plain(g)
    head(g, shape, stone=colour or "diamond")
    return g


def two_tone(shape, colour=None):
    g = B.Piece()
    plain(g, w=0.17)
    head(g, shape, mat="whitemetal", stone=colour or "diamond")
    return g


def cathedral(shape, colour=None):
    g = B.Piece()
    s = SIZE[shape]
    plain(g, w=0.18, wf=lambda a: 1 - 0.18 * math.exp(-(a / 30) ** 2))
    z = seat(shape, s, 1.12)
    head(g, shape, s, pos=(0, 0, z), stone=colour or "diamond")
    shoulders(g, z - B.DEPTH[shape] * s * 0.40, s * (0.42 if shape in ("oval", "emerald", "pear", "marquise", "radiant") else 0.6))
    return g


def six_claw(shape, colour=None):
    g = B.Piece()
    plain(g, w=0.22, t=0.17, dome=0.7)
    s = SIZE[shape] * 1.04
    head(g, shape, s, where={"oval": "oval6", "round": "round6", "pear": "pear5"}[shape], claw=0.085, stone=colour or "diamond", pos=(0, 0, seat(shape, s, 1.04)))
    return g


def half_bezel(shape, colour=None):
    """Metal cradles the two ends of the stone and leaves its sides open."""
    g = B.Piece()
    plain(g, w=0.18)
    s = SIZE[shape]
    ew = shape == "oval"
    loc = B.Local(g, (0, 0, TOP + s * 0.40), spin=90 if ew else 0)
    span = {"pear": [(228, 312), (72, 108)], "oval": [(52, 128), (232, 308)], "radiant": [(50, 130), (230, 310)], "emerald": [(52, 128), (232, 308)]}[shape]
    loc.bezel(shape, s, wall=0.105, part=span, stone=colour or "diamond", depth=0.46)
    # a cradle that joins both ends to the band
    P, N, _ = B.offset_outline(shape, s * 0.60, 0.02, 160)
    g.sweep(loc.w(np.c_[P, np.full(len(P), -0.40 * s)]), 0.04, closed=True, m=10)
    for sg in (-1, 1):
        g.sweep(loc.w(B.bezier([(0, sg * s * 0.86, -0.32 * s), (0, sg * s * 0.56, -0.42 * s), (0, sg * s * 0.10, -0.50 * s)], 10)), 0.050, m=12)
    return g


def _bypass_band(g, gap=0.24, over=16, w=0.17, lift=0.0, tip=0.7, a=(95, 178), **k):
    """One open band whose ends pass on either side of the stone."""
    # angle from the bottom of the finger: phi in -(180+over)..(180+over)
    def yy(t):
        p = t - 180
        return math.copysign(1, p) * gap * float(smooth(abs(p), *a))

    def rr(t):
        p = abs(t - 180)
        return lift * float(smooth(p, 140, 180 + over))

    def wf(t):
        p = abs(t - 180)
        return 1 - (1 - tip) * float(smooth(p, 130, 180 + over))
    return B.shank(g, w=w, t=T0, dome=0.55, a0=-over, a1=360 + over, y=yy, r=rr, wf=wf, n=320, **k)


def bypass(shape, colour=None):
    g = B.Piece()
    s = SIZE[shape] * 0.95
    _bypass_band(g, gap=s * 0.52, over=20, lift=0.16)
    z = seat(shape, s, 0.80)
    loc = B.Local(g, (0, 0, z), spin=-52 if shape != "princess" else 45)
    loc.claws(shape, s, stone=colour or "diamond", where={"pear": "pear", "marquise": "marquise2"}.get(shape, shape), claw=0.08)
    return g


def open_marquise(shape="marquise", colour=None):
    """A pave band that stops beside a marquise and picks up again after it."""
    g = B.Piece()
    P = B.shank(g, w=0.17, t=T0, dome=0.15, a0=24, a1=352, tf=lambda a: 1)
    B.pave(g, *P, 262, 350, 0.058)
    s = 0.60
    loc = B.Local(g, at(-6, TOP + 0.24)[0], at(-6, 1)[1], spin=8)
    loc.claws("marquise", s, where="marquise2", claw=0.085, stone=colour or "diamond")
    p, n = at(24, TOP - 0.03)
    g.ball(p, 0.10)
    return g


def split_shoulder(shape, colour=None):
    g = B.Piece()
    s = SIZE[shape]
    for sg in (-1, 1):
        B.shank(g, w=0.19, t=T0, dome=0.55, y=lambda a, sg=sg: sg * 0.17 * (1 - float(smooth(abs(a), 14, 62))),
                r=lambda a: 0.10 * (1 - float(smooth(abs(a), 8, 44))), wf=lambda a: 1 - 0.52 * (1 - float(smooth(abs(a), 30, 80))))
    head(g, shape, s, pos=(0, 0, seat(shape, s, 1.05)), stone=colour or "diamond", claw=0.08)
    return g


def chevron_heart(shape="heart", colour=None):
    g = B.Piece()

    def yy(a):
        return -0.36 * max(0.0, 1 - math.sqrt((a / 40) ** 2 + 0.012)) if abs(a) < 40 else 0.0
    B.shank(g, w=0.22, t=0.17, dome=0.5, y=yy, n=360, knife=0.35)
    s = 0.40
    loc = B.Local(g, (0, 0.05, TOP + 0.15), (0, -0.10, 1))
    loc.claws("heart", s, where="heart", claw=0.085, stone=colour or "diamond", foot=0.9)
    g.sweep(B.bezier([(0, -0.30, TOP - 0.03), (0, -0.12, TOP - 0.02), (0, 0.06, TOP - 0.06)], 10), 0.05, m=12)
    return g


def tapered(shape, colour=None):
    g = B.Piece()
    B.shank(g, w=0.30, t=0.15, dome=0.25, wf=lambda a: 0.62 + 0.50 * (1 - float(smooth(abs(a), 0, 70))) if abs(a) > 0 else 1.12)
    s = SIZE[shape] * 1.12
    loc = B.Local(g, (0, 0, seat(shape, s, 0.98)))
    loc.claws(shape, s, claw=0.10, rails=(0.30, 0.62), stone=colour or "diamond")
    return g


def east_west(shape, colour=None):
    g = B.Piece()
    s = SIZE[shape] * 1.02
    B.shank(g, w=0.19, t=T0, dome=0.5, r=lambda a: 0.05 * (1 - float(smooth(abs(a), 10, 50))))
    z = seat(shape, s, 0.92)
    if shape == "marquise":
        loc = B.Local(g, (0, 0, z), spin=90)
        loc.claws(shape, s, where="marquise2", claw=0.10, stone=colour or "diamond")
        shoulders(g, z - 0.06, s * 0.92, a=46, r=0.07)
    else:
        loc = B.Local(g, (0, 0, z), spin=90)
        loc.claws(shape, s, claw=0.08, stone=colour or "diamond")
    return g


def wide_band(shape="emerald", colour=None):
    g = B.Piece()
    B.shank(g, w=0.44, t=0.13, dome=0.10)
    s = SIZE[shape] * 1.05
    loc = B.Local(g, (0, 0, seat(shape, s, 0.98) - 0.03))
    loc.claws(shape, s, claw=0.09, stone=colour or "diamond")
    return g


def saddle_bezel(shape="oval", colour=None):
    """An oval lying across the finger between two flowing bands."""
    g = B.Piece()
    for sg in (-1, 1):
        B.shank(g, w=0.26, t=0.17, dome=0.6, y=lambda a, sg=sg: sg * 0.27 * (1 - float(smooth(abs(a), 6, 88))) + (0.05 if sg > 0 else -0.02) * (1 - float(smooth(abs(a), 0, 70))),
                wf=lambda a: 1 - 0.30 * (1 - float(smooth(abs(a), 20, 100))))
    B.Local(g, (0, 0.02, TOP + 0.13), spin=90).bezel("oval", 0.60, wall=0.105, stone=colour or "diamond", depth=0.55)
    return g


def dome_marquise(shape="marquise", colour=None):
    g = B.Piece()
    B.shank(g, w=0.40, t=0.17, dome=0.75, wf=lambda a: 0.62 + 0.55 * math.exp(-(a / 48) ** 2), tf=lambda a: 1 + 0.75 * math.exp(-(a / 42) ** 2))
    loc = B.Local(g, (0, 0, 1.0 + 0.17 * 1.75 + 0.045))
    loc.claws("marquise", 0.40, where="marquise2", claw=0.13, rails=(), stone=colour or "diamond")
    return g


def tilt_bezel(shape="pear", colour=None):
    g = B.Piece()
    B.shank(g, w=0.19, t=T0, dome=0.6, y=lambda a: 0.17 * math.sin(math.radians(a * 2.2)) * math.exp(-(a / 62) ** 2))
    B.Local(g, (-0.05, 0.02, TOP + 0.22), spin=52).bezel("pear", 0.50, wall=0.10, stone=colour or "diamond", depth=0.7)
    return g


def bezel_split(shape, colour=None):
    g = B.Piece()
    s = SIZE[shape] * 0.96
    ew = shape == "oval"
    for sg in (-1, 1):
        B.shank(g, w=0.19, t=T0, dome=0.55, y=lambda a, sg=sg: sg * (0.26 if not ew else 0.20) * (1 - float(smooth(abs(a), 14, 66))),
                wf=lambda a: 1 - 0.45 * (1 - float(smooth(abs(a), 30, 84))), r=lambda a: 0.05 * (1 - float(smooth(abs(a), 8, 44))))
    B.Local(g, (0, 0, TOP + 0.20), spin=90 if ew else 0).bezel(shape, s, wall=0.10, stone=colour or "diamond", depth=0.66)
    return g


def bezel_tapered(shape, colour=None):
    """A bezel on a band that swells towards the stone."""
    g = B.Piece()
    s = SIZE[shape] * 0.95
    B.shank(g, w=0.30, t=0.16, dome=0.5, knife=0.45, wf=lambda a: 0.62 + 0.62 * math.exp(-(a / 46) ** 2), tf=lambda a: 1 + 0.35 * math.exp(-(a / 40) ** 2))
    B.Local(g, (0, 0, TOP + 0.24), spin={"emerald": 0, "oval": 0, "pear": 90}[shape]).bezel(shape, s, wall=0.105, stone=colour or "diamond", depth=0.7)
    return g


def signet_pear(shape="pear", colour=None):
    g = B.Piece()
    B.shank(g, w=0.34, t=0.15, dome=0.45, wf=lambda a: 0.52 + 1.05 * math.exp(-(a / 40) ** 2), tf=lambda a: 1 + 0.75 * math.exp(-(a / 36) ** 2))
    B.Local(g, (0, 0, 1.0 + 0.15 * 1.75 + 0.02), spin=90).bezel("pear", 0.50, wall=0.13, stone=colour or "diamond", depth=0.4, flare=1.0)
    return g


def wrap_cushion(shape="cushion", colour=None):
    """A stone held across three bands, the outer two folding over its ends."""
    g = B.Piece()
    for sg in (-1, 1):
        B.shank(g, w=0.24, t=0.16, dome=0.6, y=lambda a, sg=sg: sg * (0.13 + 0.27 * (1 - float(smooth(abs(a), 6, 78)))), r=lambda a: 0.12 * (1 - float(smooth(abs(a), 0, 60))))
    B.shank(g, w=0.17, t=0.15, dome=0.6, a0=24, a1=336)
    loc = B.Local(g, (0, 0, TOP + 0.24), spin=90)
    loc.bezel("radiant" if shape == "radiant" else "cushion", 0.50, wall=0.11, part=[(48, 132), (228, 312)], stone=colour or "diamond", depth=0.7)
    return g


def bezel_bold(shape="cushion", colour=None):
    g = B.Piece()
    B.shank(g, w=0.26, t=0.13, dome=0.15)
    B.Local(g, (0, 0, TOP + 0.26)).bezel(shape, 0.58, wall=0.12, stone=colour or "diamond", depth=0.62)
    return g


def knife_edge(shape="pear", colour=None):
    g = B.Piece()
    B.shank(g, w=0.24, t=0.18, knife=0.85)
    s = 0.60
    B.Local(g, (0, 0, seat("pear", s, 1.0) + 0.02), spin=180).claws("pear", s, where="pear5", claw=0.07, stone=colour or "diamond")
    return g


# --------------------------------------------------------------- two stones
def _pair(g, a, b, setting, da=17, dy=0.10, wall=0.11, r=None, mat="metal"):
    """a, b: (shape, half length, spin, stone)."""
    for (shape, s, spin, stone), sg in ((a, -1), (b, 1)):
        rr = TOP + (0.22 if setting == "bezel" else B.DEPTH[shape] * s * 0.72)
        p, n = at(sg * da, r or rr, sg * dy)
        loc = B.Local(g, p, B.unit(n * np.array([0.62, 1, 1])), spin)
        if setting == "bezel":
            loc.bezel(shape, s, wall=wall, stone=stone, depth=0.7)
        else:
            loc.claws(shape, s, mat, stone, where={"pear": "pear", "marquise": "marquise2"}.get(shape), claw=0.085)


def duo_bezel(pair, colour=None):
    g = B.Piece()
    B.shank(g, w=0.24, t=0.15, dome=0.35, y=lambda a: 0.07 * math.sin(math.radians(a)) * math.exp(-(a / 70) ** 2))
    d = "diamond"
    a, b = {
        "oval-pear": (("oval", 0.42, 30, d), ("pear", 0.50, -22, d)),
        "emerald-heart": (("emerald", 0.45, 24, d), ("heart", 0.38, -20, d)),
        "pear-pear": (("pear", 0.37, 168, d), ("pear", 0.50, -14, d)),
        "petite-pear": (("pear", 0.30, 78, d), ("pear", 0.52, 20, d)),
    }[pair]
    _pair(g, a, b, "bezel", da=20, dy=0.13)
    return g


def duo_wave(shape="oval", colour=None):
    g = B.Piece()
    B.shank(g, w=0.19, t=T0, dome=0.6, y=lambda a: -0.20 * math.exp(-(a / 26) ** 2), n=320)
    p, n = at(-8, TOP + 0.21, 0.02)
    B.Local(g, p, n, 62).claws("oval", 0.46, claw=0.08, stone=colour or "diamond")
    p, n = at(23, TOP + 0.09, 0.03)
    B.Local(g, p, n, 0).claws("round", 0.17, claw=0.12)
    return g


def duo_emeralds(shape="emerald", colour=None):
    g = B.Piece()
    P = _bypass_band(g, gap=0.30, over=8, w=0.20, tip=1.0)
    B.pave(g, *P, 8, 70, 0.064)
    B.pave(g, *P, 290, 352, 0.064)
    for sg in (-1, 1):
        p, n = at(sg * 4, TOP + 0.20, sg * 0.46)
        B.Local(g, p, n, 0).bezel("emerald", 0.40, wall=0.09, stone=colour if (colour and sg < 0) else "diamond", depth=0.7)
    return g


def pear_dot(shape="pear", colour=None):
    g = B.Piece()
    _bypass_band(g, gap=0.20, over=14, w=0.16)
    s = 0.60
    B.Local(g, (0.0, 0.16, seat("pear", s, 0.95))).claws("pear", s, where="pear5", claw=0.07, stone=colour or "diamond")
    p, n = at(-26, TOP + 0.10, -0.36)
    B.Local(g, p, B.unit(n + np.array([0, -0.4, 0]))).bezel("round", 0.17, wall=0.2)
    return g


def duo_claw(pair, colour=None):
    g = B.Piece()
    plain(g, w=0.20)
    d, c = "diamond", colour or "diamond"
    a, b = {
        "emerald-pear": (("emerald", 0.42, 8, d), ("pear", 0.46, -10, d)),
        "radiant-oval": (("radiant", 0.46, 6, d), ("oval", 0.46, -6, d)),
        "pears": (("pear", 0.52, 150, c), ("pear", 0.42, -40, d)),
        "radiant-pear": (("radiant", 0.42, 20, c), ("pear", 0.50, 160, d)),
        "garnet-amethyst": (("emerald", 0.46, 18, "garnet"), ("pear", 0.46, -38, "amethyst")),
        "tanzanite-pear": (("emerald", 0.42, 6, "tanzanite"), ("pear", 0.44, -10, d)),
        "emerald-aquamarine": (("emerald", 0.44, 4, d), ("pear", 0.46, -10, "aquamarine")),
    }[pair]
    _pair(g, a, b, "claw", da=17.5, dy=0.03)
    return g


def duo_bypass(shape="pear", colour=None):
    """Two pears top to tail on a band that sweeps past itself."""
    g = B.Piece()
    _bypass_band(g, gap=0.34, over=10, w=0.17, tip=0.8)
    for sg, st in ((-1, colour or "diamond"), (1, "diamond")):
        p, n = at(sg * -5, TOP + 0.26, sg * 0.40)
        B.Local(g, p, B.unit(n + np.array([0, sg * 0.10, 0])), 64 if sg > 0 else 244).claws("pear", 0.50, where="pear", claw=0.08, stone=st)
    return g


def duo_loop(shape="pear", colour=None):
    g = B.Piece()
    _bypass_band(g, gap=0.12, over=4, w=0.17)
    for sg in (-1, 1):
        p, n = at(sg * 20, TOP + 0.24, 0.05 * sg)
        loc = B.Local(g, p, n, sg * -28)
        loc.claws("pear", 0.46, where="pear", claw=0.06, rails=(0.4,), stone=colour if (colour and sg < 0) else "diamond")
        P, N, _ = B.offset_outline("pear", 0.46, 0.05, 240)
        g.sweep(loc.w(np.c_[P, np.full(len(P), -0.02)]), 0.045, closed=True, m=12)
    return g


def open_duo(shape="emerald", colour=None):
    """An open ring with a stone on each end."""
    g = B.Piece()
    B.shank(g, w=0.18, t=T0, dome=0.5, a0=26, a1=334)
    p, n = at(-27, TOP + 0.24)
    B.Local(g, p, n, 0).claws("emerald", 0.42, claw=0.08)
    p, n = at(28, TOP + 0.20)
    B.Local(g, p, n, -30).claws("pear", 0.52, where="pear5", claw=0.07, stone=colour or "diamond")
    return g


def duo_trillion(shape="trillion", colour=None):
    g = B.Piece()
    wf = lambda a: 0.5 + 0.75 * math.exp(-(a / 48) ** 2)
    tf = lambda a: 1 + 0.4 * math.exp(-(a / 44) ** 2)
    B.shank(g, w=0.42, t=0.15, dome=0.25, wf=wf, tf=tf)
    # a fine line of pink enamel let into each shoulder
    for sg in (-1, 1):
        B.shank(g, R=1.0, w=0.050, t=0.080, dome=0.2, mat="enamel-pink", a0=-118, a1=118, y=lambda a, sg=sg: sg * 0.115 * wf(a), r=lambda a: 0.15 * tf(a) - 0.074)
    for sg, st, spin in ((-1, colour or "pink-sapphire", 90), (1, "diamond", -90)):
        p, n = at(sg * 17, 1.0 + 0.15 * 1.4 + 0.10)
        B.Local(g, p, n, spin).claws("trillion", 0.40, claw=0.07, rails=(), stone=st)
    return g


def leaf_cluster(shape="pear", colour=None):
    g = B.Piece()
    plain(g, w=0.16)
    p, n = at(-13, TOP + 0.17)
    B.Local(g, p, n, 90).claws("pear", 0.40, where="pear", claw=0.085, stone=colour or "diamond")
    for sg in (-1, 1):
        p, n = at(17, TOP + 0.13, sg * 0.15)
        B.Local(g, p, n, -90 + sg * 34).claws("marquise", 0.27, where="marquise2", claw=0.11)
    return g


def duo_trillion_halo(shape="trillion", colour=None):
    g = B.Piece()
    P = _bypass_band(g, gap=0.34, over=8, w=0.26, tip=1.0)
    B.pave(g, *P, 12, 100, 0.105, shape="baguette", step=0.098, beads=False)
    B.pave(g, *P, 260, 348, 0.105, shape="baguette", step=0.098, beads=False)
    c = colour or "yellow"
    for sg, st, hal in ((1, "diamond", c), (-1, c, "diamond")):
        p, n = at(sg * -10, TOP + 0.24, sg * 0.40)
        loc = B.Local(g, p, n, 10 if sg > 0 else 178)
        loc.claws("trillion", 0.38, claw=0.07, stone=st)
        loc.row("trillion", 0.38, 0.085, 0.056, stone=hal, z=-0.03)
    return g


def duo_halo(shape="pear", colour=None):
    g = B.Piece()
    c = colour or "yellow"
    P = _bypass_band(g, gap=0.30, over=6, w=0.22, tip=1.0)
    B.pave(g, *P, 12, 95, 0.066, stone=c)
    B.pave(g, *P, 265, 348, 0.066, stone=c)
    for sg, sh, st, spin in ((1, "pear", c, 118), (-1, "marquise", "diamond", 128)):
        p, n = at(sg * -7, TOP + 0.24, sg * 0.36)
        loc = B.Local(g, p, n, spin)
        s = 0.44 if sh == "pear" else 0.50
        loc.claws(sh, s, where={"pear": "pear", "marquise": "marquise2"}[sh], claw=0.07, stone=st)
        loc.row(sh, s, 0.085, 0.058, stone="diamond" if sg < 0 else c, z=-0.03)
    return g


def duo_pave_pears(shape="pear", colour=None):
    g = B.Piece()
    P = _bypass_band(g, gap=0.22, over=10, w=0.20, tip=1.0)
    B.pave(g, *P, 6, 78, 0.062)
    B.pave(g, *P, 282, 354, 0.062)
    for sg, st in ((-1, colour or "emerald"), (1, "diamond")):
        p, n = at(sg * 15, TOP + 0.24, -0.16)
        B.Local(g, p, B.unit(n + np.array([0, -0.25, 0])), 180 - sg * 26).claws("pear", 0.50, where="pear", claw=0.085, stone=st)
    return g


# -------------------------------------------------------------- three stones
def snug(g, loc, outline, side, ss, sg, spin, mat="metal", stone="diamond", claw=0.10, tilt=21.0, drop=0.10, gap=0.022):
    """A side stone tucked against the centre one: its inner edge just clears
    the outline, it leans outwards a little and its claws reach the band."""
    from shapely.affinity import translate
    from shapely.geometry import Polygon

    a = math.radians(tilt)
    n = np.array([sg * math.sin(a), 0, math.cos(a)])
    out = np.array([sg * math.cos(a), 0, -math.sin(a)])
    mid = loc.w(np.c_[outline, np.zeros(len(outline))])
    P = B.outline(side, ss)[0]
    Q = B.Local(g, (0, 0, 0), n, spin).w(np.c_[P, np.zeros(len(P))])
    centre, mate = (Polygon(np.c_[v[:, 0] * sg, v[:, 1]]) for v in (mid, Q))
    lo, hi = 0.0, 2.0
    for _ in range(24):
        d = (lo + hi) / 2
        lo, hi = (lo, d) if translate(mate, d).distance(centre) >= gap else (d, hi)
    inner = -(Q @ out).min()
    p = np.array([sg * hi, 0, loc.o[2] - drop - inner * math.sin(a)])
    reach = 0.0
    while math.hypot(*(p - n * reach)[[0, 2]]) > TOP - 0.03 and reach < 1:
        reach += 0.01
    foot = max(1.0, reach / (B.DEPTH[side] * ss))
    where = {"marquise": "marquise4"}.get(side)
    B.Local(g, p, n, spin).claws(side, ss, mat, stone, where, claw, rails=(0.34, 0.80), foot=foot)


def three(centre, side, sc, ss, colour=None, side_stone="diamond", spin=0.0, sspin=(0, 0), band=None, whitehead=False, claw=0.075, pave=False):
    g = B.Piece()
    if pave:
        pave_band(g, span=78, r=0.058)
    else:
        plain(g, **(band or {}))
    hm = "whitemetal" if whitehead else "metal"
    loc = B.Local(g, (0, 0, seat(centre, sc, 0.98)), spin=spin)
    loc.claws(centre, sc, hm, colour or "diamond", None if centre == "round" else CLAW.get(centre), claw)
    for i, sg in enumerate((-1, 1)):
        snug(g, loc, B.outline(centre, sc)[0], side, ss, sg, sspin[i], hm, side_stone, claw * 1.25)
    return g


def three_pear(shape="pear", colour=None):
    return three("pear", "pear", 0.58, 0.27, colour, sspin=(90, -90))


def three_pear_marquise(shape="pear", colour=None):
    return three("pear", "marquise", 0.58, 0.29, colour, spin=180, sspin=(64, -64), whitehead=True, band=dict(w=0.17))


def three_emerald(shape="emerald", colour=None):
    return three("emerald", "emerald", 0.52, 0.31, colour, whitehead=True, band=dict(w=0.17))


def three_round(shape="round", colour=None):
    s = {"round": 0.40, "radiant": 0.47, "oval": 0.48}[shape]
    ss = {"round": 0.24, "radiant": 0.29, "oval": 0.29}[shape]
    return three(shape, shape, s, ss, colour)


def trillion_side(shape, colour=None, pave=True):
    return three(shape, "trillion", SIZE[shape], 0.25, colour, sspin=(90, -90), pave=pave)


def bezel_trilogy(shape, colour=None):
    g = B.Piece()
    B.shank(g, w=0.22, t=0.15, dome=0.35)
    s = {"oval": 0.36, "emerald": 0.36}[shape]
    for d, k in ((0, 1.0), (-33, 0.86), (33, 0.86)):
        p, n = at(d, TOP + 0.12)
        B.Local(g, p, n, 90).bezel(shape, s * k, wall=0.13, depth=0.6)
    return g


def trio_bezel(shape="round", colour=None):
    g = B.Piece()
    B.shank(g, w=0.22, t=0.15, dome=0.35)
    for sh, s, st, d, y, spin in (("round", 0.27, "tourmaline", -6, 0.30, 0), ("oval", 0.33, "tanzanite", 17, -0.02, 90), ("marquise", 0.46, "pink-sapphire", -13, -0.22, 78)):
        p, n = at(d, TOP + 0.16, y)
        B.Local(g, p, n, spin).bezel(sh, s, wall=0.13, stone=st, depth=0.7)
    return g


def cushion_trapezoid(shape="cushion", colour=None):
    return three("cushion", "trapezoid", 0.46, 0.24, None, side_stone=colour or "sapphire", sspin=(90, -90))


def bezel_trio(shape="cushion", colour=None):
    g = B.Piece()
    B.shank(g, w=0.24, t=0.17, dome=0.7)
    B.Local(g, (0, 0, TOP + 0.24)).bezel("cushion", 0.42, wall=0.14, stone=colour or "topaz", depth=0.7)
    for sg in (-1, 1):
        p, n = at(sg * 33, TOP + 0.09)
        B.Local(g, p, n).bezel("round", 0.17, wall=0.22, depth=0.8)
    return g


# --------------------------------------------------------------------- bands
def row_band(shape, s, setting="claw", span=360, orient="ns", w=0.22, t=0.14, colour=None, alt=None, gap=0.06, flip=False, mat="metal", wall=0.12, lift=None, dome=0.1, start=0.0):
    """Matched stones along the top of a band, or all the way round."""
    g = B.Piece()
    P = B.shank(g, w=w, t=t, dome=dome)
    import cuts
    V, _ = cuts.cut(shape)
    half = np.abs(V[:, 0]).max() * s if orient == "ns" else np.abs(V[:, 1]).max() * s
    if setting == "bezel":
        half += wall * s * 0.95
    r = 1.0 + t + (lift if lift is not None else (0.10 * s if setting != "channel" else 0.01))
    pitch = math.degrees(2 * math.asin(min(0.99, (half + gap * s * 0.5) / r)))
    n = int(round(span / pitch)) if span < 360 else int(360 // pitch)
    pitch = pitch if span < 360 else 360 / n
    for i in range(n):
        a = (i - (n - 1) / 2) * pitch + start if span < 360 else i * pitch + start
        p, nn = at(a, r)
        spin = 0 if orient == "ns" else 90
        if flip and i % 2:
            spin += 180
        st = colour or "diamond"
        if alt and i % 2:
            st = alt
        loc = B.Local(g, p, nn, spin)
        if setting == "bezel":
            loc.bezel(shape, s, wall=wall, stone=st, depth=0.7, n=160, flare=0.94)
        elif setting == "claw":
            loc.claws(shape, s, mat, st, {"pear": "pear", "marquise": "marquise2", "heart": "heart"}.get(shape), claw=0.12, rails=(0.30,), fine=False)
        else:
            loc.g.stone(shape, p, s, nn, spin, st)
    if setting == "channel":
        import cuts as C
        yy = np.abs(V[:, 1]).max() * s if orient == "ns" else np.abs(V[:, 0]).max() * s
        A = 180 if span >= 360 else span / 2 + 4
        for sg in (-1, 1):
            B.shank(g, R=1.0 + t * 0.4, w=0.05, t=t * 0.6 + 0.05, dome=0.4, y=lambda a, sg=sg: sg * (yy + 0.025), a0=-A, a1=A)
    return g


def half_channel(shape="princess", colour=None):
    return row_band("princess", 0.115, "channel", 200, w=0.32, t=0.15, colour=colour)


def half_bezel_band(shape, colour=None):
    if shape == "radiant":
        return row_band("radiant", 0.22, "bezel", 176, orient="ew", w=0.22, t=0.13, colour=colour)
    return row_band("oval", 0.24, "bezel", 176, orient="ns", w=0.20, t=0.13, colour=colour)


def half_claw_ew(shape, colour=None):
    return row_band(shape, {"pear": 0.24, "oval": 0.22}[shape], "claw", 150, orient="ew", w=0.17, t=0.14, colour=colour)


def half_claw(shape="round", colour=None):
    return row_band("round", 0.135 if shape == "round" else 0.2, "claw", 190, w=0.19, t=0.15, colour=colour)


def half_oval(shape="oval", colour=None):
    return row_band("oval", 0.24, "claw", 165, orient="ns", w=0.17, t=0.14, colour=colour)


def half_pave(shape="round", colour=None):
    g = B.Piece()
    P = B.shank(g, w=0.24, t=0.15, dome=0.08)
    B.pave(g, *P, -95, 95, 0.092, stone=colour or "diamond")
    return g


def eternity_bezel(shape, colour=None):
    s = {"emerald": 0.21, "heart": 0.17, "marquise": 0.25, "oval": 0.20, "pear": 0.21, "round": 0.145}[shape]
    return row_band(shape, s, "bezel", 360, orient="ns", w=0.13, t=0.10, flip=shape in ("pear", "heart"), colour=colour, start=2.0)


def eternity_channel(shape, colour=None):
    if shape == "baguette":
        return row_band("baguette", 0.155, "channel", 360, orient="ns", w=0.40, t=0.14, gap=0.03, colour=colour)
    if shape == "round":
        return row_band("round", 0.128, "channel", 360, w=0.34, t=0.15, gap=0.05, colour=colour)
    return row_band("princess", 0.115, "channel", 360, w=0.32, t=0.15, colour=colour)


def eternity_claw(shape, colour=None):
    s = {"heart": 0.17, "pear": 0.23, "oval": 0.20, "cushion": 0.155, "emerald": 0.20, "radiant": 0.185, "round": 0.15, "marquise": 0.26, "asscher": 0.15}[shape]
    return row_band(shape, s, "claw", 360, orient="ns", w=0.15, t=0.12, flip=shape in ("pear", "heart"), colour=colour, gap=0.05, start=3.0)


def eternity_pave(shape="round", colour=None):
    g = B.Piece()
    P = B.shank(g, w=0.22, t=0.15, dome=0.08)
    B.pave(g, *P, -180, 180, 0.088, stone=colour or "diamond")
    return g


def shared_row(n, s, colour=None, alt=None):
    """Five or seven matched stones in shared claws."""
    g = B.Piece()
    plain(g, w=0.18, t=0.15)
    r = 1.15 + s * 0.52
    pitch = math.degrees(2 * math.asin((s * 1.035) / r))
    for i in range(n):
        p, nn = at((i - (n - 1) / 2) * pitch, r)
        st = (colour if i % 2 == 0 else "diamond") if colour else "diamond"
        B.Local(g, p, nn).claws("round", s, stone=st, claw=0.10, rails=(0.4,))
    return g


# --------------------------------------------------------------------- halos
def halo_ring(shape, colour=None, s=None, rows=1, band="pave", sides=None, bezel=False, side_stone="diamond", accent="diamond", spin=0.0, r=0.060, crown=False, gap=None):
    g = B.Piece()
    s = s or SIZE[shape] * 0.90
    st = colour or "diamond"
    if band == "pave":
        pave_band(g, span=80, r=0.058, stone="diamond")
    elif band == "split":
        for sg in (-1, 1):
            P = B.shank(g, w=0.20, t=T0, dome=0.12, y=lambda a, sg=sg: sg * 0.17 * (1 - float(smooth(abs(a), 14, 66))), wf=lambda a: 1 - 0.28 * (1 - float(smooth(abs(a), 30, 80))))
            for k in (-1, 1):
                B.pave(g, *P, k * 16, k * 68, 0.052)
    else:
        plain(g, w=0.17)
    z = TOP + 0.30
    loc = B.Local(g, (0, 0, z), spin=spin)
    if bezel:
        loc.bezel(shape, s, wall=0.075, stone=st, depth=0.6)
        off = 0.075 * s + r + 0.015
    else:
        loc.claws(shape, s, stone=st, where=CLAW.get(shape), claw=0.065, rails=(0.5,))
        off = r + 0.028
    off = gap or off
    for h in range(rows):
        loc.row(shape, s, off + h * r * 2.15, r, z=-0.025 - 0.05 * h, stone=accent)
    # a neat gallery under the halo
    P, N, _ = B.offset_outline(shape, s * 0.7, 0.02, 160)
    g.sweep(loc.w(np.c_[P, np.full(len(P), -0.24)]), 0.035, closed=True, m=8)
    for deg in (45, 135, 225, 315):
        a = math.radians(deg)
        g.sweep(loc.w(B.bezier([(math.cos(a) * s * 0.35, math.sin(a) * s * 0.35, -0.32), (math.cos(a) * s * 0.62, math.sin(a) * s * 0.66, -0.2), (math.cos(a) * s * 0.80, math.sin(a) * s * 0.86, -0.06)], 8)), 0.03, m=8)
    if sides:
        ss = {"pear": 0.25, "trillion": 0.22, "trapezoid": 0.22}[sides]
        rim = B.offset_outline(shape, s, off + (rows - 1) * r * 2.15 + r, 360)[0]
        for sg in (-1, 1):
            snug(g, loc, rim, sides, ss, sg, 90 * -sg, stone=side_stone, drop=0.09)
    return g


def bezel_halo(shape, colour=None):
    return halo_ring(shape, colour, SIZE[shape] * 0.98, band="plain", bezel=True, r=0.066)


def halo_pave(shape, colour=None):
    return halo_ring(shape, colour, SIZE[shape] * 0.92, band="pave", r=0.058, gap=0.105)


def halo_plain(shape="oval", colour=None):
    return halo_ring(shape, colour, 0.52, band="plain", bezel=True, r=0.056)


def halo_heart(shape="heart", colour=None):
    return halo_ring("heart", colour, 0.42, band="split", r=0.062)


# ------------------------------------------------------------ abstract bands
def twist_pave(shape="round", colour=None):
    g = B.Piece()
    P = _bypass_band(g, gap=0.26, over=10, w=0.22, tip=0.9, a=(100, 176))
    B.pave(g, *P, 10, 80, 0.064)
    B.pave(g, *P, 280, 350, 0.064)
    s = 0.42
    B.Local(g, (0, 0, seat("round", s, 0.9))).claws("round", s, where="round", claw=0.08, stone=colour or "diamond")
    return g


def serpent(shape="pear", colour=None):
    """A pave band that winds once and a half round the finger to a pear head."""
    g = B.Piece()

    def yy(t):
        return -0.62 + 1.0 * (t + 120) / 540
    P = B.shank(g, w=0.27, t=0.17, dome=0.35, a0=-22, a1=424, y=lambda t: -0.42 + 0.84 * (t + 22) / 446, wf=lambda t: 1 + 0.35 * float(smooth(-t, -40, 10)) - 0.45 * float(smooth(t, 330, 424)), n=460)
    B.pave(g, *P, 0, 118, 0.062, across=0.066)
    B.pave(g, *P, 0, 118, 0.062, across=-0.066)
    B.pave(g, *P, 262, 420, 0.060, across=0.055)
    B.pave(g, *P, 262, 420, 0.060, across=-0.055)
    p, n = at(-30, TOP + 0.13, -0.50)
    loc = B.Local(g, p, B.unit(n + np.array([0, -0.25, 0])), 108)
    loc.claws("pear", 0.42, where="pear", claw=0.07, stone=colour or "diamond")
    loc.row("pear", 0.42, 0.085, 0.058, z=-0.03)
    return g


def wave_baguette(shape="pear", colour=None):
    g = B.Piece()
    wave = lambda a: 0.10 * math.sin(math.radians(a * 2.0)) * math.exp(-(a / 80) ** 2)
    B.shank(g, w=0.20, t=0.16, dome=0.65, y=lambda a: 0.13 + wave(a))
    P = B.shank(g, w=0.30, t=0.12, dome=0.05, y=lambda a: -0.13 + wave(a))
    B.pave(g, *P, -88, 88, 0.145, shape="baguette", step=0.132, beads=False)
    p, n = at(-3, TOP + 0.24, 0.30)
    B.Local(g, p, n, 78).claws("pear", 0.46, where="pear5", claw=0.07, stone=colour or "diamond")
    return g


def double_pave_pear(shape="pear", colour=None):
    g = B.Piece()
    c = colour or "pink-sapphire"
    for sg in (-1, 1):
        P = B.shank(g, w=0.17, t=0.15, dome=0.1, y=lambda a, sg=sg: sg * 0.26 * (1 - float(smooth(abs(a - sg * 8), 14, 100))))
        B.pave(g, *P, -100, 100, 0.056, stone=c)
    s = 0.34
    p, n = at(0, TOP + 0.13)
    B.Local(g, p, n, 200).claws("pear", s, where="pear", claw=0.09)
    return g


def zigzag(shape="pear", colour=None):
    """A line of pave that folds back on itself between two stones."""
    g = B.Piece()
    plain(g, w=0.16, a0=52, a1=308)
    for pts in (
        [(52, 0.0), (30, 0.42), (6, 0.58), (-14, 0.30), (16, 0.02)],
        [(-52, 0.0), (-30, -0.42), (-6, -0.58), (14, -0.30), (-16, -0.02)],
    ):
        C = np.array([at(a, TOP - 0.05 + 0.02, y)[0] for a, y in B.bezier([(a, y, 0) for a, y in pts], 26)[:, :2]])
        N = np.array([B.unit(c * np.array([1, 0, 1])) for c in C])
        g.sweep(C, 0.058, m=14, normals=N)
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
        for d in np.arange(0.06, s[-1] - 0.03, 0.105):
            c = np.array([np.interp(d, s, C[:, k]) for k in range(3)])
            nn = B.unit(np.array([np.interp(d, s, N[:, k]) for k in range(3)]))
            g.stone("round", c + nn * 0.058, 0.046, nn)
    p, n = at(2, TOP + 0.13, 0.17)
    B.Local(g, p, n, 30).claws("round", 0.19, claw=0.11, where="round")
    p, n = at(-2, TOP + 0.13, -0.19)
    B.Local(g, p, n, 112).claws("pear", 0.27, where="pear", claw=0.10, stone=colour or "emerald")
    return g


def citrine_bar(shape="emerald", colour=None):
    """A long step-cut gem under a gold strap."""
    g = B.Piece()
    B.shank(g, w=0.34, t=0.17, dome=0.6, wf=lambda a: 0.75 + 0.5 * math.exp(-(a / 40) ** 2))
    z = TOP + 0.30
    loc = B.Local(g, (0, 0, z), spin=90)
    loc.bezel("emerald", 0.70, wall=0.075, stone=colour or "citrine", depth=0.62, sx=0.78)
    for x in (-0.07, 0.07):
        C = B.bezier([(x, -0.44, z - 0.16), (x, -0.40, z + 0.06), (x, -0.2, z + 0.18), (x, 0.2, z + 0.18), (x, 0.40, z + 0.06), (x, 0.44, z - 0.16)], 12)
        g.sweep(C, 0.042, m=12)
    return g


def pave_solitaire(shape="round", colour=None):
    g = B.Piece()
    pave_band(g, span=84, r=0.060)
    head(g, shape, stone=colour or "diamond")
    return g


# ------------------------------------------- coloured rings of the first list
def bridal(kind, colour):
    if kind == "bridal-oval-double":
        return halo_ring("oval", colour, 0.42, rows=2, r=0.052)
    if kind == "bridal-radiant-halo":
        return halo_ring("radiant", colour, 0.40, rows=2, r=0.048, sides="trillion")
    if kind == "bridal-radiant-cluster":
        g = B.Piece()
        pave_band(g, span=80, r=0.056)
        loc = head(g, "radiant", 0.46, stone=colour, pos=(0, 0, TOP + 0.34))
        P, N, _ = B.offset_outline("radiant", 0.46, 0.135, 720)
        for i in range(12):
            j = int((i + 0.5) * 60)
            c = np.array([*P[j], -0.05])
            nn = B.unit(np.array([*(N[j] * 0.35), 1.0]))
            B.Local(g, loc.w(c), loc.d(nn)).claws("round", 0.118, claw=0.13, rails=(0.4,), fine=False)
        return g
    if kind == "bridal-heart-halo":
        return halo_ring("heart", colour, 0.40, sides="pear", r=0.056)
    if kind == "bridal-pear-halo":
        return halo_ring("pear", colour, 0.48, r=0.058)
    if kind == "bridal-oval-halo-pears":
        return halo_ring("oval", colour, 0.42, sides="pear", r=0.054)
    if kind == "bridal-pear-halo-pears":
        return halo_ring("pear", colour, 0.46, sides="pear", r=0.054)
    if kind in ("bridal-pear-chevron", "bridal-pear-halo-crown"):
        g = halo_ring("pear", colour, 0.46, r=0.056) if kind.endswith("crown") else None
        if g is None:
            g = B.Piece()
            pave_band(g, span=80, r=0.056)
            head(g, "pear", 0.54, stone=colour, spin=0)
        dip = 0.34 if not kind.endswith("crown") else 0.40
        P = B.shank(g, w=0.15, t=0.14, dome=0.1, y=lambda a: -0.18 - dip * max(0.0, 1 - math.sqrt((a / 34) ** 2 + 0.01)) if abs(a) < 34 else -0.18, n=360)
        B.pave(g, *P, -80, 80, 0.054)
        return g
    if kind == "bridal-radiant-trapezoid":
        return three("radiant", "trapezoid", 0.48, 0.24, colour, sspin=(90, -90), pave=True)
    if kind == "bridal-oval-trillion":
        return three("oval", "trillion", 0.50, 0.25, colour, sspin=(90, -90), pave=True)
    if kind == "bridal-oval-trapezoid":
        return three("oval", "trapezoid", 0.50, 0.24, colour, sspin=(90, -90), pave=True)
    raise KeyError(kind)


RINGS = {
    "solitaire": solitaire, "pave-eng": pave_solitaire, "three-stone": three_round, "trillion-side": trillion_side,
    "eternity": eternity_claw,
    "five-stone": lambda s, c: shared_row(5, 0.235), "seven-stone": lambda s, c: shared_row(7, 0.185),
    "five-stone-colour": lambda s, c: shared_row(5, 0.235, c), "seven-stone-colour": lambda s, c: shared_row(7, 0.185, c),
    "two-tone": two_tone, "cathedral": cathedral, "six-claw": six_claw, "half-bezel": half_bezel, "bypass": bypass,
    "open-marquise": open_marquise, "split-shoulder": split_shoulder, "chevron-heart": chevron_heart, "tapered": tapered,
    "east-west": east_west, "wide-band": wide_band, "saddle-bezel": saddle_bezel, "dome-marquise": dome_marquise,
    "tilt-bezel": tilt_bezel, "bezel-split": bezel_split, "bezel-tapered": bezel_tapered, "signet-pear": signet_pear,
    "wrap-cushion": wrap_cushion, "bezel-bold": bezel_bold, "knife-edge": knife_edge,
    "duo-bezel-oval-pear": lambda s, c: duo_bezel("oval-pear"), "duo-bezel-emerald-heart": lambda s, c: duo_bezel("emerald-heart"),
    "duo-bezel-pears": lambda s, c: duo_bezel("pear-pear"), "duo-bezel-petite": lambda s, c: duo_bezel("petite-pear"),
    "duo-wave": duo_wave, "duo-emeralds": duo_emeralds, "pear-dot": pear_dot,
    "duo-emerald-pear": lambda s, c: duo_claw({"tanzanite": "tanzanite-pear", "aquamarine": "emerald-aquamarine"}.get(c, "emerald-pear")),
    "duo-radiant-oval": lambda s, c: duo_claw("radiant-oval"), "duo-pears": lambda s, c: duo_claw("pears", c),
    "duo-radiant-pear": lambda s, c: duo_claw("radiant-pear", c), "duo-garnet-amethyst": lambda s, c: duo_claw("garnet-amethyst"),
    "duo-bypass": duo_bypass, "duo-loop": duo_loop, "open-duo": open_duo, "duo-trillion": duo_trillion, "leaf-cluster": leaf_cluster,
    "duo-trillion-halo": duo_trillion_halo, "duo-halo": duo_halo, "duo-pave-pears": duo_pave_pears,
    "three-pear": three_pear, "three-pear-marquise": three_pear_marquise, "three-emerald": three_emerald, "bezel-trilogy": bezel_trilogy,
    "trio-bezel": trio_bezel, "cushion-trapezoid": cushion_trapezoid, "bezel-trio": bezel_trio,
    "half-channel": half_channel, "half-bezel-band": half_bezel_band, "half-claw-ew": half_claw_ew, "half-claw": half_claw,
    "half-oval": half_oval, "half-pave": half_pave, "eternity-bezel": eternity_bezel, "eternity-channel": eternity_channel,
    "eternity-claw": eternity_claw, "eternity-pave": eternity_pave, "bezel-halo": bezel_halo, "halo-pave": halo_pave,
    "halo-plain": halo_plain, "halo-heart": halo_heart, "twist-pave": twist_pave, "serpent": serpent, "wave-baguette": wave_baguette,
    "double-pave-pear": double_pave_pear, "zigzag": zigzag, "citrine-bar": citrine_bar,
}
for _k in ("bridal-oval-double", "bridal-radiant-halo", "bridal-radiant-cluster", "bridal-heart-halo", "bridal-pear-chevron", "bridal-pear-halo",
           "bridal-oval-halo-pears", "bridal-pear-halo-crown", "bridal-radiant-trapezoid", "bridal-pear-halo-pears", "bridal-oval-trillion", "bridal-oval-trapezoid"):
    RINGS[_k] = (lambda k: lambda s, c: bridal(k, c))(_k)
