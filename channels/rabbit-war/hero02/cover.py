"""Cover for HERO ENTRY 02: the line-up frame (heroes with their @ tags) from reel.mp4 + RAJA KI ENTRY title -> cover.jpg (1080x1920)"""
import subprocess, pathlib, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont
D = pathlib.Path(__file__).parent; FF = imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([FF, '-y', '-v', 'error', '-ss', '5.25', '-i', str(D / 'reel.mp4'), '-frames:v', '1', str(D / '_check/cover_src.png')], check=True)
im = Image.open(D / '_check/cover_src.png').convert('RGB').resize((1080, 1920)); d = ImageDraw.Draw(im)
d.rectangle((0, 1250, 1080, 1520), fill=(14, 10, 8))       # hide the burned caption under the title block
def ctext(s, y, size, fill, pad=34, box=None):
    f = ImageFont.truetype('C:/Windows/Fonts/impact.ttf', size); w = d.textlength(s, font=f)
    if box: d.rounded_rectangle(((1080 - w) / 2 - pad, y - 14, (1080 + w) / 2 + pad, y + size * 1.12), 24, fill=box)
    d.text(((1080 - w) / 2, y), s, font=f, fill=fill, stroke_width=0 if box else 8, stroke_fill=(14, 10, 8))
ctext('RAJA KI ENTRY', 1270, 150, (255, 216, 106))
ctext('HERO ENTRY #2 · TUM BHI HERO HO', 1440, 58, (255, 255, 255))
im.save(D / 'cover.jpg', quality=92); print('cover ok')
