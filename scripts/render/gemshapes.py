"""The ten shapes cut as coloured gemstones, for Browse by shape (gemstones).
Output: /tmp/r2/gemshapes/<shape>.webp; copy to public/gems/shapes."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stones as S  # noqa: E402

COL = {
    "round": ((0.16, 0.40, 0.98), 1.77),
    "oval": ((0.98, 0.42, 0.66), 1.77),
    "cushion": ((0.92, 0.06, 0.20), 1.77),
    "emerald": ((0.08, 0.72, 0.40), 1.58),
    "princess": ((1.0, 0.86, 0.18), 1.77),
    "pear": ((0.40, 0.86, 0.96), 1.58),
    "marquise": ((0.62, 0.36, 0.95), 1.55),
    "radiant": ((1.0, 0.78, 0.20), 1.77),
    "asscher": ((0.22, 0.30, 0.92), 1.77),
    "heart": ((1.0, 0.48, 0.70), 1.77),
}
if __name__ == "__main__":
    out = "/tmp/r2/gemshapes"
    os.makedirs(out, exist_ok=True)
    if not os.path.exists(S.ENV_PATH):
        S.make_env_bright(S.ENV_PATH)
    for shape, (col, ior) in COL.items():
        S.render(shape, "%s/%s.webp" % (out, shape), color=col, ior=ior,
                 spp=int(os.environ.get("SPP", "256")), res=int(os.environ.get("RES", "640")))
        print("done", shape, flush=True)
