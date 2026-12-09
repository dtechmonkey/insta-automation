"""Day 8 NAKSHA sound: voices (free Gemini TTS, audio/*_t1.wav) + cinematic SFX from trailer/sfx_wav + our own synth bed.
No third-party music. python mix.py -> _mix.wav (-14 LUFS). Times match C:/Claude/stickman/films/akhiri08/film.js."""
import numpy as np, soundfile as sf, pathlib, subprocess, re, imageio_ffmpeg
from scipy.signal import butter, sosfilt
D = pathlib.Path(__file__).parent; SR = 48000; DUR = 29.0; N = int(DUR * SR); FF = imageio_ffmpeg.get_ffmpeg_exe()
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
V = {'N0': 0.25, 'B1': 4.6, 'K1': 8.4, 'N1': 12.2, 'B2': 20.3, 'N2': 23.6}
for k, at in V.items():
    x, sr = sf.read(D / f'audio/{k}_t1.wav'); idx = np.arange(0, len(x) - 1, sr / SR); x = np.interp(idx, np.arange(len(x)), x)
    x = hp(x, 90); x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * .12
    if k[0] == 'K': x = reverb(x, .5, .12)
    put(vox, reverb(fade(x, .005, .04), .7, .1), at, 0)

# ---------- cinematic SFX on the beats
T = dict(thrash=[0.0, 0.85, 1.7], whip1=2.35, slam=4.95, map=6.45, whip2=8.0, laugh=8.5, react=10.6, sword=12.55, whip3=13.7,
         H=[14.35, 15.65, 16.95, 18.25], line=19.25, whip4=20.05, crane=23.3, end=24.0, tag=25.6)
put(fx, fade(snd('fire', 0, 29), .4, 1.0), 0, -27)                                       # torches all the way
for t in T['thrash']:
    put(fx, lp(fade(snd('whoosh1', 0, .45)), 2500), t, -15); put(fx, lp(fade(snd('punch', 0, .3)), 1800), t + .06, -17)
put(fx, lp(fade(snd('robotstep', 0, .5)), 500), 0.02, -14)                               # the frame creaks on frame 0
for t in (T['whip1'], T['whip2'], T['whip3'], T['whip4']): put(fx, fade(snd('whoosh2', 0, .7)), t - .08, -11)
put(fx, reverb(lp(fade(snd('shimmer', 0, 1.2)), 5000), 1.2, .3), 2.75, -20)              # the map is revealed
put(fx, lp(fade(snd('punch2', 0, .6)), 3500), T['slam'], -5); put(fx, lp(fade(snd('groundimpact', 0, 1.0)), 900), T['slam'], -9)
put(fx, lp(fade(snd('boom3', 0, 1.4), .002, .5), 1800), T['slam'], -14)
put(fx, reverb(fade(snd('forcefield', 0, 1.4), .2, .6), 1.4, .3), T['map'], -22)          # red glow on the wall
put(fx, fade(snd('catgrowl', 0, 1.6), .05, .5), T['laugh'] - .25, -20)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.2), .01, 1.0), 2.0, .3), 1200), T['laugh'], -15)  # the threat lands
put(fx, fade(snd('punch', 0, .3)), T['react'], -13)
put(fx, fade(snd('swordunsheath', 0, 1.0)), T['sword'] - .1, -7); put(fx, fade(snd('crowdcheer', 0, 2.2), .1, .8), T['sword'] + .1, -19)
r = snd('riser')[:int(.7 * SR)]; put(fx, fade(r, .2, .03), T['H'][0] - .7, -14)
for i, h in enumerate(T['H']):
    king = i == 3
    put(fx, lp(fade(snd('whoosh1', 0, .5)), 5000), h - .38, -13)
    put(fx, lp(fade(snd('groundimpact', 0, 1.2)), 1500), h, -4 if king else -7); put(fx, fade(snd('punch2', 0, .5)), h + .01, -9)
    put(fx, lp(fade(snd('boom3', 0, 1.2), .002, .5), 2200), h, -10 if king else -14)
    if king: put(fx, reverb(fade(snd('boom1', 0, 2.0), .005, .8), 2.0, .3), h, -9); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.2)), 6000), 1.4, .3), h + .05, -14)
    put(fx, fade(snd('swordslash', 0, .5)), h + .55, -18)
put(fx, fade(snd('crowdroar', 0, 3.0), .3, 1.2), T['H'][3] + .1, -18)
put(fx, fade(snd('crowdcheer', 0, 2.0), .1, .8), T['line'] + .2, -15)
put(fx, lp(fade(snd('whoosh2', 0, 1.0), .2, .4), 3000), T['crane'], -14)
put(fx, fade(snd('punch', 0, .3)), T['end'], -9); put(fx, fade(snd('clang', 0, 1.2), .005, .6), T['end'] + .02, -18)
put(fx, fade(snd('punch', 0, .3)), T['tag'], -13)

# ---------- own synth bed: tense pad, heartbeat kicks, then a war groove from the sword raise
B = 60 / 112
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
pad(0, 12.6, ['D3', 'A3', 'F4'], -17); pad(7.9, 12.4, ['C#3', 'G3'], -19, 600)                   # tension, darker under the laugh
for k in range(int(12.4 / (2 * B))): put(mus, lp(kick(.6, 44), 300), .3 + k * 2 * B, -12)       # heartbeat
prog = [('D2', ['D3', 'F3', 'A3']), ('A#1', ['A#2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C#3', 'E3'])]
t0 = T['sword']; i = 0
while t0 + i * B < DUR - .2:
    tb = t0 + i * B; bar = (i // 4) % 4; quiet = 20.2 <= tb < 23.4      # thin out under Bunty's last line
    if i % 4 == 0:
        bass(tb, prog[bar][0], 4 * B, -12); pad(tb, tb + 4 * B, prog[bar][1], -21 if quiet else -18, 1400)
    if i % 2 == 0 or (i % 8 == 7): put(mus, lp(kick(.5, 50), 400), tb, -9 if not quiet else -15)
    if i % 4 == 2 and not quiet: put(mus, reverb(tom(95), .8, .2), tb, -12)
    put(mus, hat(i % 4 == 3), tb + B / 2, -24); put(mus, hat(), tb, -27)
    if i % 8 == 6 and not quiet: [put(mus, reverb(tom(130 - 12 * j), .5, .15), tb + j * B / 4, -15) for j in range(4)]   # war-drum fill
    i += 1
pad(T['end'], DUR + .5, ['D3', 'A3', 'D4', 'F4'], -16, 2000)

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
