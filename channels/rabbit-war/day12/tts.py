"""Day 12 voices. Plain text only (3.x TTS reads style directions aloud). Each speaker's lines go in ONE request
(voice can't drift) and are cut apart at the longest pauses. python tts.py [N|B|K ...] [--take t1]
-> audio/<group>_<take>.wav and audio/<id>_<take>.wav"""
import json, base64, sys, wave, urllib.request, pathlib, time
import numpy as np
D = pathlib.Path(__file__).parent; (D / 'audio').mkdir(exist_ok=True)
KEY = [l.split('=', 1)[1].strip() for l in open(D.parents[2] / '.env') if l.startswith('GEMINI_API_KEY=')][0]
CAST = {'N': (['gemini-3.1-flash-tts-preview'], 'Charon'),
        'B': (['gemini-3.8-flash-lite-tts', 'gemini-2.5-flash-preview-tts', 'gemini-3.1-flash-tts-preview'], 'Puck'),
        'R': (['gemini-3.1-flash-tts-preview'], 'Charon'),
        'K': (['gemini-3.8-flash-lite-tts', 'gemini-2.5-flash-preview-tts', 'gemini-3.1-flash-tts-preview'], 'Fenrir')}      # Captain Kaanta: quick, sly
LINES = {   # Day 12 "PEECHHA" (13 Dec). Plain text only.
    'N': [('N1', "कल एक भी वोट नहीं आया... तो फ़ैसला बंटी ने लिया। जाने दो।"),
          ('N2', "चार मेक कमांडर... चुपचाप उसके पीछे।"),
          ('N3', "वो सीधा जंगल गया... और नक्शा दिया... काँटा को।"),
          ('N4', "काँटा ने अपनी मोहर देखी... और हँसा।"),
          ('N5', "पर जाते जाते... उससे कुछ गिरा।")],
    'B': [('B0', "जाने दो... पर पीछा करो!"),
          ('B1', "कोर ऑन! हेलमेट लॉक! जेट्स... उड़ो!"),
          ('B2', "ये बैज... हमारी फ़ौज का है!")],
    'R': [('R1', "एक वोट आया, पकड़ो! पर बंटी पहले ही बोल चुका था, जाने दो।")],
    'K': [('K1', "पंद्रह दिसंबर... दरवाज़ा अंदर से खुलेगा।"),
          ('K2', "हा हा हा हा हा!")],
}
args = [a for a in sys.argv[1:] if not a.startswith('--')]; take = sys.argv[sys.argv.index('--take') + 1] if '--take' in sys.argv else 't1'
args = [a for a in args if a != take] or list(LINES)
def tts(models, voice, text):
    body = {"contents": [{"parts": [{"text": text}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    for m in models:
        for k in range(int(__import__('os').environ.get('TTS_TRIES', 8))):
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
