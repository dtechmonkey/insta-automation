"""Find poses that barely differ from their base and write Gemini jobs to redo them as BIG edits of the
existing base picture (uploaded into the chat). Usage: python redo.py p114 ... -> redo/ (bases as jpg + jobs.json)"""
import json, sys, yaml, numpy as np, cv2
import cine
LIMIT = 3.0  # % of the picture that must change
OUT = cine.HERE / "redo"; OUT.mkdir(exist_ok=True)
BIG = ("This edit MUST be a big, clearly visible change of the child's body pose: move the arms, hands and head "
       "to completely new positions (and the objects the child holds move with the hands), so anyone can see the "
       "child moved. A change of only the face or eyes is NOT enough. ")
def weak(pid):
    post = yaml.safe_load(open(cine.HERE / pid / "post.yaml", encoding="utf-8"))
    for n, spec in enumerate(post["slides"], 1):
        if spec.get("images_from"):
            continue
        still = cine.load(cine.HERE / pid, f"s{n}_{spec.get('base', 'base')}")
        for p, desc in spec["poses"].items():
            al = cine.align(cine.load(cine.HERE / pid, f"s{n}_{p}"), still)
            d = (np.abs(cv2.GaussianBlur(al, (0,0), 3).astype(int) - cv2.GaussianBlur(still, (0,0), 3).astype(int)).max(2) > 30).mean() * 100
            if d < LIMIT:
                yield n, spec, p, desc, d
jobs = []
for pid in sys.argv[1:]:
    for n, spec, p, desc, d in weak(pid):
        base = f"{pid}_s{n}_{spec.get('base', 'base')}"
        if not (OUT / f"{base}.jpg").exists():
            cv2.imwrite(str(OUT / f"{base}.jpg"), cine.load(cine.HERE / pid, f"s{n}_{spec.get('base', 'base')}"), [cv2.IMWRITE_JPEG_QUALITY, 92])
        jobs.append({"key": f"{pid}_s{n}_{p}", "base": f"{base}.jpg", "was": round(d, 1),
                     "text": f"Edit this picture: {desc} {BIG}{cine.STYLE['keep'].strip()}"})
        print(jobs[-1]["key"], jobs[-1]["was"])
json.dump(jobs, open(OUT / "jobs.json", "w", encoding="utf-8"), ensure_ascii=False)
print(len(jobs), "jobs")
