"""HERO ENTRY 01 sound: original phonk-style track made in code (no copyrighted music) + cinematic SFX from trailer/sfx_wav.
Slow-motion build 0-7 s, beat drop at 7.0, beat to the end at 14.0 (loops into the door burst). python mix.py -> _mix.wav"""
import json, numpy as np, soundfile as sf, pathlib, subprocess, imageio_ffmpeg
from scipy.signal import butter, sosfilt
D = pathlib.Path(__file__).parent; SR = 48000; DUR = 14.0; N = int(DUR * SR); FF = imageio_ffmpeg.get_ffmpeg_exe()
FX = D.parent / 'trailer' / 'sfx_wav'; rng = np.random.default_rng(11)
lp = lambda x, f: sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x, axis=0)
hp = lambda x, f: sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x, axis=0)
def reverb(x, rt=2.0, wet=.3):
    n = int(rt * SR); tt = np.arange(n) / SR; ir = rng.standard_normal((n, 2)) * np.exp(-6.9 * tt / rt)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
    L = len(x) + n; out = np.zeros((L, 2))
    for c in range(2): out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:L]
    out *= wet; out[:len(x)] += x * (1 - wet * .5); return out
def st(x): return np.stack([x, x], 1) if x.ndim == 1 else x
W = lambda t: t
def put(bus, x, at, db=0, raw=False):
    i = int((at if raw else W(at)) * SR); x = st(x) * 10 ** (db / 20)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(bus), i + len(x)); bus[i:j] += x[:j - i]
def snd(n, a=0, b=None):
    x, sr = sf.read(FX / f'{n}.wav'); x = st(x); return x[int(a * SR):(int(b * SR) if b else None)]
def fade(x, i=.01, o=.08):
    x = x.copy(); n = len(x); a, b = min(n, int(i * SR)), min(n, int(o * SR))
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x
T = lambda d: np.arange(int(d * SR)) / SR
def heavy(x, f=.62): n = len(x); idx = np.arange(0, n - 1, f); return np.stack([np.interp(idx, np.arange(n), x[:, c]) for c in range(2)], 1)


BPM = 130; B = 60 / BPM; TD = 7.0
mus = np.zeros((N + SR * 4, 2)); fx = np.zeros((N + SR * 4, 2))
def bus_put(bus, x, at, db=0):
    i = int(at * SR); x = st(x) * 10 ** (db / 20)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(bus), i + len(x)); bus[i:j] += x[:j - i]
# ---------- instruments (all synthesized) ----------
def kick808(dur=.9, f0=52, glide=0):
    t = T(dur); f = f0 * (1 + 2.2 * np.exp(-t * 38)) * (1 - glide * cl01(t / dur)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh(2.2 * np.sin(ph)) * np.exp(-t * 2.6) * np.minimum(1, t / .002); return x
cl01 = lambda x: np.clip(x, 0, 1)
def clap():
    t = T(.35); n = rng.standard_normal(len(t)); env = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, .011, .023)) * .5 + np.exp(-t * 14) * .5
    return hp(lp(n * env, 6000), 900)
def hat(open_=False):
    t = T(.25 if open_ else .06); n = rng.standard_normal(len(t)); return hp(n, 7000) * np.exp(-t * (12 if open_ else 70))
def cowbell(f, dur=.32):
    t = T(dur); x = sum(np.sign(np.sin(2 * np.pi * f * r * t)) for r in (1, 1.48)) * .5
    x = sosfilt(butter(2, [f * .8, f * 3.2], 'band', fs=SR, output='sos'), x) * np.exp(-t * 9) * np.minimum(1, t / .002); return x
def pad(t0, t1, freqs, db):
    t = T(t1 - t0); x = sum(np.sin(2 * np.pi * f * t * (1 + .002 * k)) for f in freqs for k in (-1, 1)) / (2 * len(freqs))
    x = lp(x, 900) * np.minimum(1, t / 1.2) * np.minimum(1, (t1 - t0 - t) / .3); bus_put(mus, np.stack([x, np.roll(x, 400)], 1), t0, db)
NOTE = lambda s: 440 * 2 ** ((('C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B').index(s[:-1]) - 9) / 12 + int(s[-1]) - 4)

# ---------- 0-7 s: slow-motion build ----------
pad(0, TD - .2, [NOTE('A2'), NOTE('E3'), NOTE('C4')], -16)
bus_put(fx, lp(heavy(fade(snd('groundimpact', 0, 1.2)), .7), 1500), 0, -4)                 # the gates burst open
bus_put(fx, reverb(lp(fade(snd('whoosh2', 0, .8)), 3000), 1.6, .3), 0, -10)
bus_put(fx, reverb(fade(snd('punch2', 0, .6)), 1.4, .3), 0, -4); bus_put(fx, lp(fade(snd('boom3', 0, 1.5), .002, .6), 2500), 0, -8)   # a hit on frame 0
bus_put(fx, fade(snd('fire', 0, 7.0), .3, .6), 0, -16)                                    # fire behind him
for k in range(int(TD / (2 * B))): bus_put(mus, lp(kick808(.7, 46), 400), .5 + k * 2 * B, -9 + .25 * k)   # slowed heartbeat kick
k, ts = 0, 1.6 + np.pi / 3.4 * .5                                                         # heavy slow-mo footsteps on the walk cycle
while ts < TD - .3:
    bus_put(fx, lp(heavy(fade(snd('robotstep', 0, .6), .005, .3), .45), 600), ts, -13); ts += np.pi / 3.4; k += 1
r = snd('riser'); r = r[:int(2.4 * SR)]; bus_put(fx, fade(r, .6, .05), TD - 2.45, -9)    # riser into the drop
bus_put(fx, lp(fade(snd('swordunsheath', 0, 1.0)), 6000), TD - .55, -9)                  # the sword comes up
# 6.75-7.0 near silence (the gap before the drop): duck everything
g = np.ones(len(mus)); a, b = int((TD - .25) * SR), int(TD * SR); g[a:b] = .12
mus *= g[:, None]; fx *= g[:, None]

# ---------- 7.0-14.0: the drop (phonk-style: 808, clap, hats, cowbell riff) ----------
bus_put(fx, lp(heavy(fade(snd('groundimpact', 0, 1.4)), .6), 1400), TD, -2)              # impact + shockwave
bus_put(fx, reverb(fade(snd('boom1', 0, 2.0), .005, .8), 2.2, .3), TD, -8)
bus_put(fx, reverb(lp(fade(snd('shimmer', 0, 1.2)), 6000), 1.4, .3), TD + .05, -14)
bus_put(fx, fade(snd('punch2', 0, .6)), TD + .15, -8)                                     # the name card slams in
bus_put(fx, lp(fade(snd('whoosh1', 0, .5)), 4000), 10.2 - .2, -12)                         # unfreeze
bus_put(fx, fade(snd('punch', 0, .3)), 10.5, -10)                                          # TAG KARO
bus_put(fx, fade(snd('crowdroar', 0, 3.0), .4, 1.2), 10.3, -22)
riff = ['A4', 'A4', 'C5', 'A4', 'E5', 'D5', 'C5', 'A4', 'G4', 'G4', 'C5', 'G4', 'E5', 'D5', 'C5', 'E5']
nb = int((DUR - TD) / B) + 1
for i in range(nb):
    t0 = TD + i * B
    if i % 4 in (0,) or i % 8 == 3: bus_put(mus, kick808(1.2 if i % 8 == 0 else .6, 49, .15 if i % 8 == 6 else 0), t0, -3)
    if i % 4 == 2: bus_put(mus, reverb(st(clap()), .6, .15), t0, -9)
    bus_put(mus, hat(i % 4 == 3), t0, -20); bus_put(mus, hat(), t0 + B / 2, -23)
    if i % 8 == 7: [bus_put(mus, hat(), t0 + B / 2 + j * B / 8, -24 + j) for j in range(4)]          # hat roll
    for h in (0, 1): bus_put(mus, cowbell(NOTE(riff[(2 * i + h) % 16])), t0 + h * B / 2, -13)
pad(TD, DUR + .5, [NOTE('A1'), NOTE('A2')], -14)

# ---------- master ----------
import sys
SFX_ONLY = '--sfx' in sys.argv     # hand-post copy: our own SFX only, quiet, the song is added in the Instagram app
mix = fx * 1.0 if SFX_ONLY else mus * 1.0 + fx * 1.0
mix = np.tanh(mix[:N] * 1.4) / 1.4
lufs_target = -21.0 if SFX_ONLY else -13.5
import re
def lufs(x):
    sf.write(D / '_tmp.wav', x.astype(np.float32), SR)
    o = subprocess.run([FF, '-v', 'info', '-i', str(D / '_tmp.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
l = lufs(mix); mix = mix * 10 ** ((lufs_target - l) / 20)
pk = np.abs(mix).max(); mix = mix / pk * .97 if pk > .97 else mix
mix[-int(.03 * SR):] *= np.linspace(1, 0, int(.03 * SR))[:, None]
sf.write(D / ('_sfx.wav' if SFX_ONLY else '_mix.wav'), mix.astype(np.float32), SR); print('mix ok', round(l, 1), '->', lufs_target, 'LUFS, peak', round(float(np.abs(mix).max()), 2))
