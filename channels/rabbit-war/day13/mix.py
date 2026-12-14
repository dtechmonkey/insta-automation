"""Day 13 PATA KARO sound: voices (free Gemini TTS, audio/*_t1.wav) + cinematic SFX from trailer/sfx_wav + our own synth bed.
No third-party music. python mix.py -> _mix.wav (-14 LUFS). Times match C:/Claude/stickman/films/akhiri13/film.js."""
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

# ---------- voices (B1 is the day12 take cut into four commands, one per suit close-up; X1 is the shadow in the tent)
V = {'B0': 0.15, 'N1': 2.3, 'N2': 5.85, 'N3': 19.2, 'B2': 27.9}
B1AT = [12.2, 13.95, 15.7, 17.45]
CUTS = json.loads((D / 'b1cuts.json').read_text()) if (D / 'b1cuts.json').exists() else None
def load(k):
    f = D / f'audio/{k}_t1.wav'
    if not f.exists(): print('MISSING voice', k); return None
    x, sr = sf.read(f); idx = np.arange(0, len(x) - 1, sr / SR); x = np.interp(idx, np.arange(len(x)), x)
    return x / (np.sqrt((hp(x, 90) ** 2).mean()) + 1e-9) * .12
for k, at in V.items():
    x = load(k)
    if x is not None: put(vox, reverb(fade(hp(x, 90), .005, .04), .7, .1), at, 0)
x = load('X1')   # muffled through canvas: low-passed, a breathy layer, a little room
if x is not None:
    breath = hp(rng.standard_normal(len(x)), 3000) * np.abs(lp(x, 200)) * 2.5
    put(vox, reverb(fade(lp(hp(x, 140), 2600) + breath * .25, .01, .1), 1.1, .3), 24.2, -1)
x = load('B1')
if x is not None:
    edges = [0] + [int(c * SR) for c in (CUTS or [])] + [len(x)]
    if len(edges) == 5:
        for k in range(4): put(vox, reverb(fade(hp(x[edges[k]:edges[k + 1]], 90), .005, .03), .7, .1), B1AT[k], 1)
    else: put(vox, reverb(fade(hp(x, 90), .005, .04), .7, .1), B1AT[0], 0); print('B1 placed whole (no cuts yet)')

# ---------- cinematic SFX on the beats (times = film.js T)
T = dict(slam=0.35, scan=5.75, scratch=6.75, glow=9.25, trail=10.3, suit=11.95, core=12.35, helm=14.1, jets=15.85, lift=17.6, fly=18.9,
         land=21.6, arrive=22.7, shock=26.85, reach=28.2, dark=30.0, end=30.9)
T['tag'] = T['end'] + 1.4; T['days'] = T['end'] + 2.0
WHIPS = [0.95, 2.1, 5.5, 11.8, 13.8, 15.55, 17.3, 18.85, 23.4, 27.0, 27.85, 30.15]
put(fx, fade(snd('rain', 0, 36), 1.0, 1.0), 0, -40)                                           # air
for t in WHIPS: put(fx, fade(snd('whoosh2', 0, .7)), t - .05, -12)
# frame 0: the fist and the badge hit the war table
put(fx, lp(fade(snd('whoosh1', 0, .35)), 3000), 0.0, -18)
put(fx, lp(fade(snd('boom3', 0, 1.2), .002, .5), 1800), T['slam'], -8); put(fx, fade(snd('clang', 0, .9), .002, .5), T['slam'] + .01, -12)
put(fx, reverb(fade(snd('sparkler1', 0, .5), .005, .3), .8, .2), T['slam'], -20)
put(fx, fade(snd('punch', 0, .3)), 2.3, -11); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 6000), 1.0, .2), 2.35, -20)   # the vote card
put(fx, fade(snd('punch', 0, .3)), 3.5, -16); put(fx, fade(snd('punch', 0, .3)), 4.0, -16)     # the two voters' chips
# the UV lamp, the scan, the scratched number, the ink glows
put(fx, lp(fade(snd('punch2', 0, .3)), 3000), T['scan'], -16); put(fx, fade(snd('forcefield', 0, 4.0), .3, .6), T['scan'] + .05, -24)
put(fx, fade(snd('punch', 0, .3)), 6.0, -15)
def scratch(t0, dur, db):
    n = int(dur * SR); x = hp(rng.standard_normal(n), 2500) * (0.5 + 0.5 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 7)))
    put(fx, fade(lp(x, 6000), .02, .05), t0, db)
scratch(T['scratch'] - .1, .45, -20); put(fx, fade(snd('punch', 0, .3)), T['scratch'], -14)
put(fx, reverb(fade(snd('crystal', 0, 1.0), .01, .5), 1.2, .3), T['glow'], -12); put(fx, lp(reverb(fade(snd('boom1', 0, 2.0), .02, 1.0), 2.0, .3), 1200), T['glow'], -15)
put(fx, lp(fade(snd('riser', 0, 1.4), .2, .1), 5000), T['trail'] - .1, -18)
for k in range(12): put(fx, reverb(lp(fade(snd('crystal', 0, .25), .002, .15), 7000 - k * 300), .6, .2), T['trail'] + k * 0.12, -26)   # prints light one by one
# SUIT UP and the close-ups
put(fx, lp(fade(snd('boom3', 0, 1.2), .002, .5), 2000), 10.95, -12); put(fx, fade(snd('swordunsheath', 0, .9), .01, .3), 10.95, -16)
for k in range(4): put(fx, lp(fade(snd('punch', 0, .2)), 1000), T['suit'] - .25 + k * .12, -24)   # heroes step forward
put(fx, fade(snd('forcefield', 0, 1.3), .1, .5), T['core'] - .3, -16); put(fx, lp(fade(snd('boom3', 0, 1.2), .002, .5), 2000), T['core'], -12)
put(fx, reverb(fade(snd('crystal', 0, .8), .01, .4), .8, .2), T['core'] + .05, -19)
put(fx, fade(snd('shield', 0, .5), .01, .2), T['helm'] - .5, -19)
put(fx, lp(fade(snd('robotstep', 0, .4)), 3000), T['helm'], -9); put(fx, fade(snd('clang', 0, .8), .005, .4), T['helm'] + .01, -17); put(fx, reverb(fade(snd('sparkler1', 0, .6), .005, .3), .8, .2), T['helm'], -19)
put(fx, fade(snd('jet', 0, 1.5), .05, .3), T['jets'] - .05, -9); put(fx, lp(fade(snd('groundimpact', 0, .7)), 1200), T['jets'], -14)
put(fx, fade(snd('jet', 0, 1.4), .05, .2), T['lift'] - .05, -9); put(fx, lp(fade(snd('boom3', 0, 1.2), .002, .5), 1500), T['lift'], -12)
for t in [12.12, 14.07, 15.82, 17.57]: put(fx, fade(snd('punch', 0, .3)), t, -15)                  # cards land
# the flight along the trail, the landing, Bunty runs in
put(fx, fade(np.concatenate([snd('jet', 0, 1.2), snd('jet', 0, 1.2)]), .1, .6), T['fly'] - .1, -10)
put(fx, lp(fade(snd('riser', 0, 1.4), .3, .1), 5000), T['fly'] + .3, -22)
put(fx, lp(fade(snd('groundimpact', 0, .8)), 1300), T['land'], -9); put(fx, lp(fade(snd('punch2', 0, .4)), 2200), T['land'] + .02, -13)
for k in range(10): put(fx, lp(fade(snd('punch', 0, .2)), 900), 19.45 + k * .33, -24)            # Bunty's feet
put(fx, fade(snd('fire', 0, 14), .8, 1.0), 21.0, -27)                                              # camp torches
# the tent: the whisper, the gasp, the reach, the lantern dies
put(fx, lp(reverb(fade(snd('boom1', 0, 2.0), .02, 1.0), 2.0, .3), 900), V['N3'] + 4.3, -18)
put(fx, lp(fade(snd('riser', 0, 1.4), .3, .05), 3500), T['shock'] - 1.3, -20)
put(fx, lp(reverb(fade(snd('boom3', 0, 1.2), .002, .6), 1.6, .3), 1600), T['shock'], -12)
scratch(T['reach'] + .3, .25, -27)                                                                 # canvas under the fingers
put(fx, lp(fade(snd('whoosh1', 0, .4)), 1500), T['dark'] - .08, -16)                              # breath on the flame
put(fx, lp(reverb(fade(snd('boom1', 0, 2.4), .002, 1.2), 2.4, .4), 900), T['dark'], -9); put(fx, reverb(fade(snd('clang', 0, 1.0), .005, .6), 1.6, .4), T['dark'] + .02, -21)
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
# 0-5.6: hit + detective groove under the vote
pad(0, 2.4, ['D3', 'F3', 'A3'], -19, 800)
prog = [('D2', ['D3', 'F3', 'A3']), ('A#1', ['A#2', 'D3', 'F3']), ('G1', ['G2', 'A#2', 'D3']), ('A1', ['A2', 'C#3', 'E3'])]
mel = ['D4', 'F4', 'A4', 'F4', 'E4', 'C#4', 'D4', 'A3']
i = 0
while 2.3 + i * B < 5.7:
    tb = 2.3 + i * B; bar = (i // 4) % 4
    if i % 4 == 0: bass(tb, prog[bar][0], min(4 * B, 5.7 - tb), -13); pad(tb, min(tb + 4 * B, 5.9), prog[bar][1], -21, 1200)
    if i % 2 == 0: put(mus, lp(kick(.5, 50), 400), tb, -11)
    put(mus, hat(i % 4 == 3), tb + B / 2, -25)
    if i % 2 == 1: pluck(tb + B / 2, mel[(i // 2) % 8], -22)
    i += 1
# 5.75-10.9: the scan: ticking clock pulse, low tension, lift at the glow
pad(5.75, T['glow'], ['D3', 'G#3', 'C4'], -19, 700)
for k in range(int((T['glow'] - 5.8) / (B / 2))): put(mus, hat(), 5.8 + k * B / 2, -24 if k % 2 else -21)
pad(T['glow'], 11.0, ['D3', 'A3', 'D4', 'F#4'], -16, 2200)
# 10.95-18.9: SUIT UP march at 124, a big tom on every hero
i = 0
while 10.95 + i * BM < T['fly']:
    tb = 10.95 + i * BM; put(mus, lp(kick(.4, 52), 400), tb, -10 if i % 2 == 0 else -14)
    if i % 2 == 1: put(mus, reverb(tom(120), .5, .15), tb, -13)
    put(mus, hat(), tb + BM / 2, -23); i += 1
for t in (T['core'], T['helm'], T['jets'], T['lift']): put(mus, reverb(tom(90), .8, .25), t, -9)
pad(10.95, T['fly'] + .2, ['D3', 'F#3', 'A3', 'D4'], -17, 2000); bass(10.95, 'D2', T['fly'] - 10.95, -12)
# 18.9-21.6: flight lift
pad(T['fly'], T['land'] + .3, ['D3', 'A3', 'D4', 'F#4'], -15, 2600)
for k in range(int((T['land'] - T['fly']) / BM)): put(mus, lp(kick(.4, 46), 320), T['fly'] + k * BM, -13)
# 21.6-30: the camp at dusk: slow heartbeat, a dark pad, nothing on the whisper
pad(T['land'], T['dark'], ['C#3', 'G3', 'A#3'], -19, 650)
for k in range(int((T['dark'] - 21.8) / B)):
    tb = 21.8 + k * B
    if not (24.1 < tb < 26.8): put(mus, lp(kick(.7, 40), 250), tb, -15); put(mus, lp(kick(.5, 38), 220), tb + .22, -20)
pad(T['shock'], T['dark'], ['C3', 'D#3', 'F#3', 'A3'], -15, 1200)
# after the blackout: silence, then a low drone under the end card
pad(T['dark'] + .6, DUR + .5, ['D2', 'A2', 'F3'], -18, 900)
for k in range(int((DUR - T['end']) / (2 * B)) + 1): put(mus, lp(kick(.7, 42), 260), T['end'] + .3 + k * 2 * B, -14)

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
