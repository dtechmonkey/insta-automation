import sys, threading, functools, http.server, pathlib
from playwright.sync_api import sync_playwright
D = pathlib.Path(__file__).parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(D.parent))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader']); pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    pg.on('pageerror', lambda e: print('ERR', e)); pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/hero02/reel.html"); pg.wait_for_function('window.ready === true', timeout=600000)
    pg.evaluate(f'setT({sys.argv[1]})'); print(pg.evaluate(sys.argv[2]))
