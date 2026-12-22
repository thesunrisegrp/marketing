"""One framing per category, so every tile matches its neighbours."""
import math

import numpy as np

import bench as B
import shoot as S
from rings import RINGS


def build(kind, shape, colour):
    if kind in RINGS:
        return RINGS[kind](shape, colour).tidy(), "ring"
    from hang import HANG
    piece, view = HANG[kind](shape, colour)
    return piece.tidy(), view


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


def picture(kind, shape, colour, size, spp, metals, seed=0):
    piece, view = build(kind, shape, colour)
    asp = size[0] / size[1]
    if view == "ring":
        # Rings share one camera: the finger size never changes, the head does.
        fov, t = 20.0, np.array([0.07, 0.02, 0.20])
        o = t + RING_DIR * 8.7
        st = S.Studio(piece, o, t, fov, size, spp=spp)
        z = piece.bounds()[:, 2].min()
        lay, al = st.layers(seed)
        sh = st.shadow((0, 0, z - 0.004), (0, 0, 1))
        k = 0.55
    elif view == "necklace":
        # Necklaces share one camera: the neckline never moves, the stones do.
        fov, t = 18.0, np.array([0.0, 0.0, 0.62])
        o = t + sph(-90, 3) * (6.35 / 2 / math.tan(math.radians(fov / 2)))
        st = S.Studio(piece, o, t, fov, size, spp=spp, gain=BRIGHTER.get(kind, 1.0))
        lay, al = st.layers(seed)
        sh = st.shadow((0, 0.52, 0), (0, -1, 0.0))
        k = 0.40
    elif view == "bracelet":
        # Bracelets too: every loop is the same size on the same spot.
        fov, t = 20.0, np.array([0.0, -0.12, -0.05])
        o = t + sph(-90, 48) * 23.4
        st = S.Studio(piece, o, t, fov, size, spp=spp)
        lay, al = st.layers(seed)
        z = piece.bounds()[:, 2].min()
        sh = st.shadow((0, 0, z - 0.004), (0, 0, 1))
        k = 0.55
    elif view in ("front", "front-studs", "pendant"):
        fov = 18.0
        box, lift = {"front": ((0.62, 0.62), 0.0), "front-studs": ((0.66, 0.46), 0.0), "pendant": ((0.44, 0.30), 0.13)}[view]
        o, t = fit(piece, sph(-90, 6), (0, 0, 1), box, asp, fov, lift)
        st = S.Studio(piece, o, t, fov, size, spp=spp)
        lay, al = st.layers(seed)
        y = getattr(piece, "focus", piece.bounds())[:, 1].max() if view == "pendant" else piece.bounds()[:, 1].max()
        sh = st.shadow((0, y + 0.22, 0), (0, -1, 0.0))
        k = 0.42
    else:
        raise KeyError(view)
    return {m: S.develop(lay, al, m, sh, strength=k) for m in metals}
