"""Local transcript + word times (faster-whisper, Hindi), Idle priority: python _asr.py N0 B1 ..."""
import sys, pathlib, wave, psutil
psutil.Process().nice(psutil.IDLE_PRIORITY_CLASS)
import numpy as np
from faster_whisper import WhisperModel
D = pathlib.Path(__file__).parent
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=1)
for i in sys.argv[1:]:
    with wave.open(str(D / f'audio/{i}_t1.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; sr = w.getframerate()
    x = np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype(np.float32)
    seg, _ = m.transcribe(x, language='hi', beam_size=5, word_timestamps=True)
    print(i, '|', ' '.join(f'{w.word.strip()}@{w.start:.2f}' for s in seg for w in s.words), flush=True)
