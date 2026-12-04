"""Cover for HERO ENTRY 01: the freeze-frame (name card) from reel.mp4 + a small HERO ENTRY tag -> cover.jpg (1080x1920)"""
import subprocess, pathlib, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont
D = pathlib.Path(__file__).parent; FF = imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([FF, '-y', '-v', 'error', '-ss', '8.6', '-i', str(D / 'reel.mp4'), '-frames:v', '1', str(D / '_check/cover_src.png')], check=True)
im = Image.open(D / '_check/cover_src.png').convert('RGB').resize((1080, 1920)); d = ImageDraw.Draw(im)
f = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', 96); s = 'HERO ENTRY 🔥'.replace(' 🔥', ''); w = d.textlength(s, font=f)
d.rounded_rectangle(((1080 - w) / 2 - 34, 330, (1080 + w) / 2 + 34, 470), 24, fill=(14, 10, 8))
d.text(((1080 - w) / 2, 348), s, font=f, fill=(255, 216, 106))
im.save(D / 'cover.jpg', quality=92); print('cover ok')
