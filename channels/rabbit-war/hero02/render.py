"""python render.py <page.html> --stills t,t,...  |  --dur S [--from S] [--out name.mp4]   (30 fps, 1080x1920)"""
import sys, threading, functools, tempfile, subprocess, pathlib, http.server, argparse, time
import imageio_ffmpeg
from playwright.sync_api import sync_playwright
D = pathlib.Path(__file__).parent; ROOT = D.parent
ap = argparse.ArgumentParser(); ap.add_argument('page'); ap.add_argument('--stills'); ap.add_argument('--dur', type=float)
ap.add_argument('--from', dest='t0', type=float, default=0); ap.add_argument('--out'); ap.add_argument('--fps', type=int, default=30)
a = ap.parse_args()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
h = functools.partial(Q, directory=str(ROOT))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{srv.server_address[1]}/hero02/{a.page}"
name = pathlib.Path(a.page.split('?')[0]).stem
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}); pg.set_default_timeout(600000); errs = []
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text)); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_function('window.ready === true', timeout=1500000)
    if errs: print('ERRORS:', errs)
    if a.stills:
        (D / '_check').mkdir(exist_ok=True)
        for t in a.stills.split(','):
            st = time.time(); pg.evaluate(f'setT({t})'); pg.screenshot(path=str(D / '_check' / f'{name}_{float(t):05.2f}.png'))
            print('still', t, round(time.time() - st, 1), 's', flush=True)
        print('stills ok', errs[:3])
    else:
        tmp = pathlib.Path(tempfile.mkdtemp()); n = int(round(a.dur * a.fps)); st = time.time()
        for i in range(n):
            pg.evaluate(f'setT({a.t0 + i / a.fps})'); pg.screenshot(path=str(tmp / f'f{i:05d}.jpg'), type='jpeg', quality=93)
            if i % 30 == 0: print(i, '/', n, round(time.time() - st), 's', flush=True)
        out = a.out or f'{name}.mp4'
        vf = ['-vf', 'tmix=frames=2,fps=30'] if a.fps == 60 else []      # 60 -> 30 fps frame blend = natural motion blur
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-framerate', str(a.fps), '-i', str(tmp / 'f%05d.jpg'), *vf,
                        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-r', '30', str(D / out)], check=True)
        print('ok', n, 'frames', round(time.time() - st), 's', errs[:3])
    b.close()
