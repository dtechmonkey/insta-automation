"""Day 10 PEECHHA sound: voices (free Gemini TTS, audio/*_t1.wav) + cinematic SFX from trailer/sfx_wav + our own synth bed.
No third-party music. python mix.py -> _mix.wav (-14 LUFS). Times match C:/Claude/stickman/films/akhiri10/film.js."""
import numpy as np, soundfile as sf, pathlib, subprocess, re, imageio_ffmpeg
from scipy.signal import butter, sosfilt
D = pathlib.Path(__file__).parent; SR = 48000; DUR = 29.5; N = int(DUR * SR); FF = imageio_ffmpeg.get_ffmpeg_exe()
FX = D.parent / 'trailer' / 'sfx_wav'; rng = np.random.default_rng(8)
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

# ---------- voices
V = {'B0': 0.2, 'N1': 4.85, 'N2': 9.3, 'B1': 13.2, 'B2': 15.95, 'N3': 23.3}
for k, at in V.items():
    x, sr = sf.read(D / f'audio/{k}_t1.wav'); idx = np.arange(0, len(x) - 1, sr / SR); x = np.interp(idx, np.arange(len(x)), x)
    x = hp(x, 90); x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * .12
    put(vox, reverb(fade(x, .005, .04), .7, .1), at, 0)

# ---------- cinematic SFX on the beats (times = film.js T)
T = dict(leap=2.05, drop=2.33, land=2.6, gone=3.85, punch=4.3, whip2=4.75, vote=4.85, H=[7.3, 8.75, 10.2, 11.65], whip3=13.1,
         see=13.3, grab=14.4, open=15.4, date=16.1, look=20.5, wide=20.8, whip4=22.8, end=23.6)
T['snag'] = T['drop'] + 0.76; T['tag'] = T['end'] + 2.6; T['days'] = T['end'] + 3.4
put(fx, fade(snd('fire', 0, 29.5), .4, 1.0), 0, -28)                                        # torches
put(fx, fade(snd('rain', 0, 29.5), 1.0, 1.0), 0, -39)                                       # evening air
for k in range(9): put(fx, lp(fade(snd('punch', 0, .2)), 1600), k * .25, -25 - 2 * (k % 2))   # hood's feet on the wall top
for k in range(5): put(fx, lp(fade(snd('punch', 0, .2)), 1600), 2.8 + k * .25, -26 - 2 * (k % 2))
for k in range(11): put(fx, lp(fade(snd('punch', 0, .25)), 900), .05 + k * .25, -20 - 2 * (k % 2))  # Bunty's feet
put(fx, lp(fade(snd('whoosh1', 0, .6)), 3500), T['leap'] - .05, -11)                          # the leap
put(fx, lp(fade(snd('whoosh2', 0, .5)), 2500), T['drop'], -19)                                # the scroll falls
put(fx, lp(fade(snd('punch2', 0, .4)), 1800), T['snag'], -15); put(fx, lp(fade(snd('robotstep', 0, .4)), 900), T['snag'] + .02, -20)
put(fx, lp(fade(snd('groundimpact', 0, .8)), 1500), T['land'], -11); put(fx, lp(fade(snd('punch2', 0, .4)), 2500), T['land'], -13)
put(fx, lp(fade(snd('groundimpact', 0, .8)), 700), T['gone'] + .5, -20)                       # drops outside, far
for t in (T['gone'], T['whip2'], T['whip3'], T['look'] - .1, T['wide']): put(fx, fade(snd('whoosh2', 0, .7)), t - .05, -11)
put(fx, lp(fade(snd('punch2', 0, .5)), 3000), T['punch'], -6); put(fx, lp(fade(snd('robotstep', 0, .5)), 1200), T['punch'] + .02, -13)   # fist into the net
put(fx, fade(snd('punch', 0, .3)), T['vote'], -10); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 7000), 1.0, .2), T['vote'] + .05, -18)
for i in range(4):                                                                            # heroes run in
    for k in range(9): put(fx, lp(fade(snd('punch', 0, .2)), 1000), 4.55 + i * .12 + k * .26, -27)
for t in T['H']: put(fx, lp(fade(snd('whoosh1', 0, .4)), 5000), t - .3, -16); put(fx, fade(snd('punch', 0, .3)), t + .1, -14)
put(fx, fade(snd('fire', 0, 1.2), .05, .5), T['H'][0] + .1, -17)                              # the torch
put(fx, fade(snd('swordunsheath', 0, .8)), T['H'][1] + .05, -15)                              # the spear
put(fx, reverb(fade(snd('crystal', 0, .8), .01, .4), .8, .2), T['H'][2] + .15, -19)            # spyglass glint
for k in range(3): put(fx, lp(fade(snd('whoosh1', 0, .5)), 2500), T['H'][3] + .1 + k * .7, -19)  # lasso swirl
put(fx, lp(reverb(fade(snd('boom1', 0, 2.0), .01, 1.0), 1.8, .3), 1100), T['see'], -15)
put(fx, lp(fade(snd('punch', 0, .3)), 2200), T['grab'], -12); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 6000), 1.0, .25), T['grab'] + .05, -20)
put(fx, fade(snd('riser', 0, 1.2), .3, .1), T['open'] - .5, -20); put(fx, reverb(fade(snd('sparkler1', 0, .6), .005, .3), 1.2, .3), T['open'] + .1, -20)
put(fx, lp(fade(snd('boom3', 0, 1.4), .002, .6), 1500), T['date'], -11); put(fx, lp(fade(snd('groundimpact', 0, 1.0)), 1200), T['date'], -14)
put(fx, lp(reverb(fade(snd('thunder', 0, 2.5), .05, 1.2), 2.0, .3), 900), T['date'] + .1, -20)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.4), .02, 1.2), 2.2, .35), 1000), 19.55, -13)          # "ANDAR se khulega"
put(fx, lp(fade(snd('punch2', 0, .4)), 3000), T['look'], -10)
for i in range(4):                                                                            # heroes gather round
    for k in range(6): put(fx, lp(fade(snd('punch', 0, .2)), 1000), T['look'] + .75 + i * .05 + k * .25, -27)
put(fx, fade(snd('punch', 0, .3)), T['end'], -9); put(fx, fade(snd('clang', 0, 1.2), .005, .6), T['end'] + .02, -18)
put(fx, fade(snd('punch', 0, .3)), T['tag'], -13); put(fx, fade(snd('punch', 0, .3)), T['days'], -14)

# ---------- own synth bed: chase drums, vote lift, war groove for the roll call, uneasy pad for the map, groove to the end
B = 60 / 112; BC = 60 / 140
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
# chase 0 -> 4.3: driving toms and kicks at 140
pad(0, 4.6, ['D3', 'A3', 'C4'], -18, 1200)
i = 0
while i * BC < 4.25:
    tb = i * BC
    put(mus, lp(kick(.4, 52), 400), tb, -10 if i % 2 == 0 else -15)
    if i % 2 == 1: put(mus, reverb(tom(120 if i % 4 == 1 else 100), .5, .15), tb, -13)
    put(mus, hat(), tb + BC / 2, -25)
    if i % 2 == 0: bass(tb, 'D2' if i % 8 < 6 else 'C2', BC * 2, -14)
    i += 1
pad(T['vote'], T['H'][0], ['F3', 'A3', 'D4'], -17, 1500)                                        # the vote: a lift
prog = [('D2', ['D3', 'F3', 'A3']), ('A#1', ['A#2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C#3', 'E3'])]
def groove(t0, t1, db=0):
    i = 0
    while t0 + i * B < t1:
        tb = t0 + i * B; bar = (i // 4) % 4
        if i % 4 == 0: bass(tb, prog[bar][0], min(4 * B, t1 - tb), -12 + db); pad(tb, min(tb + 4 * B, t1 + .3), prog[bar][1], -18 + db, 1400)
        if i % 2 == 0 or (i % 8 == 7): put(mus, lp(kick(.5, 50), 400), tb, -9 + db)
        if i % 4 == 2: put(mus, reverb(tom(95), .8, .2), tb, -12 + db)
        put(mus, hat(i % 4 == 3), tb + B / 2, -24 + db); put(mus, hat(), tb, -27 + db)
        if i % 8 == 6: [put(mus, reverb(tom(130 - 12 * j), .5, .15), tb + j * B / 4, -15 + db) for j in range(4)]
        i += 1
groove(T['H'][0] - 2 * B, T['whip3'])
pad(T['whip3'], T['look'], ['C#3', 'G3', 'A#3'], -16, 600)                                       # the map: low, uneasy
for k in range(int((T['look'] - T['see']) / (2 * B))): put(mus, lp(kick(.7, 40), 250), T['see'] + k * 2 * B, -13)
groove(T['look'], DUR + .3, -2)
pad(T['end'], DUR + .5, ['D3', 'A3', 'D4', 'F4'], -18, 2000)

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
