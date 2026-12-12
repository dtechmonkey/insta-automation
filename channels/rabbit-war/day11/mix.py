"""Day 11 DHOKHA sound: voices (free Gemini TTS, audio/*_t1.wav) + cinematic SFX from trailer/sfx_wav + our own synth bed.
No third-party music. python mix.py -> _mix.wav (-14 LUFS). Times match C:/Claude/stickman/films/akhiri11/film.js."""
import numpy as np, soundfile as sf, pathlib, subprocess, re, imageio_ffmpeg
from scipy.signal import butter, sosfilt
D = pathlib.Path(__file__).parent; SR = 48000; DUR = 32.5; N = int(DUR * SR); FF = imageio_ffmpeg.get_ffmpeg_exe()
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
V = {'B0': 0.2, 'N1': 3.2, 'N2': 7.5, 'N3': 12.5, 'B1': 16.0, 'N4': 20.6, 'N5': 24.2}
for k, at in V.items():
    x, sr = sf.read(D / f'audio/{k}_t1.wav'); idx = np.arange(0, len(x) - 1, sr / SR); x = np.interp(idx, np.arange(len(x)), x)
    x = hp(x, 90); x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * .12
    put(vox, reverb(fade(x, .005, .04), .7, .1), at, 0)

# ---------- cinematic SFX on the beats (times = film.js T)
T = dict(slam=0.55, whip2=2.95, whip3=7.35, erase=8.15, newX=9.45, path=10.1, seal=11.7, whip4=12.35, promo=14.75, whip5=15.95, whip6=17.4,
         suit=17.75, hop=19.85, land=20.38, whip7=20.45, stash=21.45, hood=24.3, hland=24.85, grab=25.6, stop=26.85, turn=26.95, glint=27.75, end=28.1)
T['tag'] = T['end'] + 2.5; T['days'] = T['end'] + 3.3
put(fx, fade(snd('fire', 0, 20.4), .4, 1.0), 0, -27)                                        # torches and candles at the table
put(fx, fade(snd('rain', 0, 32.5), 1.0, 1.0), 0, -40)                                       # air
put(fx, lp(fade(snd('whoosh1', 0, .5)), 3000), T['slam'] - .3, -15)                           # the arm swings down
put(fx, lp(fade(snd('punch2', 0, .5)), 2500), T['slam'], -6); put(fx, lp(fade(snd('groundimpact', 0, .8)), 1400), T['slam'], -10)   # scroll slammed on wood
put(fx, fade(snd('clang', 0, .5), .005, .3), T['slam'] + .12, -22)                            # ink pot hops
for t in (T['whip2'], T['whip3'], T['whip4'], T['whip5'], T['whip6'], T['whip7']): put(fx, fade(snd('whoosh2', 0, .7)), t - .05, -11)
put(fx, fade(snd('punch', 0, .3)), 3.2, -10); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 7000), 1.0, .2), 3.25, -18)   # the vote
def scratch(t0, dur, db):                                                                    # quill on paper: filtered noise strokes
    n = int(dur * SR); x = hp(rng.standard_normal(n), 2500) * (0.5 + 0.5 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 8)))
    put(fx, fade(lp(x, 7000), .02, .05), t0, db)
scratch(T['erase'], .75, -27); scratch(T['newX'], .3, -27); scratch(T['newX'] + .3, .3, -27); scratch(T['path'], .45, -29)
put(fx, lp(fade(snd('punch2', 0, .4)), 2000), T['seal'], -9); put(fx, lp(fade(snd('robotstep', 0, .4)), 1200), T['seal'] + .01, -16)   # the seal
put(fx, reverb(fade(snd('crystal', 0, .8), .01, .4), .8, .2), 7.95, -21)                     # Tag King card
put(fx, fade(snd('fire', 0, 1.2), .05, .5), 9.45, -17)                                        # torch card
put(fx, lp(fade(snd('riser', 0, 1.6), .3, .1), 6000), T['promo'] - 1.5, -19)                  # promotion
put(fx, lp(fade(snd('boom3', 0, 1.4), .002, .6), 1800), T['promo'], -11); put(fx, reverb(fade(snd('sparkler1', 0, .8), .005, .3), 1.2, .3), T['promo'] + .02, -17)
put(fx, fade(snd('crowdcheer', 0, 1.6), .05, .6), T['promo'] + .1, -24)
for i in range(4):                                                                            # suit pieces click on
    for k in range(10): put(fx, lp(fade(snd('robotstep', 0, .25)), 2600), T['suit'] + i * .1 + k * .12 + .32, -21 - 2 * (k % 2))
    put(fx, reverb(fade(snd('shield', 0, .6), .01, .3), .6, .2), T['suit'] + i * .1 + 9 * .12 + .32, -21)
put(fx, fade(snd('forcefield', 0, 1.2), .2, .4), T['suit'] + .2, -22)
put(fx, fade(snd('jet', 0, .8), .08, .25), T['hop'] - .12, -11)                               # jets: the hop
put(fx, lp(fade(snd('groundimpact', 0, .8)), 1500), T['land'], -8); put(fx, lp(fade(snd('punch2', 0, .4)), 2500), T['land'], -11)
put(fx, lp(fade(snd('punch2', 0, .4)), 1800), T['stash'], -15)                               # scroll into the net
for k in range(4): put(fx, lp(fade(snd('punch', 0, .2)), 1000), 21.8 + k * .25, -24)          # Bunty runs to hide
put(fx, lp(fade(snd('whoosh1', 0, .6)), 2500), T['hood'] + .05, -16)                          # the drop
put(fx, lp(fade(snd('groundimpact', 0, .8)), 1100), T['hland'], -13)
put(fx, lp(fade(snd('punch', 0, .3)), 1800), T['grab'], -15)
for k in range(2): put(fx, lp(fade(snd('punch', 0, .2)), 1000), 26.1 + k * .25, -24)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.4), .02, 1.2), 2.2, .35), 1000), T['stop'], -13)    # "phir RUKA"
put(fx, reverb(fade(snd('crystal', 0, .9), .01, .5), 1.2, .3), T['glint'], -15)              # the eyes glint
put(fx, fade(snd('catgrowl', 0, 1.2), .05, .5), T['glint'] + .15, -24)
put(fx, fade(snd('punch', 0, .3)), T['end'], -9); put(fx, fade(snd('clang', 0, 1.2), .005, .6), T['end'] + .02, -18)
put(fx, fade(snd('punch', 0, .3)), T['tag'], -13); put(fx, fade(snd('punch', 0, .3)), T['days'], -14)

# ---------- own synth bed: sly groove at the table, lift for the promotion, march for SUIT UP, silence + low pulse for the hood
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
# sly sneaky groove (minor, staccato plucks) from the slam to the promotion
prog = [('E2', ['E3', 'G3', 'B3']), ('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C3', 'E3']), ('B1', ['B2', 'D#3', 'F#3'])]
mel = ['E4', 'G4', 'B4', 'G4', 'E4', 'F#4', 'G4', 'B3']
def groove(t0, t1, db=0, melody=True):
    i = 0
    while t0 + i * B < t1:
        tb = t0 + i * B; bar = (i // 4) % 4
        if i % 4 == 0: bass(tb, prog[bar][0], min(4 * B, t1 - tb), -13 + db); pad(tb, min(tb + 4 * B, t1 + .3), prog[bar][1], -21 + db, 1200)
        if i % 2 == 0: put(mus, lp(kick(.5, 50), 400), tb, -11 + db)
        put(mus, hat(i % 4 == 3), tb + B / 2, -25 + db)
        if melody and i % 2 == 1: pluck(tb + B / 2, mel[(i // 2) % 8], -22 + db)
        i += 1
groove(T['slam'], T['whip4'] + .1)
pad(T['whip4'], T['whip6'], ['E3', 'B3', 'E4', 'G#4'], -17, 1800)                                # promotion: major lift
for k in range(int((T['whip6'] - T['whip4']) / B)): put(mus, lp(kick(.4, 46), 300), T['whip4'] + k * B, -16)
# SUIT UP march: toms and kicks at 124 until the landing
i = 0
while T['suit'] - .1 + i * BM < T['land']:
    tb = T['suit'] - .1 + i * BM; put(mus, lp(kick(.4, 52), 400), tb, -9 if i % 2 == 0 else -13)
    if i % 2 == 1: put(mus, reverb(tom(120), .5, .15), tb, -12)
    put(mus, hat(), tb + BM / 2, -23); i += 1
pad(T['suit'], T['land'] + .2, ['E3', 'G#3', 'B3', 'E4'], -16, 2200); bass(T['suit'], 'E2', T['land'] - T['suit'], -12)
# hiding: tiptoe plucks, then the hood: low pulse, silence at the stop
for k in range(int((T['hood'] - 20.6) / B)): pluck(20.6 + k * B, ['E3', 'G3'][k % 2], -24)
pad(T['hood'], T['stop'], ['C#3', 'G3', 'A#3'], -17, 600)
for k in range(int((T['stop'] - T['hood']) / (B))): put(mus, lp(kick(.7, 40), 250), T['hood'] + k * B, -14)
pad(T['glint'], DUR + .5, ['E2', 'B2', 'G3'], -18, 900)
for k in range(int((DUR - T['end']) / (2 * B)) + 1): put(mus, lp(kick(.7, 42), 260), T['end'] + k * 2 * B, -14)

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
