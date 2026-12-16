"""Day 15 voices, edge-tts backup (Gemini TTS gave 429 on the one allowed try). Same lines as tts.py. -> audio/<id>_t1.wav (24 kHz mono)"""
import asyncio, subprocess, pathlib, re, edge_tts, imageio_ffmpeg
D = pathlib.Path(__file__).parent; FF = imageio_ffmpeg.get_ffmpeg_exe()
src = (D / 'tts.py').read_text(encoding='utf-8'); a = src.index('LINES = {'); ns = {}; exec(src[a:src.index('args = [a for a')], ns)
V = {'N': ('hi-IN-MadhurNeural', '+12%', '-6Hz'), 'B': ('hi-IN-MadhurNeural', '+22%', '+38Hz'), 'M': ('hi-IN-MadhurNeural', '-18%', '-26Hz')}
async def go():
    for g, ls in ns['LINES'].items():
        for i, t in ls:
            if (D / f'audio/{i}_t1.wav').exists(): continue
            v, r, p = V[g]; m = D / f'audio/{i}.mp3'
            for k in range(8):   # the service sometimes returns no audio for a good line
                try: await edge_tts.Communicate(t, v, rate=r, pitch=p).save(str(m)); break
                except edge_tts.exceptions.NoAudioReceived: print('no audio', i, k, flush=True); await asyncio.sleep(45)
            else: raise SystemExit(f'edge-tts gave no audio for {i}')
            subprocess.run([FF, '-y', '-v', 'error', '-i', str(m), '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '24000', '-ac', '1', str(D / f'audio/{i}_t1.wav')], check=True); m.unlink()
asyncio.run(go())
