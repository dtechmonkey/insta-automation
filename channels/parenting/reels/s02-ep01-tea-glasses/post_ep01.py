"""One-off: post s02 EP 01 "Ghar mein sab theek hai?" Part 1/3 (The Tea Glasses) as a Let Me Try Reel at
18:00 IST on Sat 12 Dec 2026 (the user, 12 Dec), then share a 58 s teaser to the Story and record it in
channels/parenting/history.json under "reels_serial".

Why not run_posts.py: today's reels_special slot was used by r048 at 10:45, the daily lanes skip Saturdays, and
build_caption would add a "free printable" line, which this serial does not have.

Run detached from a clean worktree of origin/main (the .env is read from the main checkout):
    python channels/parenting/reels/s02-ep01-tea-glasses/post_ep01.py [--now]
"""
import json
import os
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from dotenv import load_dotenv

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT))
from engine import instagram  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
load_dotenv(Path("C:/Claude/insta-automation/.env"))
for name in ("IG_ACCESS_TOKEN", "IG_USER_ID", "IG_GRAPH_BASE"):
    if os.environ.get(f"{name}_PARENTING"):
        os.environ[name] = os.environ[f"{name}_PARENTING"]

VERSION = "v23.0"
IST = ZoneInfo("Asia/Kolkata")
AT = datetime(2026, 12, 12, 18, 0, tzinfo=IST)
BASE = "https://raw.githubusercontent.com/dtechmonkey/insta-automation/main/channels/parenting/reels/s02-ep01-tea-glasses"
CAPTION = """Ghar mein sab theek hai? 🫖 | Part 1/3

Papa doodh lana bhool gaye. Mumma ne subah hi yaad dilaya tha. Baat chhoti si thi...
phir chai ke glass mein ek chit mili. 📝

Chit mein kya tha? Aapko kya lagta hai? Comment mein batao 👇
Part 2 jald.

Kahani kaalpanik hai, video AI se bana hai.

#GharMeinSabTheekHai #LetMeTry #ParentingReels #IndianParents #HindiStory #FamilyStory #GentleParenting #MomLife #ParentingTips"""
LOG = HERE / "post_log.txt"


def log(msg):
    line = f"{datetime.now(IST):%Y-%m-%d %H:%M:%S} {msg}"
    print(line)
    with LOG.open("a", encoding="utf-8") as f:
        f.write(line + "\n")


def record(rec):
    """append the record to history.json on main (fresh clone of the file, retry on a race)"""
    for k in range(4):
        try:
            subprocess.run(["git", "-C", str(ROOT), "fetch", "-q", "origin", "main"], check=True)
            subprocess.run(["git", "-C", str(ROOT), "checkout", "-q", "--detach", "origin/main"], check=True)
            hp = ROOT / "channels" / "parenting" / "history.json"
            hist = json.loads(hp.read_text(encoding="utf-8"))
            if any(r.get("media_id") == rec["media_id"] for r in hist.get("reels_serial", [])):
                return
            hist.setdefault("reels_serial", []).append(rec)
            hp.write_text(json.dumps(hist, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            subprocess.run(["git", "-C", str(ROOT), "add", "--sparse", "channels/parenting/history.json"], check=True)
            subprocess.run(["git", "-C", str(ROOT), "commit", "-q", "-m",
                            f"post: s02 EP01 Ghar mein sab theek hai? Part 1/3 (media {rec['media_id']})"], check=True)
            subprocess.run(["git", "-C", str(ROOT), "push", "-q", "origin", "HEAD:main"], check=True)
            log("history.json updated on main")
            return
        except subprocess.CalledProcessError as e:
            log(f"history commit try {k + 1} failed: {e}")
            time.sleep(20)
    log("! could not record history.json; add it by hand: " + json.dumps(rec))


def main():
    now_mode = "--now" in sys.argv
    media_id = instagram.find_posted(CAPTION, VERSION)
    if media_id:
        log(f"already on Instagram (media {media_id}); not posting again")
    else:
        prep = AT.timestamp() - 8 * 60 - time.time()      # upload + process from 17:52, publish on the minute
        if prep > 0 and not now_mode:
            log(f"waiting {prep / 60:.0f} min to start uploading")
            time.sleep(prep)
        log("uploading reel")
        try:
            media_id = instagram.publish_reel(f"{BASE}/reel.mp4", CAPTION, VERSION, share_to_feed=True,
                                              cover_url=f"{BASE}/cover.jpg", at=None if now_mode else AT)
        except instagram.InstagramError as e:
            log(f"publish error: {e}; checking whether it went live anyway")
            time.sleep(30)
            media_id = instagram.find_posted(CAPTION, VERSION)
            if not media_id:
                raise
        log(f"PUBLISHED reel media {media_id}")
    posted_at = datetime.now(timezone.utc).isoformat()
    story_id = None
    for k in range(3):
        try:
            story_id = instagram.publish_story(f"{BASE}/story.mp4", VERSION)
            break
        except Exception as e:  # noqa: BLE001
            log(f"story try {k + 1} failed: {e}")
            time.sleep(45)
            try:
                story_id = instagram.find_story(VERSION, posted_at, "VIDEO")
            except Exception:  # noqa: BLE001
                story_id = None
            if story_id:
                break
    log(f"story {story_id or 'FAILED'}")
    record({"id": "s02e01", "date": "2026-12-12", "slot": "18:00", "keyword": None, "media_id": media_id,
            "posted_at": posted_at, **({"story_id": story_id} if story_id else {})})
    log("done")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001
        log(f"! FAILED: {type(e).__name__}: {e}")
        raise
