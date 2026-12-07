"""Let Me Try reel insights -> reel_insights.csv (run by .github/workflows/parenting-insights.yml).
Needs IG_ACCESS_TOKEN (system-user EAA token) and IG_USER_ID. Prints no token."""
import csv, json, os, urllib.error, urllib.parse, urllib.request

T = os.environ["IG_ACCESS_TOKEN"].strip()
U = os.environ["IG_USER_ID"].strip()
BASE = "https://graph.facebook.com/v23.0/"
METRICS = ["views", "reach", "likes", "comments", "shares", "saved", "total_interactions",
           "ig_reels_avg_watch_time", "ig_reels_video_view_total_time", "follows", "profile_visits"]


def get(path, **p):
    url = path if path.startswith("http") else BASE + path + "?" + urllib.parse.urlencode({**p, "access_token": T})
    try:
        return json.load(urllib.request.urlopen(url, timeout=60))
    except urllib.error.HTTPError as e:
        return {"error": json.load(e).get("error", {}).get("message")}


media, page = [], get(f"{U}/media", fields="id,caption,media_product_type,timestamp,permalink", limit=100)
while True:
    media += page.get("data", [])
    nxt = page.get("paging", {}).get("next")
    if not nxt:
        break
    page = get(nxt)

rows = []
for m in media:
    if m.get("media_product_type") != "REELS":
        continue
    row = {"date": m["timestamp"][:10], "permalink": m["permalink"],
           "caption": (m.get("caption") or "").split("\n")[0][:70]}
    ok = [x for x in METRICS]
    r = get(f"{m['id']}/insights", metric=",".join(ok))
    if "error" in r:  # some metrics are not offered for every reel: ask one by one
        r = {"data": []}
        for x in ok:
            one = get(f"{m['id']}/insights", metric=x)
            r["data"] += one.get("data", [])
    for d in r.get("data", []):
        row[d["name"]] = d["values"][0]["value"]
    rows.append(row)

cols = ["date", "views", "reach", "likes", "comments", "shares", "saved", "total_interactions",
        "ig_reels_avg_watch_time", "ig_reels_video_view_total_time", "follows", "profile_visits", "permalink", "caption"]
with open("reel_insights.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
    w.writeheader()
    w.writerows(rows)
print(f"{len(rows)} reels written to reel_insights.csv")
