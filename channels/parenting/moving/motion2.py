"""Moving area per slide of built posts (moving/<pid>/slides). Usage: python motion2.py p114 ..."""
import subprocess, sys, numpy as np, imageio_ffmpeg
from pathlib import Path
for pid in sys.argv[1:]:
    row = []
    for v in sorted(Path(pid, 'slides').glob('[0-9][0-9].mp4')):
        raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-i',str(v),'-vf','fps=10,scale=270:338','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
        f = np.frombuffer(raw,np.uint8).reshape(-1,338,270).astype(np.int16)
        row.append(f"{(np.abs(f-f[0]).max(0)>25).mean()*100:4.1f}")
    print(pid, " ".join(row))
