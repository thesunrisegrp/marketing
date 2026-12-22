#!/usr/bin/env python3
"""Cuts the Aurevane home film from free-licence clips of a model wearing fine
diamond jewellery (see SHOTS for the sources, all credited on /credits).

Every shot is slowed to half speed (60 fps footage played at 30 fps), framed
close on the jewellery with one slow, eased camera move, graded to one warm
look and dissolved into the next. The last shot dissolves into the first, so
the film loops without a visible seam.

  python3 film.py stills   three stills of every shot, wide and tall
  python3 film.py final    the finished films, posters and a check sheet
"""
import json, os, subprocess, sys
import cv2
import numpy as np

CLIPS = os.environ.get("CLIPS", "/tmp/clips")
OUT = os.environ.get("OUT", "out/film")
FPS = 30
FADE = 27  # frames of dissolve between shots (0.9 s)

# id, start, end (seconds in the source), then the camera window as
# (centre x, centre y, width) in fractions of the source, start -> end,
# for the wide 16:9 film and for the tall 9:16 film; then the grade.
SHOTS = [
    ("31291157", 1.0, 4.2, ((.50, .385, 1.0), (.50, .385, .93)), ((.50, .42, .96), (.49, .36, .74)), {}),
    ("31405445", 0.7, 3.2, ((.50, .725, 1.0), (.50, .535, .97)), ((.48, .60, .80), (.50, .53, .80)), {}),
    ("20594247", 4.6, 7.3, ((.50, .40, 1.0), (.52, .41, .94)), ((.55, .44, .80), (.56, .42, .74)), {}),
    ("31291163", 0.9, 3.4, ((.50, .56, 1.0), (.50, .585, .92)), ((.50, .52, .92), (.50, .54, .78)), {"gain": 1.05}),
    ("31291134", 5.5, 8.1, ((.48, .52, .98), (.48, .60, .92)), ((.46, .52, .90), (.46, .54, .78)), {}),
    ("31405448", 1.0, 4.0, ((.61, .735, .78), (.57, .70, .88)), ((.56, .66, .70), (.54, .58, .84)), {"noblue": True}),
    ("31291145", 3.6, 6.5, ((.46, .50, 1.0), (.46, .60, .94)), ((.46, .50, .92), (.44, .53, .78)), {"wb": (1.01, 1.0, 1.025), "gain": 1.02}),
    ("20594247", 10.2, 12.9, ((.52, .42, .90), (.54, .42, 1.0)), ((.50, .42, .70), (.52, .43, .80)), {}),
    ("31291134", 1.9, 4.5, ((.50, .49, 1.0), (.50, .62, .94)), ((.50, .46, .94), (.50, .54, .78)), {}),
    ("31291163", 4.9, 7.4, ((.50, .64, 1.0), (.50, .495, .98)), ((.48, .60, .86), (.48, .52, .86)), {"gain": 1.05}),
]

SIZES = {"wide": (1920, 1080), "tall": (1080, 1920)}


def probe(path):
    s = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams", "-of", "json", path]))["streams"][0]
    rate = [int(x) for x in s["r_frame_rate"].split("/")]
    w, h = int(s["width"]), int(s["height"])
    for d in s.get("side_data_list", []):
        if abs(int(d.get("rotation", 0))) == 90:
            w, h = h, w
    return w, h, rate[0] / rate[1], s


def frames(path, start, count, w, h):
    """Decoded frames of a clip, one source frame per film frame."""
    p = subprocess.Popen(
        ["ffmpeg", "-nostdin", "-v", "error", "-ss", f"{start:.3f}", "-i", path, "-frames:v", str(count),
         "-vf", "scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=bgr24", "-f", "rawvideo", "-"],
        stdout=subprocess.PIPE)
    n = w * h * 3
    last = None
    for _ in range(count):
        b = p.stdout.read(n)
        if len(b) == n:
            last = np.frombuffer(b, np.uint8).reshape(h, w, 3)
        if last is None:
            break
        yield last
    p.stdout.close()
    p.wait()


def ease(t):
    return t * t * (3 - 2 * t)


def window(path, t):
    (a, b), e = path, ease(t)
    return tuple(x + (y - x) * e for x, y in zip(a, b))


def shoot(img, win, size):
    """The camera: cuts the window out of the frame with sub-pixel accuracy."""
    H, W = img.shape[:2]
    ow, oh = size
    cx, cy, ww = win
    bw = ww * W
    bh = bw * oh / ow
    if bh > H:
        bh, bw = H, H * ow / oh
    x = min(max(cx * W - bw / 2, 0), W - bw)
    y = min(max(cy * H - bh / 2, 0), H - bh)
    k = ow / bw
    if k < 0.75:  # soften before shrinking, so diamonds do not shimmer
        img = cv2.GaussianBlur(img, (0, 0), 0.42 / k)
    m = np.float32([[k, 0, -x * k + (k - 1) / 2], [0, k, -y * k + (k - 1) / 2]])
    return cv2.warpAffine(img, m, size, flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)


def curve(gain=1.0, lift=0.0, contrast=0.10):
    x = np.linspace(0, 1, 256)
    y = np.clip(x * gain + lift * (1 - x), 0, 1)
    s = y * y * (3 - 2 * y)
    return y + (s - y) * contrast


def look(g):
    """One warm, clean look for every shot, with small corrections per shot."""
    wb = g.get("wb", (1.0, 1.0, 1.0))  # r, g, b
    c = [np.clip(curve(g.get("gain", 1.0) * k, g.get("lift", 0.0), g.get("contrast", 0.22)), 0, 1) for k in wb]
    lut = np.zeros((1, 256, 3), np.uint8)
    for i, ch in enumerate(reversed(c)):
        lut[0, :, i] = np.round(ch * 255)
    return lut


def calm(img):
    """Turns a blue prop at the left edge of the studio into a dark neutral."""
    w = int(img.shape[1] * 0.36)
    part = img[:, :w].astype(np.float32)
    x = np.linspace(0, 1, w, dtype=np.float32)
    edge = 1 - np.clip((x - 0.72) / 0.28, 0, 1)
    m = np.clip((part[..., 0] - part[..., 2] - 4) / 26, 0, 1) * edge
    m = cv2.GaussianBlur(m, (0, 0), 2.0)[..., None]
    grey = part.min(axis=2, keepdims=True) * np.float32([0.62, 0.64, 0.68])
    out = img.copy()
    out[:, :w] = np.clip(part * (1 - m) + grey * m, 0, 255).astype(np.uint8)
    return out


def grade(img, lut, g):
    sat, sharp = g.get("sat", 1.04), g.get("sharp", 0.35)
    if g.get("noblue"):
        img = calm(img)
    out = cv2.LUT(img, lut)
    if sharp:
        blur = cv2.GaussianBlur(out, (0, 0), 1.3)
        out = cv2.addWeighted(out, 1 + sharp, blur, -sharp, 0)
    if abs(sat - 1) > 1e-3:
        grey = cv2.cvtColor(cv2.cvtColor(out, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
        out = cv2.addWeighted(out, sat, grey, 1 - sat, 0)
    return out


def clip(i):
    s = SHOTS[i]
    path = f"{CLIPS}/{s[0]}.mp4"
    w, h, fps, _ = probe(path)
    # 60 fps footage plays at half speed; anything slower keeps its own speed.
    n = int(round((s[2] - s[1]) * fps)) if fps > 45 else int(round((s[2] - s[1]) * FPS))
    return s, path, w, h, n


def render(i, name):
    s, path, w, h, n = clip(i)
    size, move, g = SIZES[name], s[3] if name == "wide" else s[4], s[5]
    lut = look(g)
    for k, f in enumerate(frames(path, s[1], n, w, h)):
        yield grade(shoot(f, window(move, k / max(n - 1, 1)), size), lut, g)


def stills():
    os.makedirs(OUT, exist_ok=True)
    with open(f"{OUT}/sources.csv", "w") as fh:
        for c in dict.fromkeys(s[0] for s in SHOTS):
            w, h, fps, s = probe(f"{CLIPS}/{c}.mp4")
            fh.write(f"{c},{w},{h},{fps:.3f},{s.get('duration')},{s.get('pix_fmt')},{s.get('color_space')},{s.get('color_transfer')},{s.get('bit_rate')}\n")
    for name, size in SIZES.items():
        rows = []
        for i in range(len(SHOTS)):
            s, path, w, h, n = clip(i)
            move, g = (s[3] if name == "wide" else s[4]), s[5]
            row = []
            for q in (0.0, 0.5, 1.0):
                t = s[1] + (s[2] - s[1]) * min(q, 0.985)
                f = next(frames(path, t, 1, w, h))
                im = grade(shoot(f, window(move, q), size), look(g), g)
                if q == 0.5:
                    cv2.imwrite(f"{OUT}/{name}-{i + 1:02d}-{s[0]}.jpg", im, [cv2.IMWRITE_JPEG_QUALITY, 90])
                tw = 640 if name == "wide" else 300
                im = cv2.resize(im, (tw, tw * size[1] // size[0]), interpolation=cv2.INTER_AREA)
                cv2.putText(im, f"{i + 1} {s[0]} {t:.1f}s", (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 255), 2)
                row.append(im)
            rows.append(np.hstack(row))
        cols = 1 if name == "wide" else 2
        half = (len(rows) + cols - 1) // cols
        parts = [np.vstack(rows[k * half:(k + 1) * half]) for k in range(cols)]
        hh = max(p.shape[0] for p in parts)
        parts = [cv2.copyMakeBorder(p, 0, hh - p.shape[0], 0, 0, cv2.BORDER_CONSTANT) for p in parts]
        cv2.imwrite(f"{OUT}/sheet-{name}.jpg", np.hstack(parts), [cv2.IMWRITE_JPEG_QUALITY, 85])


def grabs():
    """Single full-size frames of the clips, for the still pictures."""
    os.makedirs("out/grabs", exist_ok=True)
    for line in open("studio/grabs.txt"):
        c, *times = line.split("#")[0].split()  or [""]
        path = f"{CLIPS}/{c}.mp4"
        if not c or not os.path.exists(path):
            continue
        w, h, _, _ = probe(path)
        for t in times:
            f = next(frames(path, float(t), 1, w, h), None)
            if f is not None:
                cv2.imwrite(f"out/grabs/{c}-{t}.jpg", grade(f, look({}), {}), [cv2.IMWRITE_JPEG_QUALITY, 91])


def film(name):
    """Yields every frame of the finished film, dissolves included."""
    first = []
    tail = []
    for i in range(len(SHOTS)):
        n = clip(i)[4]
        held = []
        for k, f in enumerate(render(i, name)):
            if i == 0 and k < FADE:
                first.append(f)  # kept for the last dissolve, so the loop has no seam
                continue
            if k < FADE and tail:
                a = ease((k + 1) / (FADE + 1))
                f = cv2.addWeighted(tail[k], 1 - a, f, a, 0)
            if k >= n - FADE:
                held.append(f)
                continue
            yield f
        tail = held
    for k in range(min(FADE, len(tail))):
        a = ease((k + 1) / (FADE + 1))
        yield cv2.addWeighted(tail[k], 1 - a, first[k], a, 0)


def encoder(path, size, args):
    return subprocess.Popen(
        ["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{size[0]}x{size[1]}",
         "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", *args, "-movflags", "+faststart", path],
        stdin=subprocess.PIPE)


def final():
    os.makedirs(OUT, exist_ok=True)
    for name, size in SIZES.items():
        master = f"/tmp/master-{name}.mp4"
        enc = encoder(master, size, ["-c:v", "libx264", "-preset", "fast", "-crf", "8"])
        n = 0
        sheet = []
        for f in film(name):
            enc.stdin.write(f.tobytes())
            if n == 0:
                cv2.imwrite(f"{OUT}/{name}-poster.jpg", f, [cv2.IMWRITE_JPEG_QUALITY, 88])
            if n % FPS == 0:
                tw = 384 if name == "wide" else 200
                im = cv2.resize(f, (tw, tw * size[1] // size[0]), interpolation=cv2.INTER_AREA)
                cv2.putText(im, f"{n // FPS}s", (6, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 255), 2)
                sheet.append(im)
            n += 1
        enc.stdin.close()
        enc.wait()
        cols = 6 if name == "wide" else 10
        while len(sheet) % cols:
            sheet.append(np.zeros_like(sheet[0]))
        cv2.imwrite(f"{OUT}/check-{name}.jpg", np.vstack([np.hstack(sheet[k:k + cols]) for k in range(0, len(sheet), cols)]),
                    [cv2.IMWRITE_JPEG_QUALITY, 85])
        print(name, n, "frames", n / FPS, "seconds")
        rate = {"wide": ("5200k", "10400k"), "tall": ("4600k", "9200k")}[name]
        subprocess.check_call(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", "-c:v", "libx264", "-preset", "veryslow",
                               "-crf", "21", "-maxrate", rate[0], "-bufsize", rate[1], "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
                               "-x264-params", "aq-mode=3:aq-strength=0.9:deblock=-1,-1", "-g", "60",
                               "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", f"{OUT}/{name}.mp4"])
        subprocess.check_call(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", "-c:v", "libsvtav1", "-preset", "4", "-crf", "30",
                               "-pix_fmt", "yuv420p10le", "-svtav1-params", "tune=0:film-grain=6:film-grain-denoise=0", "-g", "120",
                               "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", f"{OUT}/{name}.av1.mp4"])


if __name__ == "__main__":
    {"stills": stills, "final": final, "grabs": grabs}[sys.argv[1] if len(sys.argv) > 1 else "stills"]()
