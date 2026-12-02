"""Contact sheet of a built post for review: one row per slide, one frame per pose (just after each switch).
Usage: python check.py <post folder> -> <post folder>/check.jpg"""
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
from PIL import Image

import cine

folder = cine.HERE / sys.argv[1]
slides = sorted((folder / "slides").glob("[0-9][0-9].mp4"))
w, h = 216, 270
sheet = Image.new("RGB", (w * 4, h * len(slides)), "white")
tmp = folder / "slides" / "_frame.png"
for r, video in enumerate(slides):
    for c, t in enumerate((0.35, 1.45, 2.5, 3.5)):  # with the default timelines: base, then each pose
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i",
                        str(video), "-frames:v", "1", str(tmp)], check=True)
        sheet.paste(Image.open(tmp).resize((w, h)), (c * w, r * h))
tmp.unlink(missing_ok=True)
sheet.save(folder / "check.jpg", quality=88)
print(folder / "check.jpg")
