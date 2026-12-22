"""Stages 2 and 3: the storm hall on the roof and the machine city. Same layer rules as stage.py."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from fx import BY, INK
from fx2 import gate, kite, gearpts, MP
from rig import Canvas
from stage import dith, cloud, hills

Z3 = [(0, 0, 0)] * 3


def tone(im, mul, add=(0, 0, 0)):
    a = np.array(im).astype(np.float32); a[..., :3] = np.clip(a[..., :3] * np.array(mul) + np.array(add), 0, 255); return Image.fromarray(a.astype(np.uint8))


def tiles(cols, line, lite, seed, spot, w=256, h=150, step=32, brick=True, lo=None):
    im = dith(Image.new('RGBA', (w, h)), cols, 0, h); d = ImageDraw.Draw(im); r = random.Random(seed); ys = [0, 6, 14, 25, 39, 57, 80, 110, 150]
    for j, (a, b) in enumerate(zip(ys, ys[1:])):
        for i in range(w // step):
            x0 = i * step + (j % 2 if brick else 0) * step // 2; c = spot(i, j, r)
            for x in (x0, x0 - w):
                if c: d.rectangle((x, a, x + step - 1, b - 1), fill=c)
                d.line((x, a, x, b), fill=line); d.line((x + 1, a, x + 1, b), fill=lite)
        d.line((0, a, w, a), fill=line); d.line((0, a + 1, w, a + 1), fill=lite)
    return im


# ---------------------------------------------------------------- storm hall
HP = [Z3, [(112, 62, 40), (196, 120, 66), (255, 206, 136)], [(38, 86, 92), (70, 142, 138), (142, 206, 184)], [(66, 60, 96), (104, 98, 142), (158, 154, 192)], [(150, 138, 160), (206, 196, 204), (246, 240, 236)], [(200, 120, 40), (255, 196, 92), (255, 240, 178)], [(36, 32, 58), (58, 54, 90), (92, 88, 132)], [(96, 176, 206), (176, 234, 246), (255, 255, 255)]]


def skyline(w, h, seed, c, lit, base, n):
    r = random.Random(seed); im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); hi = tuple(min(255, int(v * 1.22)) for v in c)
    d.rectangle((0, h - 14, w, h), fill=(*c, 255))
    for i in range(n):
        x = i * w // n + r.randrange(-8, 8); bw = r.randrange(w // n // 2, w // n + 10); bh = int(base * r.uniform(.45, 1)); y = h - bh; k = r.random(); d.rectangle((x, y, x + bw, h), fill=(*c, 255)); d.line((x, y, x, h), fill=(*hi, 255)); d.line((x, y, x + bw, y), fill=(*hi, 255))
        if k < .35: d.polygon([(x - 2, y), (x + bw / 2, y - bw * .7), (x + bw + 2, y)], fill=(*c, 255)); d.line((x - 2, y, x + bw / 2, y - bw * .7), fill=(*hi, 255))
        elif k < .6: d.pieslice((x, y - bw // 2, x + bw, y + bw // 2), 180, 360, fill=(*c, 255)); d.line((x + bw // 2, y - bw // 2, x + bw // 2, y - bw // 2 - 14), fill=(*c, 255)); d.arc((x, y - bw // 2, x + bw, y + bw // 2), 180, 270, fill=(*hi, 255))
        else:
            for q in range(r.randrange(1, 4)): cx = x + 5 + q * 11; d.rectangle((cx, y - r.randrange(6, 16), cx + 5, y), fill=(*c, 255))
        for yy in range(y + 8, h - 8, 10):
            for xx in range(x + 5, x + bw - 5, 8):
                if r.random() < lit: d.rectangle((xx, yy, xx + 2, yy + 4), fill=(255, 212, 134, 255))
    return im


def institute():
    w, h = 330, 232; c = Canvas(w, h, 165, 224); C = c.cap; r = random.Random(2)
    for y in range(4, 118, 6): C((-146, y, 0), (146, y, 0), 4, 4, 3)
    for x in range(-146, 147, 58): C((x, 2, 8), (x, 116, 8), 6, 6, 4); C((x - 6, 118, 8), (x + 6, 118, 8), 4, 4, 4); C((x - 6, 6, 8), (x + 6, 6, 8), 4.6, 4.6, 4)
    for y, q in ((122, 154), (128, 150)): C((-q, y, 6), (q, y, 6), 3.4, 3.4, 4)
    for x in range(-117, 118, 58):
        for u in range(-13, 14, 3): t = 74 + math.sqrt(max(0, 1 - (u / 15) ** 2)) * 18; C((x + u, 26, 8), (x + u, t, 8), 2.2, 2.2, 5)
        for u in (-15, 0, 15): C((x + u, 24, 12), (x + u, 76 + (16 if u == 0 else 0), 12), 1.3, 1.3, 6)
        for y in (42, 60, 76): C((x - 15, y, 12), (x + 15, y, 12), 1.1, 1.1, 6)
        for k in range(8): a, b = k / 8 * math.pi, (k + 1) / 8 * math.pi; C((x + math.cos(a) * 16, 75 + math.sin(a) * 19, 12), (x + math.cos(b) * 16, 75 + math.sin(b) * 19, 12), 1.9, 1.9, 1)
        C((x - 18, 22, 12), (x + 18, 22, 12), 2.6, 2.6, 4)
    c.ell((0, 126, -54), (70, 62, 40), 2)
    for i in range(-4, 5): a = i * .34; P = [(math.sin(a) * 70.5 * math.cos(t), 126 + 62.5 * math.sin(t), -54 + 41 * math.cos(a) * math.cos(t)) for t in np.linspace(0, 1.5, 10)]; [C(p, q, .9, .9, 1) for p, q in zip(P, P[1:])]
    C((0, 188, 0), (0, 200, 0), 9, 7, 4); C((0, 200, 0), (0, 214, 0), 1.6, 1.4, 1); c.ell((0, 217, 0), (5, 5, 5), 1)
    for s in (-1, 1): C((s * 128, 130, 0), (s * 128, 176, 0), 2, 1.6, 1); c.ell((s * 128, 180, 0), (6, 6, 6), 1); [c.cap((s * 128 - 6, 138 + k * 8, 0), (s * 128 + 6, 138 + k * 8, 0), 2.4, 2.4, 4) for k in range(3)]
    return Image.fromarray(c.shade(HP, flat=(5,)))


def pylon():
    """One of the two brass spheres the sparks jump between."""
    w, h = 96, 212; c = Canvas(w, h, 48, 204); C = c.cap
    for s, z in ((-1, 6), (1, 6), (-1, -6), (1, -6)): C((s * 24, 2, z), (s * 9, 130, z), 3, 2.4, 6)
    for y in range(12, 126, 22): k = 24 - 15 * y / 130; C((-k, y, 7), (k, y, 7), 1.8, 1.8, 6); C((-k, y, 7), (k * .86, y + 22, 7), 1.3, 1.3, 6)
    for i in range(5): C((-8 - i % 2 * 3, 132 + i * 6, 0), (8 + i % 2 * 3, 132 + i * 6, 0), 3.6, 3.6, 4)
    c.ell((0, 178, 0), (22, 22, 22), 1); C((-20, 178, 8), (20, 178, 8), 1.4, 1.4, 4); C((-30, 3, 4), (30, 3, 4), 4.6, 4.6, 4); return Image.fromarray(c.shade(HP))


def jar():
    c = Canvas(40, 74, 20, 68); c.cap((0, 8, 0), (0, 32, 0), 13, 13, 7); c.cap((0, 7, 1), (0, 20, 1), 13.8, 13.8, 1); c.cap((-12, 5, 0), (12, 5, 0), 4, 4, 6); c.cap((-10, 44, 0), (10, 44, 0), 4, 4, 4); c.cap((0, 44, 0), (0, 56, 0), 1.6, 1.6, 1); c.ell((0, 59, 0), (5, 5, 5), 5); return Image.fromarray(c.shade(HP, flat=(5, 7)))


def railH(w=128, h=48):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); H, B, S, D = (158, 150, 196, 255), (98, 92, 142, 255), (70, 64, 108, 255), (44, 38, 72, 255); G = (222, 158, 70, 255)
    for x in range(20, w - 2, 12): d.rectangle((x, 12, x + 2, 40), fill=B); d.line((x, 12, x, 40), fill=H); d.ellipse((x - 2, 22, x + 4, 28), fill=G); d.point((x, 24), fill=(255, 236, 160, 255))
    d.rectangle((0, 7, w, 12), fill=B); d.line((0, 7, w, 7), fill=H); d.line((0, 12, w, 12), fill=D); d.rectangle((0, 38, w, 47), fill=S); d.line((0, 38, w, 38), fill=H); d.line((0, 47, w, 47), fill=D); d.rectangle((0, 2, 15, 47), fill=B); d.rectangle((0, 2, 15, 5), fill=H); d.line((15, 2, 15, 47), fill=D); d.rectangle((3, 14, 12, 32), fill=S); d.ellipse((4, 18, 11, 25), fill=(255, 206, 110, 255)); d.point((6, 20), fill=(255, 255, 230, 255)); return im


def bench(w=234, h=80):
    """The low stand: a work table with a pile, a coil and glass inside."""
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); M, Lt, Dk, G = (74, 68, 114, 255), (128, 122, 172, 255), (44, 38, 72, 255), (222, 158, 70, 255)
    for x in (14, 80, 146, 212): d.rectangle((x - 5, 12, x + 5, h - 1), fill=M); d.line((x - 5, 12, x - 5, h - 1), fill=Lt); d.rectangle((x + 3, 12, x + 5, h - 1), fill=Dk); d.rectangle((x - 8, h - 6, x + 8, h - 1), fill=G); d.line((x - 8, h - 6, x + 8, h - 6), fill=(255, 230, 150, 255))
    d.rectangle((14, 44, 212, 47), fill=M); d.line((14, 44, 212, 44), fill=Lt); c = Canvas(w, h, 0, h - 1); c.cap((47, 38, 0), (47, 58, 0), 9, 9, 7)
    for k in range(6): c.cap((106, 6 + k * 4.6, 0), (120, 6 + k * 4.6, 0), 2.6, 2.6, 1 if k % 2 else 4); c.cap((172 + k * 3.4, 40, 0), (172 + k * 3.4, 54, 0), 2, 2, 1)
    c.ell((113, 42, 0), (5, 5, 5), 1); c.ell((180, 14, 0), (12, 12, 10), 7); c.cap((47, 5, 0), (47, 26, 0), 11, 9.4, 1); im.alpha_composite(Image.fromarray(c.shade(HP))); im.alpha_composite(plate(w), (0, 0)); return im


def plate(w=240, base=((98, 92, 142), (158, 150, 196), (44, 38, 72)), G=(222, 158, 70)):
    im = Image.new('RGBA', (w, 14)); d = ImageDraw.Draw(im); B, H, D = [(*c, 255) for c in base]; d.rectangle((0, 0, w, 7), fill=B); d.line((0, 0, w, 0), fill=(236, 230, 250, 255)); d.line((0, 1, w, 1), fill=H); d.line((0, 7, w, 7), fill=D); d.rectangle((4, 8, w - 5, 11), fill=D)
    for x in range(6, w, 14): d.point((x, 4), fill=(*G, 255)); d.point((x, 3), fill=(255, 236, 160, 255))
    for x in (0, w - 6): d.rectangle((x, 0, x + 5, 10), fill=(*G, 255)); d.line((x, 0, x, 10), fill=(255, 236, 160, 255))
    return im


def chain(h=150): im = Image.new('RGBA', (8, h)); d = ImageDraw.Draw(im); [d.rounded_rectangle((1 + (i % 2) * 2, i * 6, 6 - (i % 2) * 2, i * 6 + 7), 2, outline=(98, 92, 142, 255) if i % 2 else (158, 150, 196, 255)) for i in range(h // 6)]; return im


def cables():
    im = Image.new('RGBA', (260, 92)); d = ImageDraw.Draw(im)
    for y0, sag, wd in ((2, 60, 5), (0, 34, 4), (6, 78, 3)): P = [(x, y0 + sag * math.sin(max(0, min(1, x / 250)) * 1.5708) ** 1.2 * (1 - x / 520)) for x in range(-4, 262, 6)]; d.line(P, fill=(30, 26, 48, 255), width=wd)
    for x, y in ((70, 34), (150, 44)): d.rounded_rectangle((x - 7, y - 10, x + 7, y + 12), 3, fill=(30, 26, 48, 255)); d.rectangle((x - 9, y - 4, x + 9, y - 1), fill=(44, 38, 66, 255)); d.rectangle((x - 9, y + 4, x + 9, y + 7), fill=(44, 38, 66, 255))
    return im


def footcoil():
    im = Image.new('RGBA', (120, 30)); d = ImageDraw.Draw(im)
    for k in range(9): d.ellipse((14 + k * 10, 4, 32 + k * 10, 44), outline=(38, 34, 60, 255), width=5); d.arc((14 + k * 10, 4, 32 + k * 10, 44), 180, 270, fill=(92, 62, 66, 255), width=2)
    return im


def hall():
    sky = dith(Image.new('RGBA', (64, 300)), [(56, 54, 112), (82, 86, 156), (120, 132, 196), (170, 178, 216), (226, 204, 204), (252, 214, 168)], 0, 300); dark = lambda im, k=(.62, .6, .84): tone(im, k)
    pl = lambda i, j, r: (44, 46, 78, 255) if (i + j) % 2 and j > 4 else (64, 66, 106, 255) if (i + j) % 2 else (222, 158, 70, 255) if r.random() < .03 else None
    return {'sky': sky, 'cloudA': dark(cloud(300, 104, 31, 30)), 'cloudB': dark(cloud(200, 70, 32, 18), (.74, .7, .92)), 'cloudC': dark(cloud(130, 44, 33, 12), (.86, .8, .98)), 'far': skyline(768, 150, 5, (126, 130, 184), .10, 84, 17), 'near': skyline(768, 150, 8, (84, 84, 138), .22, 78, 13), 'inst': institute(), 'pylon': pylon(), 'jar': jar(),
            'rail': railH(), 'floor': tiles([(134, 128, 170), (108, 104, 150), (82, 80, 124), (62, 60, 100), (46, 44, 80)], (46, 42, 76, 255), (150, 144, 188, 255), 6, pl, brick=False), 'low': bench(), 'high': plate(230), 'chain': chain(), 'top': cables(), 'foot': footcoil()}


# ---------------------------------------------------------------- machine city
def karst(w, h, seed, c, c2, base, n):
    """Steep wooded peaks standing in mist."""
    r = random.Random(seed); X = np.arange(w); top = np.full(w, h - base * .16)
    for i in range(n):
        x0 = r.uniform(0, w); s = r.uniform(.022, .036) * w; H = base * r.uniform(.45, 1); dx = np.abs((X - x0 + w / 2) % w - w / 2); top = np.minimum(top, h - H * np.clip(1 - (dx / s) ** 1.7 * .42, 0, 1) ** .9 - np.sin(X * .5 + i) * 1.2 - np.sin(X * .19 + i * 2) * 2)
    Y = np.arange(h)[:, None]; a = np.zeros((h, w, 4), np.uint8); dd = Y - top; by = BY[np.arange(h)[:, None] % 4, X % 4]; a[dd > 0] = (*c2, 255); a[(dd > 0) & (dd < 26) & (dd / 28 < by)] = (*c, 255); a[(dd > 0) & (dd < 3)] = (*c, 255); sl = np.gradient(top)[None]; a[(dd > 2) & (sl > .4) & (dd < 60) & (by > .45)] = tuple(int(v * .9) for v in c2) + (255,)
    mist = np.clip((Y - h * .55) / (h * .45), 0, 1); a[(dd > 0) & (mist > by * 1.15)] = (238, 222, 190, 255); return Image.fromarray(a)


CP = [Z3, [(120, 98, 92), (172, 146, 128), (222, 200, 170)], [(112, 66, 40), (180, 118, 64), (240, 188, 118)], [(70, 42, 38), (116, 74, 52), (168, 118, 80)], [(120, 34, 34), (196, 62, 44), (250, 130, 86)], [(38, 58, 82), (62, 94, 124), (118, 156, 182)], [(128, 84, 30), (206, 150, 58), (255, 226, 140)]]


def rampart(w=256, h=96):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); B, H, S, D = (190, 162, 136, 255), (232, 210, 176, 255), (160, 132, 116, 255), (120, 96, 92, 255); d.rectangle((0, 20, w, h), fill=B); r = random.Random(5)
    for x in range(0, w, 32): d.rectangle((x + 2, 4, x + 19, 20), fill=B); d.line((x + 2, 4, x + 19, 4), fill=H); d.line((x + 2, 4, x + 2, 20), fill=H); d.line((x + 19, 5, x + 19, 20), fill=D); d.rectangle((x + 9, 9, x + 11, 15), fill=D)
    for j, y in enumerate(range(20, h, 9)):
        d.line((0, y, w, y), fill=S)
        for x in range((j % 2) * 9, w, 18): d.line((x, y, x, y + 9), fill=S); r.random() < .14 and d.rectangle((x + 1, y + 1, x + 17, y + 8), fill=S if r.random() < .5 else (206, 180, 150, 255))
    d.line((0, 20, w, 20), fill=H); return im


def watch():
    """Timber lookout with a drum and a hipped roof."""
    w, h = 140, 250; c = Canvas(w, h, 70, 242); C = c.cap
    for s, z in ((-1, 10), (1, 10), (-1, -10), (1, -10)): C((s * 38, 2, z), (s * 25, 146, z), 4.4, 3.8, 2 if z > 0 else 3)
    for k in range(4): y = 10 + k * 34; a, b = 38 - 13 * y / 146, 38 - 13 * (y + 34) / 146; C((-a, y, 12), (b, y + 34, 12), 2.2, 2.2, 3); C((a, y, 11), (-b, y + 34, 11), 2.2, 2.2, 3); C((-a, y, 13), (a, y, 13), 2.6, 2.6, 2)
    C((-40, 148, 6), (40, 148, 6), 5, 5, 2)
    for x in range(-38, 39, 11): C((x, 150, 12), (x, 168, 12), 1.8, 1.8, 3)
    C((-39, 168, 12), (39, 168, 12), 2.4, 2.4, 4)
    for s in (-1, 1): C((s * 30, 150, 2), (s * 30, 194, 2), 3, 3, 4)
    c.ell((0, 174, 6), (15, 15, 9), 4); c.ell((0, 174, 11), (12, 12, 6), 1)
    for k in range(9): q = 56 - k * 5.2; C((-q, 194 + k * 3.4, 0), (q, 194 + k * 3.4, 0), 3.2, 3.2, 5)
    for s in (-1, 1): C((s * 54, 193, 2), (s * 66, 202, 2), 2.8, 1, 5)
    C((-14, 224, 0), (14, 224, 0), 3, 3, 6); c.ell((0, 230, 0), (3.6, 5, 3.6), 6); return Image.fromarray(c.shade(CP))


def wheel():
    c = Canvas(150, 150, 75, 75); C = c.cap; n = 14
    for k in range(n): a, b = k / n * 2 * math.pi, (k + 1) / n * 2 * math.pi; [C((math.cos(a) * R, math.sin(a) * R, z), (math.cos(b) * R, math.sin(b) * R, z), 2.6, 2.6, 2) for R, z in ((62, 0), (46, 0))]; C((0, 0, -2), (math.cos(a) * 62, math.sin(a) * 62, -2), 2, 1.8, 3); C((math.cos(a) * 58, math.sin(a) * 58, 2), (math.cos(a) * 70, math.sin(a) * 70, 2), 5, 4.4, 3 if k % 2 else 2)
    c.ell((0, 0, 2), (11, 11, 6), 3); c.ell((0, 0, 6), (5, 5, 4), 6); return Image.fromarray(c.shade(CP))


def cog(R, n, m): s = int(R * 2 + 16); c = Canvas(s, s, s / 2, s / 2); gearpts(c, 0, 0, R, m, 0, n); [c.ell((math.cos(a) * R * .74, math.sin(a) * R * .74, 2), (R * .1, R * .1, 2.4), 3) for a in np.linspace(0, 6.28, 7)[:6]]; return Image.fromarray(c.shade(MP))


def stand():
    w, h = 130, 96; c = Canvas(w, h, 65, 90); C = c.cap; [C((s * 46, 2, z), (s * 6, 74, z), 5, 4, 2 if z > 0 else 3) for s in (-1, 1) for z in (8, -8)]; C((-34, 24, 9), (34, 24, 9), 3, 3, 3); C((-54, 4, 4), (54, 4, 4), 5, 5, 1); return Image.fromarray(c.shade(CP))


def banner(i):
    w, h = 54, 130; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); d.rectangle((3, 0, 6, h), fill=(116, 74, 52, 255)); d.line((3, 0, 3, h), fill=(240, 188, 118, 255)); d.ellipse((1, 0, 8, 6), fill=(206, 150, 58, 255)); a = np.array(im); ph = i / 4 * 2 * math.pi
    for x in range(7, 44):
        u = (x - 7) / 37; y0 = 10 + math.sin(u * 5 + ph) * 3 * u + u * 3; y1 = 78 + math.sin(u * 5 + ph + .4) * 4 * u - u * 6 - (abs((x - 7) % 12 - 6) * 1.2); s = math.cos(u * 5 + ph)
        a[int(y0):int(y1), x] = (*((250, 130, 86) if s > .5 else (196, 62, 44) if s > -.4 else (140, 40, 38)), 255); a[int(y0), x] = (255, 226, 140, 255); a[int(y0) + 5, x] = (255, 226, 140, 255); cy = (y0 + y1) / 2; q = 121 - (x - 25) ** 2
        if q > 0: e = math.sqrt(q); a[int(cy - e):int(cy + e), x] = (255, 226, 140, 255)
    return Image.fromarray(a)


def fence(w=128, h=46):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); B, H, S, D = (180, 118, 64, 255), (240, 188, 118, 255), (140, 88, 52, 255), (100, 60, 42, 255)
    for x in range(0, w, 16):
        t = 2 + (x // 16 % 2) * 3; d.polygon([(x + 3, t + 5), (x + 7, t), (x + 12, t + 5)], fill=H); d.rectangle((x + 3, t + 5, x + 12, h), fill=B); d.line((x + 3, t + 5, x + 3, h), fill=H); d.rectangle((x + 10, t + 5, x + 12, h), fill=S)
    for y in (14, 34): d.rectangle((0, y, w, y + 4), fill=S); d.line((0, y, w, y), fill=H); d.line((0, y + 4, w, y + 4), fill=D)
    for x in (39, 103): d.ellipse((x - 11, 12, x + 11, 36), fill=INK); d.ellipse((x - 10, 13, x + 10, 35), fill=(196, 62, 44, 255)); d.arc((x - 10, 13, x + 10, 35), 180, 290, fill=(250, 130, 86, 255), width=2); d.ellipse((x - 4, 20, x + 4, 28), fill=(206, 150, 58, 255)); d.point((x - 2, 22), fill=(255, 240, 180, 255))
    return im


def cart(w=234, h=80):
    """The low stand: a siege workshop table on wheels."""
    c = Canvas(w, h, 0, h - 1); C = c.cap
    for x in (18, 84, 150, 216): C((x, 18, 0), (x, 66, 0), 4.4, 4.4, 2); C((x, 60, 3), (x + (14 if x < 120 else -14), 44, 3), 2, 2, 3)
    C((14, 26, 2), (220, 26, 2), 4, 4, 3)
    for x in (44, 190):
        for k in range(12): a, b = k / 12 * 6.283, (k + 1) / 12 * 6.283; C((x + math.cos(a) * 15, 17 + math.sin(a) * 15, 8), (x + math.cos(b) * 15, 17 + math.sin(b) * 15, 8), 2.6, 2.6, 3); k % 2 or C((x, 17, 8), (x + math.cos(a) * 14, 17 + math.sin(a) * 14, 8), 1.4, 1.4, 2)
        c.ell((x, 17, 10), (4, 4, 4), 6)
    for x, y in ((104, 38), (116, 38), (110, 47), (128, 38), (122, 47)): c.ell((x, y, 4), (6.6, 6.4, 6), 1)
    im = Image.fromarray(c.shade(CP)); im.alpha_composite(plate(w, ((180, 118, 64), (240, 188, 118), (92, 56, 42)), (206, 150, 58)), (0, 0)); return im


def bamboo():
    r = random.Random(12); im = Image.new('RGBA', (230, 110)); d = ImageDraw.Draw(im); K = [(30, 54, 50, 255), (40, 72, 56, 255), (56, 94, 60, 255)]
    for x0, x1, y1 in ((0, 120, 54), (0, 196, 34), (30, 90, 92)): d.line([(x0, 0), ((x0 + x1) / 2, y1 * .35), (x1, y1)], fill=K[0], width=4)
    for i in range(86):
        t = r.random(); b = i % 3; x, y = [(t * 120, 54 * t), (t * 196, 34 * t), (30 + t * 60, 92 * t)][b]; a = r.uniform(.2, 1.5); l = r.uniform(14, 26); q = (math.cos(a) * l, math.sin(a) * l); n = (-math.sin(a) * 2.6, math.cos(a) * 2.6); d.polygon([(x, y), (x + q[0] * .35 + n[0], y + q[1] * .35 + n[1]), (x + q[0], y + q[1]), (x + q[0] * .35 - n[0], y + q[1] * .35 - n[1])], fill=K[i % 3])
    return im


def spikes():
    im = Image.new('RGBA', (140, 34)); d = ImageDraw.Draw(im); r = random.Random(3)
    for k in range(8): x = 12 + k * 16; b = r.uniform(-6, 6); h = r.uniform(18, 31); d.polygon([(x - 5, 34), (x + b, 34 - h), (x + 5, 34)], fill=(62, 40, 42, 255)); d.line((x - 4, 34, x + b, 34 - h), fill=(116, 74, 52, 255))
    d.rectangle((4, 27, 134, 31), fill=(76, 50, 46, 255)); d.line((4, 27, 134, 27), fill=(130, 86, 60, 255)); return im


def city():
    sky = dith(Image.new('RGBA', (64, 300)), [(56, 122, 186), (98, 164, 208), (156, 202, 216), (218, 222, 200), (252, 224, 172), (252, 202, 142)], 0, 300); im, _, _ = gate(); k0 = kite(1)[0]
    pl = lambda i, j, r: ((186, 146, 108, 255) if j > 4 else (232, 200, 150, 255)) if r.random() < .24 else None
    return {'sky': sky, 'cloudA': tone(cloud(260, 80, 41, 24), (1, .97, .9)), 'cloudB': tone(cloud(170, 52, 42, 16), (1, .97, .9)), 'cloudC': tone(cloud(110, 34, 43, 11), (1, .97, .9)), 'far': karst(1024, 190, 9, (166, 192, 186), (140, 172, 176), 168, 15), 'near': karst(1024, 150, 4, (126, 162, 132), (98, 138, 124), 118, 17), 'wall': rampart(), 'gate': Image.fromarray(im), 'watch': watch(), 'wheel': wheel(), 'stand': stand(), 'cogA': cog(30, 14, 1), 'cogB': cog(19, 10, 3),
            **{f'ban{i}': banner(i) for i in range(4)}, 'kite': Image.fromarray(k0), 'rail': fence(), 'floor': tiles([(236, 204, 154), (216, 180, 132), (190, 152, 114), (156, 120, 98), (118, 90, 84)], (150, 112, 88, 255), (248, 222, 176, 255), 7, pl), 'low': cart(), 'high': plate(200, ((180, 118, 64), (240, 188, 118), (92, 56, 42)), (206, 150, 58)), 'top': bamboo(), 'foot': spikes()}


if __name__ == '__main__':
    import sys
    for S, o in ((hall(), sys.argv[1]), (city(), sys.argv[2])):
        W0 = 1200; x = y = rh = 0; im = Image.new('RGBA', (W0, 1500), (120, 170, 214, 255))
        for n, q in S.items():
            if x + q.width > W0: x, y, rh = 0, y + rh + 6, 0
            im.alpha_composite(q, (x, y)); x += q.width + 6; rh = max(rh, q.height)
        im.crop((0, 0, W0, y + rh)).save(o)
