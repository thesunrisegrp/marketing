import sys, numpy as np
from PIL import Image
from scipy.ndimage import median_filter, binary_fill_holes, binary_erosion, binary_closing, uniform_filter, distance_transform_edt
src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
rgb, a = im[..., :3].copy(), im[..., 3].copy()
# 1) fill transparent holes inside the stone silhouette
solid = a > 128
yy, xx = np.mgrid[-12:13, -12:13]; disk = (xx**2 + yy**2) <= 144
closed = binary_fill_holes(binary_closing(np.pad(solid, 20), structure=disk))[20:-20, 20:-20]
inside = binary_erosion(closed, iterations=2)
holes = inside & (a < 250)
known = ~holes & (a > 200)
# nearest-opaque-pixel fill, then smooth the filled area
_, (iy, ix) = distance_transform_edt(~known, return_indices=True)
near = rgb[iy, ix]
sm = np.stack([uniform_filter(near[..., c], 7) for c in range(3)], -1)
rgb[holes] = sm[holes]
a[holes] = 255
# 2) replace dark speckles with local median
lum = rgb.mean(-1)
med = np.stack([median_filter(rgb[..., c], size=7) for c in range(3)], -1)
mm = med.mean(-1)
bad = (a > 200) & (((lum < 0.45 * mm) & (mm > 60)) | ((lum < 0.85 * mm) & (mm > 235)))
rgb[bad] = med[bad]
lum = rgb.mean(-1)
m15 = np.stack([median_filter(rgb[..., c], size=17) for c in range(3)], -1)
b2 = (a > 200) & (m15.mean(-1) > 230) & (lum < 0.92 * m15.mean(-1))
rgb[b2] = m15[b2]
res = np.dstack([rgb, a]).clip(0, 255).astype(np.uint8)
Image.fromarray(res, 'RGBA').save(dst, 'WEBP', quality=92, method=6)
print(src, int(holes.sum()), int(bad.sum()))
