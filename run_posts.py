"""Pre-written carousel posts from a queue (channels with a posts/ folder, e.g. parenting).

  python run_posts.py --channel parenting --render p001      # slides + caption + printable into output/ for review
  python run_posts.py --channel parenting --status           # which posts are ready / missing images
  python run_posts.py --channel parenting --publish          # post the next ready post (GitHub Actions, twice a day)
  python run_posts.py --channel parenting --publish --dry-run
  python run_posts.py --channel parenting --comments         # reply to comments containing a post's keyword
  python run_posts.py --channel parenting --reel             # post the next Reel from reels/bank.yaml, plus its Story
  python run_posts.py --channel parenting --reel --dry-run   # have Instagram check every ready Reel, posting nothing

Each post is posts/<id>.yaml; slide N's image is images/<id>/<id>_s<N>.jpg (or .png/.webp). A slide may
instead be a finished .mp4 (a moving slide with its text already on it); it is posted as a video slide.
Posts go out in id order, skipping any whose images aren't all there yet.
Publishing also writes the post's printable to docs/printables/ (GitHub Pages, linked from the bio).
"""
import argparse
import base64
import html
import json
import os
import random
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

import imageio_ffmpeg
import yaml
from dotenv import load_dotenv
from jinja2 import Environment, FileSystemLoader, select_autoescape

from engine import host, instagram, notify, render

ROOT = Path(__file__).parent
DOCS = ROOT / "docs" / "printables"
IMAGE_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp", ".mp4")
REPLIES = [
    "Here you go 🌿 Tap the link in our bio → Printables → {kw}",
    "Yay! 🌿 Your printable is waiting: link in our bio → {kw}",
    "Sending it your way 💛 Find {kw} under Printables (link in bio)",
    "Done! 🌿 It's in our bio link → Printables → {kw}. Happy trying!",
]
MAX_REPLIES_PER_RUN = 40


# ---------- posts and state ----------

def load_post(channel_dir, post_id):
    return yaml.safe_load((channel_dir / "posts" / f"{post_id}.yaml").read_text(encoding="utf-8"))


def all_post_ids(channel_dir):
    return sorted(p.stem for p in (channel_dir / "posts").glob("p[0-9]*.yaml"))


def find_image(channel_dir, post_id, n):
    for ext in IMAGE_EXTENSIONS:
        path = channel_dir / "images" / post_id / f"{post_id}_s{n}{ext}"
        if path.exists():
            return path
    return None


def missing_images(channel_dir, post):
    return [n for n in range(1, len(post["slides"]) + 1) if not find_image(channel_dir, post["id"], n)]


def load_state(channel_dir, name, default):
    path = channel_dir / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def save_state(channel_dir, name, data):
    (channel_dir / name).write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def ready_queue(channel_dir, hist, local_date, held=None):
    """Unposted posts with all their images, in id order. A post with `not_before: YYYY-MM-DD` (festival
    greetings) waits until that day, then goes first. `held` = [first, last] id range kept back as backup."""
    posted = {p["id"] for p in hist["posts"]}
    ready, dated = [], []
    for pid in all_post_ids(channel_dir):
        if held and held[0] <= pid <= held[1]:
            continue
        post = load_post(channel_dir, pid)
        if pid in posted or missing_images(channel_dir, post):
            continue
        not_before = str(post.get("not_before", ""))
        if not_before > local_date:
            continue
        (dated if not_before else ready).append(pid)
    return dated + ready


# ---------- rendering ----------

def data_uri(path):
    if not path:
        return None
    data = path.read_bytes()
    mime = "image/png" if data[:4] == b"\x89PNG" else "image/webp" if data[8:12] == b"WEBP" else "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(data).decode()


def highlight(text):
    """'Pour their own *water*' -> HTML with the starred words highlighted."""
    safe = re.sub(r"\S+-\S+", r'<span class="nw">\g<0></span>', html.escape(text))  # keep "2-year-old" on one line
    return re.sub(r"\*(.+?)\*", r'<span class="hl">\1</span>', safe)


def build_slides(post, channel_dir, cfg):
    slides, tip = [], 0
    for n, s in enumerate(post["slides"], 1):
        kind = s.get("kind", "tip")
        tip += kind == "tip"
        image = find_image(channel_dir, post["id"], n)
        if not image:
            print(f"  ! no image for slide {n}; using a plain background")
        slides.append({"template": "slide.html", "kind": kind, "topic": post.get("topic", ""),
                       "number": tip if kind == "tip" else None,
                       "title_html": highlight(s["title"]), "body": s.get("body"),
                       "keyword": post.get("keyword"), "cta_mode": cfg.get("cta_mode", "bio"),
                       "cta_q": s.get("cta_q"), "cta_row": s.get("cta_row"),  # outro card text, if set
                       "items": s.get("items"),  # save slide: [[name, note], ...]
                       "image": None if image and image.suffix == ".mp4" else data_uri(image)})
    return slides


def build_caption(post, cfg):
    kw = post.get("keyword")
    if cfg.get("cta_mode") == "none":  # channels with no printable (stories): the caption is the whole message
        cta = ""
    elif kw and post.get("printable") and cfg.get("cta_mode") == "comment":
        cta = f"💬 Comment {kw} and we'll reply with your free printable.\n📎 All our printables: link in bio"
    elif post.get("printable"):
        cta = "📎 Free printable for this post: link in bio"
    else:
        cta = ""
    tags = " ".join(post.get("hashtags", "").split()[: cfg.get("hashtags_max", 12)])
    return "\n\n".join(p for p in [post["caption"].strip(), cta, tags] if p)


def base_context(cfg):
    ctx = {"brand": cfg["brand"], "name": cfg["name"], "handle": cfg["handle"], "website": cfg.get("website")}
    if cfg.get("logo"):  # path from the repo root; shown small in each slide's top-left corner
        ctx["logo"] = data_uri(Path(__file__).parent / cfg["logo"])
    return ctx


def render_post(post, channel_dir, cfg, out_dir):
    slides = build_slides(post, channel_dir, cfg)
    print(f"Rendering {len(slides)} slides…")
    paths = render.render_slides(slides, channel_dir / "templates", out_dir, base_context(cfg))
    for n in range(1, len(paths) + 1):  # moving slides are finished videos: post them as they are
        video = find_image(channel_dir, post["id"], n)
        if video and video.suffix == ".mp4":
            still = paths[n - 1]
            paths[n - 1] = out_dir / f"{n:02d}.mp4"
            shutil.copyfile(video, paths[n - 1])
            # keep a frame as NN.jpg: the Story is built from 01.jpg
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-ss", "0.3", "-i", str(video),
                            "-frames:v", "1", "-q:v", "2", str(still)], check=True)
    (out_dir / "caption.txt").write_text(build_caption(post, cfg), encoding="utf-8")
    return paths


def render_printable(post, channel_dir, cfg, pdf_path):
    """The post's free printable as an A4 PDF (banner = the cover image)."""
    env = Environment(loader=FileSystemLoader(str(channel_dir / "templates")), autoescape=select_autoescape(["html"]))
    p = post["printable"]
    page_html = env.get_template("printable.html").render(
        **base_context(cfg), p=p, medical=p.get("medical", False),
        image=data_uri(find_image(channel_dir, post["id"], 1)))
    from playwright.sync_api import sync_playwright
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page()
        page.set_content(page_html, wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        page.pdf(path=str(pdf_path), format="A4", print_background=True)
        browser.close()
    return pdf_path


def render_story(post, channel_dir, cfg, out_dir):
    """A 9:16 'New post' Story built from the rendered cover slide (out_dir/01.jpg)."""
    env = Environment(loader=FileSystemLoader(str(channel_dir / "templates")), autoescape=select_autoescape(["html"]))
    page_html = env.get_template("story.html").render(
        **base_context(cfg), cover=data_uri(out_dir / "01.jpg"),
        keyword=post.get("keyword") if post.get("printable") else None, cta_mode=cfg.get("cta_mode", "bio"))
    from playwright.sync_api import sync_playwright
    path = out_dir / "story.jpg"
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.set_content(page_html, wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        page.screenshot(path=str(path), type="jpeg", quality=90)
        browser.close()
    return path


def write_printables_index(channel_dir, cfg, hist):
    """docs/printables/index.html: every published post's printable, newest first."""
    rows = []
    for entry in reversed(hist["posts"]):
        kw = entry.get("keyword")
        if not kw or not (DOCS / f"{kw.lower()}.pdf").exists():
            continue
        p = load_post(channel_dir, entry["id"]).get("printable", {})
        rows.append(f'<a class="card" href="{kw.lower()}.pdf"><span class="kw">{html.escape(kw)}</span>'
                    f'<span class="t">{html.escape(p.get("title", ""))}</span>'
                    f'<span class="s">{html.escape(p.get("subtitle", ""))}</span></a>')
    b = cfg["brand"]
    page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(cfg['name'])} · Free printables</title>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600&family=Nunito:wght@600;800&display=swap" rel="stylesheet">
<style>
body {{ margin: 0; background: {b['cream']}; color: {b['ink']}; font-family: Nunito, sans-serif; }}
main {{ max-width: 640px; margin: 0 auto; padding: 32px 16px 48px; }}
h1 {{ font-family: Fraunces, serif; font-size: 34px; margin: 0 0 6px; }}
p.lead {{ color: {b['ink_soft']}; margin: 0 0 24px; }}
input {{ width: 100%; box-sizing: border-box; padding: 14px 16px; border-radius: 14px; border: 1.5px solid {b['sage']};
  font: inherit; background: #fff; margin-bottom: 20px; }}
.card {{ display: block; padding: 16px 18px; margin-bottom: 12px; border-radius: 16px; background: #fff;
  text-decoration: none; color: inherit; box-shadow: 0 4px 14px rgba(60,55,45,.08); }}
.kw {{ display: inline-block; padding: 2px 12px; border-radius: 999px; background: {b['terracotta']}; color: #fff;
  font-weight: 800; font-size: 13px; letter-spacing: .05em; }}
.t {{ display: block; margin-top: 8px; font-family: Fraunces, serif; font-size: 20px; }}
.s {{ display: block; color: {b['ink_soft']}; font-size: 14px; }}
footer {{ margin-top: 32px; color: {b['ink_soft']}; font-size: 13px; }}
</style></head>
<body><main>
<h1>Free printables 🌿</h1>
<p class="lead">Every activity and research guide from {html.escape(cfg['handle'])}. Find the keyword from the post, tap to open, print or save.</p>
<input id="q" placeholder="Search a keyword, e.g. {html.escape(next((e['keyword'] for e in reversed(hist['posts']) if e.get('keyword')), 'ALONE'))}" oninput="f()">
<div id="list">{''.join(rows) or '<p>The first printable arrives with our first post.</p>'}</div>
<footer>{html.escape(cfg['name'])} · Montessori ideas for ages 2–4 · Free to print and share</footer>
</main>
<script>
function f() {{ const q = document.getElementById('q').value.toLowerCase();
  document.querySelectorAll('.card').forEach(c => c.style.display = c.textContent.toLowerCase().includes(q) ? '' : 'none'); }}
</script></body></html>"""
    DOCS.mkdir(parents=True, exist_ok=True)
    (DOCS / "index.html").write_text(page, encoding="utf-8")


# ---------- publishing ----------

def current_slot(cfg, now, times=None):
    """The publish time this run is for: the next one within 75 min (a job starting early), else None."""
    for hhmm in cfg.get("publish_times", []) if times is None else times:
        h, m = map(int, hhmm.split(":"))
        target = now.replace(hour=h, minute=m, second=0, microsecond=0)
        if timedelta(minutes=-30) <= target - now <= timedelta(minutes=75):
            return hhmm, target
    return None, None


def warn_if_queue_low(channel_dir, cfg, hist, ready, local_date):
    per_day = max(1, len(cfg.get("publish_times", [])))
    days_left = len(ready) / per_day
    if days_left >= cfg.get("low_queue_days", 3) or hist.get("low_queue_warned") == local_date:
        return
    print(f"  ! only {len(ready)} ready posts left (~{days_left:.1f} days)")
    notify.open_issue(f"{cfg['name']}: only {len(ready)} ready posts left",
                      f"About {days_left:.1f} days of posts remain in the queue. Generate images for the next posts "
                      f"(see `python run_posts.py --channel {channel_dir.name} --status`). If the queue empties, "
                      "posting pauses until new posts are ready.")
    hist["low_queue_warned"] = local_date


def publish_next(channel_dir, cfg, args):
    tz = ZoneInfo(cfg.get("timezone", "UTC"))
    now = datetime.now(tz)
    local_date = now.strftime("%Y-%m-%d")
    if local_date < str(cfg.get("start_date", "")) and not args.dry_run:
        print(f"Posting starts on {cfg['start_date']}; nothing to do today.")
        return
    if cfg.get("posts_paused"):  # the user stopped carousel posting (config.yaml posts_paused)
        print(f"Carousel posting is paused: {cfg['posts_paused']}")
        return
    hist = load_state(channel_dir, "history.json", {"posts": []})
    slot, target = current_slot(cfg, now)
    if not slot and os.environ.get("GITHUB_EVENT_NAME") == "schedule":
        # GitHub's cron often starts hours off. Too early: skip (the 19:00 trigger posts on time; a job can't
        # wait hours). Late, with nothing posted today: post now rather than miss the day.
        first = min(cfg.get("publish_times") or ["00:00"])
        if now.strftime("%H:%M") < first:
            print(f"Scheduled run at {now:%H:%M} is before the {first} slot; skipping (posted by the on-time trigger).")
            return
        if any(p["date"] == local_date for p in hist["posts"]):
            print(f"Already posted on {local_date}; nothing to do.")
            return
    slot = slot or "manual"
    if slot != "manual" and any(p["date"] == local_date and p["slot"] == slot for p in hist["posts"]):
        print(f"Already posted for {local_date} {slot}; nothing to do.")
        return
    ready = ready_queue(channel_dir, hist, local_date, cfg.get("backup_posts"))
    if not ready:
        print("Queue is empty: no post has all its images. Skipping.")
        warn_if_queue_low(channel_dir, cfg, hist, ready, local_date)
        save_state(channel_dir, "history.json", hist)
        return
    post = load_post(channel_dir, ready[0])
    print(f"Next post: {post['id']} ({len(ready) - 1} more ready after it)")
    out_dir = ROOT / "output" / channel_dir.name / post["id"]
    paths = render_post(post, channel_dir, cfg, out_dir)
    caption = (out_dir / "caption.txt").read_text(encoding="utf-8")
    pdf = None
    if post.get("printable") and post.get("keyword"):
        pdf = render_printable(post, channel_dir, cfg, out_dir / f"{post['keyword'].lower()}.pdf")
    story = render_story(post, channel_dir, cfg, out_dir) if cfg.get("story", True) else None
    if args.dry_run:
        print(f"Dry run: rendered {out_dir}, not posting.")
        return

    if target and target > datetime.now(tz):
        wait = (target - datetime.now(tz)).total_seconds()
        print(f"Waiting {wait / 60:.0f} min to publish at {slot}…")
        time.sleep(wait)
    if pdf:  # printable goes live on the Pages site before the post asks people to comment for it
        DOCS.mkdir(parents=True, exist_ok=True)
        (DOCS / pdf.name).write_bytes(pdf.read_bytes())
    urls = host.upload(list(paths) + ([story] if story else []),
                       f"{channel_dir.name}/{local_date}-{slot.replace(':', '')}-{post['id']}")
    version = cfg["instagram"]["api_version"]
    media_id = instagram.find_posted(caption, version)  # an earlier run may have posted it despite an error
    if media_id:
        print(f"{post['id']} is already on Instagram (media id {media_id}); recording it instead of posting again.")
        story = None  # its Story slot has passed; don't share a stale cover
    else:
        print("Publishing carousel to Instagram…")
        try:
            media_id = instagram.publish_carousel(urls[: len(paths)], caption, version)
        except instagram.InstagramError:
            time.sleep(30)  # media_publish can fail yet still post; record it rather than post it twice
            media_id = instagram.find_posted(caption, version)
            if not media_id:
                raise
            print("  (Instagram reported an error but the post went live)")
        print(f"Published {post['id']}! media id {media_id}")
    hist["posts"].append({"id": post["id"], "date": local_date, "slot": slot, "keyword": post.get("keyword"),
                          "posted_at": datetime.now(timezone.utc).isoformat(), "media_id": media_id})
    write_printables_index(channel_dir, cfg, hist)
    warn_if_queue_low(channel_dir, cfg, hist, ready[1:], local_date)
    save_state(channel_dir, "history.json", hist)
    if story:  # the post is live and recorded; a Story failure only raises a heads-up issue
        try:
            print(f"Story published: {instagram.publish_story(urls[-1], version)}")
        except Exception as e:
            print(f"  ! Story failed: {e}")
            notify.open_issue(f"{cfg['name']}: Story for {post['id']} failed",
                              f"The carousel was posted, but sharing its cover to the Story failed:\n\n```\n{e}\n```")
    try:
        host.cleanup(channel_dir.name)
    except Exception as e:  # best-effort
        print(f"  (media cleanup skipped: {e})")


# ---------- reels ----------

def bank_file(key):
    """reels -> bank.yaml; reels_hi (the Hindi slot) -> bank_hi.yaml"""
    return "bank.yaml" if key == "reels" else f"bank_{key.split('_', 1)[1]}.yaml"


def ready_reels(channel_dir, hist, key="reels"):
    """Unposted, finished Reels in bank order. Reels live on main, so Instagram can fetch them from there."""
    posted = {r["id"] for r in hist.get(key, [])}
    bank = yaml.safe_load((channel_dir / "reels" / bank_file(key)).read_text(encoding="utf-8"))
    return [r for r in bank if r["id"] not in posted and not r.get("hold")
            and (channel_dir / "reels" / r["folder"] / "reel.mp4").exists()]


def reel_url(channel_dir, entry):
    return (f"https://raw.githubusercontent.com/{os.environ['GITHUB_REPOSITORY']}/main/"
            f"channels/{channel_dir.name}/reels/{entry['folder']}/reel.mp4")


def warn_if_reels_low(channel_dir, cfg, hist, ready, local_date, key="reels"):
    flag = "low_reels_warned" if key == "reels" else f"low_{key}_warned"
    if len(ready) >= cfg[key].get("low_bank_days", 3) or hist.get(flag) == local_date:
        return
    print(f"  ! only {len(ready)} ready Reels left")
    notify.open_issue(f"{cfg['name']}: only {len(ready)} ready Reels left in {bank_file(key)}",
                      f"{len(ready)} Reels remain in `channels/{channel_dir.name}/reels/{bank_file(key)}`, one a day. "
                      "When the bank empties, Reels pause and carousels carry on.")
    hist[flag] = local_date


def publish_next_reel(channel_dir, cfg, args):
    tz = ZoneInfo(cfg.get("timezone", "UTC"))
    now = datetime.now(tz)
    local_date = now.strftime("%Y-%m-%d")
    key = f"reels_{args.lang}" if args.lang else "reels"  # each language slot has its own bank, time and history
    rc = cfg[key]
    version = cfg["instagram"]["api_version"]
    hist = load_state(channel_dir, "history.json", {"posts": []})
    ready = ready_reels(channel_dir, hist, key)
    if args.dry_run:
        print(f"{len(ready)} Reels ready. Checking them with Instagram, posting nothing.")
        for entry in ready:
            url = reel_url(channel_dir, entry)
            host._wait_public(url)
            instagram.check_video(url, "REELS", version)
            if rc.get("story", True):
                instagram.check_video(url, "STORIES", version)
            print(f"  {entry['id']} OK\n{build_caption({**entry, 'printable': True}, cfg)}\n")
        return
    today = [r for r in hist.get(key, []) if r["date"] == local_date]
    if today:  # the 11:00 IST check re-runs this job: finish a missing Story, else nothing to do
        done = today[-1]
        if rc.get("story", True) and not done.get("story_id"):
            bank = yaml.safe_load((channel_dir / "reels" / bank_file(key)).read_text(encoding="utf-8"))
            entry = next((r for r in bank if r["id"] == done["id"]), None)
            if entry:
                print(f"Reel {done['id']} is posted but its Story is missing; sharing it now.")
                share_reel_story(channel_dir, cfg, hist, done, reel_url(channel_dir, entry), version)
                return
        print(f"Already posted a Reel{' and its Story' if done.get('story_id') else ''} on {local_date}; nothing to do.")
        return
    if (os.environ.get("GITHUB_EVENT_NAME") == "schedule" and now.strftime("%H:%M") < rc["publish_time"]
            and not current_slot(cfg, now, [rc["publish_time"]])[0]):
        # GitHub's cron sometimes starts hours early (pp03 went out at 06:53 on 3 Dec). Skip; the 08:35 PC
        # trigger or the 10:00 check posts it on time.
        print(f"Scheduled run at {now:%H:%M} is too early for the {rc['publish_time']} slot; skipping.")
        return
    if local_date in [str(d) for d in rc.get("skip_dates", [])]:  # days the owner posts by hand
        print(f"{local_date} is in reels.skip_dates (posting by hand); nothing to do.")
        return
    if now.weekday() in rc.get("skip_weekdays", []):  # 5 = Saturday, 6 = Sunday
        print(f"{local_date} is a {now:%A}; this lane does not post on {now:%A}s (skip_weekdays). Nothing to do.")
        return
    every = rc.get("every_days", 1)  # 2 = alternate days, counted from `days_from` (a posting day)
    start = datetime.strptime(str(rc.get("days_from", local_date)), "%Y-%m-%d").date()
    if (now.date() - start).days % every:
        print(f"This channel posts every {every} days from {start}; {local_date} is an off day. Nothing to do.")
        return
    if not ready:
        print("Reel bank is empty. Skipping.")
        warn_if_reels_low(channel_dir, cfg, hist, ready, local_date, key)
        save_state(channel_dir, "history.json", hist)
        return
    entry = ready[0]
    url = reel_url(channel_dir, entry)
    host._wait_public(url)
    caption = build_caption({**entry, "printable": True}, cfg)
    print(f"Next Reel: {entry['id']} ({len(ready) - 1} more ready after it)")
    slot, target = current_slot(cfg, now, [rc["publish_time"]])
    media_id = instagram.find_posted(caption, version)  # an earlier run may have posted it despite an error
    lead = timedelta(minutes=rc.get("prepare_minutes", 0))  # upload and process this long ahead, publish on the minute
    if not media_id and target and target - lead > datetime.now(tz):
        wait = (target - lead - datetime.now(tz)).total_seconds()
        print(f"Waiting {wait / 60:.0f} min to {'prepare' if lead else 'publish'} for {slot}…")
        time.sleep(wait)
    cover = channel_dir / "reels" / entry["folder"] / "cover.jpg"
    cover_url = url.replace("reel.mp4", "cover.jpg") if cover.exists() else None
    story = rc.get("story", True)
    if media_id:
        print(f"{entry['id']} is already on Instagram (media id {media_id}); recording it instead of posting again.")
        story = False  # its Story slot has passed
    else:
        try:
            media_id = instagram.publish_reel(url, caption, version, share_to_feed=rc.get("share_to_feed", True),
                                              thumb_ms=rc.get("cover_ms", 1000), cover_url=cover_url,
                                              at=target if lead else None)
        except instagram.InstagramError:
            time.sleep(30)  # media_publish can fail yet still post; record it rather than post it twice
            media_id = instagram.find_posted(caption, version)
            if not media_id:
                raise
            print("  (Instagram reported an error but the Reel went live)")
        print(f"Published {entry['id']}! media id {media_id}")
    hist.setdefault(key, []).append({"id": entry["id"], "date": local_date, "slot": slot or "manual",
                                         "keyword": entry.get("keyword"), "media_id": media_id,
                                         "posted_at": datetime.now(timezone.utc).isoformat()})
    warn_if_reels_low(channel_dir, cfg, hist, ready[1:], local_date, key)
    save_state(channel_dir, "history.json", hist)
    if story:  # the Reel is live and recorded; a Story failure only raises a heads-up issue
        share_reel_story(channel_dir, cfg, hist, hist[key][-1], url, version)


STORY_MAX = 59.0  # Instagram refuses Story videos over 60 s (media_publish answers 'Fatal')


def story_video_url(channel_dir, rec, url):
    """The Reel itself when it fits a Story; else the first 58 s with 'Full reel on our profile' over the
    last 6 s, made with ffmpeg and uploaded to the media branch. A reel folder may hold its own story.mp4."""
    import subprocess
    import tempfile
    folder = Path(url.split(f"/channels/{channel_dir.name}/reels/")[1]).parent
    own = channel_dir / "reels" / folder / "story.mp4"
    if own.exists():
        return url.replace("reel.mp4", "story.mp4")
    src = channel_dir / "reels" / folder / "reel.mp4"
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    info = subprocess.run([ff, "-i", str(src)], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", info).groups()
    dur = int(h) * 3600 + int(m) * 60 + float(s)
    if dur <= STORY_MAX:
        return url
    cut = 58.0
    out = Path(tempfile.mkdtemp()) / f"{rec['id']}-story.mp4"
    text = (f"drawbox=x=0:y=ih*0.70:w=iw:h=ih*0.11:color=0xFBF6EE@1.0:t=fill:enable='gte(t,{cut - 6})',"
            f"drawtext=text='Full reel on our profile':fontcolor=0x5E4D40:fontsize=h*0.032:x=(w-text_w)/2:"
            f"y=h*0.755-text_h/2:enable='gte(t,{cut - 6})':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf,"
            f"fade=t=out:st={cut - 0.6}:d=0.6")
    subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(src), "-t", str(cut), "-vf", text,
                    "-af", f"afade=t=out:st={cut - 1.5}:d=1.5", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(out)], check=True)
    print(f"Reel is {dur:.0f} s (Story limit 60 s); sharing the first {cut:.0f} s as a teaser.")
    return host.upload([out], f"{channel_dir.name}/{rec['date']}-story-{rec['id']}")[0]


def share_reel_story(channel_dir, cfg, hist, rec, url, version, tries=3):
    """Share the Reel's video to the Story and record its id in history (rec['story_id']).
    media_publish sometimes answers 'Fatal' yet posts, so check the live Stories before each retry.
    If every try fails, open an issue; the 11:00 IST re-run of this job tries again."""
    since = rec.get("posted_at") or datetime.now(timezone.utc).isoformat()
    try:
        url = story_video_url(channel_dir, rec, url)
    except Exception as e:  # noqa: BLE001
        print(f"  ! could not make the Story cut: {e}")
    for k in range(tries):
        try:
            rec["story_id"] = instagram.publish_story(url, version)
            break
        except Exception as e:  # noqa: BLE001
            print(f"  ! Story try {k + 1} failed: {e}")
            time.sleep(45)
            try:
                live = instagram.find_story(version, since, "VIDEO")
            except Exception as e2:  # noqa: BLE001
                print(f"  ! could not list Stories: {e2}")
                live = None
            if live:
                rec["story_id"] = live
                print("  (Instagram reported an error but the Story went live)")
                break
            err = e
    if rec.get("story_id"):
        print(f"Story published: {rec['story_id']}")
        save_state(channel_dir, "history.json", hist)
    else:
        notify.open_issue(f"{cfg['name']}: Story for {rec['id']} failed",
                          f"The Reel was posted, but sharing it to the Story failed {tries} times "
                          f"(the 11:00 IST check will try again):\n\n```\n{err}\n```")


# ---------- comment bot ----------

def asks_for(text, kw):
    """A short comment containing the keyword ('CALM', 'calm please 🙏'), not a long one that happens to use the word."""
    words = re.findall(r"[a-z0-9]+", text.lower())
    return kw.lower() in words and len(words) <= 4


def reply_to_comments(channel_dir, cfg, args, days=14):
    """Reply publicly to comments that contain the post's keyword, pointing to the link in bio (the printable,
    or whatever `keyword_replies` in the channel config says for that keyword)."""
    hist = load_state(channel_dir, "history.json", {"posts": []})
    done = load_state(channel_dir, "replied.json", {"ids": []})
    done_ids = set(done["ids"])
    me = cfg["handle"].lstrip("@").lower()
    version = cfg["instagram"]["api_version"]
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    sent = 0
    for entry in hist["posts"] + [r for k, v in hist.items() if k.startswith("reels") and isinstance(v, list) for r in v]:
        kw = entry.get("keyword")
        if not kw or datetime.fromisoformat(entry["posted_at"]) < cutoff:
            continue
        for c in instagram.comments(entry["media_id"], version):
            if c["id"] in done_ids or (c.get("username") or "").lower() == me or not asks_for(c.get("text", ""), kw):
                continue
            replies = cfg.get("keyword_replies", {}).get(kw.upper(), REPLIES)  # e.g. BOOK -> the free book
            message = random.Random(c["id"]).choice(replies).format(kw=kw)
            if args.dry_run:
                print(f"  would reply to @{c.get('username')} on {entry['id']}: {message}")
            else:
                instagram.reply_to_comment(c["id"], message, version)
                print(f"  replied to @{c.get('username')} on {entry['id']}")
                time.sleep(2)
            done_ids.add(c["id"])
            done["ids"].append(c["id"])
            sent += 1
            if sent >= MAX_REPLIES_PER_RUN:  # stay well clear of spam limits; the rest wait for the next run
                break
        if sent >= MAX_REPLIES_PER_RUN:
            break
    if not args.dry_run:
        done["ids"] = done["ids"][-3000:]
        save_state(channel_dir, "replied.json", done)
    print(f"Comment replies this run: {sent}")


# ---------- main ----------

def print_status(channel_dir):
    hist = load_state(channel_dir, "history.json", {"posts": []})
    posted = {p["id"] for p in hist["posts"]}
    ready = 0
    for pid in all_post_ids(channel_dir):
        post = load_post(channel_dir, pid)
        missing = missing_images(channel_dir, post)
        state = "posted" if pid in posted else "READY" if not missing else f"needs slides {missing}"
        ready += state == "READY"
        print(f"  {pid}  {state:<28} {post['slides'][0]['title'].replace('*', '')}")
    print(f"{ready} ready, {len(posted)} posted")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel", required=True)
    ap.add_argument("--render", metavar="POST_ID", help="render one post for review (slides, caption, printable)")
    ap.add_argument("--publish", action="store_true", help="post the next ready post")
    ap.add_argument("--comments", action="store_true", help="reply to keyword comments")
    ap.add_argument("--reel", action="store_true", help="post the next Reel and its Story")
    ap.add_argument("--lang", help="with --reel: post from that language's slot (config reels_<lang>, reels/bank_<lang>.yaml)")
    ap.add_argument("--status", action="store_true")
    ap.add_argument("--whoami", action="store_true", help="check this channel's Instagram token")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")  # Windows consoles default to cp1252

    load_dotenv(ROOT / ".env")
    for name in ("IG_ACCESS_TOKEN", "IG_USER_ID", "IG_GRAPH_BASE"):  # local .env: IG_ACCESS_TOKEN_PARENTING etc. win for this channel
        if os.environ.get(f"{name}_{args.channel.upper()}"):
            os.environ[name] = os.environ[f"{name}_{args.channel.upper()}"]
    channel_dir = ROOT / "channels" / args.channel
    cfg = yaml.safe_load((channel_dir / "config.yaml").read_text(encoding="utf-8"))

    if args.render:
        post = load_post(channel_dir, args.render)
        out_dir = ROOT / "output" / args.channel / args.render
        render_post(post, channel_dir, cfg, out_dir)
        if post.get("printable") and post.get("keyword"):
            render_printable(post, channel_dir, cfg, out_dir / f"{post['keyword'].lower()}.pdf")
        if cfg.get("story", True):
            render_story(post, channel_dir, cfg, out_dir)
        print(f"Done: {out_dir}")
    elif args.publish:
        publish_next(channel_dir, cfg, args)
    elif args.reel:
        publish_next_reel(channel_dir, cfg, args)
    elif args.comments:
        reply_to_comments(channel_dir, cfg, args)
    elif args.whoami:
        name, uid, kind = instagram.whoami(cfg["instagram"]["api_version"])
        print(f"username: {name}\nIG_USER_ID: {uid}\naccount type: {kind}")
    else:
        print_status(channel_dir)


if __name__ == "__main__":
    main()
