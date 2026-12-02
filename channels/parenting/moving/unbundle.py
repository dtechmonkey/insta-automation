"""Unpack a Gemini download bundle ({"p114_s2_base": "data:image/png;base64,...", ...}) into each post's img/.
Usage: python -I unbundle.py <bundle.json>"""
import base64
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent

for key, value in json.load(open(sys.argv[1], encoding="utf-8")).items():
    pid, name = key.split("_", 1)
    out = HERE / pid / "img" / f"{name}.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(base64.b64decode(value.split(",", 1)[1]))
    print(out.relative_to(HERE))
