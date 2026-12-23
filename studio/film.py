#!/usr/bin/env python3
"""Cuts the Aurevane films from free-licence clips of models wearing fine
jewellery (sources in SHOTS and LOOPS, all credited on /credits).

The home film is made of upright pictures, because the clips are upright: a
wide cut would show half a face. Phones get one 9:16 film, laptops three 4:5
films side by side. In every picture the whole head is in the frame, or no
face at all when the camera is on the jewellery. The three films run in step:
no clip is ever on two of them at once, and only one shows a detail at a time.

Footage at 60 fps plays at half speed with one slow, eased camera move, graded
to one warm look and dissolved into the next shot. The last shot dissolves
into the first, so the film loops without a seam.

The loops: one short clip for each kind of jewellery and one for the workshop.
Each clip is used once on the whole site.

  python3 film.py film-tall|film-left|film-center|film-right
                                       one finished film, its first picture and a check sheet
  python3 film.py stills               three stills of every shot of every film
  python3 film.py looksheets           frames of the loop clips, to choose the moment
  python3 film.py loops                the finished loops, first pictures and check sheets
"""
import csv, json, os, subprocess, sys
import cv2
import numpy as np

CLIPS = os.environ.get("CLIPS", "/tmp/clips")
OUT = os.environ.get("OUT", "out/film")
FPS = 30
FADE = 27  # frames of dissolve between shots (0.9 s)

DUSK = {"wb": (1.01, 1.0, 1.025), "gain": 1.02}
SUN = {"noblue": True}
STONE = {"gain": 1.05}

# name: clip, first second in the source, camera windows, grade. A window is
# (centre x, centre y, width) in fractions of the source; the windows are
# evenly spaced in time.
SHOTS = {
    # 9:16, for phones
    "a": ("31291157", 0.5, ((.49, .44, .88), (.455, .385, .77)), {}),
    "b": ("31291134", 6.8, ((.50, .50, 1.0), (.51, .49, .94)), {}),
    "c": ("31405445", 3.0, ((.50, .50, 1.0), (.50, .50, .96)), {}),
    "d": ("31291145", 0.4, ((.50, .50, 1.0), (.49, .49, .94)), DUSK),
    "e": ("31405448", 0.9, ((.51, .50, .98), (.50, .50, 1.0)), SUN),
    "f": ("31291163", 1.6, ((.46, .53, .92), (.47, .52, .90)), STONE),
    # 4:5, for laptops
    "A1": ("31291157", 0.1, ((.50, .362, .88), (.455, .352, .84)), {}),
    "A2": ("31291157", 5.05, ((.43, .325, .84), (.40, .297, .84), (.40, .33, .84)), {}),
    "B1": ("31291134", 0.25, ((.50, .335, .92), (.50, .375, .92), (.52, .40, .90)), {}),
    "B2": ("31291134", 6.3, ((.50, .415, 1.0), (.52, .405, .92)), {}),
    "C1": ("31405445", 0.0, ((.48, .42, .96), (.50, .40, 1.0)), {}),
    "C2": ("31405445", 2.7, ((.50, .372, 1.0), (.51, .385, .96)), {}),
    "D1": ("31291145", 0.0, ((.50, .39, 1.0), (.49, .385, .94)), DUSK),
    "D2": ("31291145", 4.9, ((.49, .39, .95), (.50, .40, 1.0)), DUSK),
    "E1": ("31405448", 0.75, ((.50, .366, 1.0), (.49, .366, .97)), SUN),
    "E2": ("31405448", 4.8, ((.49, .362, .97), (.50, .36, 1.0)), SUN),
    "F1": ("31291163", 1.2, ((.45, .452, .86), (.46, .46, .86), (.47, .445, .86)), STONE),
    # 4:5, the jewellery alone
    "A hand": ("31291157", 2.2, ((.32, .84, .56), (.30, .83, .52)), {}),
    "C hand": ("31405445", 2.7, ((.46, .80, .56), (.50, .79, .52)), {}),
    "D neck": ("31291145", 0.0, ((.48, .63, .52), (.47, .63, .48)), DUSK),
    "E hand": ("31405448", 0.9, ((.55, .79, .60), (.55, .78, .56)), SUN),
}

# name: picture size, how many frames into its first shot the film begins, and
# the shots with their length in frames. Every film is 1314 frames (43.8 s).
FILMS = {
    "tall": ((1080, 1920), 0, [(k, 246) for k in "abcdef"]),
    "left": ((1080, 1350), 45, [("B2", 312), ("F1", 343), ("E2", 279), ("C hand", 282), ("D neck", 233)]),
    "center": ((1080, 1350), 86, [("A1", 292), ("D2", 301), ("A hand", 292), ("A2", 293), ("E1", 271)]),
    "right": ((1080, 1350), 138, [("C2", 283), ("E hand", 333), ("C1", 201), ("D1", 290), ("B1", 342)]),
}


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
    """Two or three camera windows, joined by one soft move after another."""
    n = len(path) - 1
    k = min(int(t * n), n - 1)
    e = ease(t * n - k)
    return tuple(x + (y - x) * e for x, y in zip(path[k], path[k + 1]))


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


def render(shot, size, n, a=0, b=None):
    """Frames a to b of a shot that is n film frames long."""
    c, start, move, g = SHOTS[shot]
    path = f"{CLIPS}/{c}.mp4"
    w, h, fps, _ = probe(path)
    # 60 fps footage plays at half speed; anything slower keeps its own speed.
    rate = fps if fps > 45 else FPS
    lut = look(g)
    b = n if b is None else b
    for k, f in enumerate(frames(path, start + a / rate, b - a, w, h), a):
        yield grade(shoot(f, window(move, k / max(n - 1, 1)), size), lut, g)


def stills():
    os.makedirs(OUT, exist_ok=True)
    for name, (size, _, shots) in FILMS.items():
        rows = []
        for shot, n in shots:
            row = []
            for q in (0.0, 0.5, 1.0):
                k = int((n - 1) * q)
                im = cv2.resize(next(render(shot, size, n, k, k + 1)), (300, 300 * size[1] // size[0]), interpolation=cv2.INTER_AREA)
                cv2.putText(im, f"{shot} {k}", (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 255), 2)
                row.append(im)
            rows.append(np.vstack(row))
        cv2.imwrite(f"{OUT}/sheet-{name}.jpg", np.hstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85])


def rolls():
    """The whole length of every clip of the home film, a frame each 0.4 s."""
    os.makedirs("out/rolls", exist_ok=True)
    only = open("studio/rolls.txt").read().split()
    for c in only or dict.fromkeys(s[0] for s in SHOTS.values()):
        path = f"{CLIPS}/{c}.mp4"
        w, h, fps, s = probe(path)
        cells = []
        step = int(round(fps * 0.4))
        for k, f in enumerate(frames(path, 0, int(float(s.get("duration", 10)) * fps), w, h)):
            if k % step:
                continue
            im = cv2.resize(f, (250, 250 * h // w), interpolation=cv2.INTER_AREA)
            cv2.putText(im, f"{k / fps:.1f}", (6, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
            cells.append(im)
        while len(cells) % 10:
            cells.append(np.zeros_like(cells[0]))
        cv2.imwrite(f"out/rolls/{c}.jpg", np.vstack([np.hstack(cells[k:k + 10]) for k in range(0, len(cells), 10)]), [cv2.IMWRITE_JPEG_QUALITY, 86])
        print(c, w, h, fps, len(cells))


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
    size, lead, shots = FILMS[name]
    lead = lead or FADE
    n0 = shots[0][1]
    # the film begins inside its first shot and ends where that picture began
    parts = [(shots[0][0], n0, lead, n0)] + [(s, n, 0, n) for s, n in shots[1:]] + [(shots[0][0], n0, 0, lead)]
    tail = []
    for shot, n, a, b in parts:
        held = []
        for k, f in enumerate(render(shot, size, n, a, b), a):
            if k < FADE and tail:
                x = ease((k + 1) / (FADE + 1))
                f = cv2.addWeighted(tail[k], 1 - x, f, x, 0)
            if b == n and k >= n - FADE:
                held.append(f)
                continue
            yield f
        tail = held


def encoder(path, size, args):
    return subprocess.Popen(
        ["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{size[0]}x{size[1]}",
         "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", *args, "-movflags", "+faststart", path],
        stdin=subprocess.PIPE)


def final(name):
    os.makedirs(OUT, exist_ok=True)
    size = FILMS[name][0]
    master = f"/tmp/master-{name}.mp4"
    enc = encoder(master, size, ["-c:v", "libx264", "-preset", "fast", "-crf", "8"])
    n = 0
    sheet = []
    for f in film(name):
        enc.stdin.write(f.tobytes())
        if n == 0:
            cv2.imwrite(f"{OUT}/{name}-poster.jpg", f, [cv2.IMWRITE_JPEG_QUALITY, 92])
        if n % FPS == 0:
            im = cv2.resize(f, (200, 200 * size[1] // size[0]), interpolation=cv2.INTER_AREA)
            cv2.putText(im, f"{n // FPS}s", (6, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 255), 2)
            sheet.append(im)
        n += 1
    enc.stdin.close()
    enc.wait()
    while len(sheet) % 11:
        sheet.append(np.zeros_like(sheet[0]))
    cv2.imwrite(f"{OUT}/check-{name}.jpg", np.vstack([np.hstack(sheet[k:k + 11]) for k in range(0, len(sheet), 11)]),
                [cv2.IMWRITE_JPEG_QUALITY, 85])
    print(name, n, "frames", n / FPS, "seconds")
    rate, crf = (("3800k", "7600k"), ("23", "36")) if name == "tall" else (("2600k", "5200k"), ("23", "37"))
    subprocess.check_call(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", "-c:v", "libx264", "-preset", "veryslow",
                           "-crf", crf[0], "-maxrate", rate[0], "-bufsize", rate[1], "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
                           "-x264-params", "aq-mode=3:aq-strength=0.9:deblock=-1,-1", "-g", "60",
                           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", f"{OUT}/{name}.mp4"])
    subprocess.check_call(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", "-c:v", "libsvtav1", "-preset", "4", "-crf", crf[1],
                           "-pix_fmt", "yuv420p10le", "-svtav1-params", "tune=0:film-grain=6:film-grain-denoise=0", "-g", "120",
                           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", f"{OUT}/{name}.av1.mp4"])
    print(*(f"{os.path.getsize(f'{OUT}/{name}{e}.mp4') / 1e6:.1f} MB" for e in ("", ".av1")))


# name, id, start, end, output size, camera windows, grade
LOOPS = [r for r in csv.reader(open("studio/loops.csv")) if r and not r[0].startswith("#")] if os.path.exists("studio/loops.csv") else []


def looksheets():
    """Labelled frames of the loop clips: id, from, to in studio/looks.txt."""
    os.makedirs("out/looks", exist_ok=True)
    for line in open("studio/looks.txt"):
        r = line.split("#")[0].split()
        if not r or not os.path.exists(f"{CLIPS}/{r[0]}.mp4"):
            continue
        path = f"{CLIPS}/{r[0]}.mp4"
        w, h, fps, _ = probe(path)
        tall = h > w
        cols, tw = (8, 240) if tall else (5, 380)
        cells = []
        for t in np.linspace(float(r[1]), float(r[2]), 24 if tall else 20):
            f = next(frames(path, float(t), 1, w, h), None)
            if f is None:
                continue
            im = cv2.resize(f, (tw, tw * h // w), interpolation=cv2.INTER_AREA)
            cv2.putText(im, f"{t:.1f}", (6, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
            cells.append(im)
        while len(cells) % cols:
            cells.append(np.zeros_like(cells[0]))
        cv2.imwrite(f"out/looks/{r[0]}.jpg", np.vstack([np.hstack(cells[k:k + cols]) for k in range(0, len(cells), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 86])
        print(r[0], w, h, fps)


def loops():
    """studio/loops.csv: name, id, start, end, width, height, windows (x y w; ...), gain, warmth, saturation, contrast, speed."""
    os.makedirs("out/loops", exist_ok=True)
    for r in LOOPS:
        name, cid, t0, t1, size = r[0], r[1], float(r[2]), float(r[3]), (int(r[4]), int(r[5]))
        move = tuple(tuple(map(float, k.split())) for k in r[6].split(";"))
        warm = float(r[8] or 0)
        g = {"gain": float(r[7] or 1), "wb": (1 + warm, 1.0, 1 - warm), "sat": float(r[9] or 1), "contrast": float(r[10] or 0.22), "sharp": 0.25}
        path = f"{CLIPS}/{cid}.mp4"
        w, h, src, _ = probe(path)
        rate = (src / 2 if src > 45 else src) * (float(r[11]) if len(r) > 11 else 1)
        n = int(round((t1 - t0) * src))
        fade = int(round(rate * 0.8))
        lut = look(g)
        # the camera eases there and back, so the end meets the beginning
        shot = lambda k, f: grade(shoot(f, window(move, 0.5 - 0.5 * np.cos(2 * np.pi * k / max(n - fade, 1))), size), lut, g)
        master = f"/tmp/loop-{name}.mp4"
        enc = subprocess.Popen(
            ["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{size[0]}x{size[1]}", "-r", f"{rate:.5f}", "-i", "-",
             "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "8",
             "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", master], stdin=subprocess.PIPE)
        lead, sheet, count = [], [], 0
        for k, f in enumerate(frames(path, t0, n, w, h)):
            f = shot(k, f)
            if k < fade:
                lead.append(f)
                continue
            if k >= n - fade:
                a = ease((k - (n - fade) + 1) / (fade + 1))
                f = cv2.addWeighted(f, 1 - a, lead[k - (n - fade)], a, 0)
            if count == 0:
                cv2.imwrite(f"out/loops/{name}.jpg", f, [cv2.IMWRITE_JPEG_QUALITY, 90])
            if count % max(int(rate / 2), 1) == 0:
                tw = 220 if size[1] > size[0] else 380
                sheet.append(cv2.resize(f, (tw, tw * size[1] // size[0]), interpolation=cv2.INTER_AREA))
            enc.stdin.write(f.tobytes())
            count += 1
        enc.stdin.close()
        enc.wait()
        cols = 8 if size[1] > size[0] else 5
        while len(sheet) % cols:
            sheet.append(np.zeros_like(sheet[0]))
        cv2.imwrite(f"out/loops/check-{name}.jpg", np.vstack([np.hstack(sheet[k:k + cols]) for k in range(0, len(sheet), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
        colour = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart"]
        subprocess.check_call(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", "22",
                               "-profile:v", "high", "-pix_fmt", "yuv420p", "-x264-params", "aq-mode=3", *colour, f"out/loops/{name}.mp4"])
        subprocess.check_call(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", "-c:v", "libsvtav1", "-preset", "4", "-crf", "33",
                               "-pix_fmt", "yuv420p10le", "-svtav1-params", "tune=0:film-grain=5:film-grain-denoise=0", *colour, f"out/loops/{name}.av1.mp4"])
        print(name, cid, count, "frames", round(count / rate, 1), "seconds", *(os.path.getsize(f"out/loops/{name}{e}.mp4") // 1000 for e in ("", ".av1")), "kB")


if __name__ == "__main__":
    job = sys.argv[1] if len(sys.argv) > 1 else "stills"
    if job.startswith("film-"):
        final(job[5:])
    else:
        {"stills": stills, "rolls": rolls, "grabs": grabs, "looksheets": looksheets, "loops": loops}[job]()
