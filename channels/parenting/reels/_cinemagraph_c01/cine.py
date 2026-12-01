"""Moving carousel slides built from still images only (no video clips).

Each slide has a 9:16 Gemini still (v2/s<n>_base.png) and Gemini pose edits of it (v2/s<n>_<pose>.png).
Code aligns the poses to the still, finds the area that changes between them, freezes everything else,
switches poses on the timeline in post.yaml with quick dissolves (and a little hop where asked), and lays
the normal slide text on top. Usage: python cine.py <slide number>|all -> slides/<nn>.mp4, preview.mp4
"""
import base64
import subprocess
import sys
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np
import yaml

HERE = Path(__file__).parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT))
import run_posts  # noqa: E402
from engine import render  # noqa: E402

W, H, FPS = 1080, 1350, 30
CHANNEL = ROOT / "channels" / "parenting"
XF = 0.08  # dissolve between poses, seconds


def load(name):
    return cv2.imread(str(HERE / "v2" / f"{name}.png"))


def align(img, ref):
    """Affine-align a pose edit to the still (Gemini sometimes shifts or rescales the whole picture)."""
    img = cv2.resize(img, ref.shape[1::-1], interpolation=cv2.INTER_AREA)  # sizes can be off by a pixel
    g = lambda a: cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (0, 0), 3).astype(np.float32)
    warp = np.eye(2, 3, dtype=np.float32)
    try:
        cv2.findTransformECC(g(ref), g(img), warp, cv2.MOTION_AFFINE,
                             (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6), None, 5)
    except cv2.error:
        print("  ! alignment did not converge; using the edit as it is")
        return img
    return cv2.warpAffine(img, warp, ref.shape[1::-1], flags=cv2.INTER_CUBIC + cv2.WARP_INVERSE_MAP,
                          borderMode=cv2.BORDER_REPLICATE)


def paper_colour(still):
    return np.median(paper(still)[:160, :160].reshape(-1, 3), 0)


def paper(still, size=(H, W)):
    """Slide-sized plain paper, tiled (mirrored, so no seams) from the flattest 160 px patch along the
    still's top edge (a corner can hold a window frame or a wall edge)."""
    patches = [still[8:168, x:x + 160] for x in range(8, still.shape[1] - 168, 40)]
    patch = min(patches, key=lambda p: cv2.GaussianBlur(p, (0, 0), 6).std())
    block = np.vstack([np.hstack([patch, patch[:, ::-1]]), np.hstack([patch[::-1], patch[::-1, ::-1]])])
    reps = (size[0] // block.shape[0] + 1, size[1] // block.shape[1] + 1, 1)
    return np.tile(block, reps)[:size[0], :size[1]]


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
    if given)."""
    s = cv2.GaussianBlur(still, (0, 0), 3).astype(np.float32)
    m = np.zeros(still.shape[:2], np.uint8)
    for p in poses:
        m |= (np.abs(cv2.GaussianBlur(p, (0, 0), 3).astype(np.float32) - s).max(2) > 30).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    keep = np.isin(lab, [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 200])  # small: eyes and mouths count
    # one solid shape around every change: a mask edge running through a face or a hand blends the old
    # and new pose there, which shows as a doubled, blurry face or a leftover hand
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
    """Warp a still onto the slide. With a background, everything outside the content box (walls painted
    out to the picture's edges, say) fades softly into that paper, like a watercolor vignette."""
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


def text_layer(post, n, cfg):
    """Render the slide's text over black and over white; difference matting gives colour + alpha."""
    s = run_posts.build_slides(post, CHANNEL, cfg)[n - 1]
    out = []
    for colour in (0, 255):
        ok, png = cv2.imencode(".png", np.full((H, W, 3), colour, np.uint8))
        s = dict(s, image="data:image/png;base64," + base64.b64encode(png.tobytes()).decode())
        path = render.render_slides([s], CHANNEL / "templates", HERE / "render" / f"m{colour}",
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


def build(post, cfg, n):
    spec = post["slides"][n - 1]
    still = load(f"s{n}_{spec.get('base', 'base')}")  # a slide may use a corrected still
    names = ["base"] + list(spec["poses"])
    poses = [still] + [clean_ghosts(align(load(f"s{n}_{p}"), still), still) for p in spec["poses"]]
    mask = moving_mask(still, poses[1:], spec.get("mask_max_y"))
    colour, alpha = text_layer(post, n, cfg)
    content = spec.get("content") or content_box(poses)
    fit = placement(content, top=text_bottom(alpha) + 45)
    bg = paper(still).astype(np.float32)
    placed = [place(p.astype(np.float32), fit, bg, content) for p in poses]
    mask = place(mask, fit)[..., None]
    timeline = [(t, names.index(p)) for t, p in spec["timeline"]]
    hops = {names.index(p) for p in spec.get("hop", [])}
    def frames():  # generated one at a time and streamed to the encoder (a whole loop won't fit in memory)
        for f in range(int(spec["loop"] * FPS)):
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
    (HERE / "slides").mkdir(exist_ok=True)
    out = HERE / "slides" / f"{n:02d}.mp4"
    encode(frames(), out)
    cv2.imwrite(str(HERE / "slides" / f"{n:02d}_mask.jpg"), (placed[0] * 0.5 + mask * 127).astype(np.uint8))
    print(f"{out.name} written ({spec['loop']} s)")


def preview(count):
    """All slides one after another (each loop shown twice), for checking on a phone."""
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    lst = HERE / "slides" / "list.txt"
    lst.write_text("".join(f"file '{n:02d}.mp4'\nfile '{n:02d}.mp4'\n" for n in range(1, count + 1)))
    subprocess.run([ff, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
                    str(HERE / "preview.mp4")], check=True)
    print("preview.mp4 written")


def main():
    cfg = yaml.safe_load(open(CHANNEL / "config.yaml", encoding="utf-8"))
    post = yaml.safe_load(open(HERE / "post.yaml", encoding="utf-8"))
    count = len(post["slides"])
    which = range(1, count + 1) if sys.argv[1] == "all" else [int(sys.argv[1])]
    for n in which:
        build(post, cfg, n)
    if sys.argv[1] == "all":
        preview(count)


if __name__ == "__main__":
    main()
