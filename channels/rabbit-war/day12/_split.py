"""Re-split a group take at the quietest point near given times: python _split.py N 4.1,9.7,13.8,16.95"""
import sys, wave, numpy as np, pathlib
D = pathlib.Path(__file__).parent; g = sys.argv[1]; near = [float(v) for v in sys.argv[2].split(',')]
ids = {'N': ['N1', 'N2', 'N3', 'N4', 'N5'], 'B': ['B0', 'B1', 'B2'], 'K': ['K1', 'K2']}[g]
with wave.open(str(D / f'audio/{g}_t1.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
sr = 24000; hop = 240; e = np.array([np.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x) - hop, hop)]); th = e.max() * .04
def edge(a, b, first):  # first/last voiced hop in [a,b)
    v = np.where(e[a:b] >= th)[0]; return a + (v[0] if first else v[-1] + 1)
cuts = []
for t in near:
    c = int(t * sr / hop); lo, hi = c - 30, c + 30; cuts.append(lo + int(np.argmin(e[lo:hi])))
bounds = [0] + cuts + [len(e)]
for k, i in enumerate(ids):
    a = edge(bounds[k], bounds[k + 1], True); b = edge(bounds[k], bounds[k + 1], False)
    seg = x[max(0, a - 4) * hop:(b + 6) * hop]
    with wave.open(str(D / f'audio/{i}_t1.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(seg, -1, 1) * 32767).astype(np.int16).tobytes())
    print(i, round(len(seg) / sr, 2), 's  from', round(a * hop / sr, 2))
