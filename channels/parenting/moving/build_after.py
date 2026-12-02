"""Wait for the running build_many job to log ALL DONE, then build the posts given (one job at a time,
so two renders never compete for memory). Usage: python build_after.py p115 p116"""
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).parent
LOG = HERE / "build_many.log"
while "ALL DONE" not in (LOG.read_text(encoding="utf-8") if LOG.exists() else ""):
    time.sleep(30)
LOG.write_text(LOG.read_text(encoding="utf-8").replace("ALL DONE", "first batch done"), encoding="utf-8")
subprocess.run([sys.executable, "build_many.py", *sys.argv[1:]], cwd=HERE)
