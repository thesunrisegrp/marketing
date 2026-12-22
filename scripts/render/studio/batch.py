"""Renders every picture the catalogue needs, five metals each, at two sizes."""
import os, re, sys, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("OUT", "/tmp/studio/out"); SPP = int(os.environ.get("SPP", "48"))
W, H = 1600, 2000
METALS = ["yellow", "rose", "white", "platinum", "silver"]


def wanted():
    out = []
    for line in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "designs2.txt")):
        if line.startswith("#") or not line.strip():
            continue
        name, cat, typ, kind, shapes, colours, col = line.strip().split("|")
        for sh in shapes.split(","):
            for c in colours.split(","):
                out.append((kind, sh, None if c == "white" else c))
    for line in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "designs1.txt")):
        kind, sh, c = line.strip().split("|")
        out.append((kind, sh, c or None))
    seen, res = set(), []
    for x in out:
        if x not in seen:
            seen.add(x); res.append(x)
    return res


if __name__ == "__main__":
    import views
    from PIL import Image
    todo = wanted()
    pick = os.environ.get("ONLY")
    if pick:
        todo = [t for t in todo if re.search(pick, ":".join(str(x) for x in t))]
    first = os.environ.get("FIRST")
    if first:
        todo.sort(key=lambda t: not re.search(first, ":".join(str(x) for x in t)))
    for d in ("1600", "720"):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    t0, done = time.time(), 0
    for i, (kind, sh, c) in enumerate(todo):
        tail = "-" + c if c else ""
        names = {m: "%s-%s-%s%s.webp" % (kind, m, sh, tail) for m in METALS}
        if not os.environ.get("FORCE") and all(os.path.exists(os.path.join(OUT, "720", n)) for n in names.values()):
            continue
        try:
            ims = views.picture(kind, sh, c, (W, H), SPP, METALS)
        except Exception:
            print("FAILED", kind, sh, c, flush=True); traceback.print_exc(); continue
        for m, im in ims.items():
            im.save(os.path.join(OUT, "1600", names[m]), quality=82, method=4)
            im.resize((720, 900), Image.LANCZOS).save(os.path.join(OUT, "720", names[m]), quality=82, method=4)
        done += 1
        print("%d/%d %s %s %s  %.0fs each" % (i + 1, len(todo), kind, sh, c, (time.time() - t0) / done), flush=True)
    print("ALL DONE", flush=True)
