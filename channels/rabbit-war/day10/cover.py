"""Cover for Day 10 PEECHHA: Bunty holds up Kaanta's map (t=18.0) + title block -> cover.jpg (1080x1920)"""
import subprocess, pathlib, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont
D = pathlib.Path(__file__).parent; FF = imageio_ffmpeg.get_ffmpeg_exe(); (D / '_check').mkdir(exist_ok=True)
subprocess.run([FF, '-y', '-v', 'error', '-ss', '18.0', '-i', str(D / 'reel.mp4'), '-frames:v', '1', str(D / '_check/cover_src.png')], check=True)
im = Image.open(D / '_check/cover_src.png').convert('RGB').resize((1080, 1920)); d = ImageDraw.Draw(im)
d.rectangle((0, 1240, 1080, 1560), fill=(14, 10, 8))
f1 = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 128); f2 = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 62)
for s, f, y, c in (('KAANTA KA NAQSHA!', f1, 1255, (255, 216, 106)), ('DAY 10 · JALAO YA DHOKHA?', f2, 1468, (255, 255, 255))):
    w = d.textlength(s, font=f); d.text(((1080 - w) / 2, y), s, font=f, fill=c, stroke_width=4, stroke_fill=(14, 10, 8))
im.save(D / 'cover.jpg', quality=92); print('cover ok')
