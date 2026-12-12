"""The TENT printable for r048 "Tent ya Phone?" (the comment bot DMs docs/printables/tent.pdf).
Run from the repo root: python channels/parenting/reels/r048-phone-ya-plate/printable_tent.py"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT))
import yaml  # noqa: E402
import run_posts  # noqa: E402

D = Path(__file__).parent
CH = ROOT / "channels" / "parenting"

P = {
    "title": "Tent ya Phone? 5 Table Games for Restaurant Waits",
    "subtitle": "Screen-free, ready in 30 seconds, made from what is already on the table · Ages 2–4",
    "intro": ("Food takes 20 minutes, a toddler's patience takes 2. These five games need nothing from your bag. "
              "Sit close, play together, and keep it light. The phone is fine sometimes, no guilt; "
              "just don't let it be the first answer every time."),
    "sections": [
        {"heading": "1. Napkin tent: \"Ismein kaun rahega?\"",
         "items": ["Stand two forks with their front teeth locked together, like the letter A",
                   "Drape a paper napkin over them, all the way down on both sides",
                   "Fold back the front corners: now there is a door",
                   "Send the sugar packets to live inside, then let your child move them in and out",
                   "Safety: keep the forks under the napkin and the game in front of you"]},
        {"heading": "2. Sugar-packet sorting",
         "items": ["Tip out the packets: white sugar, brown sugar, salt, sweetener",
                   "\"Sab white wale ek taraf, brown wale doosri taraf\"",
                   "Then count them together, or line them up longest to shortest",
                   "Two-year-olds sort by colour; three- and four-year-olds can make a pattern: white, brown, white…"]},
        {"heading": "3. Kahan gaya? (the cup game)",
         "items": ["Use two steel tumblers or paper cups, never glass",
                   "Hide a bottle cap or a sugar packet under one, slowly swap the cups, ask \"Kahan gaya?\"",
                   "Let your child hide it and you guess; getting it wrong on purpose is the best part",
                   "Start with two cups, try three when they are ready"]},
        {"heading": "4. Mujhe kuch laal dikh raha hai (I spy)",
         "items": ["\"Mujhe kuch laal dikh raha hai… kya hai?\" Look around the room together",
                   "Under-threes: point and name (\"Laal! Tamatar!\"); older children can guess from the colour",
                   "Swap turns so your child gives the clue",
                   "Try shapes too: \"Kuch gol dikh raha hai\""]},
        {"heading": "5. Meri taal copy karo (clap copy)",
         "items": ["Tap a soft pattern on the table with your fingertips: tap, tap… tap",
                   "Your child copies it; then they make one and you copy",
                   "Keep it quiet, so the next table can enjoy their dinner too",
                   "End with \"sabse dheere\", the slowest, quietest tap, to bring the energy down when the food arrives"]},
        {"heading": "Making the wait easier",
         "items": ["Order your child's food first, and ask for a plain roti or a few fries early",
                   "Pick a table by the wall or window: more to look at, less to run into",
                   "If a meltdown comes, step outside for two minutes together; a reset is not a failure",
                   "Bring your child into the meal: let them hold the menu, wipe the table, hand out the spoons"]},
    ],
    "sources": [
        {"label": "American Academy of Pediatrics, Media and Young Minds (2016): for ages 2–5, about 1 hour a day of "
                  "high-quality screen time, watched together",
         "url": "https://doi.org/10.1542/peds.2016-2591"},
    ],
}

cfg = yaml.safe_load((CH / "config.yaml").read_text(encoding="utf8"))
# banner: the napkin tent from the reel, trimmed so the image generator's corner mark stays out
src = Image.open(D / "v4" / "stills" / "g5.jpg").convert("RGB")
w, h = src.size
art = D / "v4" / "stills" / "_printable_banner.jpg"
src.crop((0, 0, int(w * 0.94), int(h * 0.9))).save(art, quality=92)
run_posts.find_image = lambda *a, **k: art
out = ROOT / "docs" / "printables" / "tent.pdf"
run_posts.render_printable({"id": "r048", "printable": P, "keyword": "TENT"}, CH, cfg, out)
print("wrote", out)
