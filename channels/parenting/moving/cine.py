"""Moving ("cinemagraph") carousels for Let Me Try, built from still images only (no video clips).

Each post folder holds post.yaml (slide text, Gemini prompts, poses) and, in img/, a 9:16 Gemini still per
slide (s<n>_base.png) plus Gemini edits of it (s<n>_<pose>.png). Code aligns the edits to the still, moves
only the area that changes (one solid shape round the child, so faces and hands never double up), switches
poses on a timeline with quick dissolves, and lays the normal slide text on top.

  python cine.py <post folder> jobs          # Gemini prompts for the stills and poses, as JSON
  python cine.py <post folder> all|<n>       # build slides/NN.mp4 (and preview.mp4 for all)
  python cine.py <post folder> export        # copy into posts/ and images/ so the queue posts it

Shared prompt parts are in style.yaml. A slide may borrow another post's pictures with `images_from: <id>`.
"""
import base64
import json
import re
import subprocess
import sys
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np
import yaml

HERE = Path(__file__).parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT))
import run_posts  # noqa: E402
from engine import render  # noqa: E402

W, H, FPS = 1080, 1350, 30
CHANNEL = ROOT / "channels" / "parenting"
XF = 0.08  # dissolve between poses, seconds
STYLE = yaml.safe_load(open(HERE / "style.yaml", encoding="utf-8"))
# default timelines by number of poses: (seconds, pose index), loop length
TIMELINES = {1: ([(0, 0), (1.2, 1), (3.0, 0)], 4.2),
             2: ([(0, 0), (1.0, 1), (2.1, 2), (3.3, 1), (4.2, 0)], 5.0),
             3: ([(0, 0), (0.9, 1), (1.9, 2), (2.9, 3), (4.0, 2), (4.8, 0)], 5.6)}


def load(folder, name):
    img = cv2.imread(str(folder / "img" / f"{name}.png"))
    if img is None:
        raise FileNotFoundError(folder / "img" / f"{name}.png")
    return img


def warp_ok(w, max_deg=1.0, max_scale=0.03):
    """A warp that only shifts and evenly rescales a little. ECC can lock onto the moving child and
    return a strong rotation or shear, which tilts the table and the whole scene (p115, 3 Dec 2026)."""
    a = w[:2, :2].astype(float)
    rot = np.degrees(np.arctan2(a[1, 0], a[0, 0]))
    skew = np.degrees(np.arctan2(a[0, 1], a[1, 1])) + rot
    sx, sy = np.hypot(a[0, 0], a[1, 0]), np.hypot(a[0, 1], a[1, 1])
    return abs(rot) <= max_deg and abs(skew) <= max_deg and abs(sx - 1) <= max_scale and abs(sy - 1) <= max_scale


def zoom_fit(img, ref, small=4):
    """Best even zoom + shift (no tilt) of the edit onto the still: try zooms 0.80-1.25, fit the shift with ECC
    at a quarter size, keep the best match. Gemini sometimes zooms the whole scene in a redone pose."""
    g = lambda a: cv2.GaussianBlur(cv2.cvtColor(cv2.resize(a, None, fx=1 / small, fy=1 / small, interpolation=cv2.INTER_AREA),
                                                cv2.COLOR_BGR2GRAY), (0, 0), 2).astype(np.float32)
    R, I = g(ref), g(img)
    h, w = R.shape
    best = None
    for sc in np.arange(0.80, 1.2501, 0.01):
        m = np.float32([[sc, 0, (1 - sc) * w / 2], [0, sc, (1 - sc) * h / 2]])  # zoom about the centre
        Z = cv2.warpAffine(I, m, (w, h), borderMode=cv2.BORDER_REPLICATE)
        t = np.eye(2, 3, dtype=np.float32)
        try:
            cc, t = cv2.findTransformECC(R, Z, t, cv2.MOTION_TRANSLATION, (3, 100, 1e-5), None, 3)
        except cv2.error:
            continue
        if best is None or cc > best[0]:
            best = (cc, sc, t[0, 2], t[1, 2])
    if best is None:
        return None
    cc, sc, tx, ty = best
    # full-size map: zoom about the centre, then subtract the found shift (ECC maps ref -> zoomed edit)
    H, W = ref.shape[:2]
    return float(cc), float(sc), np.float32([[sc, 0, (1 - sc) * W / 2 - tx * small], [0, sc, (1 - sc) * H / 2 - ty * small]])


def align(img, ref):
    """Align a pose edit to the still (Gemini sometimes shifts or rescales the whole picture). Tries an
    affine fit, then a rotation-free fit, then a plain shift; a fit that tilts or skews the picture is
    refused, and with none left the edit is used as it is."""
    img = cv2.resize(img, ref.shape[1::-1], interpolation=cv2.INTER_AREA)  # sizes can be off by a pixel
    z = zoom_fit(img, ref)
    if z and abs(z[1] - 1) > 0.025:
        print(f"  zoom {z[1]:.2f} fitted")
        return cv2.warpAffine(img, z[2], ref.shape[1::-1], flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    g = lambda a: cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (0, 0), 3).astype(np.float32)
    for mode in (cv2.MOTION_AFFINE, cv2.MOTION_EUCLIDEAN, cv2.MOTION_TRANSLATION):
        warp = np.eye(2, 3, dtype=np.float32)
        try:
            cv2.findTransformECC(g(ref), g(img), warp, mode,
                                 (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6), None, 5)
        except cv2.error:
            continue
        if warp_ok(warp) and abs(warp[0, 2]) < 0.15 * ref.shape[1] and abs(warp[1, 2]) < 0.15 * ref.shape[0]:
            return cv2.warpAffine(img, warp, ref.shape[1::-1], flags=cv2.INTER_CUBIC + cv2.WARP_INVERSE_MAP,
                                  borderMode=cv2.BORDER_REPLICATE)
    print("  ! no safe alignment; using the edit as it is")
    return img


def paper(still, size=(H, W), plain=False):
    """Plain paper, tiled (mirrored, so no seams) from the flattest 160 px patch along the still's top edge
    (a corner can hold a window frame or a wall edge). `plain`: the still has lines everywhere (a striped
    wall), so use its paper colour with a fine grain instead."""
    patches = [still[8:168, x:x + 160] for x in range(8, still.shape[1] - 168, 40)]
    patch = min(patches, key=lambda p: cv2.GaussianBlur(p, (0, 0), 6).std())
    if plain:
        grain = np.random.default_rng(1).normal(0, 2.0, (*size, 1))
        return np.clip(np.median(patch.reshape(-1, 3), 0) + grain, 0, 255).astype(np.uint8)
    block = np.vstack([np.hstack([patch, patch[:, ::-1]]), np.hstack([patch[::-1], patch[::-1, ::-1]])])
    reps = (size[0] // block.shape[0] + 1, size[1] // block.shape[1] + 1, 1)
    return np.tile(block, reps)[:size[0], :size[1]]


def paper_colour(still):
    return np.median(paper(still)[:160, :160].reshape(-1, 3), 0)


def content_box(images):
    """Bounding box of everything painted (not plain paper) across the still and its poses."""
    ink = np.zeros(images[0].shape[:2], bool)
    for im in images:
        d = np.abs(cv2.GaussianBlur(im, (0, 0), 3).astype(np.float32) - paper_colour(images[0])).max(2)
        ink |= d > 24
    ys, xs = np.nonzero(ink)
    return (np.percentile(xs, 1), np.percentile(ys, 1), np.percentile(xs, 99), np.percentile(ys, 99.5))


def clean_ghosts(pose, still):
    """Where an object was moved away (strong ink in the still, near-blank paper in the pose), Gemini
    often leaves a faint pencil ghost of it. Fill those spots from the paper around them."""
    tone = paper_colour(still)
    ink = lambda im: np.abs(cv2.GaussianBlur(im, (0, 0), 2).astype(np.float32) - tone).max(2)
    ghost = ((ink(still) > 60) & (ink(pose) < 45)).astype(np.uint8)
    ghost = cv2.morphologyEx(ghost, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # reach past the pale halo Gemini leaves around the erased object, but keep the pose's own drawing
    ghost = cv2.dilate(ghost, np.ones((29, 29), np.uint8)) & ~cv2.dilate((ink(pose) > 45).astype(np.uint8), np.ones((7, 7), np.uint8)) & 1
    return cv2.inpaint(pose, ghost.astype(np.uint8), 15, cv2.INPAINT_TELEA)


def moving_mask(still, poses, max_y=None):
    """Soft mask covering everything that changes between the still and any pose (only above `max_y`
    if given). One solid shape round every change: a mask edge through a face or a hand blends the old and
    new pose there, which shows as a doubled, blurry face or a leftover hand."""
    s = cv2.GaussianBlur(still, (0, 0), 3).astype(np.float32)
    m = np.zeros(still.shape[:2], np.uint8)
    for p in poses:
        m |= (np.abs(cv2.GaussianBlur(p, (0, 0), 3).astype(np.float32) - s).max(2) > 30).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    keep = np.isin(lab, [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 200])  # eyes and mouths count
    m = np.zeros_like(m)
    pts = cv2.findNonZero(keep.astype(np.uint8))
    if pts is not None:
        cv2.fillConvexPoly(m, cv2.convexHull(pts), 1)
    m = cv2.dilate(m, np.ones((61, 61), np.uint8))
    if max_y:
        m[max_y:] = 0
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), 12)


def placement(content, top, bottom=1280, max_scale=1.41):
    """Affine matrix that fits `content` (x0, y0, x1, y1 of the still) between the slide's text and its
    bottom edge, centred."""
    x0, y0, x1, y1 = content
    s = min(max_scale, (bottom - top) / (y1 - y0), (W - 60) / (x1 - x0))
    return np.float32([[s, 0, W / 2 - s * (x0 + x1) / 2], [0, s, bottom - s * y1]])


def place(img, m, background=None, content=None):
    """Warp a still onto the slide. With a background, everything outside the content box fades softly into
    that paper, like a watercolor vignette."""
    out = cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    if background is None:
        return out
    inside = cv2.warpAffine(np.ones(img.shape[:2], np.float32), m, (W, H), borderMode=cv2.BORDER_CONSTANT)
    inside = cv2.erode(inside, np.ones((61, 61), np.uint8))
    if content is not None:
        x0, y0, x1, y1 = (np.array(content, np.float32).reshape(2, 2) @ m[:, :2].T + m[:, 2]).ravel()
        box = np.zeros((H, W), np.float32)
        cv2.rectangle(box, (int(x0) - 20, int(y0) - 20), (int(x1) + 20, int(y1) + 20), 1, -1)
        inside = np.minimum(inside, box)
    inside = cv2.GaussianBlur(inside, (0, 0), 24)[..., None]
    return out * inside + background * (1 - inside)


def text_layer(folder, post, n, cfg):
    """Render the slide's text over black and over white; difference matting gives colour + alpha."""
    s = run_posts.build_slides(post, CHANNEL, cfg)[n - 1]
    out = []
    for colour in (0, 255):
        ok, png = cv2.imencode(".png", np.full((H, W, 3), colour, np.uint8))
        s = dict(s, image="data:image/png;base64," + base64.b64encode(png.tobytes()).decode())
        path = render.render_slides([s], CHANNEL / "templates", folder / "render" / f"m{colour}",
                                    run_posts.base_context(cfg))[0]
        out.append(cv2.imread(str(path)).astype(np.float32))
    black, white = out
    alpha = np.clip(1 - (white - black) / 255.0, 0, 1).mean(2, keepdims=True)
    colour = np.where(alpha > 0.01, black / np.maximum(alpha, 0.01), 0)
    return colour, alpha


def text_bottom(alpha):
    """Lowest row of the top text block (the @handle pill at the bottom is ignored)."""
    rows = np.nonzero((alpha[: H // 2, :, 0] > 0.35).sum(1) > 6)[0]
    return int(rows.max()) if len(rows) else 300


def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def encode(frames, out):
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    enc = subprocess.Popen([ff, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
                            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
    for f in frames:
        enc.stdin.write(np.clip(f, 0, 255).astype(np.uint8).tobytes())
    enc.stdin.close()
    enc.wait()


def cover_video(folder, post, spec):
    """The Gemini cover video for slide 1 (user, 7 Dec 2026), or None. `video:` in the cover slide names it;
    otherwise the file covers_video/queue.yaml marks as done for this post (redos are gv2, gv3...)."""
    if spec.get("video") is False:
        return None
    if spec.get("video"):
        return HERE / spec["video"]
    pid = post.get("export_id", post["id"])
    q = HERE / "covers_video" / "queue.yaml"
    if not q.exists():
        return None
    for job in yaml.safe_load(open(q, encoding="utf-8"))["jobs"]:
        if job["id"] in (pid, post["id"]) and str(job.get("status", "")).startswith("done"):
            m = re.search(r"\((p\w+_cover_gv\d+\.mp4)", job["status"])
            if m and (HERE / "covers_video" / m.group(1)).exists():
                return HERE / "covers_video" / m.group(1)
    return None


def build_video_cover(folder, post, cfg, n, video, spec):
    """Slide 1 from the Gemini video: each frame is fitted onto the still once (same fit for all frames), placed
    under the cover text like the still would be, and the end crossfades into the start so it loops."""
    still = load(folder, "s1_base")
    cap = cv2.VideoCapture(str(video))
    vfps, count = cap.get(cv2.CAP_PROP_FPS) or 24, int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    read = lambda c: cv2.resize(c.read()[1], still.shape[1::-1], interpolation=cv2.INTER_AREA)
    first = read(cap)
    z = zoom_fit(first, still)
    warp = z[2] if z and z[0] > 0.6 else None  # Gemini can crop or zoom the picture a little
    fitv = (lambda f: cv2.warpAffine(f, warp, still.shape[1::-1], flags=cv2.INTER_CUBIC,
                                     borderMode=cv2.BORDER_REPLICATE)) if warp is not None else (lambda f: f)
    colour, alpha = text_layer(folder, post, n, cfg)
    content = spec.get("content") or content_box([still, fitv(first)])
    fit = placement(content, top=text_bottom(alpha) + 45)
    bg = paper(still, plain=spec.get("plain_paper", False)).astype(np.float32)
    inside = cv2.warpAffine(np.ones(still.shape[:2], np.float32), fit, (W, H), borderMode=cv2.BORDER_CONSTANT)
    inside = cv2.erode(inside, np.ones((61, 61), np.uint8))
    x0, y0, x1, y1 = (np.array(content, np.float32).reshape(2, 2) @ fit[:, :2].T + fit[:, 2]).ravel()
    box = np.zeros((H, W), np.float32)
    cv2.rectangle(box, (int(x0) - 20, int(y0) - 20), (int(x1) + 20, int(y1) + 20), 1, -1)
    inside = cv2.GaussianBlur(np.minimum(inside, box), (0, 0), 24)[..., None]
    xf = float(spec.get("video_xfade", 1.0))
    loop = min(float(spec.get("video_loop", 9.0)), count / vfps - xf)
    # frames 0..loop+xf of the video are used; the last xf seconds fade over the first xf seconds
    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
    tail = cv2.VideoCapture(str(video))
    tail.set(cv2.CAP_PROP_POS_FRAMES, int(round(loop * vfps)))

    def stream(c):
        idx, cur = -1, None
        def at(t):
            nonlocal idx, cur
            want = min(int(t * vfps), count - 1)
            while idx < want:
                ok, f = c.read()
                if not ok:
                    break
                cur, idx = f, idx + 1
            return cv2.resize(cur, still.shape[1::-1], interpolation=cv2.INTER_AREA)
        return at

    main_at, tail_at = stream(cap), stream(tail)

    def frames():
        for f in range(int(loop * FPS)):
            t = f / FPS
            img = fitv(main_at(t)).astype(np.float32)
            if t < xf:
                a = smooth(t / xf)
                img = fitv(tail_at(t)).astype(np.float32) * (1 - a) + img * a
            placed = cv2.warpAffine(img, fit, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
            frame = placed * inside + bg * (1 - inside)
            yield frame * (1 - alpha) + colour * alpha

    (folder / "slides").mkdir(exist_ok=True)
    out = folder / "slides" / f"{n:02d}.mp4"
    encode(frames(), out)
    print(f"{post['id']} {out.name} written from {video.name} ({loop:.1f} s loop)")


def build(folder, post, cfg, n):
    spec = post["slides"][n - 1]
    if n == 1 and spec.get("kind") == "cover":
        video = cover_video(folder, post, spec)
        if video:
            return build_video_cover(folder, post, cfg, n, video, spec)
    src = HERE / spec["images_from"] if spec.get("images_from") else folder
    k = spec.get("images_slide", n)  # which slide's pictures, when borrowing another post's
    still = load(src, f"s{k}_{spec.get('base', 'base')}")
    names = ["base"] + list(spec["poses"])
    poses = [still] + [clean_ghosts(align(load(src, f"s{k}_{p}"), still), still) for p in spec["poses"]]
    mask = moving_mask(still, poses[1:], spec.get("mask_max_y"))
    colour, alpha = text_layer(folder, post, n, cfg)
    content = spec.get("content") or content_box(poses)
    fit = placement(content, top=text_bottom(alpha) + 45)
    bg = paper(still, plain=spec.get("plain_paper", False)).astype(np.float32)
    placed = [place(p.astype(np.float32), fit, bg, content) for p in poses]
    mask = place(mask, fit)[..., None]
    if "timeline" in spec:
        timeline, loop = [(t, names.index(p)) for t, p in spec["timeline"]], spec["loop"]
    else:
        timeline, loop = TIMELINES[len(spec["poses"])]
    hops = {names.index(p) for p in spec.get("hop", [])}

    def frames():  # generated one at a time and streamed to the encoder (a whole loop won't fit in memory)
        for f in range(int(loop * FPS)):
            t = f / FPS
            cur = max(i for i, (s, _) in enumerate(timeline) if s <= t)
            start, b = timeline[cur]
            a = timeline[cur - 1][1] if cur else timeline[-1][1]
            mix = smooth((t - start) / XF)
            moving = placed[a] * (1 - mix) + placed[b] * mix
            if b in hops and a != b:  # a small hop when the child pops up into this pose
                hop = 9 * np.sin(np.pi * min((t - start) / 0.3, 1))
                moving = cv2.warpAffine(moving, np.float32([[1, 0, 0], [0, 1, -hop]]), (W, H), borderMode=cv2.BORDER_REFLECT)
            frame = placed[0] * (1 - mask) + moving * mask
            yield frame * (1 - alpha) + colour * alpha

    (folder / "slides").mkdir(exist_ok=True)
    out = folder / "slides" / f"{n:02d}.mp4"
    encode(frames(), out)
    print(f"{post['id']} {out.name} written ({loop} s)")


def preview(folder, count):
    """All slides one after another (each loop shown twice), for checking on a phone."""
    lst = folder / "slides" / "list.txt"
    lst.write_text("".join(f"file '{n:02d}.mp4'\nfile '{n:02d}.mp4'\n" for n in range(1, count + 1)))
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
                    "-i", str(lst), "-c", "copy", str(folder / "preview.mp4")], check=True)
    print(f"{post_id(folder)} preview.mp4 written")


def post_id(folder):
    return folder.name


def jobs(folder, post):
    """Gemini prompts, one chat per slide: the still first, then each pose as an edit of it."""
    out = []
    for n, s in enumerate(post["slides"], 1):
        if s.get("images_from", post["id"]) != post["id"]:  # borrowed pictures are made in their own post
            continue
        child = STYLE["child"].strip()
        n = s.get("images_slide", n)
        steps = [{"key": f"{post['id']}_s{n}_base",
                  "text": STYLE["still_style"].strip() + " Scene: " + s["prompt"].strip().replace("{child}", child)}]
        for pose, desc in s["poses"].items():
            src = ("Start from the picture you made just before this one." if pose in s.get("edit_from", {})
                   else "Start from the FIRST picture in this chat.")
            steps.append({"key": f"{post['id']}_s{n}_{pose}", "text": f"{src} Edit it: {desc} {STYLE['keep'].strip()}"})
        out.append(steps)
    return out


def export(folder, post):
    """Copy the slides (with a silent audio track, as Instagram video slides expect) and the post text
    into posts/ and images/, where run_posts.py's queue picks them up."""
    pid = post.get("export_id", post["id"])  # a recreated post replaces an unposted one
    dest = CHANNEL / "images" / pid
    dest.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    for n in range(1, len(post["slides"]) + 1):
        subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(folder / "slides" / f"{n:02d}.mp4"),
                        "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart",
                        str(dest / f"{pid}_s{n}.mp4")], check=True)
    keep = ("kind", "title", "body", "cta_q", "cta_row", "items")
    record = {"id": pid, "plan": f"Moving carousel · built from channels/parenting/moving/{pid}",
              "topic": post["topic"], "keyword": post["keyword"],
              "slides": [{k: s[k] for k in keep if k in s} for s in post["slides"]],
              "caption": post["caption"], "hashtags": post["hashtags"]}
    if post.get("not_before"):
        record["not_before"] = post["not_before"]
    (CHANNEL / "posts" / f"{pid}.yaml").write_text(
        yaml.safe_dump(record, allow_unicode=True, sort_keys=False, width=110), encoding="utf-8")
    print(f"{pid} exported to posts/ and images/")


def main():
    folder = HERE / sys.argv[1]
    what = sys.argv[2]
    cfg = yaml.safe_load(open(CHANNEL / "config.yaml", encoding="utf-8"))
    post = yaml.safe_load(open(folder / "post.yaml", encoding="utf-8"))
    for k, v in STYLE["defaults"].items():  # shared closing slide text, keyword, hashtags
        post.setdefault(k, v)
    if post["slides"][-1]["kind"] != "outro":  # the shared closing slide: comment BOOK for the free 7 days
        post["slides"] = post["slides"] + [dict(STYLE["outro"], **post.get("outro", {}))]  # a post may change the outro question
    post["caption"] = post["caption"].rstrip() + "\n\n" + post.get("caption_cta", STYLE["caption_cta"]).strip()
    count = len(post["slides"])
    if what == "jobs":
        print(json.dumps(jobs(folder, post), ensure_ascii=False))
    elif what == "export":
        export(folder, post)
    else:
        for n in (range(1, count + 1) if what == "all" else [int(what)]):
            build(folder, post, cfg, n)
        if what == "all":
            preview(folder, count)


if __name__ == "__main__":
    main()
