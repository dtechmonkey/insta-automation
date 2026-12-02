"""Sheet: base | old pose | new pose for every redone pose (redo/out). -> redo/sheet_<n>.jpg"""
from pathlib import Path
from PIL import Image, ImageDraw
import cine
fs = sorted((cine.HERE / "redo" / "out").glob("p1*_s*_*.png"))
w, h = 200, 358
rows = []
for f in fs:
    pid, s, pose = f.stem.split("_", 2)
    folder = cine.HERE / pid / "img"
    old = folder / f"{s}_{pose}_old.png"
    old = old if old.exists() else folder / f"{s}_{pose}.png"
    rows.append((f.stem, [folder / f"{s}_base.png", old, f]))
for i in range(0, len(rows), 8):
    sheet = Image.new("RGB", (w * 3, h * len(rows[i:i + 8])), "white")
    for r, (name, ims) in enumerate(rows[i:i + 8]):
        for c, p in enumerate(ims):
            sheet.paste(Image.open(p).convert("RGB").resize((w, h)), (c * w, r * h))
        ImageDraw.Draw(sheet).text((4, r * h + 4), name, fill="red")
    out = cine.HERE / "redo" / f"sheet_{i // 8 + 1}.jpg"
    sheet.save(out, quality=85); print(out)
