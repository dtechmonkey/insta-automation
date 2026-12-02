"""For each slide: share of the picture that differs between the base still and each pose (after alignment)."""
import sys, yaml, numpy as np, cv2
import cine
for pid in sys.argv[1:]:
    post = yaml.safe_load(open(cine.HERE / pid / "post.yaml", encoding="utf-8"))
    for n, spec in enumerate(post["slides"], 1):
        src = cine.HERE / spec["images_from"] if spec.get("images_from") else cine.HERE / pid
        k = spec.get("images_slide", n)
        still = cine.load(src, f"s{k}_{spec.get('base', 'base')}")
        out = []
        for p in spec["poses"]:
            raw = cine.load(src, f"s{k}_{p}")
            al = cine.align(raw, still)
            d = (np.abs(cv2.GaussianBlur(al, (0,0), 3).astype(int) - cv2.GaussianBlur(still, (0,0), 3).astype(int)).max(2) > 30).mean()*100
            out.append(f"{p}={d:.1f}%")
        print(pid, n, " ".join(out))
