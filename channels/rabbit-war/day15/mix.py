"""Day 15 BILLA ANDAR sound: voices (edge-tts backup; Gemini gave 429, audio/*_t1.wav) + cinematic SFX from trailer/sfx_wav + our own synth bed.
No third-party music. python mix.py -> _mix.wav (-14 LUFS). Times match C:/Claude/stickman/films/akhiri15/film.js."""
import numpy as np, soundfile as sf, pathlib, subprocess, re, json, imageio_ffmpeg
from scipy.signal import butter, sosfilt
D = pathlib.Path(__file__).parent; SR = 48000; DUR = 36.5; N = int(DUR * SR); FF = imageio_ffmpeg.get_ffmpeg_exe()
FX = D.parent / 'trailer' / 'sfx_wav'; rng = np.random.default_rng(12)
lp = lambda x, f: sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x, axis=0)
hp = lambda x, f: sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x, axis=0)
st = lambda x: np.stack([x, x], 1) if x.ndim == 1 else x
T_ = lambda d: np.arange(int(d * SR)) / SR
def reverb(x, rt=1.6, wet=.25):
    n = int(rt * SR); tt = np.arange(n) / SR; ir = rng.standard_normal((n, 2)) * np.exp(-6.9 * tt / rt)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
    x = st(x); L = len(x) + n; out = np.zeros((L, 2))
    for c in range(2): out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:L]
    out *= wet; out[:len(x)] += x * (1 - wet * .5); return out
def fade(x, i=.01, o=.08):
    x = st(x).copy(); n = len(x); a, b = min(n, int(i * SR)), min(n, int(o * SR))
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x
def snd(n, a=0, b=None):
    x, sr = sf.read(FX / f'{n}.wav'); x = st(x)
    if sr != SR: idx = np.arange(0, len(x) - 1, sr / SR); x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
    return x[int(a * SR):(int(b * SR) if b else None)]
L_ = N + 4 * SR
vox, fx, mus = np.zeros((L_, 2)), np.zeros((L_, 2)), np.zeros((L_, 2))
def put(bus, x, at, db=0):
    i = int(at * SR); x = st(x) * 10 ** (db / 20)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(bus), i + len(x)); bus[i:j] += x[:j - i]

# ---------- voices (long pauses cut to 0.3 s so they match the captions)
V = {'B0': 0.35, 'N1': 2.9, 'N2': 5.3, 'N3': 8.8, 'N4a': 12.35, 'N4b': 14.65, 'N4c': 16.95, 'N4d': 19.9, 'N5': 21.2, 'M1': 24.75, 'N6': 26.3, 'M2': 29.4, 'N7': 32.2}
def load(k, keep=.3):
    x, sr = sf.read(D / f'audio/{k}_t1.wav'); h = sr // 50; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); q = list(e < e.max() * .06) + [False]
    out, pos, s0 = [], 0, None
    for i, v in enumerate(q):
        if v and s0 is None: s0 = i
        if not v and s0 is not None:
            if (i - s0) * .02 > keep + .05 and i < len(q) - 1:
                m = int((i - s0) * h - keep * sr) // 2; mid = (s0 + i) * h // 2; out.append(x[pos:mid - m]); pos = mid + m
            s0 = None
    x = np.concatenate(out + [x[pos:]]); idx = np.arange(0, len(x) - 1, sr / SR); x = np.interp(idx, np.arange(len(x)), x)
    return x / (np.sqrt((hp(x, 90) ** 2).mean()) + 1e-9) * .12
for k, at in V.items():
    x = load(k); print(k, round(len(x) / SR, 2), end=' '); put(vox, reverb(fade(hp(x, 90), .005, .04), 1.0 if k[0] == 'M' else .7, .14 if k[0] == 'M' else .1), at, {'B': 1, 'M': 1.5}.get(k[0], 0))
print()

# ---------- cinematic SFX on the beats (times = film.js T)
T = dict(chase=5.2, fly=8.7, jet=9.5, hold=11.6, om=12.1, dr=14.4, punch=16.38, rj=16.75, net=18.9, rip=19.7, alone=21.0, raise_=22.6, stop=24.75, off=25.95, soft=30.6, end=32.0)
boom = lambda t, db, f=1800, n='boom3', d=1.4: put(fx, lp(reverb(fade(snd(n, 0, d), .002, d * .5), 1.4, .25), f), t, db)
hit = lambda t, db, f=2600: put(fx, lp(fade(snd('punch2', 0, .4)), f), t, db)
def low(x, k): idx = np.arange(0, len(x) - 1, k); return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
roar = lambda t, db, k=.42, b=1.6, f=2600: put(fx, lp(reverb(fade(low(snd('catgrowl', 0, b), k), .05, .9), 2.2, .3), f), t, db)
def rip(t0, dur, db):
    n = int(dur * SR); x = hp(rng.standard_normal(n), 1200) * (0.4 + 0.6 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 23))) * np.linspace(.4, 1, n); put(fx, fade(lp(x, 5200), .01, .08), t0, db)
for t in [2.75, 5.1, 8.6, 11.05, 13.5, 15.8, 18.05, 20.9, 24.5]: put(fx, fade(snd('whoosh2', 0, .7)), t - .05, -12)
put(fx, fade(snd('rain', 0, 36), 1.0, 1.0), 0, -41); put(fx, fade(np.concatenate([snd('fire', 0, 12)] * 3), .5, 1.0), 0, -31)
# frame 0: the wall bursts, stones rain down, two paws land, the first roar
boom(0.0, -3, 2600); put(fx, lp(fade(snd('groundimpact', 0, 1.2), .002, .5), 2500), 0.0, -6); boom(.38, -8, 1500); boom(.5, -9, 1500)
for k, t in enumerate([.3, .42, .55, .66, .8, .95, 1.1]): put(fx, lp(fade(snd('punch', 0, .25)), 1500 - k * 110), t, -18)
roar(0.35, -9); put(fx, lp(fade(snd('crowdroar', 0, 2.6), .05, 1.2), 3000), .5, -26)
put(fx, fade(snd('punch', 0, .3)), 2.9, -11); put(fx, fade(snd('punch', 0, .3)), 3.5, -16); put(fx, fade(snd('punch', 0, .3)), 4.0, -16); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 6000), 1.0, .2), 2.95, -22)
# half of the army runs after the traitor
put(fx, fade(snd('punch', 0, .3)), 5.5, -13)
for k in range(21): put(fx, lp(fade(snd('punch', 0, .2)), 900 + 90 * (k % 3)), 5.3 + k * .165, -20)
put(fx, lp(fade(snd('crowdroar', 0, 3.2), .3, 1.0), 2600), 5.4, -26)
# four heroes jet off
put(fx, fade(snd('jet', 0, 1.8), .05, .6), 9.35, -8); put(fx, lp(fade(snd('riser', 0, 1.4), .3, .05), 4500), 9.7, -18); roar(10.15, -13, .5, 1.2)
# Om: the paw breaks the shield
put(fx, fade(snd('whoosh1', 0, .5)), 11.38, -11); put(fx, reverb(fade(snd('clang', 0, 1.0), .002, .6), 1.0, .2), T['hold'], -10); boom(T['hold'], -11, 1500); put(fx, fade(snd('robotstep', 0, .4)), T['hold'] + .3, -16); put(fx, fade(snd('shield', 0, .8), .005, .4), T['om'] - .02, -9); put(fx, reverb(fade(snd('clang', 0, 1.3), .002, .8), 1.2, .25), T['om'], -7); boom(T['om'], -5, 2200)
for k, t in enumerate([12.4, 12.62, 12.95]): put(fx, fade(snd('clang', 0, .5), .002, .3), t, -19 - k * 2)
hit(12.85, -12, 1600)
# Drushil: headbutt, a dull bonk, he slides down
put(fx, fade(snd('jet', 0, 1.0), .05, .15), 13.6, -10); hit(T['dr'], -5, 1500); put(fx, reverb(fade(snd('clang', 0, .8), .002, .5), .9, .2), T['dr'], -15); boom(T['dr'], -13, 700); hit(15.24, -11, 1400); roar(14.6, -18, .62, .9)
# r4jib: swatted out of the air
put(fx, fade(snd('jet', 0, .95), .05, .1), 15.85, -11); put(fx, fade(snd('swordslash', 0, .7), .005, .3), T['rj'] - .1, -9); hit(T['rj'], -5, 2600); boom(T['rj'], -8, 1800); hit(T['punch'], -4, 2800); boom(T['punch'], -9, 1600); roar(16.5, -13, .5, 1.1); boom(17.52, -12, 900); hit(17.52, -10, 1500)
# Abhishek: net down, net torn
put(fx, fade(snd('jet', 0, 1.2), .05, .4), 18.1, -15); put(fx, lp(fade(snd('whoosh1', 0, .5)), 2500), T['net'] - .1, -10); hit(T['net'] + .2, -10, 1300); put(fx, lp(fade(snd('riser', 0, .8), .2, .03), 4000), 18.95, -19)
rip(T['rip'] - .05, .45, -14); rip(T['rip'] + .08, .3, -18); boom(T['rip'], -8, 1600); roar(T['rip'] - .05, -7, .44, 1.6); hit(20.54, -11, 1500)
for t in [11.4, 13.85, 16.1, 18.35]: put(fx, fade(snd('punch', 0, .3)), t, -15)                      # cards land
# Bunty alone, the paw goes up, and stops
put(fx, fade(snd('swordunsheath', 0, .9), .01, .3), 21.05, -15); put(fx, fade(snd('punch', 0, .3)), 21.4, -14); roar(22.4, -14, .36, 1.7, 1600)
put(fx, lp(fade(snd('riser', 0, 1.8), .6, .03), 4500), T['stop'] - 1.8, -14); put(fx, fade(snd('whoosh1', 0, .5)), T['stop'] - .35, -9)
for k in range(4): put(fx, lp(fade(snd('punch', 0, .2)), 900), 24.05 + k * .14, -18)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.4), .002, 1.2), 2.6, .45), 900), T['stop'], -7)
rip(T['off'] - .06, .2, -22); put(fx, lp(fade(snd('whoosh1', 0, .5)), 2600), T['off'], -13); put(fx, lp(reverb(fade(snd('boom1', 0, 2.4), .002, 1.2), 2.4, .4), 1000), T['off'] + .1, -11)
put(fx, fade(snd('punch', 0, .3)), 27.5, -14)
# Billa goes soft: a deep purr instead of a roar
n = int(3.6 * SR); tt = np.arange(n) / SR; pur = lp(rng.standard_normal(n), 220) * (.5 + .5 * np.sin(2 * np.pi * 24 * tt)) ** 2 * (.65 + .35 * np.sin(2 * np.pi * .55 * tt)); put(fx, fade(pur * 1.8, .7, 1.2), T['soft'] - .1, -9); boom(31.8, -16, 700)
put(fx, fade(snd('punch', 0, .3)), T['end'], -9); put(fx, fade(snd('clang', 0, 1.2), .005, .6), T['end'] + .02, -19); put(fx, fade(snd('punch', 0, .3)), T['end'] + 1.2, -13); put(fx, fade(snd('punch', 0, .3)), T['end'] + 1.7, -14)

# ---------- own synth bed
B = 60 / 108; BM = 60 / 124
def kick(dur=.7, f0=48):
    t = T_(dur); f = f0 * (1 + 2.2 * np.exp(-t * 38)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(2.2 * np.sin(ph)) * np.exp(-t * 3) * np.minimum(1, t / .002)
def hat(o=False): t = T_(.2 if o else .05); return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (14 if o else 75))
def tom(f=110):
    t = T_(.6); ph = 2 * np.pi * np.cumsum(f * (1 + .6 * np.exp(-t * 20))) / SR; return np.sin(ph) * np.exp(-t * 6) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 30) * .3
NOTE = lambda s: 440 * 2 ** ((('C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B').index(s[:-1]) - 9) / 12 + int(s[-1]) - 4)
def pad(t0, t1, notes, db, cut=900):
    t = T_(t1 - t0); x = sum(np.sin(2 * np.pi * NOTE(n) * t * (1 + .003 * k)) for n in notes for k in (-1, 1)) / (2 * len(notes))
    x = lp(x, cut) * np.minimum(1, t / .8) * np.minimum(1, (t1 - t0 - t) / .4); put(mus, np.stack([x, np.roll(x, 500)], 1), t0, db)
def bass(t0, n, dur, db):
    t = T_(dur); x = np.tanh(1.8 * np.sin(2 * np.pi * NOTE(n) * t)) * np.exp(-t * 2.2); put(mus, lp(x, 300), t0, db)
def pluck(t0, n, db):
    t = T_(.35); x = np.sign(np.sin(2 * np.pi * NOTE(n) * t)) * np.exp(-t * 14); put(mus, reverb(lp(x, 2200), .6, .2), t0, db)
# war drums at 132 under the fights; heartbeat when Bunty is alone; a small tune for Munshi ji
BB = 60 / 132
def war(t0, t1, root, chord, db=0):
    i = 0; pad(t0, t1 + .2, chord, -17 + db, 1900)
    while t0 + i * BB < t1 - .05:
        tb = t0 + i * BB; put(mus, lp(kick(.4, 52), 420), tb, -8 + db)
        if i % 2 == 1: put(mus, reverb(tom(120), .6, .2), tb, -11 + db)
        if i % 4 in (2, 3): put(mus, reverb(tom(150), .5, .2), tb + BB / 2, -14 + db)
        put(mus, hat(), tb + BB / 2, -23 + db); put(mus, hat(), tb + BB / 4, -28 + db)
        if i % 4 == 0: bass(tb, root, min(4 * BB, t1 - tb), -11 + db)
        i += 1
war(0.25, 2.75, 'D2', ['D3', 'F3', 'G#3', 'D4'])
i = 0
while 2.9 + i * B < 5.0:
    tb = 2.9 + i * B
    if i % 4 == 0: bass(tb, 'D2', 4 * B, -13); pad(tb, min(tb + 4 * B, 5.2), ['D3', 'F3', 'A3'], -21, 1200)
    if i % 2 == 0: put(mus, lp(kick(.5, 50), 400), tb, -11)
    put(mus, hat(i % 4 == 3), tb + B / 2, -25); i += 1
war(5.2, 8.6, 'A2', ['A3', 'C4', 'E4'], -3); war(8.7, 11.05, 'D2', ['D3', 'F#3', 'A3', 'D4'])
war(11.2, 13.4, 'D2', ['D3', 'F3', 'A3', 'D4']); war(13.6, 15.75, 'C2', ['C3', 'D#3', 'G3', 'C4']); war(15.9, 18.0, 'A#2', ['A#2', 'D3', 'F3', 'A#3']); war(18.15, 20.85, 'A2', ['A3', 'C4', 'D#4', 'A4'])
for t in (T['om'], T['dr'], T['rj'], T['rip']): put(mus, reverb(tom(80), .9, .3), t, -7)
# alone: heartbeat and a low cluster; then near silence, one held chord, a small sad tune on the plucked string
pad(21.0, T['stop'], ['D3', 'D#3', 'A3'], -16, 900)
for k in range(8): put(mus, lp(kick(.7, 40), 250), 21.2 + k * .44, -13 + k * .4); put(mus, lp(kick(.5, 38), 220), 21.38 + k * .44, -18 + k * .4)
pad(T['stop'] + .5, 28.9, ['D3', 'F3', 'A3'], -23, 700); pad(28.9, T['end'] + .1, ['A#2', 'D3', 'F3', 'A3'], -19, 1000)
for k, n_ in enumerate(['A4', 'F4', 'E4', 'D4', 'F4', 'D4', 'C4', 'A3']): pluck(26.6 + k * .62, n_, -20)
pad(T['end'], DUR + .5, ['D3', 'F3', 'A3', 'C4'], -15, 1300); bass(T['end'], 'D2', 2.2, -10); bass(T['end'] + 2.2, 'A#2', 2.2, -11)
for k in range(int((DUR - T['end']) / (2 * B)) + 1): put(mus, reverb(tom(80), 1.0, .3), T['end'] + .1 + k * 2 * B, -12); put(mus, lp(kick(.7, 42), 260), T['end'] + .1 + k * 2 * B, -12)

# ---------- duck music + bed under the voices, master
env = np.abs(vox[:, 0]); k = int(.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same'); g = 1 - .6 * np.clip(env / (env.max() * .25), 0, 1)
mix = vox * 1.0 + fx * 1.0 + mus * g[:, None]
mix = np.tanh(mix[:N] * 1.3) / 1.3
def lufs(x):
    sf.write(D / '_tmp.wav', x.astype(np.float32), SR)
    o = subprocess.run([FF, '-v', 'info', '-i', str(D / '_tmp.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
l = lufs(mix); mix = mix * 10 ** ((-14 - l) / 20)
pk = np.abs(mix).max(); mix = mix / pk * .97 if pk > .97 else mix
mix[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
sf.write(D / '_mix.wav', mix.astype(np.float32), SR); (D / '_tmp.wav').unlink()
print('mix ok', round(l, 1), '-> -14 LUFS, peak', round(float(np.abs(mix).max()), 2))
