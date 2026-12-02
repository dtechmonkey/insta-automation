"""Motion check: for each exported slide video, the share of pixels that change noticeably during the loop.
Usage: python motion.py p113 p114 ...  (prints one line per slide; STILL = almost no motion)"""
import subprocess, sys
from pathlib import Path
import numpy as np, imageio_ffmpeg

ROOT = Path(__file__).parent.parent / "images"
W, H = 270, 338
def frames(video):
    raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-i", str(video), "-vf",
                          f"fps=10,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
for pid in sys.argv[1:]:
    for v in sorted((ROOT / pid).glob("*.mp4")):
        f = frames(v)
        diff = (np.abs(f - f[0]).max(0) > 25).mean() * 100
        print(f"{v.stem:10s} moving area {diff:5.1f}%  {'STILL' if diff < 2 else ''}")
