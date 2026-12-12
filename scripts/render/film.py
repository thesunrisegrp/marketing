"""Aurevane hero film: eight chapters rendered from our own 3D models.

Each chapter is a slow orbit around the jewellery, rendered as a square
frame with alpha and composited on a warm studio backdrop. ffmpeg crops a
16:9 cut for desktop and a 9:16 cut for phones.
"""
import math, os, sys
import numpy as np
import mitsuba as mi
mi.set_variant(os.environ.get('VARIANT', 'llvm_ad_rgb'))
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stones as S
import ring as R

T = mi.ScalarTransform4f
OUT = os.environ.get('OUT', '/tmp/r2/film')
RES = int(os.environ.get('RES', '1080'))
W = int(os.environ.get('W', RES)); H = int(os.environ.get('H', RES))
SPP = int(os.environ.get('SPP', '24'))
FPS = int(os.environ.get('FPS', '12'))
SECS = float(os.environ.get('SECS', '7.5'))

ENV_STONE = '/tmp/r2/env.exr'
ENV_RING = '/tmp/r2/env_ring.exr'


def env(path, angle):
    return {'type': 'envmap', 'filename': path,
            'to_world': T().rotate([0, 0, 1], angle) @ T().rotate([1, 0, 0], 90)}


def cam(theta, elev, dist, target, fov=30):
    t = math.radians(theta); e = math.radians(elev)
    o = [target[0] + dist * math.cos(e) * math.sin(t), target[1] - dist * math.cos(e) * math.cos(t), target[2] + dist * math.sin(e)]
    return {'type': 'perspective', 'fov': fov, 'fov_axis': 'smaller', 'to_world': T().look_at(origin=o, target=target, up=[0, 0, 1]),
            'film': {'type': 'hdrfilm', 'width': W, 'height': H, 'pixel_format': 'rgba', 'rfilter': {'type': 'gaussian'}},
            'sampler': {'type': 'independent', 'sample_count': SPP}}


def stone(shape, pos, size, color=None, ior=2.417, rotz=0, tilt=0):
    V, F = S.build(shape); p = '/tmp/r2/f_%s.obj' % shape; S.write_obj(V, F, p)
    b = {'type': 'dielectric', 'int_ior': ior}
    if color: b['specular_transmittance'] = {'type': 'rgb', 'value': color}
    x = T().translate(pos) @ T().rotate([1, 0, 0], tilt) @ T().rotate([0, 0, 1], rotz) @ T().scale(size)
    return {'type': 'obj', 'filename': p, 'face_normals': True, 'bsdf': b, 'to_world': x}


def ring_group(style, metal, shape, ior):
    sc = R.ring_scene(style, metal, shape, SPP, RES, ior=ior)
    g = {'type': 'shapegroup'}
    for k, v in sc.items():
        if k in ('type', 'integrator', 'env', 'sensor'):
            continue
        g[k] = v
    return g


# --- chapters -----------------------------------------------------------
# name, backdrop colours (centre, edge), builder(theta, ior) -> scene dict pieces
def ch_dawn(th, ior):
    return {'env': env(ENV_STONE, th * 1.5), 's': stone('round', [0, 0, 0], 1.0, ior=ior, rotz=th * 0.5),
            'sensor': cam(10, 38, 6.2, [0, 0, -0.1], fov=28)}


def ch_shapes(th, ior):
    shapes = ['oval', 'pear', 'emerald', 'cushion', 'marquise']
    d = {'env': env(ENV_STONE, 40 + th)}
    for i, sh in enumerate(shapes):
        a = 2 * math.pi * i / len(shapes) + math.radians(th)
        d['s%d' % i] = stone(sh, [1.7 * math.sin(a), 1.7 * math.cos(a), 0], 0.55, ior=ior, rotz=math.degrees(a))
    d['sensor'] = cam(0, 55, 8.5, [0, 0, 0], fov=30)
    return d


def ch_promise(th, ior):
    return {'env': env(ENV_RING, 20), 'r': {'type': 'instance', 'shapegroup': {'type': 'ref', 'id': 'g'}},
            'g': ring_group('solitaire', 'yellow', 'oval', ior), 'sensor': cam(th, 18, 6.4, [0, 0, 0.3], fov=30)}


def ch_halo(th, ior):
    return {'env': env(ENV_RING, 70), 'r': {'type': 'instance', 'shapegroup': {'type': 'ref', 'id': 'g'}},
            'g': ring_group('halo', 'platinum', 'cushion', ior), 'sensor': cam(th + 40, 26, 6.6, [0, 0, 0.55], fov=28)}


def ch_colour(th, ior):
    d = {'env': env(ENV_STONE, 120 + th)}
    gems = [('emerald', (0.10, 0.60, 0.34), 1.58), ('oval', (0.10, 0.24, 0.84), 1.77), ('cushion', (0.80, 0.04, 0.16), 1.77)]
    for i, (sh, col, gi) in enumerate(gems):
        x = (i - 1) * 2.3
        d['s%d' % i] = stone(sh, [x, 0, 0], 0.95, color=col, ior=gi + (ior - 2.417) * 0.4, rotz=th * (1 if i % 2 else -1), tilt=-18)
    d['sensor'] = cam(0, 34, 10.0, [0, 0, 0], fov=34)
    return d


def ch_metal(th, ior):
    d = {'env': env(ENV_RING, 10)}
    for i, m in enumerate(['yellow', 'rose', 'white', 'black']):
        d['g%d' % i] = ring_group('plain', m, 'round', ior)
        x = (i - 1.5) * 1.35
        d['r%d' % i] = {'type': 'instance', 'shapegroup': {'type': 'ref', 'id': 'g%d' % i},
                         'to_world': T().translate([x, 0, 0]) @ T().rotate([0, 0, 1], th + i * 25) @ T().scale(0.55)}
    d['sensor'] = cam(0, 22, 7.6, [0, 0, 0.1], fov=34)
    return d


def ch_eternity(th, ior):
    return {'env': env(ENV_RING, 200), 'r': {'type': 'instance', 'shapegroup': {'type': 'ref', 'id': 'g'},
            'to_world': T().rotate([1, 0, 0], 25)}, 'g': ring_group('eternity', 'white', 'round', ior),
            'sensor': cam(th, 25, 4.2, [0, 0, 0.0], fov=34)}


def ch_trilogy(th, ior):
    return {'env': env(ENV_RING, 300), 'r': {'type': 'instance', 'shapegroup': {'type': 'ref', 'id': 'g'}},
            'g': ring_group('three-stone', 'rose', 'round', ior), 'sensor': cam(th - 20, 24, 6.2, [0, 0, 0.3], fov=30)}


CHAPTERS = [
    ('dawn', ch_dawn, (0x3d, 0x0f, 0x1b), 120),
    ('shapes', ch_shapes, (0x2a, 0x22, 0x20), 90),
    ('promise', ch_promise, (0x7a, 0x3b, 0x2e), 90),
    ('halo', ch_halo, (0x4a, 0x43, 0x40), 90),
    ('colour', ch_colour, (0x1f, 0x3d, 0x30), 90),
    ('metal', ch_metal, (0x6b, 0x5a, 0x3e), 90),
    ('eternity', ch_eternity, (0x2f, 0x2a, 0x33), 90),
    ('trilogy', ch_trilogy, (0x15, 0x13, 0x13), 90),
]


def backdrop(rgb):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / max(W, H)
    xx = xx - (W / max(W, H) - 1) / 2; yy = yy - (H / max(W, H) - 1) / 2
    r = np.sqrt((xx - 0.5) ** 2 + (yy - 0.45) ** 2)
    c = np.array(rgb, np.float32) / 255
    k = np.clip(1.25 - r * 1.3, 0.35, 1.25)[..., None]
    return np.clip(c * k + (1 - k) * 0.0, 0, 1)


def render_frame(builder, th):
    passes = (-0.025, 0.0, 0.032)
    chans = []; alpha = None
    for k, d in enumerate(passes):
        sc = {'type': 'scene', 'integrator': {'type': 'path', 'max_depth': 14, 'hide_emitters': True}}
        b = builder(th, 2.417 + d)
        for key in sorted(b, key=lambda x: 0 if x.startswith('g') else 1):
            sc[key] = b[key]
        im = np.array(mi.render(mi.load_dict(sc)))
        chans.append(im[..., k]); alpha = im[..., 3]
    return np.dstack(chans + [alpha])


def tonemap(a, bg):
    rgb = a[..., :3]; al = np.clip(a[..., 3], 0, 1)[..., None]
    rgb = rgb / (1 + rgb * 0.18); rgb = np.clip(rgb, 0, 1) ** (1 / 2.2)
    rgb = np.clip((rgb - 0.5) * 1.1 + 0.5, 0, 1)
    out = rgb * al + bg * (1 - al)
    return (out * 255).astype(np.uint8)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    want = sys.argv[1:] or [c[0] for c in CHAPTERS]
    frames = int(FPS * SECS)
    for name, builder, colour, sweep in CHAPTERS:
        if name not in want:
            continue
        d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
        bg = backdrop(colour)
        n = int(os.environ.get('FRAMES', frames))
        f0 = int(os.environ.get('FSTART', 0)); f1 = min(n, int(os.environ.get('FEND', n)))
        for f in range(f0, f1):
            fp = os.path.join(d, 'f%04d.jpg' % f)
            if os.path.exists(fp):
                continue
            th = -sweep / 2 + sweep * f / max(frames - 1, 1)
            img = tonemap(render_frame(builder, th), bg)
            Image.fromarray(img).save(fp, quality=92)
        print('done', name, flush=True)
