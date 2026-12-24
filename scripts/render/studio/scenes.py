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

FONTS = os.environ.get("FONTS", "fonts")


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


def loose(shape, size, az, colour="diamond", z=0.0, at=(0, 0), lean=41.0):
    """A loose stone resting on a pavilion facet, its table turned to `az`."""
    g = B.Piece()
    g.stone(shape, (0, 0, 0), size, mat=colour)
    V = g.bounds()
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


def tied(h, w=6.6, d=6.2, mat="ribbon", rw=0.62, bands=2):
    """A ribbon around a closed box, once or crossed, and a bow on top."""
    g = B.Piece()
    for span, across in ((w, 0), (d, 1))[:bands]:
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


# ------------------------------------------------------------ printed matter
INK, WINE, GOLD = (38, 33, 32), (92, 26, 43), (176, 141, 74)


def font(size, face="LibreCaslonDisplay-Regular.ttf", weight=None):
    f = ImageFont.truetype(os.path.join(FONTS, face), size)
    if weight:
        f.set_variation_by_axes([100, weight])
    return f


def spaced(d, xy, text, f, fill, gap, anchor="l"):
    """Letter-spaced text."""
    w = sum(d.textlength(c, font=f) for c in text) + gap * (len(text) - 1)
    x = xy[0] - (w / 2 if anchor == "m" else 0)
    for c in text:
        d.text((x, xy[1]), c, font=f, fill=fill, anchor="ls")
        x += d.textlength(c, font=f) + gap
    return w


def diagram(d, shape, c, r, view="top", fill=INK, w=3):
    """The facets of our own cut as a line drawing: from above, below or the side."""
    for poly in cuts._polys(shape):
        P = np.asarray(poly, float)
        m = P.mean(0)
        n = sum(np.cross(P[k] - m, P[(k + 1) % len(P)] - m) for k in range(len(P)))
        n = n / (np.linalg.norm(n) + 1e-12)
        if n @ (m - np.array([m[0] * 0.2, m[1] * 0.2, -0.1])) < 0:
            n = -n
        if view == "side":
            if n[1] > -0.02:
                continue
            Q = [(c[0] + x * r, c[1] - z * r) for x, y, z in P]
        else:
            if n[2] * (1 if view == "top" else -1) < 0.02:
                continue
            Q = [(c[0] + x * r, c[1] - y * r) for x, y, z in P]
        d.line(Q + [Q[0]], fill=fill, width=w, joint="curve")


def sheet_certificate(W=2400, H=3300):
    """A grading report, drawn by us. It names no laboratory."""
    im = Image.new("RGB", (W, H), (251, 249, 243))
    d = ImageDraw.Draw(im)
    m = 110
    d.rectangle((m, m, W - m, H - m), outline=GOLD, width=7)
    d.rectangle((m + 26, m + 26, W - m - 26, H - m - 26), outline=GOLD, width=2)
    d.text((W / 2, 470), "Diamond Certificate", font=font(230), fill=WINE, anchor="ms")
    f = font(52, "InstrumentSans[wdth,wght].ttf", 500)
    spaced(d, (W / 2, 610), "INDEPENDENT GRADING REPORT", f, INK, 14, "m")
    d.line((W / 2 - 180, 700, W / 2 + 180, 700), fill=GOLD, width=5)
    rows = [("Shape and cut", "Round brilliant"), ("Measurements", "6.50 \u2013 6.53 \u00d7 4.02 mm"), ("Carat weight", "1.05 carat"),
            ("Colour", "D"), ("Clarity", "VVS1"), ("Cut", "Excellent"), ("Polish", "Excellent"), ("Symmetry", "Excellent"), ("Fluorescence", "None")]
    fl, fv = font(66, "InstrumentSans[wdth,wght].ttf", 400), font(92)
    y = 900
    for a, b in rows:
        d.text((m + 150, y), a, font=fl, fill=(110, 100, 96), anchor="ls")
        d.text((W - m - 150, y), b, font=fv, fill=INK, anchor="rs")
        d.line((m + 150, y + 44, W - m - 150, y + 44), fill=(214, 203, 186), width=3)
        y += 150
    diagram(d, "round", (W * 0.27, 2590), 300, "top", INK, 4)
    diagram(d, "round", (W * 0.73, 2520), 300, "side", INK, 4)
    spaced(d, (W / 2, 3090), "SPECIMEN", f, (150, 138, 130), 22, "m")
    return np.asarray(im, np.float32) / 255


def linear(img):
    return np.where(img <= 0.04045, img / 12.92, ((img + 0.055) / 1.055) ** 2.4).astype(np.float32)


def slab(g, mat, x0, x1, y0, y1, z, t=0.03, R=None, at=(0, 0, 0)):
    """A thin flat sheet with real edges."""
    V = np.array([[x, y, q] for q in (z, z + t) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], float)
    F = np.array([[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]])
    p = B.Piece()
    p.mesh(mat, V, F, flat=True)
    g.place(p, R, at)


# ------------------------------------------------------------------- scenes
def scene_certificate(size, spp):
    """The certificate, with its loose diamond resting on it."""
    g = B.Piece()
    X.ground(g, "leather", 60)
    pw, ph = 16.0, 22.0                     # the sheet, 132 by 182 mm
    turn = B.rot((0, 0, 1), 7)
    corner = np.array([-6.0, -17.6, 0.0])
    slab(g, "page", 0, pw, 0, ph, 0.0, 0.035, turn, corner)
    page = (linear(sheet_certificate()[::-1]), corner, turn @ np.array([pw, 0, 0]), turn @ np.array([0, ph, 0]))
    spot = np.array([1.35, -3.35])
    g.place(loose("round", 0.95, -84, z=0.035, at=tuple(spot)))
    st = shot(g, (0.35, -1.2, 0.0), -90, 50, 27, 31.5, size, spp, focus=(spot[0], spot[1], 0.4), aperture=0.10,
              env_m=room(0.34, 13, 0.9, top=1.25), page=page)
    return develop(st, 1.10, curve=0.25)


def lettering(W=2000):
    """AUREVANE in gold on the satin inside the lid."""
    ratio = (X.D / 2 - X.WALL) / (X.W / 2 - X.WALL)
    satin = tuple(int(255 * (12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055)) for c in (0.80, 0.73, 0.62))
    im = Image.new("RGB", (W, round(W * ratio)), satin)
    d = ImageDraw.Draw(im)
    spaced(d, (W / 2, W * ratio * 0.545), "AUREVANE", font(118), (134, 98, 48), 34, "m")
    return np.asarray(im, np.float32) / 255


def lid_page(open_deg):
    c, x, y = X.lid_frame(open_deg)
    ex, ey = x * (X.W - 2 * X.WALL), y * (X.D - 2 * X.WALL)
    return linear(lettering()[::-1]), c - ex / 2 - ey / 2, ex, ey


def scene_box(size, spp, open_deg=104.0):
    """Insured delivery: the box, open on a six-claw ring."""
    g = B.Piece()
    X.sweep_wall(g, "cream", y=15)
    g.place(X.box(open_deg, R.RINGS["six-claw"]("round", None), sink=0.90, panel="print"))
    st = shot(g, (0.0, 0.6, 4.25), -79, 17, 26, 20, size, spp, focus=(0, -0.3, 3.7), aperture=0.10,
              env_m=room(0.24, 13, 0.85, top=1.15), page=lid_page(open_deg))
    return develop(st, 1.0, curve=0.25)


def scene_returns(size, spp):
    """30-day returns: the Aurevane box tied with ribbon, and the ring in front of it."""
    import gift
    g = B.Piece()
    X.sweep_wall(g, "cream", y=19)
    b = B.Piece()
    b.place(X.box(0.0))
    # one band only, so that the name on the front stays free
    b.place(tied(X.BASE + X.LID, bands=1))
    gift.stamp(b, "AUREVANE", 0.56 * X.W, (0, -X.D / 2, X.BASE * 0.47), (1, 0, 0), (0, 0, 1))
    g.place(b, B.rot((0, 0, 1), 24), (2.1, 4.6, 0))
    g.place(lying(R.RINGS["halo-pave"]("oval", None), -100), None, (-2.5, -2.3, 0), 1.0)
    st = shot(g, (0.2, 0.4, 2.35), -92, 19, 30, 25, size, spp, focus=(-1.6, -2.0, 0.6), aperture=0.07,
              env_m=room(0.24, 13, 0.85, top=1.15))
    return develop(st, 1.0, curve=0.25)


def scene_warranty(size, spp):
    """Lifetime warranty: a close look at the claws."""
    g = B.Piece()
    X.sweep_wall(g, "cream", y=15)
    g.place(R.RINGS["six-claw"]("round", None), B.rot((0, 0, 1), 14), (0, 0, 1.16))
    st = shot(g, (0.06, 0, 2.52), -86, 41, 12, 10.6, size, spp, focus=(0, -0.40, 2.86), aperture=0.08,
              env_m=room(0.26, 11, 0.9, top=1.2))
    return develop(st, 1.0, curve=0.3)


FIVE = ("as-yellow", "as-rose", "as-white", "satin-platinum", "as-silver")


def band(mat, w=0.62, t=0.21, dome=0.62):
    g = B.Piece()
    B.shank(g, R=1.0, w=w, t=t, dome=dome, mat=mat)
    return g


def lamp_room():
    """Warm light with more dark in it, so that pale metals keep their edges."""
    img = room(0.17, 14, 0.75, top=1.0, warm=(1.0, 0.94, 0.83), el=32)
    L._box(img, 12, 14, 5, 20, 0.03, 2.5)
    L._box(img, -26, 10, 5, 18, 0.03, 2.5)
    L._box(img, 0, 2, 180, 5, 0.10, 3)
    return img


def scene_metals_wide(size, spp):
    """Five bands standing in a row, for the opening of the metal guide."""
    g = B.Piece()
    X.sweep_wall(g, "goldtop", y=17)
    for i, m in enumerate(FIVE):
        g.place(band(m), B.rot((0, 0, 1), 40), (0.35 + i * 1.33, 2.9 - i * 1.45, 1.21))
    st = shot(g, (1.12, 0, 1.25), -90, 15, 30, 24.5, size, spp, focus=(3.0, -0.6, 1.2), aperture=0.12, env_m=lamp_room())
    return develop(st, 1.06, curve=0.25)


def scene_metals(size, spp):
    """The same five bands, one on top of the other."""
    g = B.Piece()
    X.sweep_wall(g, "goldtop", y=17)
    rng = np.random.default_rng(4)
    z = 0.0
    for m in FIVE[::-1]:
        w = 0.62
        off = rng.uniform(-0.09, 0.09, 2)
        g.place(band(m, w), B.rot((1, 0, 0), 90), (off[0], off[1], z + w / 2))
        z += w + 0.004
    st = shot(g, (0.0, 0, 0.75), -90, 21, 24, 11.6, size, spp, focus=(0, -1.1, 1.6), aperture=0.10, env_m=lamp_room())
    return develop(st, 1.06, curve=0.25)


# ------------------------------------------------- one ring, three moments
MOMENT = dict(az=-72, el=31, dist=16, fov=12.4)


def moment(metal="metal", stones=True, ground="cream"):
    ring = R.RINGS["halo-pave"]("oval", None)
    g = B.Piece()
    if ground:
        X.sweep_wall(g, ground, y=13)
    r = B.Piece()
    for (mat, flat), parts in ring.parts.items():
        if mat == "metal":
            r.parts.setdefault((metal, flat), []).extend(parts)
        elif stones:
            r.parts.setdefault((mat, flat), []).extend(parts)
    g.place(r, None, (0, 0, 1.13))
    return g


def scene_finished(size, spp):
    st = shot(moment(), (0.0, 0, 1.42), MOMENT["az"], MOMENT["el"], MOMENT["dist"], MOMENT["fov"], size, spp, focus=(0, -0.3, 2.2), aperture=0.08,
              env_m=room(0.26, 12, 0.9, top=1.2))
    return develop(st, 1.0, curve=0.3)


def scene_cast(size, spp):
    st = shot(moment("raw-yellow", False, "cream"), (0.0, 0, 1.42), MOMENT["az"], MOMENT["el"], MOMENT["dist"], MOMENT["fov"], size, spp, focus=(0, -0.3, 2.2), aperture=0.08,
              env_m=room(0.26, 12, 0.9, top=1.2))
    return develop(st, 0.96, curve=0.3)


def scene_drawn(size, spp):
    """The same view as a pencil drawing on paper."""
    from scipy.ndimage import gaussian_filter, map_coordinates
    w, h = size
    k = 2
    st = shot(moment(ground=None), (0.0, 0, 1.42), MOMENT["az"], MOMENT["el"], MOMENT["dist"], MOMENT["fov"], (w * k, h * k), 24, env_m=room(0.26, 12, 0.9, top=1.2))
    lay, al, alb, nrm, matte = st.gather(0)
    n = nrm / np.maximum(al[..., None], 1e-3)
    # lines: where the surface turns sharply, where stone meets metal, and the outline
    def step(q):
        gx = np.abs(np.roll(q, -1, 1) - np.roll(q, 1, 1))
        gy = np.abs(np.roll(q, -1, 0) - np.roll(q, 1, 0))
        return gx + gy
    e = step(gaussian_filter(n, (0.6, 0.6, 0))).sum(-1) * 0.55
    gem = (al > 0.4) & (matte < 0.5 * al)
    e = np.where(al > 0.4, e, 0)
    facets = np.where(gem, np.clip((e - 0.035) / 0.20, 0, 1) * 0.62, 0)
    e += step(gaussian_filter(matte / np.maximum(al, 1e-3), 0.8)) * 0.8 + step(gaussian_filter(al, 0.8)) * 1.5
    e = np.maximum(np.clip((e - 0.30) / 0.9, 0, 1), facets)
    tone = np.clip(sum(x.mean(-1) for x in lay), 0, 2)
    tone = gaussian_filter(np.where(al > 0.5, tone, 1.2), 5 * w / 900)
    e = gaussian_filter(e, 0.7)
    small = lambda a: a.reshape(h, k, w, k).mean((1, 3))
    e, tone, al = small(e), small(tone), small(al)
    # a hand is never perfectly steady
    rng = np.random.default_rng(3)
    wob = [gaussian_filter(rng.normal(size=(h, w)), w / 26) for _ in range(2)]
    wob = [q / q.std() * w / 1500 for q in wob]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    e2 = map_coordinates(e, [yy + wob[0], xx + wob[1]], order=1)
    e3 = map_coordinates(e, [yy - wob[1] * 1.3 + 1, xx + wob[0] * 1.3 - 1], order=1)
    lines = np.clip(e2 + 0.35 * e3, 0, 1)
    # shading strokes, closer where it is darker
    s = w / 900
    def strokes(ang, gap):
        c, d = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        u = xx * c + yy * d + wob[0] * 2.2
        ph = np.abs(((u / (gap * s)) % 1) - 0.5) * 2
        return np.clip(1 - ph * 2.1, 0, 1)
    dark = np.clip((0.85 - tone) / 0.7, 0, 1) * (al > 0.5)
    soft = np.clip(0.75 + 0.5 * wob[1] / (w / 1500), 0.2, 1.3)
    shade = strokes(38, 7.0) * np.clip(dark * 1.3, 0, 1) * 0.42 * soft + strokes(12, 8.0) * np.clip(dark * 2 - 1.1, 0, 1) * 0.40 * soft
    # the working lines a designer leaves
    im = Image.new("L", (w * 2, h * 2), 0)
    d = ImageDraw.Draw(im)
    P = lambda p: tuple(float(q) * 2 for q in project(st, p, w, h))
    ci = [P((1.0 * math.cos(t), 0, 1.13 + 1.0 * math.sin(t))) for t in np.linspace(0, 2 * math.pi, 200)]
    d.line(ci, fill=70, width=2)
    d.line([P((0, 0, -0.35)), P((0, 0, 3.35))], fill=95, width=2)
    d.line([P((-1.75, 0, 1.13)), P((1.75, 0, 1.13))], fill=80, width=2)
    d.line([P((-1.5, 0, 2.62)), P((1.5, 0, 2.62))], fill=60, width=2)
    for x in (-0.46, 0.46):
        d.line([P((x, 0, 2.45)), P((x, 0, 3.25))], fill=95, width=2)
    d.line([P((-0.46, 0, 3.12)), P((0.46, 0, 3.12))], fill=120, width=2)
    guide = np.asarray(im.resize((w, h), Image.LANCZOS), np.float32) / 255
    guide *= 1 - 0.7 * (al > 0.5)
    grain = gaussian_filter(rng.normal(size=(h, w)), 0.8 * s)
    grain = np.clip(0.80 + 0.30 * grain / grain.std(), 0.25, 1.15)
    ink = np.clip((lines * 0.92 + shade + guide * 0.75) * grain, 0, 0.93)[..., None]
    paper = np.array([0.985, 0.962, 0.922]) * (1 - 0.012 * np.clip(gaussian_filter(rng.normal(size=(h, w)), 1.2 * s) * 2.4, -1, 1))[..., None]
    fall = 1 - 0.05 * np.clip((xx / w * 0.6 + yy / h * 0.6), 0, 1)[..., None]
    out = paper * fall * (1 - ink) + np.array([0.23, 0.21, 0.215]) * ink
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)


SCENES = {k[6:]: v for k, v in list(globals().items()) if k.startswith("scene_")}

if __name__ == "__main__":
    name = sys.argv[1]
    w = int(sys.argv[2]) if len(sys.argv) > 2 else 600
    ratio = {"metals_wide": 2.0, "metals": 0.8, "drawn": 0.8, "cast": 0.8, "finished": 0.8}.get(name, 1.5)
    spp = int(sys.argv[3]) if len(sys.argv) > 3 else 32
    out = sys.argv[4] if len(sys.argv) > 4 else "%s.png" % name
    t0 = time.time()
    im = SCENES[name]((w, round(w / ratio)), spp)
    Image.fromarray(im).save(out)
    print(name, "%.1fs" % (time.time() - t0))
