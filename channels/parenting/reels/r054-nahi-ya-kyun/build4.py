"""r054 v2 "Nahi ya Kyun?" (model: You vs You ep11_stairs, user's rebuild 13 Dec 2026).
Full-bleed halves: TOP = sage family (Papa explains KYUN), BOTTOM = mustard family (Papa says only NAHI).
Hook "18 SAAL BAAD" over the 19 payoff -> whoosh to 6 -> per age: both pairs CLIMB to the landing, the bottom son ASKS
(lip-synced BC clip), bottom Papa (B clip), top Papa (T clip), meter "KHUD KA BREAK" moves -> 18 (son asks "aap aage
nahi aaoge?") -> 19 (inner voice vs echoes, meter 100 vs 0) -> close line + comment ask. add_endcard.py appends the card.
Run: python build2.py -> _build/r054_preview.mp4 (then: python add_endcard.py)"""
import re
import subprocess
import wave
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

D = Path(__file__).parent
C, A, B = D / "clips", D / "audio", D / "_build"
B.mkdir(exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1080, 1920, 24
HH = 948                      # height of each half
TOPY, BOTY = 0, H - HH        # bottom half starts at 972; 24 px seam
ASP = W / HH
SW, SH = 1280, 720            # source clip size
CREAM = (247, 242, 232)
SAGE, SAGE_D = (112, 146, 104), (62, 98, 58)
MUST, MUST_D = (214, 160, 52), (150, 98, 18)
GOLD = (255, 205, 70)
INK = (40, 30, 22)
F = "C:/Windows/Fonts/"
f_big = ImageFont.truetype(F + "georgiab.ttf", 132)
f_age = ImageFont.truetype(F + "georgiab.ttf", 104)
f_age_s = ImageFont.truetype(F + "segoeuib.ttf", 44)
f_pill = ImageFont.truetype(F + "segoeuib.ttf", 34)
f_chip = ImageFont.truetype(F + "segoeuib.ttf", 30)
f_sub = ImageFont.truetype(F + "segoeuib.ttf", 46)
f_who = ImageFont.truetype(F + "segoeuib.ttf", 30)
f_hk = ImageFont.truetype(F + "segoeuib.ttf", 56)
f_m = ImageFont.truetype(F + "segoeuib.ttf", 24)
f_close = ImageFont.truetype(F + "segoeuib.ttf", 54)
f_hook = ImageFont.truetype(F + "georgiab.ttf", 132)
while ImageDraw.Draw(Image.new("RGB", (1, 1))).textlength("18 SAAL BAAD", font=f_hook) > W - 90:
    f_hook = ImageFont.truetype(F + "georgiab.ttf", f_hook.size - 4)

# ---------------- crop keyframes (t_src, centre_x, crop_height) in source pixels ----------------
CROP = {
    "BC6": [(0, 520, 640), (3.2, 560, 720)], "TC6": [(0, 520, 640), (3.8, 560, 700), (4.9, 790, 720)],
    "BC10": [(0, 600, 640), (3.4, 760, 720)], "TC10": [(0, 620, 640), (2.3, 700, 680), (4.0, 600, 720)],
    "BC15": [(0, 590, 680), (3.6, 640, 720)], "TC15": [(0, 560, 690)],
    "BC18": [(0, 670, 680), (3.6, 680, 720)], "TC18": [(0, 420, 640), (2.3, 470, 680), (4.3, 500, 720), (7.7, 540, 720)],
    "B6": [(0, 760, 720)], "T6": [(0, 780, 720)], "B10": [(0, 700, 720)], "T10": [(0, 720, 720)],
    "B15": [(0, 600, 720)], "T15": [(0, 560, 720)], "B18": [(0, 680, 720)], "T18": [(0, 680, 720)],
    "BC10n": [(0, 560, 720), (3.0, 630, 720)], "TC10n": [(0, 620, 720)], "TC15n": [(0, 560, 720), (7.9, 640, 720)],
    "B18n": [(0, 700, 720), (3.0, 640, 720), (6.4, 540, 720)],
    "B19": [(0, 600, 720), (3.0, 450, 720), (5.0, 330, 720)], "T19": [(0, 860, 720)],
}
SKIP = {"TC6": (3.8, 4.9), "B18n": (4.85, 6.2)}    # Veo ghosting cross-fades (B18n tail plays under T18 in v4ages)

SUBS = {
    "B6": "Nahi beta, bas. Chalo.",
    "T6": "Nahi beta. Zyada screen se aankhein thakti hain, aur neend bhaag jaati hai.",
    "B10": "Bola na, nahi! Dimaag kharaab hai kya?",
    "T10": "Game tum chalao, game tumhein nahi.",
    "B15": "Unke saath dikhe na, toh dekh lena!",
    "T15": "Dost woh, jo tumhein upar le jaaye.",
    "B18": "Ab tum bade ho gaye. Apna dekh lo.",
    "B18n": "Beta, ab aage tumhein akele chalna hai.",
    "T18": "Ab main nahi rokunga. Ab tumhein pata hai, kyun.",
    "BC6": "Papa, bas ek aur cartoon! Please!",
    "BC10": "Papa, bas ek level aur... phir pakka so jaaunga!",
    "BC10n": "Papa, bas ek level aur... phir pakka so jaaunga!",
    "BC15": "Papa, aaj bas ek din... sab ja rahe hain!",
    "BC18": "Papa, aap aage nahi aaoge?",
}
# father clips: (play_from, play_to, speech_start, speech_end) from audio/_asr.txt (v1)
WIN = {"B6": (0.0, 3.4, 0.0, 3.0), "T6": (0.0, 7.0, 0.0, 6.7), "B10": (0.0, 3.9, 0.0, 3.56), "T10": (3.5, 6.6, 3.55, 6.32),
       "B15": (0.0, 3.4, 0.0, 3.08), "T15": (0.0, 3.35, 0.0, 3.25), "B18": (0.0, 3.5, 0.0, 3.16), "B18n": (0.0, 4.9, 0.62, 4.28), "T18": (0.0, 4.6, 0.0, 4.24)}
# v4ages (14 Dec): kind Papa cut to the punchline for 10 and 15; 18 has no son question (B18n starts at 0.0 for a beat)
TALK = 1.15
PSPEED = {"B10": 1.05}          # angry line: less speed-up so the words do not run together
PAUSE = {"B10": (0.57, 0.22)}    # pause after "Bola na," (user, 13 Dec)
ECHO1 = ("T10", 3.55, 6.40)   # "Game tum chalao, game tumhein nahi."
ECHO2 = ("T15", 0.00, 3.30)   # "Dost woh, jo tumhein upar le jaaye."


def asr_window(clip, default):
    """speech start/end of the son's line from the latest audio/_asr.txt entry"""
    s = None
    for line in (A / "_asr.txt").read_text(encoding="utf-8").splitlines():
        if re.search(rf"[\\/]{clip}\.mp4 ", line):
            m = re.search(r"speech ([\d.]+)-([\d.]+)", line)
            if m:
                s = (float(m.group(1)), float(m.group(2)))
    return s or default


AUD = []   # (src, src_start, src_dur, timeline_start, volume, tempo, echo)
SFX = []   # (name, time)
nf = 0


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def crop_box(clip, t):
    ks = CROP[clip]
    if t <= ks[0][0]:
        cx, h = ks[0][1], ks[0][2]
    elif t >= ks[-1][0]:
        cx, h = ks[-1][1], ks[-1][2]
    else:
        for (t0, c0, h0), (t1, c1, h1) in zip(ks, ks[1:]):
            if t0 <= t <= t1:
                u = ease((t - t0) / max(1e-6, t1 - t0))
                cx, h = c0 + (c1 - c0) * u, h0 + (h1 - h0) * u
                break
    w = h * ASP
    cx = min(max(cx, w / 2), SW - w / 2)
    cy = SH - h / 2 if h < SH else SH / 2          # keep the floor/stairs: anchor low
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


class Src:
    """plays a clip from `start` at `speed`, cropped to a half; holds the last frame when the clip ends"""

    def __init__(self, clip, start=0.0, speed=1.0):
        self.clip, self.t, self.speed = clip, start, speed
        self.p = subprocess.Popen([FF, "-v", "error", "-ss", f"{start:.3f}", "-i", str(C / f"{clip}.mp4"),
                                   "-vf", f"fps={FPS * 2}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                                  stdout=subprocess.PIPE)
        self.fpos = start          # time of the next decoded source frame (decoded at 48 fps)
        self.raw = None
        self.last = None

    def _advance_to(self, t):
        while self.fpos <= t + 1e-6:
            b = self.p.stdout.read(SW * SH * 3)
            if len(b) < SW * SH * 3:
                self.fpos = 1e9
                break
            self.raw = Image.frombytes("RGB", (SW, SH), b)
            self.fpos += 1 / (FPS * 2)

    def next(self):
        sk = SKIP.get(self.clip)
        if sk and sk[0] <= self.t < sk[1]:
            self.t = sk[1]
        self._advance_to(self.t)
        img = self.raw.crop(crop_box(self.clip, min(self.t, 7.95))).resize((W, HH), Image.LANCZOS)
        self.last = img
        self.t += self.speed / FPS
        return img

    def close(self):
        try:
            self.p.stdout.close(); self.p.kill()
        except Exception:
            pass


class Hold:
    def __init__(self, img):
        self.img = img

    def next(self):
        return self.img


def dim(img, amt):
    return Image.blend(img, Image.new("RGB", img.size, (16, 12, 10)), amt) if amt > 0 else img


VID = B / "_video4.mp4"
enc = subprocess.Popen([FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                        "-i", "-", "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", str(VID)],
                       stdin=subprocess.PIPE)


def emit(img):
    global nf
    enc.stdin.write(img.convert("RGB").tobytes())
    nf += 1


def now():
    return nf / FPS


# ---------------- overlays ----------------
STATE = {"age": None, "mt": 20.0, "mb": 20.0}


def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=font) > maxw and cur:
            lines.append(cur); cur = wd
        else:
            cur = t
    return lines + [cur]


def ctext(d, cx, y, text, font, fill, stroke=0, sf=(0, 0, 0)):
    d.text((cx - d.textlength(text, font=font) / 2, y), text, font=font, fill=fill, stroke_width=stroke, stroke_fill=sf)


def layer():
    return Image.new("RGBA", (W, H), (0, 0, 0, 0))


def put(fr, lay, k=1.0):
    if k < 1:
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * k)))
    fr.paste(lay, (0, 0), lay)


def chips(d):
    for y, txt, col in ((140, "KYUN samjhane wale Papa", SAGE_D), (BOTY + 26, "Sirf NAHI bolne wale Papa", MUST_D)):
        tw = d.textlength(txt, font=f_chip)
        d.rounded_rectangle([34, y, 34 + tw + 34, y + 46], 23, fill=col + (235,))
        d.text((51, y + 5), txt, font=f_chip, fill="white")


def meter(d, y, val, col, pop=0.0):
    x0, x1 = 700, 1046
    d.text((x0, y - 2), "KHUD KA BREAK", font=f_m, fill="white", stroke_width=3, stroke_fill=(0, 0, 0))
    pct = f"{int(round(val))}%"
    d.text((x1 - d.textlength(pct, font=f_m), y - 2), pct, font=f_m, fill="white", stroke_width=3, stroke_fill=(0, 0, 0))
    by = y + 32
    d.rounded_rectangle([x0, by, x1, by + 26], 13, fill=(20, 16, 12, 200), outline=(255, 255, 255, 220), width=2)
    fw = (x1 - x0 - 6) * max(0.0, min(100.0, val)) / 100
    if fw > 4:
        c = tuple(min(255, int(v + (255 - v) * pop)) for v in col)
        d.rounded_rectangle([x0 + 3, by + 3, x0 + 3 + fw, by + 23], 10, fill=c + (255,))


def seam_pill(d, txt):
    if not txt:
        return
    tw = d.textlength(txt, font=f_pill)
    x0 = (W - tw) / 2 - 26
    d.rounded_rectangle([x0, BOTY - 12 - 34, x0 + tw + 52, BOTY - 12 + 22], 28, fill=(247, 242, 232, 245),
                        outline=INK + (255,), width=3)
    d.text((x0 + 26, BOTY - 12 - 30), txt, font=f_pill, fill=INK)


def sub(d, half, who, line, k, col):
    if k <= 0:
        return
    lines = wrap(d, line, f_sub, W - 120)
    lh = f_sub.size + 10
    bottom = (TOPY + HH - 40) if half == 0 else 1560
    y0 = bottom - lh * len(lines)
    ww = d.textlength(who, font=f_who) + 30
    d.rounded_rectangle([(W - ww) / 2, y0 - 50, (W + ww) / 2, y0 - 10], 20, fill=col + (int(235 * k),))
    ctext(d, W / 2, y0 - 47, who, f_who, (255, 255, 255, int(255 * k)))
    for i, l in enumerate(lines):
        ctext(d, W / 2, y0 + i * lh, l, f_sub, (255, 255, 255, int(255 * k)), 5, (15, 12, 10, int(255 * k)))


def strength(t, a0, a1, fade=0.15):
    return max(0.0, min(1.0, (t - (a0 - fade)) / fade, ((a1 + fade) - t) / fade))


def frame(top, bot, dt=0.0, db=0.0, extra=None, meters=True, pops=(0.0, 0.0), chips_on=True):
    fr = Image.new("RGB", (W, H), CREAM)
    fr.paste(dim(top, dt), (0, TOPY))
    fr.paste(dim(bot, db), (0, BOTY))
    lay = layer()
    d = ImageDraw.Draw(lay)
    if chips_on:
        chips(d)
    if meters:
        meter(d, 140, STATE["mt"], (120, 200, 110), pops[0])
        meter(d, BOTY + 26, STATE["mb"], (235, 120, 60), pops[1])
    seam_pill(d, STATE["age"])
    if extra:
        extra(d)
    fr.paste(lay, (0, 0), lay)
    return fr


def age_flash(d, k, big, small=None):
    if k <= 0:
        return
    a = int(255 * k)
    ctext(d, W / 2, BOTY - 160, big, f_age, GOLD + (a,), 8, (20, 14, 8, a))
    if small:
        ctext(d, W / 2, BOTY - 222, small, f_age_s, (255, 255, 255, a), 5, (20, 14, 8, a))


def wav_len(p):
    with wave.open(str(p)) as w:
        return w.getnframes() / w.getframerate()


# ================= 1. HOOK =================
hook_d = 2.9
nh = round(hook_d * FPS)
AUD.append((C / "B19.mp4", 4.5, hook_d, 0.0, 0.45, 1.0, False))
AUD.append((C / "T19.mp4", 4.0, hook_d, 0.0, 0.3, 1.0, False))
st, sb = Src("T19", 4.0), Src("B19", 4.5)
for k in range(nh):
    t = k / FPS

    def ex(d, t=t):
        a = ease(t / 0.35)
        ctext(d, W / 2, BOTY - 180, "18 SAAL BAAD", f_hook, GOLD + (int(255 * a),), 9, (20, 14, 8, int(255 * a)))
        b = ease((t - 0.9) / 0.3)
        if b > 0:
            for y, txt, col in ((300, "Ek ko 'KYUN' mila.", SAGE_D), (BOTY + 300, "Ek ko sirf 'NAHI'.", MUST_D)):
                tw = d.textlength(txt, font=f_hk)
                d.rounded_rectangle([(W - tw) / 2 - 30, y, (W + tw) / 2 + 30, y + 84], 40, fill=col + (int(240 * b),))
                ctext(d, W / 2, y + 8, txt, f_hk, (255, 255, 255, int(255 * b)))
    emit(frame(st.next(), sb.next(), extra=ex, meters=False, chips_on=False))
hook_last = frame(st.last, sb.last, meters=False, chips_on=False)
st.close(); sb.close()


# ================= 2. AGES =================
# son clips: speed regions (src_from, src_to, speed) and speech window (src) from word timings 13 Dec
ASK = {"BC6": ([(2.3, 7.25, 1.0)], (2.6, 7.2)),       # climb cut: the top pair does the climbing now
       "BC10": ([(0.0, 3.0, 1.0), (3.0, 5.3, 2.5), (5.3, 7.75, 1.0)], (0.0, 7.6)),
       "BC10n": ([(0.35, 6.0, 1.0)], (0.6, 5.8)),
       "BC15": ([(0.0, 4.95, 1.0)], (0.0, 4.8)),
       "BC18": ([(0.0, 4.0, 1.8), (4.0, 6.95, 1.0)], (4.1, 6.8))}


def age_block(age, small, bc, tc, bp, tp, gain_t, loss_b, first=False):
    """v4ages method 1: no frozen half. The top pair keeps climbing through the son's ask AND the bottom Papa's
    answer; the bottom clip keeps playing (idle) under the top Papa. bc=None -> no son question (age 18)."""
    STATE["age"] = age
    t_blk = now()
    SFX.append(("tick", t_blk + 0.05))
    if bc:
        regs, (s0, s1) = ASK[bc]
        dur = sum((b_ - a_) / sp for a_, b_, sp in regs)
    else:
        regs, dur = [], 0.0
    p0, p1, q0, q1 = WIN[bp]
    bsp = PSPEED.get(bp, TALK)
    cut, gap = PAUSE.get(bp, (None, 0.0))
    nb = round((p1 - p0) / bsp * FPS)
    gn = round(gap * FPS)
    span = dur + (nb + gn) / FPS                     # the top pair climbs across ask + bottom answer
    tsp = max(0.8, min(1.8, 7.8 / span))
    AUD.append((C / f"{tc}.mp4", 0.0, min(7.9, span * tsp), t_blk, 0.18, tsp, False))
    top = Src(tc, 0.0, tsp)
    for a_, b_, sp in regs:
        AUD.append((C / f"{bc}.mp4", a_, b_ - a_, t_blk + sum((y - x) / z for x, y, z in regs if x < a_), 1.0, sp, False))
    k_all = 0
    if bc:
        bot = Src(bc, regs[0][0], 1.0)
        for k in range(round(dur * FPS)):
            t = k / FPS
            bt = bot.t
            bot.speed = next((sp for a_, b_, sp in regs if a_ <= bt < b_), 1.0)
            kf = strength(t, 0.25, 1.0, 0.15) if first else strength(t, 0.0, 0.9, 0.12)
            kk = strength(bt, s0, s1)

            def ex(d, kf=kf, kk=kk):
                age_flash(d, kf, age.upper(), small)
                sub(d, 1, "Beta", SUBS[bc], kk, MUST_D)
            fr = frame(top.next(), bot.next(), dt=0.2 * kk, extra=ex)
            if first and k < 8:          # blur in from the hook
                u = ease((k + 1) / 8)
                fr = Image.blend(hook_last.filter(ImageFilter.GaussianBlur(14 * (1 - u))), fr, u)
            emit(fr)
            k_all += 1
        bot.close()
    # bottom Papa (top keeps climbing, dimmed)
    t0 = now()
    if cut:
        AUD.append((C / f"{bp}.mp4", p0, cut - p0, t0, 1.0, bsp, False))
        AUD.append((C / f"{bp}.mp4", cut, p1 - cut, t0 + (cut - p0) / bsp + gn / FPS, 1.0, bsp, False))
    else:
        AUD.append((C / f"{bp}.mp4", p0, nb / FPS * bsp, t0, 1.0, bsp, False))
    src = Src(bp, p0, bsp)
    held = 0
    for k in range(nb + gn):
        if cut and src.t >= cut and held < gn:
            img = src.last; held += 1
        else:
            img = src.next()
        kk = strength(src.t, q0, q1 + 0.25)
        kf = 0.0 if bc else strength(k / FPS, 0.0, 1.1, 0.12)

        def ex(d, kk=kk, kf=kf):
            if kf > 0:
                age_flash(d, kf, age.upper(), small)
            sub(d, 1, "Papa", SUBS[bp], kk, MUST_D)
        emit(frame(top.next(), img, dt=0.45, extra=ex))
    top.close()
    # top Papa (bottom clip keeps playing at half speed, dimmed; meter moves at the end)
    src.speed = 0.6
    tp0, tp1, tq0, tq1 = WIN[tp]
    n = round((tp1 - tp0) / TALK * FPS)
    AUD.append((C / f"{tp}.mp4", tp0, n / FPS * TALK, now(), 1.0, TALK, False))
    tsrc = Src(tp, tp0, TALK)
    mt0, mb0 = STATE["mt"], STATE["mb"]
    m_at = max(0, n - round(1.1 * FPS))
    SFX.append(("up", now() + m_at / FPS))
    SFX.append(("down", now() + m_at / FPS + 0.12))
    for k in range(n):
        t = tp0 + k / FPS * TALK
        kk = strength(t, tq0, tq1 + 0.25)
        u = ease((k - m_at) / (0.6 * FPS)) if k >= m_at else 0.0
        STATE["mt"], STATE["mb"] = mt0 + (gain_t - mt0) * u, mb0 + (loss_b - mb0) * u
        pop = max(0.0, 1 - abs((k - m_at) / FPS - 0.35) / 0.35) * 0.6 if k >= m_at else 0.0
        emit(frame(tsrc.next(), src.next(), db=0.45, pops=(pop, 0.0),
                   extra=lambda d, kk=kk: sub(d, 0, "Papa", SUBS[tp], kk, SAGE_D)))
    top_hold, bot_hold = tsrc.last, src.last
    tsrc.close(); src.close()
    return top_hold, bot_hold


SFX.append(("whoosh_in", now() - 0.15))
T_AGE = {}
for args in (("6 saal", None, "BC6", "TC6", "B6", "T6", 40, 15),
             ("10 saal", None, "BC10n", "TC10n", "B10", "T10", 60, 10),
             ("15 saal", "asli test", "BC15", "TC15n", "B15", "T15", 80, 5),
             ("18 saal", "ab Papa ruk jaayenge", None, "TC18", "B18n", "T18", 90, 5)):
    T_AGE[args[0]] = now()
    top_end, bot_end = age_block(*args, first=args[0] == "6 saal")
print("age starts", {k: round(v, 2) for k, v in T_AGE.items()}, "19 at", round(now(), 2))

# ================= 3. AGE 19 (short cut, 13 Dec) =================
# bottom first: reaches the gaming friends, sits, gives in, mutters (top dimmed, waiting);
# then the top passes the same friends and climbs on with Papa's echo -> meter 100 (positive end)
e2_d = ECHO2[2] - ECHO2[1]
STATE["age"] = "19 saal"
t19 = now()
SFX.append(("tick", t19 + 0.05))
CROP["B19M"] = [(0, 560, 720), (3.0, 600, 720), (4.4, 520, 720)]
mt0, mb0 = STATE["mt"], STATE["mb"]
_tp = Src("T19", 0.0, 1.0); top_wait = _tp.next(); _tp.close()
SEGS = [("B19", 0.0, 7.8, 1.7, 0.45), ("B19M", 0.0, 2.9, 2.0, 0.0), ("B19M", 2.9, 6.0, 1.0, 1.0)]
t_seg = 0.0
for clip, a_, b_, sp, vol in SEGS:
    if vol > 0:
        AUD.append((C / f"{clip}.mp4", a_, b_ - a_, t19 + t_seg, vol, sp, False))
    t_seg += (b_ - a_) / sp
MUT_AT = (7.8 / 1.7) + (2.9 / 2.0) + (3.28 - 2.9)
MUT_END = MUT_AT + (5.56 - 3.28)
SFX.append(("down", t19 + MUT_END))
k = 0
for clip, a_, b_, sp, vol in SEGS:
    src = Src(clip, a_, sp)
    for _ in range(round((b_ - a_) / sp * FPS)):
        t = k / FPS
        k_in = strength(t, MUT_AT, MUT_END + 0.2)
        ub = ease((t - MUT_END) / 0.6)
        STATE["mb"] = mb0 * (1 - ub)
        kf = strength(t, 0.0, 0.9, 0.12)

        def ex(d, k_in=k_in, kf=kf):
            age_flash(d, kf, "19 SAAL", "akele")
            sub(d, 1, "Beta", "Ab na bolne wala koi nahi.", k_in, MUST_D)
        emit(frame(top_wait, src.next(), dt=0.45, extra=ex))
        k += 1
    bot_end = src.last
    src.close()
# top climbs on
ST19 = 1.7
nT = round(7.9 / ST19 * FPS) + round(0.4 * FPS)
tT = now()
E2_AT = 0.5
AUD.append((C / "T19.mp4", 0.0, 7.9, tT, 0.3, ST19, False))
AUD.append((C / f"{ECHO2[0]}.mp4", ECHO2[1], e2_d, tT + E2_AT, 0.9, 1.0, True))
UP_AT = E2_AT + e2_d - 0.1
SFX.append(("up", tT + UP_AT))
st = Src("T19", 0.0, ST19)
for k in range(nT):
    t = k / FPS
    k_e2 = strength(t, E2_AT, E2_AT + e2_d + 0.3)
    ut = ease((t - UP_AT) / 0.6)
    STATE["mt"] = mt0 + (100 - mt0) * ut
    emit(frame(st.next(), bot_end, db=0.45, extra=lambda d, k_e2=k_e2: sub(d, 0, "Papa ki baat, yaad mein", "Dost woh, jo upar le jaaye.", k_e2, SAGE_D),
               pops=(0.6 * ut * (1 - ut) * 4 if 0 < ut < 1 else 0.0, 0.0)))
top_end = st.last
st.close()

# ================= 4. CLOSE =================
CLOSE = A / "close_raw.wav"
cl_d = wav_len(CLOSE)
t_close = now()
CL1 = ["'Nahi' tab tak kaam karta hai,", "jab tak aap paas ho."]
CL2 = ["'Kyun' umr bhar saath chalta hai."]
ASKL = ["NAHI ya KYUN,", "aap kya bolte ho?"]
close_n = round((0.3 + cl_d + 1.6) * FPS)
cl2_at = 0.3 + cl_d * 0.56
ask_at = 0.3 + cl_d + 0.1
for k in range(close_n):
    t = k / FPS
    base = frame(top_end, bot_end, dt=0.5 * ease(t / 0.6), db=0.5 * ease(t / 0.6), meters=True)

    def ex(d, t=t):
        rows = [(l, INK) for l in CL1]
        if t >= cl2_at:
            rows += [(l, SAGE_D) for l in CL2]
        if t >= ask_at:
            rows += [("", INK)] + [(l, MUST_D) for l in ASKL]
        lh = f_close.size + 16
        y0 = H / 2 - (lh * len(rows) + 40) / 2
        a = int(245 * ease(t / 0.3))
        d.rounded_rectangle([50, y0, W - 50, y0 + 40 + lh * len(rows)], 34, fill=CREAM + (a,))
        for i, (l, col) in enumerate(rows):
            if l:
                ctext(d, W / 2, y0 + 20 + i * lh, l, f_close, col + (a,))
    lay = layer(); ex(ImageDraw.Draw(lay)); base.paste(lay, (0, 0), lay)
    emit(base)
enc.stdin.close()
enc.wait()
total = now()


# ================= audio =================
def synth(path, kind):
    sr = 48000
    rng = np.random.default_rng(7)
    if kind == "whoosh_in":
        n = int(sr * 0.8); t = np.linspace(0, 1, n); x = rng.normal(0, 1, n); env = np.sin(np.pi * t) ** 2
        y = np.zeros(n); acc = 0.0; cut = 0.02 + 0.25 * t * env
        for i in range(n):
            acc += cut[i] * (x[i] - acc); y[i] = acc
        y = y * env
    elif kind == "tick":
        n = int(sr * 0.12); t = np.arange(n) / sr
        y = np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 60) + 0.3 * rng.normal(0, 1, n) * np.exp(-t * 90)
    elif kind == "up":       # soft rising two-note chime
        n = int(sr * 0.5); t = np.arange(n) / sr
        y = (np.sin(2 * np.pi * 880 * t) * (t < 0.18) + np.sin(2 * np.pi * 1320 * t) * (t >= 0.12)) * np.exp(-t * 7)
    else:                    # low soft drop
        n = int(sr * 0.4); t = np.arange(n) / sr
        f = 220 - 90 * t / 0.4
        y = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 8)
    y = y / np.abs(y).max() * 0.5
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y * 32767).astype(np.int16).tobytes())


for s in ("whoosh_in", "tick", "up", "down"):
    synth(A / f"{s}.wav", s)
ins = ["-i", str(VID), "-stream_loop", "-1", "-i", str(D.parent / "_music/warm.mp3"), "-i", str(CLOSE)]
parts = [f"[2:a]aresample=48000,aformat=channel_layouts=mono,volume=1.15,adelay={int((t_close + 0.3) * 1000)}:all=1[nc]"]
sfx = []
j = 3
SV = {"whoosh_in": 0.45, "tick": 0.18, "up": 0.22, "down": 0.2}
for name, t in SFX:
    ins += ["-i", str(A / f"{name}.wav")]
    parts.append(f"[{j}:a]aresample=48000,volume={SV[name]},adelay={int(max(0, t) * 1000)}:all=1[s{j}]")
    sfx.append(f"[s{j}]"); j += 1
vox = []
for src, st_, sd, tl, vol, tempo, echo in AUD:
    ins += ["-ss", f"{st_:.3f}", "-t", f"{sd:.3f}", "-i", str(src)]
    du = sd / tempo
    tf = f"atempo={tempo}," if tempo != 1 else ""
    ef = "highpass=f=180,lowpass=f=5200,aecho=0.8:0.55:180|360:0.35|0.2," if echo else ""
    tail = 0.6 if echo else 0.0
    parts.append(f"[{j}:a]aresample=48000,aformat=channel_layouts=mono,{tf}{ef}volume={vol},apad=pad_dur={tail},afade=t=in:d=0.05,"
                 f"afade=t=out:st={max(0, du + tail - 0.12):.3f}:d=0.12,adelay={int(tl * 1000)}:all=1[c{j}]")
    vox.append(f"[c{j}]"); j += 1
parts.append(f"{''.join(vox)}[nc]amix=inputs={len(vox) + 1}:normalize=0,asplit=2[vx][sc]")
parts.append(f"[1:a]atrim=0:{total + 1:.2f},aresample=48000,aformat=channel_layouts=mono,volume=0.13,afade=t=in:st={hook_d:.2f}:d=1.5,"
             f"afade=t=out:st={total - 2.5:.2f}:d=2.5[m0]")
parts.append("[m0][sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=400[mus]")
parts.append(f"{''.join(sfx)}[vx][mus]amix=inputs={len(sfx) + 2}:normalize=0,alimiter=limit=0.95,apad,atrim=0:{total:.3f}[a]")
out = B / "r054_v4ages.mp4"
subprocess.run([FF, "-v", "error", "-y", *ins, "-filter_complex", ";".join(parts),
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", str(out)],
               check=True)
print("wrote", out, f"{total:.1f}s")
