"""Cover for Day 13 PATA KARO: Bunty reaches for the tent with the shadow inside (t=29.4) + title block -> cover.jpg (1080x1920)"""
import subprocess, pathlib, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont
D = pathlib.Path(__file__).parent; FF = imageio_ffmpeg.get_ffmpeg_exe(); (D / '_check').mkdir(exist_ok=True)
subprocess.run([FF, '-y', '-v', 'error', '-ss', '29.4', '-i', str(D / 'reel.mp4'), '-frames:v', '1', str(D / '_check/cover_src.png')], check=True)
im = Image.open(D / '_check/cover_src.png').convert('RGB').resize((1080, 1920)); d = ImageDraw.Draw(im)
d.rectangle((0, 1230, 1080, 1550), fill=(14, 10, 8))
f1 = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 128); f2 = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 62)
for s, f, y, c in (('TENT MEIN KAUN?', f1, 1245, (255, 216, 106)), ('DAY 13 · KHOLO YA RUKO?', f2, 1458, (255, 255, 255))):
    w = d.textlength(s, font=f); d.text(((1080 - w) / 2, y), s, font=f, fill=c, stroke_width=4, stroke_fill=(14, 10, 8))
im.save(D / 'cover.jpg', quality=92); print('cover ok')
