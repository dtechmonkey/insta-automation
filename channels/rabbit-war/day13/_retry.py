"""Day 13 retry plan agreed with the analysis session (14 Dec): tries at 15:00 and 18:30 (publish at 19:30), last try at 21:00
(publish straight away). Before each try: comments re-read (stop on any CHUP RAHO), duplicate check, no extra containers.
Run from the repo root, detached. Log: channels/rabbit-war/day13/_retry.log"""
import os, sys, time, json, pathlib, subprocess
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
load_dotenv(); sys.path.insert(0, '.')
os.environ["IG_ACCESS_TOKEN"] = os.environ["IG_ACCESS_TOKEN_AKHIRI"]; os.environ["IG_USER_ID"] = os.environ["IG_USER_ID_AKHIRI"]
from engine import instagram
D = pathlib.Path('channels/rabbit-war/day13'); V = "v23.0"; IST = timezone(timedelta(hours=5, minutes=30))
LOG = open(D / '_retry.log', 'a', encoding='utf-8')
def log(*a): print(datetime.now(IST).strftime('%H:%M:%S'), *a, file=LOG, flush=True)
def comments():
    out, after = [], None
    while True:
        kw = dict(fields="username,text,timestamp", limit=50)
        if after: kw['after'] = after
        r = instagram._call("GET", "18083155700729725/comments", V, **kw); out += r.get('data', [])
        after = r.get('paging', {}).get('cursors', {}).get('after')
        if not r.get('paging', {}).get('next'): return out
SLOTS = [((15, 0), ['--at', '19:30']), ((18, 30), ['--at', '19:30']), ((21, 0), [])]
cap = (D / 'caption.txt').read_text(encoding='utf-8').strip()
log('retry plan armed', [f'{h:02d}:{m:02d}' for (h, m), _ in SLOTS])
for (h, m), extra in SLOTS:
    at = datetime.now(IST).replace(hour=h, minute=m, second=0, microsecond=0)
    if at < datetime.now(IST) - timedelta(minutes=5): log('slot passed', h, m); continue
    while datetime.now(IST) < at: time.sleep(20)
    if (D / 'posted.json').exists(): log('already posted, stop'); break
    if (D / 'container.json').exists(): log('a container already exists, stop (no second container)'); break
    try:
        cs = comments(); chup = [c for c in cs if 'chup' in c.get('text', '').lower()]
        log('comments', len(cs), [(c['username'], c['text']) for c in cs])
        if chup or len(cs) != 2: log('STOP: vote count changed, tell the analysis session'); (D / '_retry_STOP_votes').write_text('changed'); break
        mid = instagram.find_posted(cap, V); log('duplicate check', mid)
        if mid: log('already live, stop'); break
    except Exception as e: log('pre-check failed', repr(e)); continue
    log('try', f'{h:02d}:{m:02d}', extra)
    r = subprocess.run([sys.executable, '-X', 'utf8', str(D / 'post.py'), *extra], capture_output=True, text=True, encoding='utf-8')
    log('post.py exit', r.returncode, r.stdout.strip().replace('\n', ' | '), r.stderr.strip().splitlines()[-1:] if r.stderr else '')
    if (D / 'posted.json').exists(): log('POSTED', (D / 'posted.json').read_text()); break
    if (D / 'container.json').exists(): log('container made but not published: stop (no second container)'); break
else: log('all tries failed: Day 13 goes on 15 Dec morning')
log('done')
