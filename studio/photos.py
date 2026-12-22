"""Contact sheets and final crops of the site's still photos."""
import csv, os, sys, urllib.request

import cv2
import numpy as np

OUT = "out/photos"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) site-photo-check"}


def url(pid, w):
    if pid.isdigit():
        base = f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg"
        return f"{base}?auto=compress&cs=tinysrgb&w={w}" if w else base
    base = f"https://images.unsplash.com/photo-{pid}"
    return f"{base}?auto=format&fm=jpg&w={w}&q=80" if w else f"{base}?fm=jpg&q=92"


def get(pid, w):
    try:
        req = urllib.request.Request(url(pid, w), headers=UA)
        data = urllib.request.urlopen(req, timeout=120).read()
        return cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    except Exception as e:  # a photo that is gone is reported, not fatal
        print(pid, "failed:", e)
        return None


def ids(path):
    return [l.split()[0] for l in open(path) if l.strip() and not l.startswith("#")]


def sheets(cols=5, rows=3, tw=380, th=480):
    os.makedirs(OUT, exist_ok=True)
    todo, k, page = ids("studio/photos.txt"), 0, np.full((rows * (th + 26), cols * (tw + 6), 3), 255, np.uint8)
    n, missing = 0, []

    def save():
        nonlocal page, n
        cv2.imwrite(f"{OUT}/sheet-{n:02d}.jpg", page, [cv2.IMWRITE_JPEG_QUALITY, 86])
        n += 1
        page = np.full_like(page, 255)
    for pid in todo:
        im = get(pid, 700)
        if im is None:
            missing.append(pid)
            continue
        h, w = im.shape[:2]
        s = min(tw / w, th / h)
        t = cv2.resize(im, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
        r, c = divmod(k, cols)
        y, x = r * (th + 26), c * (tw + 6)
        page[y:y + t.shape[0], x:x + t.shape[1]] = t
        cv2.putText(page, pid[:26], (x + 4, y + th + 18), cv2.FONT_HERSHEY_SIMPLEX, 0.52, (0, 0, 0), 1, cv2.LINE_AA)
        k += 1
        if k == cols * rows:
            save()
            k = 0
    if k:
        save()
    open(f"{OUT}/missing.txt", "w").write("\n".join(missing) + "\n")
    print(n, "sheets,", len(missing), "missing")


def final():
    """studio/photos.csv: name,id,x0,y0,x1,y1 (fractions), width, brightness, contrast, warmth."""
    os.makedirs(f"{OUT}/final", exist_ok=True)
    small = []
    for row in csv.reader(open("studio/photos.csv")):
        if not row or row[0].startswith("#"):
            continue
        name, pid = row[0], row[1]
        x0, y0, x1, y1 = map(float, row[2:6])
        width = int(row[6])
        im = get(pid, None)
        if im is None:
            continue
        h, w = im.shape[:2]
        c = im[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]
        have = c.shape[1]
        width = min(width, have)
        c = cv2.resize(c, (width, round(c.shape[0] * width / have)), interpolation=cv2.INTER_AREA)
        f = c.astype(np.float32) / 255
        if len(row) > 7 and row[7]:
            f = np.clip(f * float(row[7]), 0, 1)
        if len(row) > 8 and row[8]:
            f = np.clip((f - 0.5) * float(row[8]) + 0.5, 0, 1)
        if len(row) > 9 and row[9]:
            k = float(row[9])
            f = np.clip(f * np.array([1 - k, 1, 1 + k], np.float32), 0, 1)
        if len(row) > 10 and row[10]:
            g = f.mean(2, keepdims=True)
            f = np.clip(g + (f - g) * float(row[10]), 0, 1)
        out = (f * 255 + 0.5).astype(np.uint8)
        blur = cv2.GaussianBlur(out, (0, 0), 1.1)
        out = cv2.addWeighted(out, 1.25, blur, -0.25, 0)
        for ww in sorted({width, 1200, 700}):
            if ww > width:
                continue
            t = out if ww == width else cv2.resize(out, (ww, round(out.shape[0] * ww / width)), interpolation=cv2.INTER_AREA)
            cv2.imwrite(f"{OUT}/final/{name}-{ww}.webp", t, [cv2.IMWRITE_WEBP_QUALITY, 84])
        print(name, pid, f"{w}x{h}", "->", out.shape[1], "x", out.shape[0])
        t = cv2.resize(out, (460, round(out.shape[0] * 460 / width)), interpolation=cv2.INTER_AREA)[:600]
        t = cv2.copyMakeBorder(t, 0, 630 - t.shape[0], 0, 10, cv2.BORDER_CONSTANT, value=(255, 255, 255))
        cv2.putText(t, f"{name} {out.shape[1]}x{out.shape[0]}", (4, 622), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 1, cv2.LINE_AA)
        small.append(t)
    while len(small) % 4:
        small.append(np.full_like(small[0], 255))
    for k in range(0, len(small), 12):
        cv2.imwrite(f"{OUT}/check-{k // 12}.jpg", np.vstack([np.hstack(small[j:j + 4]) for j in range(k, min(k + 12, len(small)), 4)]), [cv2.IMWRITE_JPEG_QUALITY, 88])


def raw():
    """studio/raw.txt: id, width (0 = the original), and an optional crop in fractions."""
    os.makedirs("out/raw", exist_ok=True)
    for l in open("studio/raw.txt"):
        if not l.strip() or l.startswith("#"):
            continue
        pid, w, *box = l.split()
        im = get(pid, None)
        if im is None:
            continue
        h0, w0 = im.shape[:2]
        if box:
            x0, y0, x1, y1 = map(float, box)
            im = im[int(y0 * h0):int(y1 * h0), int(x0 * w0):int(x1 * w0)]
        if int(w) and im.shape[1] > int(w):
            im = cv2.resize(im, (int(w), round(im.shape[0] * int(w) / im.shape[1])), interpolation=cv2.INTER_AREA)
        cv2.imwrite(f"out/raw/{pid}.jpg", im, [cv2.IMWRITE_JPEG_QUALITY, 93])
        print(pid, f"{w0}x{h0} ->", im.shape[1], "x", im.shape[0])


{"photosheets": sheets, "photofinal": final, "photoraw": raw}[sys.argv[1]]()
