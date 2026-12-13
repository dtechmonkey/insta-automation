"""Day 12 PEECHHA sound: voices (free Gemini TTS, audio/*_t1.wav) + cinematic SFX from trailer/sfx_wav + our own synth bed.
No third-party music. python mix.py -> _mix.wav (-14 LUFS). Times match C:/Claude/stickman/films/akhiri12/film.js."""
import numpy as np, soundfile as sf, pathlib, subprocess, re, json, imageio_ffmpeg
from scipy.signal import butter, sosfilt
D = pathlib.Path(__file__).parent; SR = 48000; DUR = 35.5; N = int(DUR * SR); FF = imageio_ffmpeg.get_ffmpeg_exe()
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

# ---------- voices (B1 is one take cut into four commands, one per suit close-up)
V = {'B0': 0.15, 'R1': 2.3, 'N2': 14.9, 'N3': 17.9, 'K1': 22.2, 'N4': 25.25, 'N5': 27.75, 'B2': 30.5}
B1AT = [7.7, 9.45, 11.2, 12.95]
CUTS = json.loads((D / 'b1cuts.json').read_text()) if (D / 'b1cuts.json').exists() else None   # seconds inside B1_t1.wav between the 4 commands
def load(k):
    f = D / f'audio/{k}_t1.wav'
    if not f.exists(): print('MISSING voice', k); return None
    x, sr = sf.read(f); idx = np.arange(0, len(x) - 1, sr / SR); x = np.interp(idx, np.arange(len(x)), x)
    return x / (np.sqrt((hp(x, 90) ** 2).mean()) + 1e-9) * .12
for k, at in V.items():
    x = load(k)
    if x is not None: put(vox, reverb(fade(hp(x, 90), .005, .04), .7, .1), at, -3 if k == 'K2' else 0)
x = load('K2')
if x is not None: put(vox, reverb(fade(hp(x[:int(.75 * SR)], 90), .005, .25), .9, .2), 27.6, -9)
x = load('B1')
if x is not None:
    edges = [0] + [int(c * SR) for c in (CUTS or [])] + [len(x)]
    if len(edges) == 5:
        for k in range(4): put(vox, reverb(fade(hp(x[edges[k]:edges[k + 1]], 90), .005, .03), .7, .1), B1AT[k], 1)
    else: put(vox, reverb(fade(hp(x, 90), .005, .04), .7, .1), B1AT[0], 0); print('B1 placed whole (no cuts yet)')

# ---------- cinematic SFX on the beats (times = film.js T)
T = dict(leap=0.9, out=2.6, core=7.85, helm=9.6, jets=11.35, lift=13.1, fly=14.4, wallx=15.6, land=16.7, arrive=19.0, give=20.2, unroll=21.0,
         seal=25.6, laugh=26.9, leave=27.8, drop=28.85, clink=29.3, glint=29.65, whipC=30.2, end=32.6)
T['tag'] = T['end'] + 1.4; T['days'] = T['end'] + 2.0
WHIPS = [1.15, 2.45, 7.45, 9.4, 11.15, 12.9, 14.45, 16.05, 17.8, 22.1, 25.4, 26.8, 28.15, 30.2]
put(fx, fade(snd('rain', 0, 36), 1.0, 1.0), 0, -40)                                           # air
for t in WHIPS: put(fx, fade(snd('whoosh2', 0, .7)), t - .05, -12)
# the hood goes over the wall
put(fx, lp(fade(snd('punch', 0, .2)), 1500), 0.22, -20); put(fx, lp(fade(snd('punch2', 0, .4)), 1600), 0.55, -14)
put(fx, lp(fade(snd('whoosh1', 0, .6)), 2600), T['leap'] + .05, -15); put(fx, lp(fade(snd('groundimpact', 0, .8)), 900), T['leap'] + .7, -22)
put(fx, fade(snd('punch', 0, .3)), 2.3, -11); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 6000), 1.0, .2), 2.35, -20)   # the vote card
for k in range(4): put(fx, lp(fade(snd('punch', 0, .2)), 1000), T['out'] + .15 + k * .2, -24)       # heroes step out
put(fx, fade(snd('punch', 0, .3)), 4.7, -14)                                                  # BUNTY KA FAISLA
# suit close-ups
put(fx, fade(snd('forcefield', 0, 1.3), .1, .5), T['core'] - .3, -16); put(fx, lp(fade(snd('boom3', 0, 1.2), .002, .5), 2000), T['core'], -12)
put(fx, reverb(fade(snd('crystal', 0, .8), .01, .4), .8, .2), T['core'] + .05, -19)
put(fx, fade(snd('shield', 0, .5), .01, .2), T['helm'] - .5, -19)
put(fx, lp(fade(snd('robotstep', 0, .4)), 3000), T['helm'], -9); put(fx, fade(snd('clang', 0, .8), .005, .4), T['helm'] + .01, -17); put(fx, reverb(fade(snd('sparkler1', 0, .6), .005, .3), .8, .2), T['helm'], -19)
put(fx, fade(snd('jet', 0, 1.5), .05, .3), T['jets'] - .05, -9); put(fx, lp(fade(snd('groundimpact', 0, .7)), 1200), T['jets'], -14)
put(fx, fade(snd('jet', 0, 1.4), .05, .2), T['lift'] - .05, -9); put(fx, lp(fade(snd('boom3', 0, 1.2), .002, .5), 1500), T['lift'], -12)
for k, t in enumerate([7.62, 9.57, 11.32, 13.07]): put(fx, fade(snd('punch', 0, .3)), t, -15)   # cards land
# the flight over the wall
put(fx, fade(np.concatenate([snd('jet', 0, 1.2), snd('jet', 0, 1.2)]), .1, .6), T['fly'] - .1, -10)
put(fx, lp(fade(snd('riser', 0, 1.4), .3, .1), 5000), T['fly'], -22)
put(fx, lp(fade(snd('groundimpact', 0, .8)), 1300), T['land'], -9); put(fx, lp(fade(snd('punch2', 0, .4)), 2200), T['land'] + .02, -13)
# Kaanta's camp
put(fx, fade(snd('fire', 0, 14), .8, 1.0), 16.3, -26)
for k in range(5): put(fx, lp(fade(snd('punch', 0, .2)), 900), 17.95 + k * .25, -25)       # hood runs in
put(fx, lp(fade(snd('punch', 0, .3)), 1800), T['give'], -16)
def scratch(t0, dur, db):
    n = int(dur * SR); x = hp(rng.standard_normal(n), 2500) * (0.5 + 0.5 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 6)))
    put(fx, fade(lp(x, 6000), .02, .05), t0, db)
scratch(T['unroll'], .35, -24)                                                               # paper unrolls
put(fx, lp(reverb(fade(snd('boom1', 0, 2.0), .02, 1.0), 2.0, .3), 1200), T['seal'], -14)       # his own seal
put(fx, reverb(fade(snd('crystal', 0, .9), .01, .5), 1.0, .3), T['seal'] + .05, -18)
put(fx, fade(snd('catgrowl', 0, 1.0), .05, .4), T['laugh'] + .9, -27)
for k in range(5): put(fx, lp(fade(snd('punch', 0, .2)), 900), T['leave'] + .2 + k * .25, -24)  # hood leaves
put(fx, lp(fade(snd('whoosh1', 0, .4)), 4000), T['drop'], -24)
put(fx, fade(snd('clang', 0, .9), .002, .5), T['clink'], -12); put(fx, reverb(fade(snd('sparkler1', 0, .5), .005, .3), .8, .2), T['clink'], -21)
put(fx, reverb(fade(snd('crystal', 0, 1.0), .01, .5), 1.2, .3), T['glint'], -14)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.2), .02, 1.0), 2.0, .3), 1000), V['B2'] - .1, -13)   # "humari FAUJ ka hai"
put(fx, fade(snd('punch', 0, .3)), T['end'], -9); put(fx, fade(snd('clang', 0, 1.2), .005, .6), T['end'] + .02, -19)
put(fx, fade(snd('punch', 0, .3)), T['tag'], -13); put(fx, fade(snd('punch', 0, .3)), T['days'], -14)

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
# 0-2.3: tense pulse while the hood climbs
pad(0, 2.4, ['C#3', 'G3', 'A#3'], -18, 700)
for k in range(5): put(mus, lp(kick(.6, 42), 260), k * B, -13)
# 2.3-7.3: sly groove (the decision)
prog = [('E2', ['E3', 'G3', 'B3']), ('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C3', 'E3']), ('B1', ['B2', 'D#3', 'F#3'])]
mel = ['E4', 'G4', 'B4', 'G4', 'E4', 'F#4', 'G4', 'B3']
i = 0
while 2.3 + i * B < 7.4:
    tb = 2.3 + i * B; bar = (i // 4) % 4
    if i % 4 == 0: bass(tb, prog[bar][0], min(4 * B, 7.4 - tb), -13); pad(tb, min(tb + 4 * B, 7.7), prog[bar][1], -21, 1200)
    if i % 2 == 0: put(mus, lp(kick(.5, 50), 400), tb, -11)
    put(mus, hat(i % 4 == 3), tb + B / 2, -25)
    if i % 2 == 1: pluck(tb + B / 2, mel[(i // 2) % 8], -22)
    i += 1
# 7.5-14.4: SUIT CHECK march at 124, a big tom on every check
i = 0
while 7.5 + i * BM < T['fly']:
    tb = 7.5 + i * BM; put(mus, lp(kick(.4, 52), 400), tb, -10 if i % 2 == 0 else -14)
    if i % 2 == 1: put(mus, reverb(tom(120), .5, .15), tb, -13)
    put(mus, hat(), tb + BM / 2, -23); i += 1
for t in (T['core'], T['helm'], T['jets'], T['lift']): put(mus, reverb(tom(90), .8, .25), t, -9)
pad(7.5, T['fly'] + .2, ['E3', 'G#3', 'B3', 'E4'], -17, 2000); bass(7.5, 'E2', T['fly'] - 7.5, -12)
# 14.4-17.7: flight, a major lift
pad(T['fly'], 17.8, ['E3', 'B3', 'E4', 'G#4'], -15, 2600)
for k in range(int((17.7 - T['fly']) / BM)): put(mus, lp(kick(.4, 46), 320), T['fly'] + k * BM, -13)
# 17.8-28.8: sneaky low pulse and tiptoe plucks in Kaanta's camp; sting at the seal
pad(17.8, T['seal'], ['C#3', 'G3', 'A#3'], -19, 650)
for k in range(int((T['seal'] - 17.9) / B)): put(mus, lp(kick(.7, 40), 250), 17.9 + k * B, -15)
for k in range(int((T['seal'] - 17.9) / B)): pluck(17.9 + k * B + B / 2, ['E3', 'G3', 'F#3', 'D3'][k % 4], -25)
pad(T['seal'], T['drop'], ['C3', 'D#3', 'G3', 'B3'], -16, 1100)
# silence for the drop, then a low drone for the badge and the end card
pad(T['glint'], DUR + .5, ['E2', 'B2', 'G3'], -18, 900)
for k in range(int((DUR - T['whipC']) / (2 * B)) + 1): put(mus, lp(kick(.7, 42), 260), T['whipC'] + .3 + k * 2 * B, -14)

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
