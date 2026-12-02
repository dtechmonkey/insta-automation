"""Per pose: the affine warp ECC finds against the base (rotation, scale, shear) and how much of the picture
the moving mask covers. Big rotation/shear or a huge mask = the scene itself tilts or shifts between poses.
Usage: python tiltcheck.py p115 [p116 ...]"""
import math, sys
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
        g = lambda a: cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (0, 0), 3).astype(np.float32)
        poses = []
        for p in spec["poses"]:
            img = cv2.resize(cine.load(src, f"s{k}_{p}"), still.shape[1::-1], interpolation=cv2.INTER_AREA)
            w = np.eye(2, 3, dtype=np.float32)
            try:
                cv2.findTransformECC(g(still), g(img), w, cv2.MOTION_AFFINE, (3, 300, 1e-6), None, 5)
            except cv2.error:
                print(f"{pid} s{n} {p}: no convergence"); continue
            A = w[:, :2]; rot = math.degrees(math.atan2(A[1, 0], A[0, 0]))
            sx = math.hypot(A[0, 0], A[1, 0]); sy = math.hypot(A[0, 1], A[1, 1])
            shear = math.degrees(math.atan2(A[0, 1], A[1, 1])) + rot
            poses.append(cine.clean_ghosts(cine.align(cine.load(src, f"s{k}_{p}"), still), still))
            print(f"{pid} s{n} {p:8s} rot {rot:+5.2f}  shear {shear:+5.2f}  scale {sx:.3f}/{sy:.3f}  shift {w[0,2]:+6.1f},{w[1,2]:+6.1f}")
        m = cine.moving_mask(still, poses, spec.get("mask_max_y"))
        print(f"{pid} s{n} mask covers {100 * (m > .5).mean():.0f}% of the picture")
