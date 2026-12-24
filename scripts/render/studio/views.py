"""One framing per category, so every tile matches its neighbours."""
import math

import numpy as np

import bench as B
import cad
import shoot as S
from rings import RINGS


def build(kind, shape, colour):
    if colour == "clear" and kind in FIXED:
        return cleared(*build(kind, shape, None), kind)
    if cad.has(kind, shape):
        return cad.build(kind, shape, colour)
    if kind in RINGS:
        return RINGS[kind](shape, colour).tidy(), "ring"
    from hang import HANG
    piece, view = HANG[kind](shape, colour)
    return piece.tidy(), view


# Designs drawn with several coloured stones at once: only one of them changes.
FIXED = {"duo-garnet-amethyst", "trio-bezel"}


def cleared(piece, view, kind):
    """The piece with a clear stone in the place of the one that can change."""
    import stonemap
    piece = stonemap.choose(piece, kind)
    for key in [k for k in piece.parts if k[0].startswith("probe")]:
        piece.parts.setdefault((key[0].replace("probe", "clear"), key[1]), []).extend(piece.parts.pop(key))
    return piece, view


def fit(piece, direction, up, target_box, aspect, fov, shift=0.0):
    """Camera distance and aim so the piece fills the same box in every picture."""
    V = getattr(piece, "focus", None)
    V = piece.bounds() if V is None else V
    d = np.array(direction, float)
    d /= np.linalg.norm(d)
    f = -d
    r = np.cross(f, np.array(up, float))
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    c = (V.max(0) + V.min(0)) / 2
    tan = math.tan(math.radians(fov / 2))
    dist = 12.0
    for _ in range(12):
        o = c + d * dist
        q = V - o
        z = q @ f
        x, y = (q @ r) / z / tan, (q @ u) / z / tan * aspect
        x0, x1, y0, y1 = x.min(), x.max(), y.min(), y.max()
        c = c + r * ((x0 + x1) / 2) * dist * tan + u * ((y0 + y1) / 2) * dist * tan / aspect
        k = max((x1 - x0) / 2 / target_box[0], (y1 - y0) / 2 / target_box[1])
        dist *= k
    c = c + u * shift * 2 * dist * tan / aspect
    return c + d * dist, c


def sph(az, el):
    a, e = math.radians(az), math.radians(el)
    return np.array([math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)])


RING_DIR = sph(-66, 41)


# Rows of small fancy cuts are seen from far away, where bright and dark facets
# blend into grey. They get more light, to look as white as the round ones.
BRIGHTER = {"laurel": 1.9, "half-marquise": 1.6, "tennis-mixed": 1.6}


def frame(piece, view, asp):
    """Camera, ground and strength of the shadow for each kind of picture."""
    if view == "ring":
        # Rings share one camera: the finger size never changes, the head does.
        t = np.array([0.07, 0.02, 0.20])
        z = piece.bounds()[:, 2].min()
        return t + RING_DIR * 8.7, t, 20.0, ((0, 0, z - 0.004), (0, 0, 1)), 0.55
    if view == "necklace":
        # Necklaces share one camera: the neckline never moves, the stones do.
        t = np.array([0.0, 0.0, 0.62])
        return t + sph(-90, 3) * (6.35 / 2 / math.tan(math.radians(9))), t, 18.0, ((0, 0.52, 0), (0, -1, 0.0)), 0.40
    if view == "bracelet":
        # Bracelets too: every loop is the same size on the same spot.
        t = np.array([0.0, -0.12, -0.05])
        z = piece.bounds()[:, 2].min()
        return t + sph(-90, 48) * 23.4, t, 20.0, ((0, 0, z - 0.004), (0, 0, 1)), 0.55
    box, lift = {"front": ((0.62, 0.62), 0.0), "front-studs": ((0.66, 0.46), 0.0), "pendant": ((0.44, 0.30), 0.13)}[view]
    o, t = fit(piece, sph(-90, 6), (0, 0, 1), box, asp, 18.0, lift)
    y = getattr(piece, "focus", piece.bounds())[:, 1].max() if view == "pendant" else piece.bounds()[:, 1].max()
    return o, t, 18.0, ((0, y + 0.22, 0), (0, -1, 0.0)), 0.42


def part(piece, o, t, fov, size, pad=6, grid=16):
    """The part of the picture that the piece takes up: left, top, width, height."""
    f = np.array(t, float) - np.array(o, float)
    f /= np.linalg.norm(f)
    r = np.cross(f, (0.0, 0, 1))
    r /= np.linalg.norm(r)
    q = piece.bounds() - np.array(o, float)
    z = (q @ f) * math.tan(math.radians(fov / 2))
    x, y = size[0] / 2 * (1 + q @ r / z), size[1] / 2 - size[0] / 2 * (q @ np.cross(r, f)) / z
    x0, y0 = (max(0, int((v.min() - pad) // grid) * grid) for v in (x, y))
    x1, y1 = (min(n, -int(-(v.max() + pad) // grid) * grid) for v, n in ((x, size[0]), (y, size[1])))
    return x0, y0, x1 - x0, y1 - y0


def picture(kind, shape, colour, size, spp, metals, seed=0):
    piece, view = build(kind, shape, colour)
    o, t, fov, ground, k = frame(piece, view, size[0] / size[1])
    x, y, w, h = part(piece, o, t, fov, size)           # nothing else needs tracing
    st = S.Studio(piece, o, t, fov, size, spp=spp, gain=BRIGHTER.get(kind, 1.0), crop=(x, y, w, h))
    lay, al = st.layers(seed)
    sides = (y, size[1] - y - h), (x, size[0] - x - w), (0, 0)
    lay, al = [np.pad(a, sides) for a in lay], np.pad(al, sides[:2])
    sh = st.shadow(*ground)
    return {m: S.develop(lay, al, m, sh, strength=k) for m in metals}
