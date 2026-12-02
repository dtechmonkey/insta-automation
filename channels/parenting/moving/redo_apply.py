"""Take the redo images (redo/out/<pid>_s<n>_<pose>.png, from a bundle or single downloads), keep whichever of
old/new differs more from the base, and report. Usage: python redo_apply.py [bundle.json ...]"""
import base64, json, sys, numpy as np, cv2, shutil
import cine
OUT = cine.HERE / "redo" / "out"; OUT.mkdir(parents=True, exist_ok=True)
for b in sys.argv[1:]:
    for k, v in json.load(open(b, encoding="utf-8")).items():
        (OUT / f"{k.removeprefix('redo:')}.png").write_bytes(base64.b64decode(v.split(",", 1)[1]))
def diff(img, still):
    a = cine.align(img, still)
    return (np.abs(cv2.GaussianBlur(a, (0, 0), 3).astype(int) - cv2.GaussianBlur(still, (0, 0), 3).astype(int)).max(2) > 30).mean() * 100
for f in sorted(OUT.glob("p1*_s*_*.png")):
    pid, s, pose = f.stem.split("_", 2)
    folder = cine.HERE / pid / "img"
    old = folder / f"{s}_{pose}.png"
    keep = folder / f"{s}_{pose}_old.png"
    if (folder / f"{s}_{pose}_chosen.txt").exists():
        continue
    still = cine.load(cine.HERE / pid, f"{s}_base")
    d_old = diff(cv2.imread(str(keep if keep.exists() else old)), still)
    d_new = diff(cv2.imread(str(f)), still)
    if d_new > d_old:
        if not keep.exists():
            shutil.copy(old, keep)
        shutil.copy(f, old)
    (folder / f"{s}_{pose}_chosen.txt").write_text(f"old {d_old:.1f} new {d_new:.1f}")
    print(f"{f.stem:22s} old {d_old:4.1f}%  new {d_new:4.1f}%  -> {'NEW' if d_new > d_old else 'old'}")
