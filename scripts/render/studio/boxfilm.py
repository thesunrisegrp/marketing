"""The insured-delivery film: the Aurevane box opens on a diamond ring.

  python3 boxfilm.py <folder> [width] [samples] [every]
  python3 boxfilm.py join <folder> <film>

The first writes one picture for each frame and skips those already there, so
it can be stopped and started again. The second joins them into a loop and
writes <film>.mp4, <film>.av1.mp4 and its first picture, <film>.webp.
"""
import os
import subprocess
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench as B
import box as X
import rings as R
import scenes as C
from PIL import Image

FPS, SECONDS = 24, 10.2
FRAMES = round(FPS * SECONDS)


def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * t * (t * (t * 6 - 15) + 10)


RING = None


# The camera: first the whole box, then the name in the lid, then the ring.
#       seconds  az   el    dist  look y, z
PATH = np.array([
    (0.0, -58, 20.0, 30.0, 0.20, 2.55),
    (3.4, -68, 15.5, 27.0, 0.50, 3.80),
    (5.0, -73, 16.5, 24.5, 0.40, 3.95),
    (8.2, -84, 24.5, 15.5, 0.05, 3.62),
    (10.6, -90, 28.0, 12.4, 0.00, 3.50),
])


def camera(s):
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(PATH[:, 0], PATH[:, 1:])(s)


def frame(i, size, spp):
    global RING
    if RING is None:
        RING = R.RINGS["halo-pave"]("round", None)
    s = i / FPS
    lid = 104.0 * float(ease((s - 0.6) / 2.8))
    g = B.Piece()
    X.sweep_wall(g, "cream", y=15)
    g.place(X.box(lid, RING, sink=0.90, panel="print"))
    az, el, dist, y, z = camera(s)
    st = C.shot(g, (0.0, y, z), az, el, dist, 20, size, spp, focus=(0, -0.3, 3.7), aperture=0.08,
                env_m=ROOM, page=C.lid_page(lid))
    return glint(st)


def glint(st):
    """Develops the picture and lets the brightest flashes of the stones bloom."""
    import shoot as S
    from scipy.ndimage import gaussian_filter
    lay, al = st.layers(0)
    c = np.array(S.METALS["yellow"], np.float32)
    raw = sum(lay[k] * (c ** k) for k in range(len(lay)))
    hot = np.clip(raw - 5.0, 0, 14)
    k = st.W / 1200
    halo = sum(gaussian_filter(hot, (r * k, r * k, 0)) * a for r, a in ((2.2, 0.30), (7, 0.22)))
    im = np.clip(S.tone(raw + halo, 1.0, 0.62), 0, 1)
    im = im * 0.75 + (im * im * (3 - 2 * im)) * 0.25
    return (im * 255 + 0.5).astype(np.uint8)


ROOM = C.room(0.24, 13, 0.85, top=1.15)

# The close view of the ring dissolves into the closed box. The loop starts
# where the box stands open, so its first picture already shows the ring.
DISSOLVE, START = 22, 100


def satin(im):
    """Smooths the leather, whose grain is finer than a film picture can hold
    and would crawl from one picture to the next, and deepens its red a little.
    The ring, the gold line and the cream lining stay as they are."""
    import cv2

    f = im.astype(np.float32)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    red = ((r - g > 8) & (abs(g - b) < 16) & (r < 150)).astype(np.uint8)

    def area(size, inset):
        m = cv2.morphologyEx(red, cv2.MORPH_OPEN, np.ones((size, size), np.uint8))
        m = cv2.erode(m, np.ones((inset, inset), np.uint8))
        return cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.3)[..., None]

    # a guided filter: flat where the picture is nearly flat, untouched at edges
    def box(a):
        return cv2.boxFilter(a, -1, (27, 27))

    mean = box(f)
    var = (box(f * f) - mean * mean).max(2, keepdims=True)
    keep = np.repeat(var / (var + 70.0), 3, 2)
    f += (box(keep) * f + box((1 - keep) * mean) - f) * area(13, 3)
    grey = (f @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    deep = (grey + (f - grey) * 1.2) * np.array([1.0, 0.94, 0.98], np.float32)
    f += (deep - f) * area(5, 1)
    return np.clip(f + 0.5, 0, 255).astype(np.uint8)


def loop(folder):
    """The pictures in the order they are seen."""
    def pic(i):
        return satin(np.asarray(Image.open(os.path.join(folder, "%04d.png" % i)).convert("RGB")))

    last = FRAMES - DISSOLVE
    for i in range(START, last):
        yield pic(i)
    for k in range(DISSOLVE):
        a = float(ease((k + 1) / (DISSOLVE + 1)))
        mix = pic(last + k).astype(np.uint16) * round(256 * (1 - a)) + pic(k).astype(np.uint16) * round(256 * a)
        yield (mix >> 8).astype(np.uint8)
    for i in range(DISSOLVE, START):
        yield pic(i)


def join(folder, film):
    os.makedirs(os.path.dirname(os.path.abspath(film)), exist_ok=True)
    first = next(loop(folder))
    h, w = first.shape[:2]
    Image.fromarray(first).save(film + ".webp", quality=88, method=5)
    # a breath of grain keeps the pale walls free of bands
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (w, h), "-r", str(FPS), "-i", "-",
           "-filter_complex", "[0:v]noise=alls=2:allf=t,scale=out_color_matrix=bt709:out_range=tv,split[a][b];[a]format=yuv420p[p];[b]format=yuv420p10le[q]"]
    tag = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an"]
    cmd += ["-map", "[p]", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-profile:v", "high", *tag, film + ".mp4"]
    cmd += ["-map", "[q]", "-c:v", "libsvtav1", "-preset", "4", "-crf", "26", "-g", "240", *tag, film + ".av1.mp4"]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for im in loop(folder):
        ff.stdin.write(im.tobytes())
    ff.stdin.close()
    if ff.wait():
        raise SystemExit("ffmpeg failed")


if __name__ == "__main__":
    if sys.argv[1] == "join":
        join(sys.argv[2], sys.argv[3])
        raise SystemExit
    out = sys.argv[1]
    w = int(sys.argv[2]) if len(sys.argv) > 2 else 1200
    spp = int(sys.argv[3]) if len(sys.argv) > 3 else 48
    step = int(sys.argv[4]) if len(sys.argv) > 4 else 1
    os.makedirs(out, exist_ok=True)
    t0, n = time.time(), 0
    for i in range(0, FRAMES, step):
        f = os.path.join(out, "%04d.png" % i)
        if os.path.exists(f):
            continue
        Image.fromarray(frame(i, (w, w * 2 // 3), spp)).save(f + ".part", format="PNG", compress_level=1)
        os.replace(f + ".part", f)
        n += 1
        print(i, "%.1fs each" % ((time.time() - t0) / n), flush=True)
    print("ALL DONE", flush=True)
