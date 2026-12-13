"""One-off: post r054 "Nahi ya Kyun?" (split-screen stairs reel, 4-age cut, 71 s) as a Let Me Try Reel NOW
(the user, Sun 13 Dec 2026 ~18:00 IST: "Kindly post it now"), then share the 58 s Story copy and record it in
channels/parenting/history.json under "reels_special".

Why not run_posts.py: the daily lanes skip weekends and r054 is not in a bank; there is no printable keyword.

Run detached from a clean worktree of origin/main (the .env is read from the main checkout):
    python channels/parenting/reels/r054-nahi-ya-kyun/post_r054.py --now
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
AT = datetime(2026, 12, 13, 18, 15, tzinfo=IST)
BASE = "https://raw.githubusercontent.com/dtechmonkey/insta-automation/main/channels/parenting/reels/r054-nahi-ya-kyun"
CAPTION = """"Nahi" ya "Kyun"? Ek hi sawaal, do Papa, do jawaab. 🪜

6 saal: "Bas ek aur cartoon!"
10 saal: "Bas ek level aur!"
15 saal: "Sab ja rahe hain!"

Ek Papa ne har baar sirf NAHI bola. Doosre ne NAHI ke saath KYUN bhi samjhaya.
18 ke baad dono Papa ruk gaye... aur tab pata chala ki kisne bachche ko khud rukna sikhaya.

'Nahi' tab tak kaam karta hai, jab tak aap paas ho. 'Kyun' umr bhar saath chalta hai.

Agli baar "nahi" bolo, toh saath mein ek line ka "kyun" bhi do:
1️⃣ Rule wahi rakho, bas wajah batao.
2️⃣ Wajah chhoti aur seedhi: "zyada screen se neend bhaag jaati hai."
3️⃣ Awaaz shaant rakho, gussa nahi.

👇 Aap ghar mein zyada kya bolte ho: NAHI ya KYUN?
📩 Us Papa ko bhejo jo har "nahi" ke saath "kyun" bhi samjhate hain.
📖 Free Montessori e-book: bio ke link se letmetry.co.in

Kahani kaalpanik hai, video AI se bana hai.

#LetMeTry #GentleParenting #ParentingTips #IndianParents #HindiParenting #ScreenTime #ParentingReels #DadLife"""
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
            if any(r.get("media_id") == rec["media_id"] for r in hist.get("reels_special", [])):
                return
            hist.setdefault("reels_special", []).append(rec)
            hp.write_text(json.dumps(hist, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            subprocess.run(["git", "-C", str(ROOT), "add", "--sparse", "channels/parenting/history.json"], check=True)
            subprocess.run(["git", "-C", str(ROOT), "commit", "-q", "-m",
                            f"post: r054 Nahi ya Kyun? (media {rec['media_id']})"], check=True)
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
    record({"id": "r054", "date": "2026-12-13", "slot": "now", "keyword": None, "media_id": media_id,
            "posted_at": posted_at, **({"story_id": story_id} if story_id else {})})
    log("done")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001
        log(f"! FAILED: {type(e).__name__}: {e}")
        raise
