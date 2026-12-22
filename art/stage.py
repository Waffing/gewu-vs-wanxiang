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
    im = Image.new('RGBA', (w, h)); a = np.array(im); X = np.arange(w); Y = np.arange(h)[:, None]; r = random.Random(seed)
    for y, amp, c, c2 in layers:
        p = r.uniform(0, 6); top = y + amp * np.sin(X / 71 + p) + amp * .5 * np.sin(X / 29 + p * 2) + amp * .16 * np.sin(X / 9 + p); dd = Y - top; on = dd > 0; a[on] = (*c2, 255); a[(dd > 0) & (dd < 7) & (dd / 9 < BY[Y % 4, X % 4])] = (*c, 255); a[(dd > 0) & (dd < 2)] = (*c, 255)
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


def floor(w=1100, h=96):
    im = dith(Image.new('RGBA', (w, h)), [(222, 204, 172), (202, 180, 150), (172, 148, 132), (138, 116, 114)], 0, h); d = ImageDraw.Draw(im); r = random.Random(3); ys = [0, 7, 17, 31, 50, 74, 104]; cx = w / 2
    for j, (a, b) in enumerate(zip(ys, ys[1:])):
        for i in range(-24, 25):
            f = lambda y, k: cx + k * (30 + y * .62); k0 = i + (j % 2) * .5; q = r.random()
            if q < .2: d.polygon([(f(a, k0), a), (f(a, k0 + 1), a), (f(b, k0 + 1), b), (f(b, k0), b)], fill=[(214, 192, 160, 255), (188, 164, 142, 255)][q < .1] if j < 3 else [(178, 154, 136, 255), (156, 132, 124, 255)][q < .1])
            d.line((f(a, k0), a, f(b, k0), b), fill=(150, 126, 118, 255)); d.line((f(a, k0) + 1, a, f(b, k0) + 1, b), fill=(232, 216, 186, 255) if j < 4 else (186, 162, 142, 255))
        d.line((0, a, w, a), fill=(150, 126, 118, 255)); d.line((0, a + 1, w, a + 1), fill=(236, 220, 190, 255) if j < 4 else (190, 166, 146, 255))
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
    sky = dith(Image.new('RGBA', (64, 300)), [(52, 112, 190), (84, 150, 216), (134, 192, 232), (190, 222, 236), (240, 234, 214), (252, 224, 184)], 0, 300)
    return {'sky': sky, 'cloudA': cloud(260, 96, 4, 26), 'cloudB': cloud(170, 60, 9, 16), 'cloudC': cloud(110, 38, 12, 11), 'far': hills(760, 130, ((34, 14, (176, 206, 212), (150, 186, 200)), (62, 11, (142, 188, 178), (116, 164, 162))), 2), 'near': hills(900, 90, ((18, 9, (116, 170, 124), (84, 138, 108)), (44, 6, (92, 152, 96), (64, 116, 86))), 5),
            'obs': observatory(), 'treeA': tree(150, 190, 56, 3), 'treeB': tree(120, 160, 44, 8), 'treeC': tree(90, 120, 33, 15, False), 'rail': rail(), 'floor': floor(), 'plank': plank(), 'balloon': balloon(), **{f'arm{i}': armillary(i) for i in range(12)}}


if __name__ == '__main__':
    S = layers(); im = Image.new('RGBA', (640, 300))
    for x in range(0, 640, 64): im.alpha_composite(S['sky'], (x, 0))
    P = lambda n, x, y: im.paste(S[n], (int(x), int(y)), S[n]); gy = 214
    P('cloudA', 20, 40); P('cloudB', 380, 20); P('cloudC', 280, 70); P('far', -40, gy - 90); P('near', -100, gy - 62); P('treeC', 10, gy - 118); P('obs', 330, gy - 200); P('arm3', 150, gy - 146); P('treeB', 260, gy - 156); P('treeA', -30, gy - 186); P('treeA', 540, gy - 186)
    for x in range(0, 640, 128): P('rail', x, gy - 40)
    P('floor', -230, gy); P('balloon', 200, 10); P('plank', 210, 128); im.resize((1280, 600), 0).save('/tmp/claude-0/s/764751441788/scratchpad/stage.png')
