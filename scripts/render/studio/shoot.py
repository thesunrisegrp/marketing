"""Takes the picture: one render, five metals, the same framing every time."""
import math
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mitsuba as mi

mi.set_variant(os.environ.get("VARIANT", "llvm_ad_rgb"))
import drjit as dr
from PIL import Image

import light as L

T = mi.ScalarTransform4f
ROUGH = float(os.environ.get("ROUGH", "0.014"))
BG = (247, 244, 239)

# Colour of the metal at each bounce (linear light).
METALS = {
    "yellow": (1.0, 0.725, 0.335),
    "rose": (0.99, 0.665, 0.505),
    "white": (0.905, 0.900, 0.890),
    "platinum": (0.845, 0.855, 0.870),
    "silver": (0.965, 0.962, 0.950),
}
# How far light travels in a coloured stone before it takes on the colour:
# absorption per stone radius for red, green, blue.
COLOURS = {
    "diamond": ((0, 0, 0), L.DIAMOND),
    "pink": ((0.02, 0.40, 0.17), L.DIAMOND),
    "yellow": ((0.0, 0.09, 1.05), L.DIAMOND),
    "orange": ((0.0, 0.30, 1.9), L.DIAMOND),
    "blue": ((0.80, 0.30, 0.03), L.DIAMOND),
    "ruby": ((0.16, 2.70, 1.55), L.gem_ior(1.765)),
    "sapphire": ((2.00, 1.08, 0.16), L.gem_ior(1.765)),
    "emerald": ((1.95, 0.42, 0.97), L.gem_ior(1.62)),
    "amethyst": ((0.48, 1.15, 0.18), L.gem_ior(1.62)),
    "tanzanite": ((0.82, 0.88, 0.14), L.gem_ior(1.69)),
    "aquamarine": ((0.46, 0.10, 0.045), L.gem_ior(1.62)),
    "topaz": ((0.95, 0.21, 0.06), L.gem_ior(1.62)),
    "morganite": ((0.01, 0.24, 0.20), L.gem_ior(1.62)),
    "garnet": ((0.36, 2.40, 2.20), L.gem_ior(1.75)),
    "citrine": ((0.06, 0.62, 2.20), L.gem_ior(1.62)),
    "peridot": ((0.45, 0.06, 1.3), L.gem_ior(1.67)),
    "pink-sapphire": ((0.05, 0.85, 0.36), L.gem_ior(1.765)),
    "tourmaline": ((0.09, 1.12, 0.50), L.gem_ior(1.65)),
    "ceylon": ((1.20, 0.62, 0.07), L.gem_ior(1.765)),
    "yellow-sapphire": ((0.02, 0.22, 1.55), L.gem_ior(1.765)),
    "white-sapphire": ((0.05, 0.04, 0.02), L.gem_ior(1.765)),
    "orange-sapphire": ((0.02, 0.50, 1.70), L.gem_ior(1.765)),
    "green-sapphire": ((0.95, 0.14, 1.05), L.gem_ior(1.765)),
    "violet-sapphire": ((0.80, 1.10, 0.16), L.gem_ior(1.765)),
    "brown": ((0.36, 0.70, 1.20), L.DIAMOND),
    "iolite": ((1.25, 1.12, 0.38), L.gem_ior(1.62)),
    "london-topaz": ((1.90, 0.72, 0.42), L.gem_ior(1.62)),
    "rose-quartz": ((0.03, 0.26, 0.20), L.gem_ior(1.60)),
    "smoky-quartz": ((0.55, 0.86, 1.25), L.gem_ior(1.60)),
    "tsavorite": ((1.50, 0.24, 1.35), L.gem_ior(1.74)),
    "white-topaz": ((0.04, 0.02, 0.01), L.gem_ior(1.62)),
    "alexandrite-day": ((1.35, 0.42, 0.62), L.gem_ior(1.75)),
    "alexandrite-evening": ((0.55, 1.45, 0.50), L.gem_ior(1.75)),
    "moissanite": ((0.02, 0.005, 0.03), (2.622, 2.654, 2.712)),
}
# A stone to be coloured later: red, green and blue hold three depths of colour.
PROBE = (0.0, 0.8, 2.6)
COLOURS["probe"] = (PROBE, (1.765, 1.765, 1.765))
# A design drawn for a coloured stone, set with a diamond instead.
COLOURS["clear"] = COLOURS["diamond"]
# Rich colours are lit with more contrast; pale stones would only turn grey.
RICH = {"ruby", "sapphire", "emerald", "amethyst", "tanzanite", "garnet", "topaz", "pink-sapphire", "tourmaline",
        "ceylon", "iolite", "london-topaz", "tsavorite"}


# Leather, cloth and paper: colour (linear light), softness of the shine, and
# the depth and fineness of the grain.
STUFF = {
    "leather": ((0.078, 0.0085, 0.019), 0.34, (0.055, 46.0)),
    "suede": ((0.74, 0.66, 0.55), 0.95, (0.05, 90.0)),
    "satin": ((0.80, 0.73, 0.62), 0.30, (0.0, 1.0)),
    "ribbon": ((0.70, 0.60, 0.46), 0.26, (0.0, 1.0)),
    "paper": ((0.86, 0.845, 0.81), 0.9, (0.0, 1.0)),
    "page": ((0.86, 0.845, 0.81), 0.9, (-1.0, 1.0)),       # its picture is given to Studio
    "print": ((0.80, 0.73, 0.62), 0.42, (-1.0, 1.0)),      # the same, on satin
    "stonetop": ((0.60, 0.535, 0.455), 0.55, (0.0, 1.0)),
    "cream": ((0.855, 0.790, 0.700), 0.60, (0.0, 1.0)),
    "blush": ((0.800, 0.640, 0.565), 0.60, (0.0, 1.0)),
    "goldtop": ((0.660, 0.470, 0.235), 0.42, (0.0, 1.0)),
    "sand": ((0.700, 0.612, 0.510), 0.60, (0.0, 1.0)),
    "gilt": ((0.265, 0.140, 0.040), 0.35, (0.0, 1.0)),      # printed gold, for pale satin
    "linen": ((0.72, 0.66, 0.58), 0.95, (0.05, 60.0)),
    "warmtop": ((0.80, 0.56, 0.25), 0.22, (0.0, 1.0)),
    "jet": ((0.004, 0.004, 0.005), 0.0, (0.0, 1.0)),        # a black diamond
}


SKIN = (0.52, 0.33, 0.235)


def to_mesh(name, V, F, N, bsdf):
    props = mi.Properties()
    props["mesh_bsdf"] = bsdf
    me = mi.Mesh(name, len(V), len(F), has_vertex_normals=N is not None, props=props)
    p = mi.traverse(me)
    p["vertex_positions"] = np.asarray(V, np.float32).ravel()
    p["faces"] = np.asarray(F, np.uint32).ravel()
    if N is not None:
        p["vertex_normals"] = np.asarray(N, np.float32).ravel()
    p.update()
    if N is not None:           # update() works out the normals again and finds none beside a sliver
        n = np.array(p["vertex_normals"]).reshape(-1, 3)
        same = np.abs(np.einsum("ij,ij->i", n, N))
        lost = ~(same >= 0.5)
        if lost.any():
            n[lost] = np.asarray(N, np.float32)[lost]
            p["vertex_normals"] = n.ravel()
            p.update()
    return me


class Studio:
    def __init__(self, piece, origin, target, fov, size, up=(0, 0, 1), spp=128, sizes=None, gain=1.0, env_g=None, env_m=None, depth=20, lens=None, page=None, deep=None, crop=None, marks=False):
        self.W, self.H = size
        # part of the picture only: left, top, width and height in pixels
        self.crop = crop or (0, 0, self.W, self.H)
        self.marks = marks
        self.o, self.t = np.array(origin, float), np.array(target, float)
        self.fov, self.up, self.spp, self.lens = fov, up, spp, lens
        mats = L.Materials()
        if deep is None:
            deep = any(mat.partition("@")[0] in RICH for mat, _ in piece.parts)
        d = {"type": "scene"}
        for i, (mat, V, F, N) in enumerate(piece.merged()):
            d["s%d" % i] = to_mesh("s%d" % i, V, F, N, self._material(mats, mat))
        d["integrator"] = {"type": "jewel", "max_depth": depth, "marks": marks}
        d["sensor"] = self._sensor(self.W, self.H, spp)
        self.scene = mi.load_dict(d)
        self.integ = self.scene.integrator()
        cd = self.o - self.t
        cd /= np.linalg.norm(cd)
        self.integ.setup(mats, list(map(float, cd)), L._tex(L.metal_light() if env_m is None else env_m), L._tex(L.gem_light() if env_g is None else env_g), gain, page and (L._tex(page[0]), *page[1:]), deep)

    @staticmethod
    def _material(mats, name):
        if name == "metal":
            return mats.get("metal", L.TINT, rough=ROUGH)
        if name == "whitemetal":
            return mats.get("whitemetal", L.WHITE, METALS["white"], rough=ROUGH)
        if name == "yellowmetal":
            return mats.get("yellowmetal", L.WHITE, METALS["yellow"], rough=ROUGH)
        if name == "blackmetal":
            return mats.get("blackmetal", L.WHITE, (0.10, 0.10, 0.11), rough=0.09)
        if name == "enamel-pink":
            return mats.get(name, L.ENAMEL, (0.72, 0.07, 0.30), rough=0.02)
        if name.startswith("as-"):      # a fixed metal, whatever the piece is made of
            return mats.get(name, L.WHITE, METALS[name[3:]], rough=ROUGH)
        if name.startswith("satin-"):   # the same with a soft, brushed finish
            return mats.get(name, L.WHITE, METALS[name[6:]], rough=0.20)
        if name.startswith("raw-"):     # straight from the casting, before polishing
            return mats.get(name, L.WHITE, tuple(0.93 * c for c in METALS[name[4:]]), rough=0.33, grain=(0.05, 70.0))
        if name.startswith("skin"):     # the body in a photograph: it hides, and it is mirrored
            return mats.get(name, L.HOLD, SKIN, rough=0.9)
        if name.startswith("hold-"):    # the same for a box that is already in the picture
            colour, rough, _ = STUFF[name[5:]]
            return mats.get(name, L.HOLD, colour, rough=rough)
        if name.partition("@")[0] in STUFF:
            colour, rough, grain = STUFF[name.partition("@")[0]]
            return mats.get(name, L.ENAMEL, colour, rough=rough, grain=grain)
        # a stone: "<colour>" or "<colour>@<radius>" so small stones keep their colour
        base, _, r = name.partition("@")
        ab, ior = COLOURS[base]
        k = 1.0 / float(r) if r else 1.0
        return mats.get(name, L.GEM, tuple(a * k for a in ab), ior, rough=1.0 / k)

    # The box filter matters: the denoiser cannot read noise that has been
    # spread over neighbouring pixels, and would leave the facets grainy.
    def _sensor(self, w, h, spp, whole=False):
        lens = {"type": "perspective"} if not self.lens else {"type": "thinlens", "aperture_radius": self.lens[0], "focus_distance": self.lens[1]}
        x, y, cw, ch = self.crop
        part = {} if whole or self.crop == (0, 0, self.W, self.H) else {"crop_offset_x": x, "crop_offset_y": y, "crop_width": cw, "crop_height": ch}
        return {
            **lens, "fov": self.fov, "fov_axis": "x",
            "to_world": T().look_at(origin=self.o.tolist(), target=self.t.tolist(), up=list(self.up)),
            "film": {"type": "hdrfilm", "width": w, "height": h, "pixel_format": "rgba", "component_format": "float32", "rfilter": {"type": "box"}, **part},
            "sampler": {"type": "independent", "sample_count": spp},
        }

    def render(self, seed=0, spp=None):
        a = np.array(mi.render(self.scene, spp=spp or self.spp, seed=seed))
        alpha = np.clip(a[..., 3], 0, 1)
        k = a.shape[-1] - (3 * L.LAYERS + 7 + (5 if self.marks else 0))
        layers = [a[..., k + 3 * i:k + 3 * i + 3] for i in range(L.LAYERS)]
        q = k + 3 * L.LAYERS
        more = (a[..., q + 7:q + 10], a[..., q + 10], a[..., q + 11]) if self.marks else ()
        return layers, alpha, a[..., q:q + 3], a[..., q + 3:q + 6], a[..., q + 6], *more

    # A soft shadow on the ground (or on the wall behind a hanging piece).
    def shadow(self, plane_p, plane_n, scale=None, rays=int(os.environ.get('RAYS', '96')), spread=0.75, reach=1e9, seed=1):
        scale = scale or max(2, round(self.W / 220))
        w, h = self.W // scale, self.H // scale
        sensor = mi.load_dict(self._sensor(w, h, 1, whole=True))
        n = np.array(plane_n, float)
        n /= np.linalg.norm(n)
        yy, xx = np.mgrid[0:h, 0:w]
        pos = mi.Point2f(mi.Float(((xx + 0.5) / w).ravel().astype(np.float32)), mi.Float(((yy + 0.5) / h).ravel().astype(np.float32)))
        ray, _ = sensor.sample_ray(0.0, 0.5, pos, mi.Point2f(0.5))
        pn = mi.Vector3f(*map(float, n))
        t = dr.dot(mi.Point3f(*map(float, plane_p)) - ray.o, pn) / dr.dot(ray.d, pn)
        p = ray(t)
        fr = mi.Frame3f(pn if float(n @ (self.o - np.array(plane_p))) > 0 else -pn)
        acc = mi.Float(0.0)
        rng = np.random.default_rng(seed)
        for i in range(rays):
            pcg = mi.PCG32(size=w * h, initstate=1000 + i)
            u = mi.Point2f(pcg.next_float32(), pcg.next_float32())
            dl = mi.warp.square_to_cosine_hemisphere(u)
            dl = mi.Vector3f(dl.x * spread, dl.y * spread, dl.z)
            dw = fr.to_world(dr.normalize(dl))
            occ = self.scene.ray_test(mi.Ray3f(p + fr.n * 1e-4, dw, reach, 0.0, []))
            acc += dr.select(occ & (t > 0), 1.0, 0.0)
        s = np.array(acc / rays).reshape(h, w)
        from scipy.ndimage import gaussian_filter
        return gaussian_filter(s, 2.2 * max(1.0, w / 150.0))

    def gather(self, seed=0, spp=None, most=22e6):
        """The same as render, in several passes so that large pictures fit in memory."""
        n = spp or self.spp
        per = max(1, min(n, int(most / (self.crop[2] * self.crop[3]))))
        k = math.ceil(n / per)
        acc = None
        for i in range(k):
            lay, *rest = self.render(seed * 1000 + i, per)
            got = [*lay, *rest]
            acc = got if acc is None else [a + b for a, b in zip(acc, got)]
        acc = [a / k for a in acc]
        return acc[:L.LAYERS], *acc[L.LAYERS:]

    def layers(self, seed=0, spp=None):
        """Clean picture layers plus coverage."""
        lay, alpha, alb, nrm, *_ = self.gather(seed, spp)
        return [denoise(x, alb, nrm) for x in lay], alpha

    def stones(self, seed=0, spp=None):
        """How bright each stone that can change is, at the three depths of
        colour of PROBE; the light mirrored off its face, its cover and its slope."""
        lay, alpha, alb, nrm, _, lev, face, cover = self.gather(seed, spp)
        alb = alb * cover[..., None]
        nrm = nrm * (cover > 0.5)[..., None]
        lev = denoise(lev, alb, nrm)
        face = denoise(np.repeat(face[..., None], 3, 2), alb, nrm)[..., 0]
        return lev, face, cover, nrm


def _grain(h, w, amp=0.45):
    return (np.random.default_rng(7).random((h, w, 1), np.float32) - 0.5) * 2 * amp


def develop(layers, alpha, metal, shadow=None, expo=1.0, strength=0.5, bg=BG, tintbg=(0.50, 0.43, 0.36)):
    """Mix the bounce layers into one metal and lay it on the page colour."""
    c = np.array(METALS[metal], np.float32)
    h, w = alpha.shape
    ys, xs = np.where(alpha > 0.002)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    im = sum(layers[k][y0:y1, x0:x1].astype(np.float32) * (c ** k).astype(np.float32) for k in range(len(layers)))
    a = alpha[y0:y1, x0:x1, None].astype(np.float32)
    rgb = tone(im / np.maximum(a, 1e-3), expo)
    back = np.ones((h, w, 3), np.float32) * np.array(bg, np.float32) / 255
    if shadow is not None:
        s = np.asarray(Image.fromarray(shadow.astype(np.float32)).resize((w, h), Image.BICUBIC))
        # fade to the clean page colour before the edges of the picture
        yy, xx = np.mgrid[0:h, 0:w]
        ex = np.clip(np.minimum(xx, w - 1 - xx) / (0.10 * w), 0, 1)
        ey = np.clip(np.minimum(yy, h - 1 - yy) / (0.08 * h), 0, 1)
        f = (ex * ex * (3 - 2 * ex)) * (ey * ey * (3 - 2 * ey))
        s = np.clip((s - 0.015) / 0.985, 0, 1) * f * strength
        back = back * (1 - s[..., None] * (1 - np.array(tintbg, np.float32)))
    # a breath of noise keeps the soft shadow free of banding
    out = back * 255 + 0.5 + _grain(h, w)
    out[y0:y1, x0:x1] = back[y0:y1, x0:x1] * 255 * (1 - a) + rgb * a * 255 + 0.5
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def denoise(img, alb=None, nrm=None):
    from pyoidn import denoise as run
    kw = {}
    if alb is not None:
        kw["albedo"] = np.ascontiguousarray(alb, np.float32)
    if nrm is not None:
        kw["normal"] = np.ascontiguousarray(nrm, np.float32)
    return np.asarray(run(np.ascontiguousarray(img, np.float32), hdr=True, **kw))


_LUT = np.linspace(0, 1, 65536, dtype=np.float32)
_LUT = np.where(_LUT <= 0.0031308, 12.92 * _LUT, 1.055 * np.power(np.maximum(_LUT, 1e-8), 1 / 2.4) - 0.055).astype(np.float32)


def _curve(x):
    x = np.maximum(x, 0)
    return np.minimum(x * (1 + x / 14.0) / (1 + x * 0.55) / 0.80, 1.0)


def tone(rgb, expo=1.0, keep=0.62):
    """Bright shoulder that keeps the metal's colour in the mid tones."""
    x = np.maximum(rgb * expo, 0)
    per = _curve(x)
    m = x.max(-1, keepdims=True)
    ratio = x / np.maximum(m, 1e-6) * _curve(m)
    x = np.clip(per * (1 - keep) + ratio * keep, 0, 1)
    return _LUT[(x * 65535).astype(np.uint16)]
