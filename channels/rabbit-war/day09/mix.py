"""Day 9 JAAL sound: voices (free Gemini TTS, audio/*_t1.wav) + cinematic SFX from trailer/sfx_wav + our own synth bed.
No third-party music. python mix.py -> _mix.wav (-14 LUFS). Times match C:/Claude/stickman/films/akhiri09/film.js."""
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
V = {'N0': 0.25, 'B1': 3.55, 'N1': 7.55, 'B2': 11.45, 'N2': 21.55, 'N3': 25.0}
for k, at in V.items():
    x, sr = sf.read(D / f'audio/{k}_t1.wav'); idx = np.arange(0, len(x) - 1, sr / SR); x = np.interp(idx, np.arange(len(x)), x)
    x = hp(x, 90); x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * .12
    if k[0] == 'K': x = reverb(x, .5, .12)
    put(vox, reverb(fade(x, .005, .04), .7, .1), at, 0)

# ---------- cinematic SFX on the beats
T = dict(fall=0.42, run=1.3, grab=2.9, cut=5.35, whip1=6.95, stab=8.3, vote=8.45, whip2=11.05, yell=11.6, sword=13.2,
         H=[15.0, 16.45, 17.9, 19.35], pull=17.6, up=20.6, wide=20.2, whip3=21.3, peek=22.3, glint=23.2, drop=24.2, end=24.8, tag=26.4, days=27.2)
put(fx, fade(snd('fire', 0, 29.5), .4, 1.0), 0, -27)                                       # torches all the way
put(fx, fade(snd('rain', 0, 29.5), 1.0, 1.0), 0, -36)                                      # night air
# frame 0: the cut net drops and hits the ground
put(fx, lp(fade(snd('whoosh1', 0, .45)), 3000), 0.0, -14)
put(fx, lp(fade(snd('groundimpact', 0, 1.0)), 1200), T['fall'], -6); put(fx, lp(fade(snd('punch2', 0, .5)), 2500), T['fall'], -9)
put(fx, lp(fade(snd('boom3', 0, 1.2), .002, .5), 1500), T['fall'], -15)
for k in range(5): put(fx, lp(fade(snd('punch', 0, .25)), 900), T['run'] + k * .3, -22)   # Bunty's running feet
put(fx, lp(fade(snd('punch', 0, .3)), 2200), T['grab'], -13)                               # grabs the rope
put(fx, reverb(fade(snd('swordslash', 0, .5)), 1.0, .3), T['cut'] - .1, -12)                # the clean cut, heard
put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 6000), 1.2, .3), T['cut'], -17)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.0), .01, 1.0), 1.8, .3), 1200), T['cut'] + .05, -15)
for t in (T['grab'] + .1, T['whip1'], T['whip2'], T['whip3']): put(fx, fade(snd('whoosh2', 0, .7)), t - .08, -11)
put(fx, fade(snd('swordunsheath', 0, .8)), T['stab'] - .5, -15)
put(fx, lp(fade(snd('punch2', 0, .5)), 3500), T['stab'], -6); put(fx, fade(snd('clang', 0, .8), .002, .4), T['stab'] + .01, -16)
put(fx, reverb(fade(snd('forcefield', 0, 1.4), .2, .6), 1.4, .3), T['stab'] + .1, -22)     # red glow on the wall
put(fx, fade(snd('punch', 0, .3)), T['vote'], -10); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 7000), 1.0, .2), T['vote'] + .05, -18)
put(fx, fade(snd('swordunsheath', 0, 1.0)), T['sword'] - .1, -7); put(fx, fade(snd('crowdcheer', 0, 2.2), .1, .8), T['sword'] + .1, -19)
# hammers on stakes (two heroes), wood on wood
for ph in (0.0, 0.31):
    for n in range(1, 40):
        s_ = ph + n / 1.5
        if T['whip2'] < s_ < 20.0: put(fx, lp(fade(snd('punch', 0, .22)), 1400), s_, -17 - 3 * (n % 2))
for t in T['H']: put(fx, lp(fade(snd('whoosh1', 0, .4)), 5000), t - .3, -16); put(fx, fade(snd('punch', 0, .3)), t + .05, -14)
for k in range(int((T['up'] - T['pull']) * 1.2)): put(fx, lp(fade(snd('robotstep', 0, .4)), 700), T['pull'] + k / 1.2 + .3, -19)   # pulley creaks
put(fx, lp(fade(snd('groundimpact', 0, 1.0)), 1500), T['up'], -10); put(fx, fade(snd('crowdcheer', 0, 2.4), .1, .9), T['up'] + .1, -14)
# the watcher on the wall
put(fx, lp(fade(snd('whoosh2', 0, 1.2), .3, .5), 2000), T['whip3'], -15)
put(fx, lp(reverb(fade(snd('boom1', 0, 2.4), .02, 1.2), 2.2, .35), 900), T['peek'], -13)
put(fx, reverb(fade(snd('sparkler1', 0, .6), .005, .3), 1.4, .35), T['glint'], -19); put(fx, reverb(lp(fade(snd('shimmer', 0, 1.0)), 8000), 1.4, .35), T['glint'], -15)
put(fx, lp(fade(snd('whoosh1', 0, .5)), 2000), T['drop'], -15)
put(fx, fade(snd('punch', 0, .3)), T['end'], -9); put(fx, fade(snd('clang', 0, 1.2), .005, .6), T['end'] + .02, -18)
put(fx, fade(snd('punch', 0, .3)), T['tag'], -13); put(fx, fade(snd('punch', 0, .3)), T['days'], -14)

# ---------- own synth bed: tense pad and heartbeat to the sword raise, a war groove while they build, silence-ish for the watcher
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
pad(0, 13.3, ['D3', 'A3', 'F4'], -17); pad(5.2, 7.2, ['C#3', 'G3'], -18, 600)                    # tension, darker on the cut rope
for k in range(int(13.0 / (2 * B))): put(mus, lp(kick(.6, 44), 300), .3 + k * 2 * B, -12)        # heartbeat
prog = [('D2', ['D3', 'F3', 'A3']), ('A#1', ['A#2', 'D3', 'F3']), ('C2', ['C3', 'E3', 'G3']), ('A1', ['A2', 'C#3', 'E3'])]
t0 = T['sword']; i = 0
while t0 + i * B < T['whip3']:
    tb = t0 + i * B; bar = (i // 4) % 4
    if i % 4 == 0: bass(tb, prog[bar][0], 4 * B, -12); pad(tb, tb + 4 * B, prog[bar][1], -18, 1400)
    if i % 2 == 0 or (i % 8 == 7): put(mus, lp(kick(.5, 50), 400), tb, -9)
    if i % 4 == 2: put(mus, reverb(tom(95), .8, .2), tb, -12)
    put(mus, hat(i % 4 == 3), tb + B / 2, -24); put(mus, hat(), tb, -27)
    if i % 8 == 6: [put(mus, reverb(tom(130 - 12 * j), .5, .15), tb + j * B / 4, -15) for j in range(4)]   # war-drum fill
    i += 1
pad(T['whip3'], T['end'], ['C#3', 'G3', 'A#3'], -16, 500)                                           # the watcher: low, uneasy
for k in range(4): put(mus, lp(kick(.7, 40), 250), T['peek'] + k * 2 * B, -13)
pad(T['end'], DUR + .5, ['D3', 'A3', 'D4', 'F4'], -16, 2000)
for k in range(int((DUR - T['end']) / B)):
    tb = T['end'] + k * B; put(mus, lp(kick(.5, 50), 400), tb, -14 if k % 2 == 0 else -20); put(mus, hat(), tb + B / 2, -27)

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
