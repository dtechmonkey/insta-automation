"""After the safe-alignment fix: per pose, which alignment was used and how much the picture still differs
from the base outside the child (scene drift). Usage: python aligncheck.py p115 ..."""
import sys
from pathlib import Path
import cv2, numpy as np, yaml
import cine
HERE = Path(__file__).parent
for pid in sys.argv[1:]:
    post = yaml.safe_load(open(HERE / pid / "post.yaml", encoding="utf-8"))
    for n, spec in enumerate(post["slides"], 1):
        if "poses" not in spec:
            continue
        src = HERE / spec["images_from"] if spec.get("images_from") else HERE / pid
        k = spec.get("images_slide", n)
        still = cine.load(src, f"s{k}_{spec.get('base', 'base')}")
        poses = [cine.clean_ghosts(cine.align(cine.load(src, f"s{k}_{p}"), still), still) for p in spec["poses"]]
        m = cine.moving_mask(still, poses, spec.get("mask_max_y"))
        print(f"{pid} s{n} mask {100 * (m > .5).mean():.0f}%")
