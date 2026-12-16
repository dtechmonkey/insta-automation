"""Day 15 voices. Plain text only (3.x TTS reads style directions aloud). Each speaker's lines go in ONE request
(voice can't drift) and are cut apart at the longest pauses. python tts.py [N|B|K ...] [--take t1]
-> audio/<group>_<take>.wav and audio/<id>_<take>.wav"""
import json, base64, sys, wave, urllib.request, pathlib, time
import numpy as np
D = pathlib.Path(__file__).parent; (D / 'audio').mkdir(exist_ok=True)
KEY = [l.split('=', 1)[1].strip() for l in open(D.parents[2] / '.env') if l.startswith('GEMINI_API_KEY=')][0]
CAST = {'N': (['gemini-3.1-flash-tts-preview'], 'Charon'),
        'B': (['gemini-3.1-flash-tts-preview'], 'Puck'),
        'M': (['gemini-3.1-flash-tts-preview'], 'Algenib')}
LINES = {   # Day 15 "BILLA ANDAR" (16 Dec). Plain text only.
    'N': [('N1', "वोट बिल्ला के नाम... पहले बिल्ला!"),
          ('N2', "एक साथी ने कहा... आधे सैनिक, गद्दार के पीछे!"),
          ('N3', "और चारों कमांडर... सीधे बिल्ला पर!"),
          ('N4a', "ढाल टूट गई!"), ('N4b', "टक्कर बेअसर!"), ('N4c', "मुक्का ख़ाली!"), ('N4d', "जाल फट गया!"),
          ('N5', "अब बचा सिर्फ़ बंटी... और ऊपर, बिल्ला का पंजा।"),
          ('N6', "नक़ाब हटा... ये तो अपने मुंशी जी हैं!"),
          ('N7', "कल फ़िनाले। आख़िरी वार... तुम चुनो!")],
    'B': [('B0', "बिल्ला अंदर आ गया! सब पीछे हटो!")],
    'M': [('M1', "रुको!"), ('M2', "इसे... मैंने पाला था।")],
}
args = [a for a in sys.argv[1:] if not a.startswith('--')]; take = sys.argv[sys.argv.index('--take') + 1] if '--take' in sys.argv else 't1'
args = [a for a in args if a != take] or list(LINES)
def tts(models, voice, text):
    body = {"contents": [{"parts": [{"text": text}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    for m in models:
        for k in range(int(__import__('os').environ.get('TTS_TRIES', 1))):
            try:
                req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
                r = json.load(urllib.request.urlopen(req, timeout=300)); print('  model', m)
                return np.frombuffer(base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data']), np.int16).astype(np.float32) / 32768
            except Exception as e: print('  retry', m, e, flush=True); time.sleep(5)
    raise SystemExit('TTS failed')
def save(f, x, sr=24000):
    with wave.open(str(f), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
for g in args:
    models, voice = CAST[g]; models = [__import__('os').environ['TTS_MODEL']] if __import__('os').environ.get('TTS_MODEL') else models; ids = [i for i, _ in LINES[g]]
    out = D / f'audio/{g}_{take}.wav'
    if out.exists():
        with wave.open(str(out)) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    else: x = tts(models, voice, '\n\n'.join(t for _, t in LINES[g])); save(out, x)
    hop = 480; e = np.array([np.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x) - hop, hop)]); th = e.max() * .04
    v = np.where(e >= th)[0]; a0, a1 = v[0], v[-1] + 1
    runs, s = [], None
    for i, q in enumerate(e < th):
        if q and s is None: s = i
        if not q and s is not None: runs.append((i - s, s, i)); s = None
    cuts = sorted(sorted([r for r in runs if r[1] > a0 and r[2] < a1], reverse=True)[:len(ids) - 1], key=lambda r: r[1])
    b = [a0] + [m for r in cuts for m in (r[1], r[2])] + [a1]
    print(g, 'total', round(len(x) / 24000, 2), 'gaps', [round(r[0] * .02, 2) for r in cuts])
    for k, i in enumerate(ids):
        seg = x[max(0, b[2 * k] - 2) * hop:(b[2 * k + 1] + 3) * hop]; save(D / f'audio/{i}_{take}.wav', seg); print(' ', i, round(len(seg) / 24000, 2), 's')
