"""Cover for Day 8 NAKSHA: Kaanta laughing in the net (t=9.6) + title block -> cover.jpg (1080x1920)"""
import subprocess, pathlib, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont
D = pathlib.Path(__file__).parent; FF = imageio_ffmpeg.get_ffmpeg_exe(); (D / '_check').mkdir(exist_ok=True)
subprocess.run([FF, '-y', '-v', 'error', '-ss', '9.6', '-i', str(D / 'reel.mp4'), '-frames:v', '1', str(D / '_check/cover_src.png')], check=True)
im = Image.open(D / '_check/cover_src.png').convert('RGB').resize((1080, 1920)); d = ImageDraw.Draw(im)
d.rectangle((0, 1240, 1080, 1560), fill=(14, 10, 8))
f1 = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 190); f2 = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 62)
for s, f, y, c in (('NAKSHA', f1, 1255, (255, 216, 106)), ('DAY 8 · DEEWAR YA JAAL?', f2, 1468, (255, 255, 255))):
    w = d.textlength(s, font=f); d.text(((1080 - w) / 2, y), s, font=f, fill=c, stroke_width=4, stroke_fill=(14, 10, 8))
im.save(D / 'cover.jpg', quality=92); print('cover ok')
