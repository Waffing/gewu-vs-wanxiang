"""Stage 1, the orchard observatory. Original layered background, ground line at y=0 of the world."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from fx import BY, INK, BONE
from rig import Canvas

BRASS = [(0, 0, 0)] * 3, [(122, 76, 30), (206, 150, 54), (255, 226, 132)], [(40, 78, 120), (70, 134, 182), (170, 218, 240)], [(96, 62, 44), (142, 94, 62), (190, 138, 94)], [(150, 128, 112), (204, 184, 152), (238, 224, 194)], [(40, 78, 92), (66, 120, 130), (116, 176, 172)], [(30, 32, 54), (48, 52, 80), (74, 80, 112)]


def dith(im, cols, y0, y1):
    a = np.array(im); h = y1 - y0; Y, X = np.mgrid[y0:y1, 0:im.width]; n = len(cols) - 1; t = (Y - y0) / h * n; i = np.minimum(t.astype(int), n - 1); f = t - i; c = np.array(cols, np.uint8)
    a[y0:y1, :, :3] = np.where((f > BY[Y % 4, X % 4])[..., None], c[i + 1], c[i]); a[y0:y1, :, 3] = 255; return Image.fromarray(a)


def cloud(w, h, seed, n=16):
    r = random.Random(seed); im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); b = []
    for i in range(n): x = r.uniform(.14, .86); s = math.sin(x * math.pi) ** .8; b.append((x * w, h * (.80 - .42 * s * r.random()), h * (.13 + .24 * s * r.uniform(.5, 1))))
    for off, k, c in ((3, 1, (170, 194, 224)), (1, 0, (214, 228, 242)), (-1, -1.5, (240, 246, 250)), (-4, -4, (255, 255, 255))):
        for x, y, q in b:
            q = q + k
            if q > 1: d.ellipse((x - q * 1.25, y - q + off, x + q * 1.25, y + q * .62 + off), fill=(*c, 255))
    a = np.array(im); a[int(h * .93):] = 0; return Image.fromarray(a)


def hills(w, h, layers, seed):
    """Rolling ridges that repeat without a seam after w pixels."""
    im = Image.new('RGBA', (w, h)); a = np.array(im); X = np.arange(w) / w * 2 * math.pi; Y = np.arange(h)[:, None]; r = random.Random(seed)
    for y, amp, k, c, c2, tr in layers:
        p = [r.uniform(0, 6) for _ in range(4)]; top = y + amp * np.sin(X * k + p[0]) + amp * .5 * np.sin(X * (k * 2 + 1) + p[1]) + amp * .16 * np.sin(X * (k * 7 + 2) + p[2])
        if tr: top = top - np.maximum(0, np.sin(X * k * 21 + p[3]) * 4 + np.sin(X * k * 34 + p[1]) * 3)
        dd = Y - top; on = dd > 0; a[on] = (*c2, 255); a[(dd > 0) & (dd < 9) & (dd / 11 < BY[np.arange(h)[:, None] % 4, np.arange(w) % 4])] = (*c, 255); a[(dd > 0) & (dd < 2)] = (*c, 255)
    return Image.fromarray(a)


def tree(w, h, s, seed, apples=True):
    r = random.Random(seed); im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); x = w / 2; y = h * .42
    d.polygon([(x - 7, h), (x - 9, h), (x - 4, y + 12), (x - 5, y - 6), (x + 5, y - 6), (x + 5, y + 12), (x + 10, h)], fill=(84, 54, 48, 255)); d.polygon([(x - 9, h), (x - 4, y + 12), (x - 5, y - 6), (x - 2, y - 6), (x - 1, y + 12), (x - 4, h)], fill=(138, 94, 66, 255))
    for i in range(7): d.line((x + r.uniform(-4, 5), y + 20 + i * 9, x + r.uniform(-4, 5), y + 25 + i * 9), fill=(62, 40, 42, 255))
    b = [(r.gauss(0, .5) * s, r.uniform(-.72, .42) * s, r.uniform(.24, .44) * s) for _ in range(34)]; b = [q for q in b if abs(q[0]) < s]
    for off, k, c in ((4, 1, (30, 76, 66)), (0, 0, (48, 112, 74)), (-3, -4, (84, 158, 82)), (-6, -8, (140, 200, 98))):
        for bx, by, q in b:
            q2 = q + k
            if q2 > 1.5: d.ellipse((x + bx - q2 + off * .5, y + by - q2 + off, x + bx + q2 + off * .5, y + by + q2 * .8 + off), fill=(*c, 255))
    for _ in range(260):
        bx, by, q = r.choice(b); a, z = r.uniform(0, 6.3), r.uniform(.2, .95) * q; px, py = int(x + bx + math.cos(a) * z), int(y + by + math.sin(a) * z * .8)
        if 1 < px < w - 2 and 1 < py < h - 2 and im.getpixel((px, py))[3]: c = (188, 226, 120) if math.sin(a) < 0 else (40, 96, 70); d.line((px, py, px + 1, py), fill=(*c, 255))
    if apples:
        for bx, by, q in b[::3]: ax, ay = x + bx * .9, y + by + 3; d.ellipse((ax - 3, ay - 3, ax + 3, ay + 3), fill=INK); d.ellipse((ax - 2, ay - 2, ax + 2, ay + 2), fill=(212, 56, 46, 255)); d.point((ax - 1, ay - 1), fill=(255, 210, 180, 255))
    return im


def observatory():
    w, h = 250, 210; c = Canvas(w, h, 125, 200); C = lambda *a, **k: c.cap(*a, **k); c.ell((0, 96, -10), (66, 62, 50), 5)
    for i in range(-3, 4):
        a = i * .42; pts = [(math.sin(a) * 66.5 * math.cos(t), 96 + 62.5 * math.sin(t), -10 + 51 * math.cos(a) * math.cos(t)) for t in np.linspace(0, 1.5, 12)]
        for p, q in zip(pts, pts[1:]): C(p, q, .9, .9, 1)
    for y in range(4, 97, 4): c.cap((-58, y, -10), (58, y, -10), 4.2, 4.2, 4, sq=1); 
    for x in np.linspace(-58, 58, 30): C((x, 2, -10 + 36 * math.sqrt(max(0, 1 - (x / 60) ** 2))), (x, 96, -10 + 36 * math.sqrt(max(0, 1 - (x / 60) ** 2))), 3.6, 3.6, 4)
    for y, r in ((98, 4), (90, 2), (6, 4)):
        for x in np.linspace(-60, 60, 46): c.ell((x, y, -9 + 41 * math.sqrt(max(0, 1 - (x / 62) ** 2))), (3.6, r, 3.6), 1 if y > 80 else 4)
    for x in (-38, 0, 38):
        z = 4 + 34 * math.sqrt(1 - (x / 66) ** 2)
        for k in range(-3, 4): C((x + k * 2.3, 34, z), (x + k * 2.3, 62 - abs(k) * 2, z), 1.6, 1.6, 6)
        for k in (-1, 1): C((x + k * 9, 30, z + 1), (x + k * 9, 60, z + 1), 1.5, 1.5, 3); C((x + k * 9, 60, z + 1), (x, 70, z + 1), 1.5, 1.5, 3)
        C((x, 32, z + 2), (x, 68, z + 2), .9, .9, 3); C((x - 9, 48, z + 2), (x + 9, 48, z + 2), .9, .9, 3); C((x - 11, 29, z + 2), (x + 11, 29, z + 2), 2, 2, 4)
    C((-6, 108, 40), (-24, 146, 20), 11, 9, 6); C((-4, 104, 46), (-62, 172, 58), 9, 11, 1); C((-62, 172, 58), (-66, 177, 59), 13, 13, 3); C((-6, 106, 47), (4, 94, 45), 5, 4, 3); C((-30, 134, 54), (-34, 139, 55), 11.5, 11.5, 3)
    return Image.fromarray(c.shade(BRASS))


def armillary(t, n=12):
    c = Canvas(110, 150, 55, 142); ph = t / n * math.pi; ctr = np.array([0, 96, 0.])
    def loop(f, r, m, k=84):
        P = [ctr + np.array(f(i / k * 2 * math.pi)) for i in range(k + 1)]
        for p, q in zip(P, P[1:]): c.cap(p, q, r, r, m)
    loop(lambda a: (math.cos(a) * 44, math.sin(a) * 44, 0), 2.6, 1); loop(lambda a: (math.cos(a) * 43 * math.cos(ph), math.sin(a) * 43, math.cos(a) * 43 * math.sin(ph)), 1.7, 1); loop(lambda a: (math.cos(a) * 43 * math.cos(ph + 1.57), math.sin(a) * 43, math.cos(a) * 43 * math.sin(ph + 1.57)), 1.7, 1)
    loop(lambda a: (math.cos(a) * 46, math.cos(a) * 19 + math.sin(a) * 5, math.sin(a) * 45), 2.2, 3); c.ell(ctr, (9, 9, 9), 2); q = ph * 2; b = ctr + np.array([math.cos(q) * 27, math.cos(q) * 11 + 2, math.sin(q) * 27]); c.ell(b, (4, 4, 4), 1); c.cap(ctr + [-20, -40, 0], ctr + [20, 40, 0], 1, 1, 1)
    c.cap((0, 50, 0), (0, 22, 0), 4, 5, 1); c.ell((0, 38, 0), (7, 5, 7), 1); c.cap((0, 22, 0), (0, 10, 0), 9, 13, 4); c.cap((-20, 5, 0), (20, 5, 0), 6, 6, 4); return Image.fromarray(c.shade(BRASS))


def rail(w=128, h=44):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); H, B, S, D = (255, 250, 230, 255), (232, 218, 188, 255), (196, 176, 152, 255), (146, 124, 116, 255)
    for x in range(0, w, 16):
        if x % 128 == 0: continue
        for y0, y1, r in ((9, 12, 4), (12, 17, 2), (17, 26, 4), (26, 31, 3), (31, 34, 5)): d.rectangle((x + 8 - r, y0, x + 8 + r - 1, y1), fill=B); d.line((x + 8 - r, y0, x + 8 - r, y1), fill=H); d.line((x + 8 + r - 1, y0, x + 8 + r - 1, y1), fill=D); d.line((x + 8 + r - 2, y0, x + 8 + r - 2, y1), fill=S)
    d.rectangle((0, 3, w, 8), fill=B); d.line((0, 3, w, 3), fill=H); d.line((0, 7, w, 7), fill=S); d.line((0, 8, w, 8), fill=D); d.rectangle((0, 34, w, 43), fill=B); d.line((0, 34, w, 34), fill=H); d.line((0, 42, w, 42), fill=S); d.line((0, 43, w, 43), fill=D)
    d.rectangle((0, 0, 17, 43), fill=B); d.rectangle((0, 0, 17, 5), fill=H); d.line((17, 0, 17, 43), fill=D); d.line((16, 6, 16, 43), fill=S); d.line((0, 6, 17, 6), fill=S); d.rectangle((4, 13, 13, 30), outline=S); d.line((4, 30, 13, 30), fill=H); return im


def floor(w=256, h=150):
    """Paving seen from above; it repeats sideways, the game adds the perspective."""
    im = dith(Image.new('RGBA', (w, h)), [(226, 208, 176), (206, 184, 154), (178, 154, 136), (146, 124, 118), (112, 94, 100)], 0, h); d = ImageDraw.Draw(im); r = random.Random(3); ys = [0, 6, 14, 25, 39, 57, 80, 110, 150]
    for j, (a, b) in enumerate(zip(ys, ys[1:])):
        lo = j > 4; line, lite = ((126, 104, 104, 255), (176, 152, 136, 255)) if lo else ((158, 134, 122, 255), (238, 222, 192, 255))
        for i in range(8):
            x0 = i * 32 + (j % 2) * 16; q = r.random()
            for x in (x0, x0 - w):
                if q < .3: d.rectangle((x, a, x + 31, b - 1), fill=[(218, 198, 164, 255), (194, 170, 146, 255)][q < .15] if not lo else [(158, 134, 124, 255), (134, 112, 110, 255)][q < .15])
                d.line((x, a, x, b), fill=line); d.line((x + 1, a, x + 1, b), fill=lite)
                if q > .8: d.line((x + 9, a + (b - a) // 2, x + 15, a + (b - a) // 2 + 1), fill=line)
        d.line((0, a, w, a), fill=line); d.line((0, a + 1, w, a + 1), fill=lite)
    return im


def trestle(w=234, h=80):
    """A one-jump wooden stand with apple crates underneath."""
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); D, M, L, K = (92, 58, 50, 255), (142, 94, 62, 255), (190, 138, 94, 255), (62, 40, 42, 255)
    def post(x, y0, y1, r=4): d.rectangle((x - r, y0, x + r, y1), fill=M); d.line((x - r, y0, x - r, y1), fill=L); d.line((x - r + 1, y0, x - r + 1, y1), fill=L); d.rectangle((x + r - 2, y0, x + r, y1), fill=D)
    for x0, x1 in ((24, 78), (156, 210)):
        for (ax, ay, bx, by) in ((x0, 20, x1, 70), (x1, 20, x0, 70)): d.line((ax, ay, bx, by), fill=D, width=5); d.line((ax, ay - 1, bx, by - 1), fill=M, width=3)
    for x in (18, 84, 150, 216): post(x, 14, h - 3); d.rectangle((x - 7, h - 6, x + 7, h - 1), fill=(168, 150, 132, 255)); d.line((x - 7, h - 6, x + 7, h - 6), fill=(232, 218, 188, 255))
    r = random.Random(5)
    for x, y, cw, ch in ((98, 44, 40, 33), (104, 22, 30, 22)):
        d.rectangle((x, y, x + cw, y + ch), fill=D)
        for i in range(0, ch - 3, 8): d.rectangle((x + 1, y + 1 + i, x + cw - 1, y + 6 + i), fill=(206, 158, 100, 255)); d.line((x + 1, y + 1 + i, x + cw - 1, y + 1 + i), fill=(246, 208, 146, 255))
        for i in range(cw // 7): ax, ay = x + 4 + i * 7, y - 1 - (i % 2) * 2; d.ellipse((ax - 4, ay - 4, ax + 4, ay + 4), fill=INK); d.ellipse((ax - 3, ay - 3, ax + 3, ay + 3), fill=(212, 56, 46, 255) if r.random() < .8 else (156, 190, 74, 255)); d.point((ax - 1, ay - 2), fill=(255, 216, 190, 255))
    pl = plank(w); im.alpha_composite(pl, (0, 0)); d.rectangle((2, 10, w - 3, 13), fill=K); return im


GLASS = [(0, 0, 0)] * 3, [(120, 78, 40), (196, 148, 72), (250, 220, 142)], [(96, 158, 160), (150, 206, 196), (222, 246, 232)], [(150, 128, 112), (204, 184, 152), (238, 224, 194)], [(34, 86, 62), (62, 132, 76), (128, 192, 96)], [(150, 44, 46), (212, 72, 60), (250, 150, 120)]


def greenhouse():
    w, h = 260, 150; c = Canvas(w, h, 130, 142); r = random.Random(4)
    for i in range(26): x = r.uniform(-104, 104); y = r.uniform(18, 58) * (1 - abs(x) / 180); c.ell((x, y, -8), (r.uniform(10, 18), r.uniform(9, 15), 6), 4)
    for i in range(16): c.ell((r.uniform(-100, 100), r.uniform(20, 54), 2), (2.6, 2.6, 2.6), 5)
    im = Image.fromarray(c.shade(GLASS)); g = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(g); P = lambda x, y: (130 + x, 142 - y); body = [P(-116, 0), P(-116, 62), P(-70, 100), P(70, 100), P(116, 62), P(116, 0)]
    d.polygon(body, fill=(188, 226, 220, 118))
    for x in range(-150, 150, 44): d.polygon([P(x, 0), P(x + 16, 0), P(x + 76, 100), P(x + 60, 100)], fill=(244, 255, 250, 74))
    m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon(body, fill=255); base = Image.new('RGBA', (w, h)); bd = ImageDraw.Draw(base); bd.polygon(body, fill=(116, 170, 158, 255)); base.alpha_composite(im); base.alpha_composite(g); base.putalpha(m); f = Canvas(w, h, 130, 142); C = lambda a, b, r=1.7: f.cap((*a, 0), (*b, 0), r, r, 1)
    for x in range(-116, 117, 29): t = 62 + max(0, 116 - max(70, abs(x))) / 46 * 38; C((x, 0), (x, t))
    for a, b in (((-116, 62), (-70, 100)), ((-70, 100), (70, 100)), ((70, 100), (116, 62)), ((-116, 62), (116, 62)), ((-116, 30), (116, 30)), ((-40, 100), (-40, 112)), ((40, 100), (40, 112)), ((-40, 112), (40, 112))): C(a, b, 2.2)
    for x in range(-120, 121, 6): f.cap((x, 4, 4), (x, 9, 4), 4, 4, 3)
    f.ell((0, 118, 0), (4, 7, 4), 1); fr = Image.fromarray(f.shade(GLASS)); base.alpha_composite(fr); return base


def tower():
    """Clock tower whose pendulum shows through the arch."""
    w, h = 120, 250; c = Canvas(w, h, 60, 242)
    for y in range(4, 170, 7):
        for x in np.linspace(-32, 32, 17): c.ell((x, y, 24 * math.sqrt(max(0, 1 - (x / 36) ** 2))), (3.4, 4.2, 3.4), 4)
    for y, r, m in ((6, 40, 4), (108, 37, 1), (164, 38, 1), (170, 40, 4)): c.cap((-r, y, 12), (r, y, 12), 4.5, 4.5, m)
    c.cap((0, 180, 0), (0, 226, 0), 34, 3, 5); c.ell((0, 230, 0), (4.5, 6, 4.5), 1); c.ell((0, 138, 20), (23, 23, 9), 1); c.ell((0, 138, 24), (19, 19, 8), 3)
    for i in range(12): a = i * math.pi / 6; c.ell((math.cos(a) * 15.5, 138 + math.sin(a) * 15.5, 33), (1.3, 1.3, 1.3), 6)
    c.cap((0, 138, 34), (7, 146, 34), 1.3, 1.1, 6); c.cap((0, 138, 34), (-3, 151, 34), 1.1, .8, 6); c.ell((0, 138, 35), (2.2, 2.2, 2), 1)
    for x in range(-13, 14, 2): c.cap((x, 14, 27), (x, 84 - x * x * .06, 27), 1.6, 1.6, 6)
    for x in (-16, 16): c.cap((x, 12, 28), (x, 80, 28), 2.6, 2.6, 1)
    for i in range(9): a = i / 8 * math.pi; b = (i + 1) / 8 * math.pi; c.cap((math.cos(a) * 16, 80 + math.sin(a) * 12, 28), (math.cos(b) * 16, 80 + math.sin(b) * 12, 28), 2.6, 2.6, 1) if i < 8 else None
    P = list(BRASS); P[3] = [(214, 200, 172), (246, 238, 214), (255, 253, 244)]; return Image.fromarray(c.shade(P))


def bob():
    c = Canvas(24, 74, 12, 4); c.cap((0, 0, 0), (0, -54, 0), 1, 1, 1); c.ell((0, -59, 0), (8, 8, 6), 1); return Image.fromarray(c.shade(BRASS))


def branch():
    """Dark leaves that hang into the front of the picture."""
    r = random.Random(21); w, h = 230, 104; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); d.line([(0, 8), (60, 20), (120, 22), (196, 44)], fill=(36, 34, 52, 255), width=7); d.line([(60, 20), (92, 52), (112, 78)], fill=(36, 34, 52, 255), width=4)
    for i in range(120):
        t = r.random(); x, y = (t * 200, 8 + t * 36) if i % 3 else (60 + t * 52, 20 + t * 58); x += r.gauss(0, 11); y += r.gauss(4, 9); a = r.uniform(-.5, 1.4); l = r.uniform(7, 13); q = (math.cos(a) * l, math.sin(a) * l); n = (-math.sin(a) * l * .34, math.cos(a) * l * .34)
        d.polygon([(x, y), (x + q[0] * .5 + n[0], y + q[1] * .5 + n[1]), (x + q[0], y + q[1]), (x + q[0] * .5 - n[0], y + q[1] * .5 - n[1])], fill=[(28, 52, 58, 255), (34, 68, 62, 255), (44, 84, 66, 255)][i % 3])
    for x, y in ((74, 44), (150, 48), (108, 84)): d.ellipse((x - 6, y - 5, x + 6, y + 7), fill=(92, 30, 46, 255)); d.ellipse((x - 5, y - 4, x + 2, y + 3), fill=(136, 42, 50, 255))
    return im


def grass(w=140, h=26):
    r = random.Random(8); im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    for i in range(110): x = r.uniform(6, w - 6); k = 1 - abs(x / w - .5) * 1.7; l = r.uniform(7, 24) * max(.25, k); b = r.gauss(0, 5); d.polygon([(x - 1.6, h), (x + b, h - l), (x + 1.6, h)], fill=[(30, 58, 58, 255), (40, 78, 64, 255), (56, 102, 70, 255)][i % 3])
    for _ in range(7): x = r.uniform(18, w - 18); y = r.uniform(5, 13); d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(255, 244, 214, 255)); d.point((x, y), fill=(236, 170, 60, 255))
    return im


def plank(w=150):
    im = Image.new('RGBA', (w, 14)); d = ImageDraw.Draw(im); d.rectangle((0, 0, w, 6), fill=(168, 112, 68, 255)); d.line((0, 0, w, 0), fill=(246, 204, 138, 255)); d.line((0, 1, w, 1), fill=(212, 156, 96, 255)); d.rectangle((3, 7, w - 4, 9), fill=(92, 58, 50, 255)); d.line((0, 6, w, 6), fill=(116, 74, 56, 255))
    for x in range(0, w, 25): d.line((x, 2, x, 6), fill=(116, 74, 56, 255)); d.point((x + 4, 3), fill=(92, 58, 50, 255))
    for x in (2, w - 7): d.rectangle((x, 0, x + 4, 9), fill=(222, 166, 56, 255)); d.line((x, 0, x, 9), fill=(255, 230, 136, 255)); d.line((x + 4, 0, x + 4, 9), fill=(146, 94, 28, 255))
    return im


def balloon():
    c = Canvas(70, 100, 35, 40); P = [(0, 0, 0)] * 3, [(140, 44, 48), (204, 78, 62), (246, 146, 104)], [(168, 142, 118), (230, 212, 178), (255, 248, 226)], [(96, 62, 44), (142, 94, 62), (190, 138, 94)]
    for i in range(-30, 31):
        x = i; m = 1 if int(math.floor((math.asin(max(-1, min(1, x / 30.5))) + 1.6) / .46)) % 2 else 2
        for y in range(-32, 33, 2):
            q = 1 - (x / 30.5) ** 2 - (y / 33) ** 2
            if q > 0: c.ell((x, y, 28 * math.sqrt(q)), (1.4, 1.8, 1.2), m)
    c.cap((0, -33, 0), (0, -40, 0), 7, 5, 3); im = c.shade(P); m2 = Canvas(70, 100, 35, 40); m2.ell((0, 0, 0), (30, 32.5, 28), 1); li = m2.shade([P[0], [(0, 0, 0), (120, 120, 120), (255, 255, 255)]]); on = (li[..., 3] > 0) & (im[..., 3] > 0) & (c.m < 3)
    tone = np.where(li[..., 0] > 200, 2, np.where(li[..., 0] > 60, 1, 0)); pal = np.array(P, np.uint8); im[on, :3] = pal[c.m[on], tone[on]]; return Image.fromarray(im)


def layers():
    sky = dith(Image.new('RGBA', (64, 300)), [(46, 104, 186), (78, 144, 214), (128, 188, 232), (186, 220, 236), (240, 234, 214), (252, 224, 184)], 0, 300)
    return {'sky': sky, 'cloudA': cloud(260, 96, 4, 26), 'cloudB': cloud(170, 60, 9, 16), 'cloudC': cloud(110, 38, 12, 11), 'peak': hills(1024, 150, ((46, 24, 3, (196, 214, 226), (164, 192, 212), 0), (86, 12, 5, (164, 200, 202), (138, 180, 186), 0)), 7), 'far': hills(1024, 120, ((26, 13, 3, (142, 188, 178), (116, 164, 162), 1), (58, 9, 4, (128, 178, 142), (98, 148, 128), 1)), 2), 'near': hills(1024, 96, ((22, 8, 3, (112, 168, 116), (80, 134, 102), 1), (46, 6, 5, (92, 152, 96), (62, 114, 84), 1)), 5),
            'obs': observatory(), 'house': greenhouse(), 'tower': tower(), 'bob': bob(), 'treeA': tree(150, 190, 56, 3), 'treeB': tree(120, 160, 44, 8), 'treeC': tree(90, 120, 33, 15, False), 'rail': rail(), 'floor': floor(), 'plank': plank(240), 'trestle': trestle(), 'balloon': balloon(), 'branch': branch(), 'grass': grass(), **{f'arm{i}': armillary(i) for i in range(12)}}


if __name__ == '__main__':
    import sys
    S = layers(); names = ['peak', 'far', 'near', 'house', 'tower', 'trestle', 'branch', 'grass', 'floor', 'plank', 'bob']; W0 = 1040; x = y = rh = 0; im = Image.new('RGBA', (W0, 900), (120, 170, 214, 255))
    for n in names:
        q = S[n]
        if x + q.width > W0: x, y, rh = 0, y + rh + 6, 0
        im.alpha_composite(q, (x, y)); x += q.width + 6; rh = max(rh, q.height)
    im.save(sys.argv[1])
