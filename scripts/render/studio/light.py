"""The studio: a path tracer for jewellery, its lights and its materials.

One render gives every metal colour. Each light path counts how often it
bounced off the piece's own metal, and the picture for a given gold is the sum
of those layers, each multiplied by the gold's colour once per bounce. Inner
corners therefore glow the way real gold does.

Stones bend red, green and blue light by different amounts (fire) and take
their colour from the distance the light travels inside them.
"""
import math
import os

import drjit as dr
import mitsuba as mi
import numpy as np

if mi.variant() is None:
    mi.set_variant(os.environ.get("VARIANT", "llvm_ad_rgb"))

GEM, TINT, WHITE, ENAMEL, HOLD = 0, 1, 2, 3, 4
VEIL = float(os.environ.get("VEIL", "0.22"))
FOIL = float(os.environ.get("FOIL", "1.1"))
LAMP = float(os.environ.get("LAMP", "0.4"))
LAYERS = 4

# Refractive index of red, green and blue light.
DIAMOND = (2.396, 2.418, 2.452)


def gem_ior(n, spread=0.018):
    return (n - spread * 0.4, n, n + spread * 0.6)


class Materials:
    """Dummy surfaces in the scene; their real behaviour lives in these tables."""

    def __init__(self):
        self.obj, self.rows, self.index, self.marked = [], [], {}, []

    def get(self, name, kind, colour=(1, 1, 1), ior=DIAMOND, rough=0.05, grain=(0.0, 1.0)):
        if name not in self.index:
            self.index[name] = len(self.obj)
            self.obj.append(mi.load_dict({"type": "diffuse", "id": "m%d" % len(self.obj)}))
            self.rows.append((kind, colour, ior, rough, grain))
            self.marked.append(name.startswith("probe"))
        return self.obj[self.index[name]]

    def tables(self):
        ids = [int(dr.reinterpret_array(mi.UInt32, mi.BSDFPtr(o))[0]) for o in self.obj]
        n = max(ids) + 1
        kind = np.zeros(n, np.uint32)
        col = np.zeros((n, 3), np.float32)
        ior = np.zeros((n, 3), np.float32)
        rough = np.zeros(n, np.float32)
        grain = np.zeros((n, 2), np.float32)
        for i, (k, c, r, a, b) in zip(ids, self.rows):
            kind[i], col[i], ior[i], rough[i], grain[i] = k, c, r, a, b
        self.grain = [mi.Float(grain[:, j]) for j in range(2)]
        probe = np.zeros(n, np.uint32)
        probe[ids] = self.marked
        self.probe = mi.UInt32(probe)
        return (mi.UInt32(kind), [mi.Float(col[:, j]) for j in range(3)],
                [mi.Float(ior[:, j]) for j in range(3)], mi.Float(rough))


# -------------------------------------------------------------- the lights
def _canvas(h=512, w=1024, base=0.0):
    return np.zeros((h, w, 3), np.float32) + base


def _box(img, az, el, half_az, half_el, value, soft=6.0, tint=(1, 1, 1)):
    """A soft-edged card. az in degrees (0 = towards the camera), el from horizon."""
    h, w, _ = img.shape
    v, u = np.mgrid[0:h, 0:w]
    a = (u + 0.5) / w * 360 - 180
    e = 90 - (v + 0.5) / h * 180
    da = np.abs((a - az + 180) % 360 - 180)
    fa = 1 / (1 + np.exp((da - half_az) / (soft * 0.35)))
    fe = 1 / (1 + np.exp((np.abs(e - el) - half_el) / (soft * 0.35)))
    m = (fa * fe)[..., None]
    img[:] = img * (1 - m) + m * value * np.array(tint, np.float32)


def metal_light():
    """A white room with a few crisp dark cards, so polished metal shows
    bright planes with fine dark lines between them."""
    img = _canvas(base=0.92)
    h = img.shape[0]
    e = 90 - (np.arange(h) + 0.5) / h * 180
    img *= np.interp(e, [-90, -40, -8, 8, 40, 90], [0.50, 0.62, 0.70, 0.86, 1.05, 1.25])[:, None, None].astype(np.float32)
    _box(img, 0, 90, 180, 24, 2.1, 5)            # overhead softbox
    _box(img, -58, 38, 24, 20, 3.3, 2.5)         # key, camera left
    _box(img, 70, 32, 8, 30, 3.6, 2)             # strip, camera right
    _box(img, 148, 28, 30, 15, 2.2, 4)           # back light
    _box(img, 0, 52, 14, 6, 2.6, 2)              # small front top light
    # dark cards and flags
    _box(img, 34, 20, 7, 26, 0.035, 2.5)
    _box(img, 90, 18, 6, 30, 0.05, 2.5)
    _box(img, -98, 20, 9, 26, 0.035, 2.5)
    _box(img, -24, 12, 6, 14, 0.10, 3)
    _box(img, 118, 6, 9, 14, 0.06, 3)
    _box(img, 180, 4, 26, 7, 0.06, 3)
    _box(img, 0, -16, 180, 5, 0.22, 4)           # table edge
    img *= np.array([1.0, 0.985, 0.955], np.float32)
    return img


def gem_light(seed=5):
    """Seen from the camera: a dark head shadow, a bright ring, small hard
    lamps for fire and grey cards between, which make facets read crisply."""
    h, w = 512, 1024
    v, u = np.mgrid[0:h, 0:w]
    th = (v + 0.5) / h * 180            # angle from the camera
    ph = (u + 0.5) / w * 360
    img = np.interp(th, [0, 6, 11, 17, 36, 60, 78, 92, 112, 180],
                    [0.12, 0.14, 0.62, 1.40, 1.75, 1.45, 1.05, 0.62, 0.46, 0.62]).astype(np.float32)
    # slow variation round the ring so opposite facets differ
    img *= (1 + 0.24 * np.cos(np.radians(ph * 2 + 30)) + 0.16 * np.cos(np.radians(ph * 5 + 80))).astype(np.float32)
    img = np.repeat(img[..., None], 3, 2)
    rng = np.random.default_rng(seed)
    for k in range(10):                    # grey cards
        c, t, a, b = rng.uniform(0, 360), rng.uniform(26, 66), rng.uniform(5, 11), rng.uniform(5, 9)
        d = np.abs((ph - c + 180) % 360 - 180) * np.sin(np.radians(th))
        img[(d < a) & (np.abs(th - t) < b)] *= 0.12
    for k in range(34):                    # small hard lamps
        c, t, r = rng.uniform(0, 360), rng.uniform(15, 72), rng.uniform(0.9, 2.1)
        d = np.hypot(((ph - c + 180) % 360 - 180) * np.sin(np.radians(th)), th - t)
        img[d < r] = rng.uniform(9, 22)
    return img


def _tex(img):
    return mi.Texture2f(mi.TensorXf(img.astype(np.float32)), filter_mode=dr.FilterMode.Linear, wrap_mode=dr.WrapMode.Repeat)


def _fresnel(cos_i, eta):
    """Unpolarised reflectance; eta is n_transmitted / n_incident."""
    s2 = (1 - cos_i * cos_i) / (eta * eta)
    tir = s2 >= 1
    cos_t = dr.sqrt(dr.maximum(1 - s2, 0))
    rs = (cos_i - eta * cos_t) / (cos_i + eta * cos_t)
    rp = (eta * cos_i - cos_t) / (eta * cos_i + cos_t)
    return dr.select(tir, 1, 0.5 * (rs * rs + rp * rp)), cos_t


_WAVES = np.random.default_rng(11).normal(size=(10, 3))
_WAVES /= np.linalg.norm(_WAVES, axis=1, keepdims=True)


def _grainy(n, p, amp, freq):
    """Tilts a normal by the slope of a pebbled surface."""
    g = mi.Vector3f(0.0)
    for i, w in enumerate(_WAVES):
        k = mi.Vector3f(*map(float, w))
        f = freq * (0.75 + 0.07 * i)
        g += k * dr.cos(dr.dot(p, k) * f + 1.7 * i)
    g *= amp / 3.2
    return mi.Normal3f(dr.normalize(mi.Vector3f(n) - (g - mi.Vector3f(n) * dr.dot(g, n))))


class Jewel(mi.SamplingIntegrator):
    def __init__(self, props):
        super().__init__(props)
        self.max_depth = props.get("max_depth", 20)
        self.marks = props.get("marks", False)      # also gives the stones whose colour can change

    def setup(self, materials, cam_dir, env_m, env_g, gem_gain=1.0, page=None, deep=False):
        self.deep = deep
        self.kind, self.col, self.ior, self.rough = materials.tables()
        self.grain, self.probe = materials.grain, materials.probe
        self.env_m, self.env_g = env_m, env_g
        self.gain = gem_gain
        # a printed page: its picture, a corner and its two edges
        self.page = page or (_tex(np.ones((2, 2, 3), np.float32)), (0, 0, 0), (1, 0, 0), (0, 1, 0))
        # frame of the camera, for the gem lights; and its heading, for the metal lights
        f = mi.Frame3f(dr.normalize(mi.Vector3f(cam_dir)))
        self.cam = f
        self.az = math.atan2(cam_dir[1], cam_dir[0])

    def _light_metal(self, d):
        u = (dr.atan2(d.y, d.x) - self.az) / (2 * dr.pi) + 0.5
        v = dr.acos(dr.clip(d.z, -1, 1)) / dr.pi
        return mi.Color3f(self.env_m.eval(mi.Point2f(u - dr.floor(u), v)))

    def _light_gem(self, d):
        l = self.cam.to_local(d)
        u = dr.atan2(l.y, l.x) / (2 * dr.pi) + 0.5
        v = dr.acos(dr.clip(l.z, -1, 1)) / dr.pi
        return mi.Color3f(self.env_g.eval(mi.Point2f(u, v))) * self.gain

    @dr.syntax
    def sample(self, scene, sampler, ray_, medium=None, active=True):
        ray = mi.Ray3f(ray_)
        active = mi.Bool(active)
        thr = mi.Color3f(1.0)
        depth = mi.UInt32(0)
        bounces = mi.UInt32(0)
        through = mi.Bool(False)       # has entered a stone
        split = mi.Bool(False)         # carries one colour channel only
        hit = mi.Bool(False)
        inside = mi.Bool(False)        # travelling within a stone
        skin = mi.Bool(False)          # mirrored off the face of a coloured stone
        chosen = mi.Bool(False)        # seen first: a stone whose colour can be changed
        mirror = mi.Bool(False)        # and mirrored off its face
        body = mi.Color3f(0.0)         # the colour of the stone the light last left
        ch = mi.UInt32(dr.minimum(sampler.next_1d() * 3, 2))
        out = [mi.Color3f(0.0) for _ in range(LAYERS)]
        alb = mi.Color3f(0.0)
        nrm = mi.Normal3f(0.0)
        matte = mi.Float(0.0)
        depthz = mi.Float(0.0)

        while active:
            si = scene.ray_intersect(ray, active)
            miss = active & ~si.is_valid()
            if miss:
                # Light that leaks out of the back of a coloured stone meets more
                # of its colour, so no grey window opens in the middle.
                back = dr.clip(0.45 - dr.dot(ray.d, mi.Vector3f(self.cam.n)), 0, 1)
                gem_l = self._light_gem(ray.d)
                if self.deep:
                    # Darker darks behind a rich gemstone, so its colour glows
                    # against them. The lamps, and white diamonds, stay as they are.
                    dark = 1.5 * dr.power(dr.maximum(gem_l, 0.06) / 1.5, 1.35)
                    gem_l = dr.select((dr.max(body) > 0) & (dr.max(gem_l) < 3), dark, gem_l)
                gem_l *= dr.exp(-body * FOIL * back)
                # A polariser takes the pale veil off its face; the lamps stay.
                met_l = self._light_metal(ray.d)
                lamp = dr.clip((dr.max(met_l) - 2.5) / 0.7, 0, 1)
                veil, shine = (0.12, 1.0) if self.deep else (VEIL, LAMP)
                met_l *= dr.select(skin, dr.lerp(veil, shine, lamp), 1.0)
                light = dr.select(through, gem_l, met_l)
                seen = hit
                for k in range(LAYERS):
                    out[k] = dr.select(seen & (dr.minimum(bounces, LAYERS - 1) == k), thr * light, out[k])
            active &= si.is_valid()

            mid = dr.reinterpret_array(mi.UInt32, si.bsdf())
            kind = dr.gather(mi.UInt32, self.kind, mid, active)
            col = mi.Color3f([dr.gather(mi.Float, c, mid, active) for c in self.col])
            iors = [dr.gather(mi.Float, c, mid, active) for c in self.ior]
            rough = dr.gather(mi.Float, self.rough, mid, active)
            gem = active & (kind == GEM)
            # A stone sits in a hollow seat: metal inside a stone, or seen from
            # within, is not there. Light passes and is only dimmed a little.
            # So is the skin behind it: a stone shows its lights, not the finger.
            ghost = active & (kind != GEM) & (inside | (dr.dot(ray.d, si.n) > 0) | ((kind == HOLD) & through))
            # Skin seen directly belongs to the photograph.
            active &= ~((kind == HOLD) & ~hit & ~ghost)
            metal = active & (kind != GEM) & ~ghost

            # leather and cloth have a fine grain; a printed page has its picture
            amp = dr.gather(mi.Float, self.grain[0], mid, active)
            frq = dr.gather(mi.Float, self.grain[1], mid, active)
            sheet, corner, ex, ey = self.page
            q = si.p - mi.Point3f(*map(float, corner))
            uv = mi.Point2f(dr.dot(q, mi.Vector3f(*[float(v) / float(np.dot(ex, ex)) for v in ex])),
                            dr.dot(q, mi.Vector3f(*[float(v) / float(np.dot(ey, ey)) for v in ey])))
            col = dr.select(amp < 0, mi.Color3f(sheet.eval(uv)), col)

            first = active & (depth == 0) & ~ghost & ~hit
            alb = dr.select(first, dr.select(gem, mi.Color3f(0.9), dr.select(kind == ENAMEL, col, mi.Color3f(0.7))), alb)
            shade = dr.select(amp > 0, _grainy(si.sh_frame.n, si.p, amp, frq), si.sh_frame.n)
            nrm = dr.select(first, dr.select(gem, mi.Normal3f(si.n), shade), nrm)
            matte = dr.select(first & metal, 1.0, matte)
            hit |= first

            u1 = sampler.next_1d(active)
            u2 = sampler.next_2d(active)

            # ---- stones
            ng = si.n
            cosi = -dr.dot(ray.d, ng)
            entering = cosi > 0
            n = dr.select(ch == 0, iors[0], dr.select(ch == 1, iors[1], iors[2]))
            eta = dr.select(entering, n, 1 / n)
            nf = dr.select(entering, ng, -ng)
            ci = dr.abs(cosi)
            F, cost = _fresnel(ci, eta)
            refl = u1 < F
            d_r = ray.d + 2 * ci * nf
            d_t = ray.d / eta + (ci / eta - cost) * nf
            # colour builds up along the way through the stone
            absorb = dr.select(gem & ~entering, dr.exp(-col * si.t), 1)
            thr = dr.select(gem, thr * absorb, thr)
            into = gem & entering & ~refl
            # (rough holds the radius of a stone: colour per radius, not per unit)
            skin |= first & gem & refl & (dr.max(col) * rough > 0.3)
            pick = first & gem & (dr.gather(mi.UInt32, self.probe, mid, active) > 0)
            chosen |= pick
            mirror |= pick & refl
            body = dr.select(gem & ~entering & ~refl, col * rough, body)
            newsplit = into & ~split
            sel = mi.Color3f(dr.select(ch == 0, 3.0, 0.0), dr.select(ch == 1, 3.0, 0.0), dr.select(ch == 2, 3.0, 0.0))
            thr = dr.select(newsplit, thr * sel, thr)
            split |= newsplit
            through |= into
            inside = dr.select(gem, dr.select(refl, inside, entering), inside)
            d_gem = dr.select(refl, d_r, d_t)

            # ---- metal: brushed mirror, whiter at a grazing angle
            fr = dr.select(amp > 0, mi.Frame3f(shade), si.sh_frame)
            wi = fr.to_local(-ray.d)
            flip = wi.z < 0
            wi.z = dr.abs(wi.z)
            wi.z = dr.maximum(wi.z, 1e-3)
            wi = dr.normalize(wi)
            dist = mi.MicrofacetDistribution(mi.MicrofacetType.GGX, dr.maximum(rough, 1e-3), True)
            m, _ = dist.sample(wi, u2)
            wo = dr.normalize(2 * dr.dot(wi, m) * m - wi)
            ok = wo.z > 1e-4
            g1 = dist.smith_g1(wo, m)
            s = dr.power(1 - dr.clip(dr.dot(wi, m), 0, 1), 5)
            # Metal seen through a stone keeps only part of its colour, so
            # stones stay bright and white in gold.
            white = (u1 < s) | (through & (sampler.next_1d(active) < 0.6))
            wo.z = dr.select(flip, -wo.z, wo.z)
            # enamel: a coloured glass skin with a clear shine
            shine = u1 < (0.05 + 0.95 * s)
            enam = metal & (((kind == ENAMEL) & ~shine) | (kind == HOLD))
            wd = mi.warp.square_to_cosine_hemisphere(u2)
            wd.z = dr.select(flip, -wd.z, wd.z)
            d_met = dr.select(enam, fr.to_world(wd), fr.to_world(wo))
            g1 = dr.select(enam, 1.0, g1)
            ok = ok | enam
            f0 = dr.select(white, mi.Color3f(1.0), dr.select(kind == TINT, mi.Color3f(1.0), col))
            f0 = dr.select(kind == ENAMEL, dr.select(shine, mi.Color3f(1.0), col), f0)
            f0 = dr.select(kind == HOLD, col, f0)
            thr = dr.select(metal, thr * f0 * dr.select(ok, g1, 0), thr)
            thr = dr.select(ghost & ~inside, thr * 0.88, thr)
            bounces = dr.select(metal & ~white & (kind == TINT), bounces + 1, bounces)
            through &= ~metal               # light off metal comes from the metal lights

            d = dr.normalize(dr.select(gem, d_gem, dr.select(ghost, ray.d, d_met)))
            side = dr.select(gem, dr.select(refl, 1.0, -1.0) * dr.select(entering, 1.0, -1.0), dr.select(flip, -1.0, 1.0))
            o = si.p + ng * dr.select(dr.dot(d, ng) > 0, 1.0, -1.0) * 2e-5
            ray = dr.select(active, mi.Ray3f(o, d), ray)
            depth += 1

            # roulette
            p = dr.minimum(dr.max(thr), 0.97)
            keep = (depth < 7) | (sampler.next_1d(active) < p)
            thr = dr.select((depth >= 7) & keep, thr / dr.maximum(p, 1e-4), thr)
            active &= keep & (depth < self.max_depth) & (dr.max(thr) > 1e-4)

        aov = []
        for k in range(LAYERS):
            c = dr.minimum(out[k], 40.0)
            aov += [c.x, c.y, c.z]
        aov += [alb.x, alb.y, alb.z, nrm.x, nrm.y, nrm.z, matte]
        if self.marks:
            c = mi.Color3f(0.0)
            for k in range(LAYERS):
                c += dr.minimum(out[k], 40.0) * 0.9 ** k
            c = dr.select(chosen, c, 0)
            aov += [c.x, c.y, c.z, dr.select(mirror, dr.mean(c), 0), dr.select(chosen, 1.0, 0.0)]
        return mi.Color3f(out[0]), hit, aov

    def aov_names(self):
        names = []
        for k in range(LAYERS):
            names += ["L%d.R" % k, "L%d.G" % k, "L%d.B" % k]
        names += ["alb.R", "alb.G", "alb.B", "nrm.X", "nrm.Y", "nrm.Z", "matte.Y"]
        return names + (["mark.R", "mark.G", "mark.B", "face.Y", "stone.Y"] if self.marks else [])


mi.register_integrator("jewel", lambda props: Jewel(props))
