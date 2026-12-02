"""Build several posts one after another (each needs a lot of memory), then a review sheet for each.
Usage: python build_many.py p117 p118 ...   (progress in build_many.log)"""
import subprocess
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).parent
LOG = HERE / "build_many.log"

for pid in sys.argv[1:]:
    for args in (["cine.py", pid, "all"], ["check.py", pid]):
        r = subprocess.run([sys.executable, *args], cwd=HERE, capture_output=True, text=True, encoding="utf-8",
                           errors="replace")
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(f"{datetime.now():%H:%M} {pid} {args[0]} exit {r.returncode}\n")
            if r.returncode:
                f.write(r.stderr[-1500:] + "\n")
with open(LOG, "a", encoding="utf-8") as f:
    f.write(f"{datetime.now():%H:%M} ALL DONE\n")
