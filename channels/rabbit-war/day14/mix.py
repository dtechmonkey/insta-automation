"""Day 14 HAMLA sound: voices (free Gemini TTS, audio/*_t1.wav) + cinematic SFX from trailer/sfx_wav + our own synth bed.
No third-party music. python mix.py -> _mix.wav (-14 LUFS). Times match C:/Claude/stickman/films/akhiri14/film.js."""
import numpy as np, soundfile as sf, pathlib, subprocess, re, json, imageio_ffmpeg
from scipy.signal import butter, sosfilt
D = pathlib.Path(__file__).parent; SR = 48000; DUR = 37.5; N = int(DUR * SR); FF = imageio_ffmpeg.get_ffmpeg_exe()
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

# ---------- voices (B1 is one take cut into four shouts, one per hero's move)
V = {'B0': 0.3, 'N1': 2.9, 'N2': 5.95, 'N3': 10.4, 'N4': 21.35, 'N5': 25.4, 'B2': 29.75, 'N6': 30.4}
B1AT = [13.45, 15.4, 17.3, 19.35]; CUTS = [1.08, 2.2, 3.32]
def load(k):
    x, sr = sf.read(D / f'audio/{k}_t1.wav'); idx = np.arange(0, len(x) - 1, sr / SR); x = np.interp(idx, np.arange(len(x)), x)
    return x / (np.sqrt((hp(x, 90) ** 2).mean()) + 1e-9) * .12
for k, at in V.items(): put(vox, reverb(fade(hp(load(k), 90), .005, .04), .7, .1), at, 1 if k[0] == 'B' else 0)
x = load('B1'); edges = [0] + [int(c * SR) for c in CUTS] + [len(x)]
for k in range(4): put(vox, reverb(fade(hp(x[edges[k]:edges[k + 1]], 90), .005, .03), .7, .1), B1AT[k], 1.5)

# ---------- cinematic SFX on the beats (times = film.js T)
T = dict(open=5.7, hatch=7.9, pour=10.15, om=13.95, dr=15.95, rj=18.2, net=20.1, hood=25.1, reveal=26.75, ears=27.6, quake=30.1, paw1=31.0, paw2=31.4, eyes=32.1, end=33.3)
T['tag'] = T['end'] + 1.2; T['days'] = T['end'] + 1.7
boom = lambda t, db, f=1800, n='boom3', d=1.4: put(fx, lp(reverb(fade(snd(n, 0, d), .002, d * .5), 1.4, .25), f), t, db)
hit = lambda t, db, f=2600: put(fx, lp(fade(snd('punch2', 0, .4)), f), t, db)
growl = lambda t, db, a=0, b=1.0, f=5000: put(fx, reverb(lp(fade(snd('catgrowl', a, b), .03, .3), f), .8, .15), t, db)
def low(x, k):                                                            # play slower and deeper (Billa's voice)
    idx = np.arange(0, len(x) - 1, k); return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
for t in [0.9, 2.5, 5.6, 10.1, 12.3, 15.2, 17.15, 19.1, 21.05, 25.05, 30.3]: put(fx, fade(snd('whoosh2', 0, .7)), t - .05, -12)
put(fx, fade(snd('rain', 0, 36), 1.0, 1.0), 0, -41); put(fx, fade(np.concatenate([snd('fire', 0, 12)] * 3), .5, 1.0), 0, -30)     # air, burning field
put(fx, lp(fade(snd('crowdroar', 0, 3.0), .05, 1.2), 4500), 0.0, -21); put(fx, lp(fade(snd('crowdroar', 0, 4.0), .6, 1.2), 2600), 13.2, -27); put(fx, lp(fade(snd('crowdroar', 0, 4.0), .6, 1.2), 2600), 17.0, -27)
# frame 0: the ram goes through the wall, stones fly, the cats roar
boom(0.0, -4, 2600); put(fx, lp(fade(snd('groundimpact', 0, 1.2), .002, .5), 2500), 0.0, -7); put(fx, fade(snd('clang', 0, 1.0), .002, .6), 0.02, -15)
put(fx, lp(fade(snd('angrycats', 0, 1.6), .02, .6), 6500), 0.08, -13)
for k, t in enumerate([.35, .45, .58, .7, .86]): put(fx, lp(fade(snd('punch', 0, .25)), 1400 - k * 120), t, -19)
hit(0.42, -13); put(fx, fade(snd('swordunsheath', 0, .9), .01, .3), 1.05, -14)
put(fx, fade(snd('jet', 0, 1.2), .05, .5), 2.0, -12)
put(fx, fade(snd('punch', 0, .3)), V['N1'], -11); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 6000), 1.0, .2), 2.95, -21); put(fx, fade(snd('punch', 0, .3)), 3.5, -16); put(fx, fade(snd('punch', 0, .3)), 3.9, -16)
# the tent: canvas rips open, silence, the lid bangs open, cats climb out
def rip(t0, dur, db):
    n = int(dur * SR); x = hp(rng.standard_normal(n), 1200) * (0.4 + 0.6 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 23))) * np.linspace(.4, 1, n); put(fx, fade(lp(x, 5200), .01, .08), t0, db)
rip(T['open'] - .12, .32, -20); put(fx, fade(snd('punch', 0, .3)), 6.2, -15)
hit(T['hatch'] - .45, -20, 900); hit(T['hatch'], -9, 1800); boom(T['hatch'], -13, 1000); put(fx, fade(snd('punch', 0, .3)), 8.75, -14)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.0), .02, 1.0), 2.0, .4), 700), 8.0, -14)
put(fx, lp(fade(snd('riser', 0, 1.4), .3, .05), 4000), T['pour'] - 1.2, -20)
for k in range(4): growl(T['pour'] + k * .32, -15, k * .2, k * .2 + .8); hit(T['pour'] + k * .32 + .5, -18, 1300)
put(fx, fade(snd('punch', 0, .3)), 10.65, -13)
for k in range(8): put(fx, lp(fade(snd('punch', 0, .2)), 900), 12.55 + k * .17, -20)
# the four moves
put(fx, fade(snd('shield', 0, .8), .005, .4), T['om'] - .02, -8); put(fx, reverb(fade(snd('clang', 0, 1.3), .002, .8), 1.2, .25), T['om'], -8); boom(T['om'], -7); put(fx, lp(fade(snd('angrycats', .4, 1.3), .01, .5), 6000), T['om'] + .06, -18)
put(fx, fade(snd('jet', 0, 1.2), .05, .2), 15.15, -11)
for k in range(3): hit(T['dr'] + k * .13, -8 - k, 2800); put(fx, fade(snd('clang', 0, .5), .002, .3), T['dr'] + k * .13, -18); 
boom(T['dr'], -11); growl(T['dr'] + .1, -17); put(fx, lp(fade(snd('robotstep', 0, .4)), 3000), 16.5, -14)
put(fx, fade(snd('jet', 0, 1.0), .05, .1), 17.2, -13); put(fx, lp(fade(snd('riser', 0, 1.0), .1, .03), 5000), T['rj'] - .9, -17)
boom(T['rj'], -3, 2400); put(fx, lp(fade(snd('groundimpact', 0, 1.4), .002, .7), 2200), T['rj'], -5); put(fx, fade(snd('clang', 0, .9), .002, .5), T['rj'], -15); put(fx, lp(fade(snd('angrycats', 0, 1.0), .01, .5), 6000), T['rj'] + .08, -17)
put(fx, fade(snd('jet', 0, 1.3), .05, .4), 19.1, -16); put(fx, fade(snd('swordslash', 0, .7), .005, .3), T['net'] - .16, -8); put(fx, lp(fade(snd('whoosh1', 0, .5)), 2500), T['net'], -12); hit(T['net'] + .26, -8, 1500); boom(T['net'] + .26, -12, 1200); growl(T['net'] + .35, -14, 0, 1.2)
for t in [13.42, 15.42, 17.36, 19.32]: put(fx, fade(snd('punch', 0, .3)), t, -15)                      # cards land
put(fx, fade(snd('punch', 0, .3)), 21.75, -13); put(fx, reverb(fade(snd('crystal', 0, .8), .01, .4), .8, .2), 21.78, -20); growl(23.2, -17, .2, 1.4)
for k in range(5): rip(21.5 + k * .62, .12, -33)                                                          # ropes creak
# the hood falls, the ears
for k in range(5): put(fx, lp(fade(snd('punch', 0, .2)), 900), 25.2 + k * .17, -20)
rip(T['reveal'] - .06, .2, -22); put(fx, lp(fade(snd('whoosh1', 0, .5)), 2600), T['reveal'], -13)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.4), .002, 1.2), 2.4, .4), 1100), T['ears'], -8); put(fx, reverb(fade(snd('crystal', 0, .8), .01, .4), 1.6, .4), T['ears'], -18); put(fx, fade(snd('punch', 0, .3)), 28.1, -14)
# Billa: the ground shakes, two paws on the wall, the eyes open, one deep roar
put(fx, lp(fade(snd('thunder', 0, 4.0), .05, 1.5), 900), T['quake'], -8)
for t in (T['paw1'], T['paw2']): boom(t, -4, 1600); put(fx, lp(fade(snd('groundimpact', 0, 1.3), .002, .6), 1800), t, -6)
put(fx, lp(reverb(fade(low(snd('catgrowl', 0, 1.6), .42), .05, 1.0), 2.4, .35), 2400), T['eyes'] - .05, -5); boom(T['eyes'], -7, 900, 'boom1', 2.2)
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
# 0-2.7 and 12.4-20.9: war drums at 132; 2.8-5.6 short groove; 5.7-12: tunnel dread; 21-25 win; 25-30 heartbeat; Billa drone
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
war(0.25, 2.7, 'D2', ['D3', 'F3', 'A3', 'D4'])
i = 0
while 2.9 + i * B < 5.55:
    tb = 2.9 + i * B
    if i % 4 == 0: bass(tb, 'D2', 4 * B, -13); pad(tb, min(tb + 4 * B, 5.7), ['D3', 'F3', 'A3'], -21, 1200)
    if i % 2 == 0: put(mus, lp(kick(.5, 50), 400), tb, -11)
    put(mus, hat(i % 4 == 3), tb + B / 2, -25); i += 1
pad(5.8, T['hatch'], ['D3', 'G#3', 'C4'], -20, 700)
for k in range(5): put(mus, lp(kick(.7, 40), 250), 5.9 + k * .42, -16)
pad(T['hatch'], T['pour'], ['C#3', 'G3', 'A#3'], -16, 1000)
for k in range(int((12.4 - T['pour']) / BB)): put(mus, reverb(tom(95 + 6 * k), .6, .2), T['pour'] + k * BB, -14 + k * .3)
pad(T['pour'], 12.5, ['D3', 'G#3', 'C4', 'D4'], -17, 1500)
war(12.5, 15.2, 'D2', ['D3', 'F3', 'A3', 'D4']); war(15.25, 17.1, 'F2', ['F3', 'A3', 'C4', 'F4']); war(17.2, 19.0, 'G2', ['G3', 'A#3', 'D4', 'G4']); war(19.1, 20.95, 'A2', ['A3', 'C#4', 'E4', 'A4'])
for t in (T['om'], T['dr'], T['rj'], T['net']): put(mus, reverb(tom(85), .9, .3), t, -7)
war(21.1, 24.95, 'D2', ['D3', 'F#3', 'A3', 'D4'], -5)
for k, n in enumerate(['D4', 'F#4', 'A4', 'D5']): pluck(21.75 + k * .14, n, -18)
pad(25.1, T['ears'], ['C#3', 'G3', 'A#3'], -18, 800); pad(T['ears'], T['quake'], ['C3', 'D#3', 'F#3', 'A3'], -15, 1300)
for k in range(9): put(mus, lp(kick(.7, 40), 250), 25.3 + k * B, -14); put(mus, lp(kick(.5, 38), 220), 25.52 + k * B, -19)
pad(T['quake'], DUR + .5, ['D2', 'A2', 'F3', 'G#3'], -15, 1100); bass(T['paw1'], 'D1' if False else 'D2', 2.2, -9); bass(T['eyes'], 'D2', 3.0, -8)
for k in range(int((DUR - T['end']) / (2 * B)) + 1): put(mus, reverb(tom(80), 1.0, .3), T['end'] + .1 + k * 2 * B, -11); put(mus, lp(kick(.7, 42), 260), T['end'] + .1 + k * 2 * B, -12)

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
