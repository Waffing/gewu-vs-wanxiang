"""Stages 4 and 5: the star terrace at dusk and the renaissance workshop. Same layer rules as stage.py."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from fx import BY, INK
from fx3 import seg
from rig import Canvas
from stage import dith, cloud, hills
from stage2 import tone, tiles, karst, plate

Z3 = [(0, 0, 0)] * 3
# 1 bronze gold, 2 green bronze, 3 stone, 4 dark stone, 5 lamp, 6 roof, 7 red wood, 8 pale stone
SP = [Z3, [(120, 76, 38), (200, 146, 66), (255, 224, 142)], [(30, 74, 92), (60, 128, 132), (136, 204, 184)], [(74, 84, 132), (116, 130, 178), (176, 192, 224)], [(46, 52, 96), (74, 84, 136), (112, 126, 178)], [(236, 150, 60), (255, 212, 112), (255, 246, 196)], [(30, 38, 78), (50, 62, 112), (86, 104, 158)], [(92, 40, 58), (146, 62, 70), (206, 110, 98)], [(126, 138, 182), (182, 196, 224), (232, 240, 252)]]


def stars(w=1024, h=230):
    r = random.Random(17); im = np.zeros((h, w, 4), np.uint8); X, Y = np.meshgrid(np.arange(w), np.arange(h)); by = BY[Y % 4, X % 4]; c = 96 + 46 * np.sin(X / w * 2 * math.pi + .6) + 10 * np.sin(X / w * 10 * math.pi)
    d = np.abs(Y - c) / (34 + 12 * np.sin(X / w * 6 * math.pi)); n = .5 + .3 * np.sin(X * .061359 + Y * .09) * np.sin(X * .0245437 - Y * .13) + .2 * np.sin(X * .147262 + 2 * np.sin(Y * .06)); v = (1 - d) * n
    im[(v > .12) & (v * 1.5 > by)] = (66, 98, 170, 255); im[(v > .3) & (v * 1.15 > by)] = (110, 142, 204, 255); im[(v > .5) & (v * .8 > by)] = (166, 184, 226, 255)
    for i in range(330):
        x, y = r.randrange(w), int(h * r.random() ** 1.25); k = r.random(); C = [(196, 214, 246, 255), (255, 250, 226, 255), (150, 176, 226, 255)][i % 3]; im[y, x] = C
        if k > .86 and 2 < y < h - 3: im[y, x] = (255, 255, 255, 255); [im.__setitem__((y + b, (x + a) % w), C) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    # a few invented constellations, joined with thin lines
    p = Image.fromarray(im); dr = ImageDraw.Draw(p)
    for P in ([(120, 40), (150, 58), (186, 52), (214, 74), (204, 104)], [(470, 26), (496, 50), (530, 44), (524, 78), (496, 50)], [(790, 52), (822, 34), (856, 48), (884, 30), (920, 46)]):
        dr.line(P, fill=(92, 124, 190, 255)); [dr.rectangle((x - 1, y - 1, x + 1, y + 1), fill=(255, 250, 226, 255)) for x, y in P]
    return p


def roof(d, x, y, w, k, C, H, eave=7):
    """Hipped roof with lifted corners: ridge at y, eaves k below."""
    d.polygon([(x - w * .28, y), (x + w * .28, y), (x + w * .5, y + k - 2), (x + w * .5 + eave, y + k - 5), (x + w * .5 + 1, y + k + 1), (x - w * .5 - 1, y + k + 1), (x - w * .5 - eave, y + k - 5), (x - w * .5, y + k - 2)], fill=C); d.line((x - w * .28, y, x + w * .28, y), fill=H); d.line((x - w * .28, y, x - w * .5 - eave, y + k - 5), fill=H)


def palace(w=1024, h=150):
    r = random.Random(23); im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); B, S, R, H, G = (58, 74, 132, 255), (46, 60, 114, 255), (36, 46, 96, 255), (110, 138, 200, 255), (255, 206, 118, 255)
    d.rectangle((0, h - 24, w, h), fill=B); d.line((0, h - 24, w, h - 24), fill=H); [d.rectangle((x, h - 28, x + 6, h - 24), fill=B) for x in range(0, w, 12)]
    def hall(x, bw, lv, y=h - 24):
        for k in range(lv):
            q = bw - k * bw * .22; hh = 20 - k * 2; d.rectangle((x - q * .44, y - hh, x + q * .44, y), fill=B); [d.rectangle((X, y - hh + 5, X + 3, y - 4), fill=G if r.random() < .55 else S) for X in np.arange(x - q * .4, x + q * .38, 9)]; d.line((x - q * .44, y - 1, x + q * .44, y - 1), fill=H); y -= hh; roof(d, x, y - 13, q, 13, R, H, 8); y -= 9
        d.line((x, y - 9, x, y - 3), fill=H)
    def que(x):
        d.polygon([(x - 13, h - 20), (x + 13, h - 20), (x + 9, h - 86), (x - 9, h - 86)], fill=S); d.line((x - 13, h - 20, x - 9, h - 86), fill=H); [d.line((x - 11, y, x + 11, y), fill=B) for y in range(h - 76, h - 24, 14)]; d.rectangle((x - 13, h - 98, x + 13, h - 86), fill=B); [d.rectangle((X, h - 95, X + 3, h - 89), fill=G) for X in (x - 9, x - 2, x + 5)]; roof(d, x, h - 110, 30, 13, R, H, 6)
    for x, bw, lv in ((96, 110, 2), (300, 150, 3), (520, 96, 1), (700, 120, 2), (884, 170, 3)): hall(x, bw, lv)
    for x in (196, 408, 604, 790): que(x)
    return im


def hun(i, n=6):
    """The great armillary sphere: fixed rings on dragon-necked posts, the inner frame turns."""
    w, h = 226, 262; c = Canvas(w, h, 113, 252); C = c.cap; Y0 = 150; t = i / n * math.pi / 2
    for y, q, m in ((4, 98, 4), (12, 90, 3), (20, 80, 4)): C((-q, y, 0), (q, y, 0), 4.4, 4.4, m); C((-q, y, 12), (q, y, 12), 4.2, 4.2, m)
    for x in range(-72, 73, 24): c.ell((x, 12, 17), (4.6, 3.4, 2), 1)
    for s in (-1, 1):
        for z in (14, -14):
            P = [(s * (56 + 12 * math.sin(k * .9)) + s * k * 1.4, 24 + k * 11, z) for k in range(12)]; [C(p, q, 4.6 - k * .12, 4.5 - k * .12, 1 if z > 0 else 2) for k, (p, q) in enumerate(zip(P, P[1:]))]; hx, hy, _ = P[-1]; C((hx, hy, z), (hx + s * 5, hy + 5, z), 6, 4.6, 1 if z > 0 else 2); C((hx, hy + 4, z), (hx - s * 6, hy + 13, z), 2, .7, 1 if z > 0 else 2)
    C((0, 24, 0), (0, 74, 0), 6, 5, 2); C((-64, 27, 4), (64, 27, 4), 3, 3, 2)
    def circ(r, ax, wd, m, k=40):
        u = np.array(ax, float); u /= np.linalg.norm(u); p = np.cross(u, (0, 0, 1) if abs(u[2]) < .9 else (1, 0, 0)); p /= np.linalg.norm(p); q = np.cross(u, p)
        for a, b in seg(k, lambda a: tuple(np.array((0, Y0, 0)) + r * (p * math.cos(a) + q * math.sin(a)))): C(a, b, wd, wd, m)
    circ(82, (0, 0, 1), 3.8, 1); circ(82, (0, 1, .16), 3.4, 1); circ(74, (.5, .86, .1), 2.6, 2)
    for k in range(2): a = t + k * math.pi / 2; circ(66, (math.cos(a), .24, math.sin(a)), 2.4, 2 if k else 1)
    circ(58, (math.sin(t * 2) * .5, .8, .3), 2, 2); a = t * 2 + .5; ux, uy, uz = math.cos(a) * .8, .55, math.sin(a) * .8; C((-ux * 54, Y0 - uy * 54, -uz * 54), (ux * 54, Y0 + uy * 54, uz * 54), 2.2, 2.2, 1); c.ell((0, Y0, 0), (6, 6, 6), 8)
    return Image.fromarray(c.shade(SP))


def didong():
    """The bronze jar that feels earthquakes: dragons above, toads below."""
    w, h = 130, 136; c = Canvas(w, h, 65, 128); C = c.cap; C((-46, 4, 0), (46, 4, 0), 5, 5, 3); C((-40, 12, 0), (40, 12, 0), 4, 4, 4)
    c.ell((0, 56, 0), (32, 40, 32), 1); c.ell((0, 92, 0), (20, 14, 20), 1); C((0, 104, 0), (0, 112, 0), 4, 3, 2); c.ell((0, 114, 0), (4, 4, 4), 5)
    for y, R in ((30, 25.6), (52, 32.6), (82, 25)): [C(a, b, 1.7, 1.7, 2) for a, b in seg(24, lambda a: (math.cos(a) * R, y, math.sin(a) * R))]
    for k in range(5):
        a = -.12 + k / 4 * 3.38; x, z = -math.cos(a) * 33, math.sin(a) * 33; e = 1.36; C((x * .9, 80, z * .9), (x * e, 74, z * e), 4.4, 3.6, 2); C((x * e, 74, z * e), (x * 1.46, 66, z * 1.46), 3.4, 2.2, 2); c.ell((x * 1.46, 61, z * 1.46), (3.2, 3.2, 3.2), 5); c.ell((x * 1.46, 21, z * 1.1), (7.4, 5.4, 6), 2); C((x * 1.46, 24, z * 1.1), (x * 1.5, 28, z * 1.1), 4, 2.6, 2)
    return Image.fromarray(c.shade(SP))


def lou():
    """Water clock: three jars on steps and a tall float vessel."""
    w, h = 132, 190; c = Canvas(w, h, 66, 182); C = c.cap
    for k, (x, y) in enumerate(((-40, 96), (-12, 62), (16, 28))):
        for yy in range(3, y, 8): C((x - 15, yy, 0), (x + 15, yy, 0), 4.4, 4.4, 3 if yy // 8 % 2 else 4)
        C((x, y + 8, 0), (x, y + 30, 0), 12, 15, 1); C((x - 15, y + 34, 0), (x + 15, y + 34, 0), 2.6, 2.6, 2); C((x - 13, y + 18, 9), (x + 13, y + 18, 9), 1.6, 1.6, 2); C((x + 13, y + 10, 4), (x + 21, y + 7, 4), 2.4, 1.6, 2); C((x + 21, y + 5, 4), (x + 21, y - 8, 4), .8, .8, 8)
    C((48, 4, 0), (48, 58, 0), 10, 10, 2); C((37, 60, 2), (59, 60, 2), 2.6, 2.6, 1); C((48, 60, 0), (48, 116, 0), 1.8, 1.8, 8); [C((46, y, 3), (52, y, 3), .8, .8, 7) for y in range(66, 116, 8)]; C((-58, 3, 4), (62, 3, 4), 4, 4, 4); return Image.fromarray(c.shade(SP))


def lampS():
    w, h = 66, 160; c = Canvas(w, h, 33, 152); C = c.cap; C((-13, 3, 0), (13, 3, 0), 4, 4, 1); C((0, 6, 0), (0, 96, 0), 3.6, 2.8, 2); [c.ell((0, y, 0), (5, 3, 5), 1) for y in (18, 50, 84)]
    for s in (-1, 1): P = [(0, 66, 2), (s * 12, 72, 2), (s * 19, 84, 2)]; [C(a, b, 2, 1.6, 2) for a, b in zip(P, P[1:])]; C((s * 14, 87, 2), (s * 24, 87, 2), 2.4, 2.4, 1); c.ell((s * 19, 95, 2), (3.4, 6, 3), 5)
    C((-9, 100, 0), (9, 100, 0), 3, 3, 1); c.ell((0, 113, 0), (8, 11, 7), 5); C((-7, 126, 0), (7, 126, 0), 2.6, 2.6, 6); C((0, 127, 0), (0, 135, 0), 3, 1, 1); a = c.shade(SP, flat=(5,)); X, Y = np.meshgrid(np.arange(w) - 33, np.arange(h) - 39); r = np.hypot(X, Y); on = (a[..., 3] == 0) & (r < 30) & ((1 - r / 30) * .55 > BY[np.arange(h)[:, None] % 4, np.arange(w)[None] % 4]); a[on] = (255, 206, 118, 255); return Image.fromarray(a)


def railS(w=128, h=48):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); B, H, S, D = (112, 128, 178, 255), (178, 194, 226, 255), (80, 92, 142, 255), (54, 62, 106, 255)
    d.rectangle((0, 12, w, h), fill=B); d.rectangle((0, 12, w, 17), fill=H); d.line((0, 18, w, 18), fill=D); d.rectangle((0, 22, w, h - 6), fill=S)
    for x in range(0, w, 32):
        for k in range(3): cx, cy = x + 16 + (k - 1) * 7, 32 - (k == 1) * 4; d.arc((cx - 5, cy - 5, cx + 5, cy + 5), 150, 30, fill=H)
        d.line((x + 6, 37, x + 26, 37), fill=H)
    for x in range(0, w + 1, 64):
        for q in (x, x - w): d.rectangle((q, 4, q + 9, h), fill=B); d.line((q, 4, q, h), fill=H); d.line((q + 9, 4, q + 9, h), fill=D); d.ellipse((q + 1, -1, q + 8, 6), fill=H); d.point((q + 3, 1), fill=(255, 255, 255, 255))
    d.line((0, h - 1, w, h - 1), fill=D); return im


def lowS(w=214, h=80):
    c = Canvas(w, h, 0, h - 1); C = c.cap
    for x in (22, 107, 192): C((x, 6, 0), (x, 66, 0), 7, 7, 3); C((x - 8, 4, 2), (x + 8, 4, 2), 4, 4, 4); C((x - 8, 62, 2), (x + 8, 62, 2), 3, 3, 1); C((x, 14, 6), (x, 54, 6), 1.6, 1.6, 8)
    for x in (64, 150): [C((x - 28, y, -3), (x + 28, y, -3), 3.6, 3.6, 4) for y in (8, 15, 22)]; c.ell((x, 32, 3), (10, 7, 6), 2); c.ell((x + 8, 37, 4), (5, 4, 4), 2); c.ell((x + 9, 40, 7), (1.6, 1.6, 1.4), 5)
    im = Image.fromarray(c.shade(SP)); im.alpha_composite(plate(w, ((112, 128, 178), (178, 194, 226), (46, 54, 98)), (222, 172, 82)), (0, 0)); return im


def post():
    w, h = 40, 170; c = Canvas(w, h, 20, 166); C = c.cap; C((0, 0, 0), (0, 164, 0), 5.6, 5.2, 2)
    for k in range(15): a = k * .9; C((math.cos(a) * 6, 6 + k * 10, math.sin(a) * 6), (math.cos(a + .9) * 6, 16 + k * 10, math.sin(a + .9) * 6), 2.6, 2.6, 1)
    C((-10, 160, 0), (10, 160, 0), 3.4, 3.4, 1); return Image.fromarray(c.shade(SP))


def eave():
    w, h = 240, 96; c = Canvas(w, h, 0, 0); C = c.cap
    for x in range(0, 210, 9): C((x, 0, 0), (x + 3, -26 + max(0, x - 150) * .2, 6), 4, 4.6, 6); c.ell((x + 3, -28 + max(0, x - 150) * .2, 8), (4, 4, 3), 3)
    C((0, -34, 2), (206, -24, 2), 3.4, 3, 7); C((200, -22, 6), (232, -8, 6), 4.6, 1.4, 6)
    for x in (70, 170): C((x, -36, 4), (x, -48, 4), .8, .8, 1); C((x, -50, 4), (x, -62, 4), 5, 8, 1); c.ell((x, -66, 4), (2.4, 3, 2), 5); C((x, -70, 4), (x, -84, 4), 1.2, 2.6, 7)
    return Image.fromarray(c.shade(SP))


def footS():
    im = Image.new('RGBA', (150, 42)); d = ImageDraw.Draw(im); r = random.Random(5); K = ((26, 30, 66, 255), (40, 48, 92, 255), (66, 80, 132, 255))
    for k in range(34): x = r.uniform(10, 140); a = r.uniform(-.7, .7); l = r.uniform(12, 34); d.line((x, 42, x + math.sin(a) * l, 42 - math.cos(a) * l), fill=K[k % 3], width=2 if k % 3 else 1)
    return im


def sky():
    S = dith(Image.new('RGBA', (64, 300)), [(20, 28, 82), (30, 52, 122), (48, 86, 156), (92, 128, 184), (170, 158, 190), (244, 186, 156), (255, 214, 162)], 0, 300); k = lambda im, m: tone(im, m); far = np.array(karst(1024, 180, 31, (84, 116, 176), (64, 92, 154), 150, 14)); far[(far[..., :3] == (238, 222, 190)).all(-1)] = (150, 156, 200, 255)
    pl = lambda i, j, r: ((54, 66, 118, 255) if j > 4 else (96, 114, 168, 255)) if (i + j) % 2 else (232, 186, 96, 255) if r.random() < .05 else None
    return {'sky': S, 'stars': stars(), 'cloudA': k(cloud(280, 74, 51, 22), (.5, .56, .82)), 'cloudB': k(cloud(180, 50, 52, 15), (.62, .64, .86)), 'cloudC': k(cloud(120, 34, 53, 11), (.8, .7, .82)), 'far': Image.fromarray(far), 'near': palace(), **{f'hun{i}': hun(i) for i in range(6)}, 'jar': didong(), 'clock': lou(), 'lamp': lampS(), 'rail': railS(),
            'floor': tiles([(140, 154, 200), (112, 126, 176), (86, 98, 150), (64, 74, 124), (46, 54, 98)], (50, 58, 104, 255), (156, 172, 214, 255), 12, pl, brick=False), 'low': lowS(), 'high': plate(230, ((60, 128, 132), (136, 204, 184), (28, 58, 78)), (232, 186, 96)), 'post': post(), 'top': eave(), 'foot': footS()}


# ---------------------------------------------------------------- the workshop
# 1 plaster, 2 terracotta, 3 wood, 4 dark wood, 5 canvas, 6 brass, 7 rose cloth, 8 blue, 9 green
WS = [Z3, [(190, 156, 128), (238, 212, 172), (255, 244, 214)], [(140, 66, 48), (204, 106, 66), (250, 164, 106)], [(118, 70, 42), (184, 122, 68), (242, 192, 122)], [(74, 44, 40), (120, 76, 54), (172, 122, 82)], [(186, 160, 124), (240, 222, 180), (255, 250, 228)], [(128, 82, 28), (212, 154, 56), (255, 228, 142)], [(136, 40, 68), (206, 76, 100), (252, 146, 146)], [(40, 74, 122), (74, 124, 176), (146, 194, 222)], [(48, 86, 62), (84, 136, 82), (152, 194, 116)]]


def cypress(w=1024, h=150):
    im = hills(w, h, ((40, 16, 2, (152, 190, 178), (124, 168, 164), 0), (66, 14, 3, (138, 182, 122), (108, 156, 108), 0), (100, 12, 4, (164, 188, 98), (124, 160, 84), 0)), 12); d = ImageDraw.Draw(im); r = random.Random(4); X = np.array(im)
    for k in range(46):
        x = r.randrange(6, w - 6); ys = np.nonzero(X[:, x, 3])[0]; y = int(ys[0]) + r.choice((8, 34, 58)); s = r.uniform(5, 9) * (.6 + y / h); d.polygon([(x - s * .4, y), (x - s * .5, y - s), (x, y - s * 3.4), (x + s * .5, y - s), (x + s * .4, y)], fill=(58, 104, 82, 255)); d.line((x - s * .3, y - s * .6, x - 1, y - s * 2.8), fill=(104, 154, 96, 255))
    return im


def town(w=1024, h=170):
    r = random.Random(14); im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); W1 = ((236, 206, 160), (246, 224, 184), (222, 186, 144)); S = (186, 146, 122, 255); R, RH, RD = (206, 112, 74, 255), (244, 164, 112, 255), (156, 78, 62, 255); G = (112, 92, 110, 255)
    def house(x, bw, hh, k):
        y = h - hh; d.rectangle((x, y, x + bw, h), fill=(*W1[k % 3], 255)); d.rectangle((x + bw * .7, y, x + bw, h), fill=S); d.polygon([(x - 3, y), (x + bw * .2, y - 9), (x + bw * .86, y - 9), (x + bw + 3, y)], fill=R); d.line((x + bw * .2, y - 9, x + bw * .86, y - 9), fill=RH); d.line((x - 3, y, x + bw + 3, y), fill=RD); [d.rectangle((X, Y, X + 3, Y + 5), fill=G) for X in range(int(x) + 4, int(x + bw) - 5, 9) for Y in range(int(y) + 7, h - 8, 13) if r.random() < .75]
    for row, (n, a, b) in enumerate(((26, 46, 74), (30, 24, 48))):
        for i in range(n): house(i * w / n + r.uniform(-6, 6), r.uniform(26, 44), r.uniform(a, b), i + row)
        if row == 0:                                                     # one ribbed dome, one tower, both invented
            x, y = 300, h - 66; d.rectangle((x - 52, y - 6, x + 52, h), fill=(236, 206, 160, 255)); d.rectangle((x - 40, y - 26, x + 40, y), fill=(246, 224, 184, 255)); [d.ellipse((X - 4, y - 19, X + 4, y - 11), fill=G) for X in range(x - 30, x + 31, 20)]; d.line((x - 42, y - 27, x + 42, y - 27), fill=(255, 246, 220, 255)); q = [(x + math.cos(t) * 38, y - 27 - math.sin(t) ** .84 * 54) for t in np.linspace(0, math.pi, 25)]; d.polygon(q, fill=R); d.polygon(q[:9] + [(x, y - 27)], fill=RD)
            for u in (-.92, -.5, 0, .5, .92): d.line([(x + math.cos(t) * 38 * u, y - 27 - math.sin(t) ** .84 * 54) for t in np.linspace(.02, math.pi / 2, 9)], fill=(255, 236, 204, 255))
            d.rectangle((x - 6, y - 94, x + 6, y - 80), fill=(246, 224, 184, 255)); d.polygon([(x - 8, y - 94), (x, y - 106), (x + 8, y - 94)], fill=RH); d.ellipse((x - 2, y - 111, x + 2, y - 106), fill=(255, 228, 142, 255))
            for x, hh in ((420, 134), (812, 112)): d.rectangle((x - 11, h - hh, x + 11, h), fill=(236, 206, 160, 255)); d.rectangle((x + 4, h - hh, x + 11, h), fill=S); d.rectangle((x - 15, h - hh - 4, x + 15, h - hh + 6), fill=(246, 224, 184, 255)); [d.rectangle((X, h - hh - 9, X + 4, h - hh - 4), fill=(246, 224, 184, 255)) for X in range(x - 15, x + 14, 8)]; [d.rectangle((x - 5, Y, x - 1, Y + 9), fill=G) for Y in (h - hh + 14, h - hh + 44)]
    return im


def loggia(w=256, h=250):
    """Two open arches of the hall; repeats sideways."""
    c = Canvas(w + 80, h, 40, h); C = c.cap; T = 214
    for x in (0, 128, 256): C((x, 4, 0), (x, 118, 0), 8, 7, 1); C((x - 9, 4, 2), (x + 9, 4, 2), 5, 5, 1); C((x - 8, 122, 2), (x + 8, 122, 2), 4, 4, 2); C((x - 11, 130, 2), (x + 11, 130, 2), 4, 4, 1); C((x, 12, 7), (x, 112, 7), 1, 1, 1)
    im = np.array(Image.fromarray(c.shade(WS)))[:, 40:40 + w]; X, Y = np.meshgrid(np.arange(w) + .5, h - np.arange(h) - .5); dx = np.abs((X % 128) - 64); wall = (Y > 134) & (np.hypot(dx, Y - 134) > 56); by = BY[np.arange(h)[:, None] % 4, np.arange(w)[None] % 4]
    im[wall] = (238, 212, 172, 255); im[wall & ((Y - 150) / 110 > by)] = (222, 190, 152, 255); r = np.hypot(dx, Y - 134); a = np.arctan2(Y - 134, (X % 128) - 64); rim = (r > 55) & (r < 66) & (Y > 133); im[rim] = (250, 232, 196, 255); im[rim & (np.floor(a / math.pi * 13) % 2 == 0)] = (214, 124, 84, 255); im[(np.abs(r - 55.4) < 1) & (Y > 133)] = (140, 96, 84, 255); im[(np.abs(r - 66) < .8) & (Y > 133)] = (186, 150, 122, 255)
    m = (np.hypot((X + 64) % 128 - 64, Y - 186)); im[m < 15] = (190, 156, 128, 255); im[m < 13] = (74, 124, 176, 255); im[(m < 13) & (m > 9)] = (255, 244, 214, 255); im[m < 4] = (255, 228, 142, 255)
    for y0, y1, col in ((T, T + 4, (190, 156, 128, 255)), (T + 4, T + 12, (255, 244, 214, 255)), (T + 12, h, (206, 172, 136, 255))): im[(Y > y0) & (Y <= y1)] = col
    return Image.fromarray(im)


def glider():
    """A bat-winged flying machine under the ceiling, seen from the front."""
    w, h = 340, 130; c = Canvas(w, h, 170, 66); C = c.cap; N = np.array([0, .3, 1.], np.float32); V = lambda *v: np.array(v, np.float32)
    for s in (-1, 1):
        a, b, d = V(s * 10, 4, 0), V(s * 78, 34, -4), V(s * 158, 12, -10); T = [V(s * 124, -18, -8), V(s * 84, -26, -4), V(s * 44, -26, -2), V(s * 12, -16, 0)]
        for A, B, D in ((b, d, T[0]), (b, T[0], T[1]), (b, T[1], T[2]), (a, b, T[2]), (a, T[2], T[3])): c.tri(A, B, D, N, N, N, 5)
        for A, B, r in ((a, b, 3.4), (b, d, 2.8), (b, T[0], 1.8), (b, T[1], 1.8), (b, T[2], 1.8), (a, T[3], 1.8)): C(tuple(A + V(0, 0, 1)), tuple(B + V(0, 0, 1)), r, r * .6, 3)
        c.ell(tuple(b + V(0, 0, 2)), (4.4, 4.4, 4), 6); C((s * 6, -4, 4), (s * 26, -36, 4), 2, 1.6, 4)
    C((0, -30, 2), (0, 18, 2), 6, 5, 3); C((-30, -36, 4), (30, -36, 4), 2.6, 2.6, 4); c.ell((0, 22, 2), (6, 6, 5), 6); im = Image.fromarray(c.shade(WS)); out = Image.new('RGBA', (w, h + 90)); d = ImageDraw.Draw(out)
    for x in (-78, 78, 0): d.line((170 + x, 0, 170 + x, 90 + (32 if x else 44)), fill=(116, 84, 62, 255)); d.line((169 + x, 0, 169 + x, 90 + (32 if x else 44)), fill=(214, 178, 124, 255))
    out.alpha_composite(im, (0, 90)); return out


def easel():
    w, h = 96, 150; c = Canvas(w, h, 48, 144); C = c.cap; C((-30, 2, 4), (-8, 132, 0), 2.8, 2.4, 3); C((30, 2, 4), (8, 132, 0), 2.8, 2.4, 3); C((0, 4, -18), (0, 126, -4), 2.4, 2.4, 4); C((-34, 46, 6), (34, 46, 6), 3, 3, 3); im = Image.fromarray(c.shade(WS)); d = ImageDraw.Draw(im); d.rectangle((13, 26, 83, 96), fill=INK); d.rectangle((14, 27, 82, 95), fill=(250, 236, 204, 255)); K = (156, 100, 76, 255)
    d.ellipse((26, 34, 70, 78), outline=K); d.rectangle((31, 45, 65, 82), outline=K); d.line((20, 88, 76, 88), fill=K); [d.line((48, 56, 48 + math.cos(a) * 22, 56 + math.sin(a) * 22), fill=(206, 156, 116, 255)) for a in np.linspace(0, 6.283, 9)[:8]]; [d.line((20, y, 28, y), fill=(206, 156, 116, 255)) for y in (32, 36, 40)]; return im


def desk():
    w, h = 176, 108; c = Canvas(w, h, 88, 102); C = c.cap; C((-76, 58, 0), (76, 58, 0), 4.4, 4.4, 3); C((-76, 56, 8), (76, 56, 8), 4, 4, 3); [C((s * 66, 3, z), (s * 66, 54, z), 4.4, 4.4, 4) for s in (-1, 1) for z in (8, -6)]; C((-64, 18, 2), (64, 18, 2), 3, 3, 4)
    for k, m in enumerate((7, 8, 9)): C((-62, 66 + k * 7, 0), (-34 - k * 3, 66 + k * 7, 0), 3.2, 3.2, m); C((-62, 66 + k * 7, 3), (-60, 66 + k * 7, 3), 3.4, 3.4, 6)
    for k in range(4): C((-20 + k * 5, 65 + k % 2 * 3, 4), (4 + k * 4, 65 + k % 2 * 3, 4), 2.8, 2.8, 5)
    C((26, 62, 4), (26, 70, 4), 8, 6, 2); [C((26 + s * 2, 72, 4), (26 + s * 7, 92 - abs(s) * 2, 4), 1, 1.6, m) for s, m in ((-1, 7), (0, 3), (1, 8))]; C((52, 63, 0), (52, 78, 0), 4, 4, 5); c.ell((52, 84, 0), (2.4, 4, 2), 6); C((-10, 28, 6), (30, 26, 6), 5, 5, 5); C((-12, 34, 4), (24, 36, 4), 4.4, 4.4, 5)
    return Image.fromarray(c.shade(WS))


def shelf():
    w, h = 124, 184; c = Canvas(w, h, 62, 178); C = c.cap; r = random.Random(3); [C((s * 52, 2, 0), (s * 52, 168, 0), 4.6, 4.6, 4) for s in (-1, 1)]; [C((x, 4, -8), (x, 164, -8), 5, 5, 4) for x in range(-46, 47, 9)]
    for y in (6, 46, 88, 130, 168): C((-52, y, 3), (52, y, 3), 3.6, 3.6, 3)
    for j, y in enumerate((50, 92, 134)):
        x = -44
        while x < 42:
            if r.random() < .72: b = r.uniform(3, 4.6); hh = r.uniform(18, 27); C((x, y + 3, 2), (x + r.uniform(-1, 2), y + hh, 2), b, b, r.choice((7, 8, 9, 2, 5))); x += b * 2 + 1
            else: c.ell((x + 5, y + 8, 2), (7, 7.4, 6), r.choice((2, 6, 8))); C((x + 5, y + 14, 2), (x + 5, y + 19, 2), 3, 4, 6); x += 17
    for x, m in ((-30, 5), (-10, 5), (6, 5), (30, 2)): C((x - 8, 14, 3), (x + 10, 14, 3), 5, 5, m); c.ell((x + 11, 14, 5), (2, 3.4, 3.4), 4)
    return Image.fromarray(c.shade(WS))


def globeS():
    w, h = 80, 110; c = Canvas(w, h, 40, 104); C = c.cap; [C((math.cos(a) * 24, 3, math.sin(a) * 16), (0, 34, 0), 2.6, 2.4, 3) for a in (.5, 2.6, 4.7)]; c.ell((0, 62, 0), (24, 24, 24), 8)
    for u in ((0, 1, .3), (.5, .8, .2)):
        u = np.array(u, float); u /= np.linalg.norm(u); p = np.cross(u, (0, 0, 1)); p /= np.linalg.norm(p); q = np.cross(u, p); [C(a, b, 1, 1, 5) for a, b in seg(26, lambda a: tuple(np.array((0, 62, 0)) + 24.4 * (p * math.cos(a) + q * math.sin(a))))]
    [C(a, b, 2, 2, 6) for a, b in seg(26, lambda a: (math.cos(a) * 29, 62 + math.sin(a) * 29, 0))]; C((0, 32, 0), (0, 38, 0), 4, 3, 6); return Image.fromarray(c.shade(WS))


def railW(w=128, h=46):
    im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); B, H, S, D = (238, 212, 172, 255), (255, 244, 214, 255), (196, 160, 130, 255), (150, 112, 98, 255); d.rectangle((0, 0, w, 7), fill=B); d.line((0, 0, w, 0), fill=H); d.line((0, 1, w, 1), fill=H); d.line((0, 7, w, 7), fill=D); d.rectangle((0, 38, w, h), fill=B); d.line((0, 38, w, 38), fill=H)
    for x in range(4, w, 16):
        for y in range(8, 38): k = [2.6, 2.6, 3, 4.4, 5.2, 5.6, 5.4, 4.8, 4, 3.4, 3, 2.8, 3, 3.6][min(13, int((y - 8) / 30 * 14))]; c = x + 4; d.line((c - k, y, c + k, y), fill=B); d.line((c + k * .3, y, c + k, y), fill=S); d.point((c - k, y), fill=H)
    return im


def lowW(w=224, h=80):
    c = Canvas(w, h, 0, h - 1); C = c.cap
    for x in (20, 204): C((x, 2, 0), (x, 66, 0), 5.4, 5.4, 3); C((x, 60, 3), (x + (18 if x < 100 else -18), 42, 3), 2.4, 2.4, 4)
    C((20, 14, 0), (204, 14, 0), 3.4, 3.4, 4); [C((x, 14, -3), (x, 40, -3), 4.6, 4.6, 4) for x in range(76, 150, 10)]; C((70, 42, 0), (154, 42, 0), 3, 3, 3); C((100, 28, 4), (124, 28, 4), 2, 2, 6)
    for x, m in ((46, 7), (176, 8)): C((x, 60, 3), (x, 26, 3), 9, 11, m); C((x - 9, 24, 4), (x + 9, 24, 4), 2, 2, 6)
    im = Image.fromarray(c.shade(WS)); im.alpha_composite(plate(w, ((184, 122, 68), (242, 192, 122), (96, 60, 44)), (212, 154, 56)), (0, 0)); return im


def beamT():
    w, h = 240, 110; c = Canvas(w, h, 0, 0); C = c.cap; C((0, -10, 0), (236, -10, 0), 9, 9, 4); C((60, -4, -8), (60, -60, -8), 6, 6, 4); C((60, -58, -8), (24, -12, -8), 4, 4, 4); im = Image.fromarray(c.shade(WS)); d = ImageDraw.Draw(im)
    for x, l, m in ((120, 44, 0), (168, 60, 1), (206, 36, 0)):
        d.line((x, 18, x, 18 + l - 24), fill=(170, 130, 92, 255)); y = 18 + l - 24
        if m: [d.ellipse((x - 9 + k, y + k, x + 9 - k, y + 26 - k), outline=[(74, 44, 40, 255), (184, 122, 68, 255), (242, 192, 122, 255)][k]) for k in range(3)]
        else: [d.line((x, y, x + q, y + 20 - abs(q) * .6), fill=(84, 136, 82, 255) if q % 2 else (48, 86, 62, 255), width=2) for q in range(-7, 8, 2)]
    return im


def footW():
    c = Canvas(150, 50, 0, 49); C = c.cap; C((30, 0, 0), (30, 16, 0), 11, 9, 2); [C((30 + s * 3, 18, 0), (30 + s * 7, 40 - abs(s) * 3, 0), 1.4, 2.2, m) for s, m in ((-2, 7), (-1, 3), (0, 8), (1, 6), (2, 9))]; C((70, 5, 0), (126, 7, 0), 6, 6, 5); C((80, 15, 2), (132, 17, 2), 5, 5, 5); c.ell((127, 7, 2), (2, 5, 5), 4); a = c.shade(WS); a[..., :3] = (a[..., :3] * np.array((.5, .44, .5))).astype(np.uint8); return Image.fromarray(a)


def studio():
    S = dith(Image.new('RGBA', (64, 300)), [(94, 168, 220), (130, 196, 230), (176, 218, 232), (222, 232, 218), (252, 230, 188), (255, 214, 160)], 0, 300); warm = lambda im: tone(im, (1, .97, .93)); pl = lambda i, j, r: ((168, 92, 70, 255) if j > 4 else (214, 128, 88, 255)) if (i + j) % 2 else None
    return {'sky': S, 'cloudA': warm(cloud(270, 84, 61, 24)), 'cloudB': warm(cloud(180, 56, 62, 16)), 'cloudC': warm(cloud(110, 36, 63, 11)), 'far': cypress(), 'near': town(), 'arc': loggia(), 'wing': glider(), 'easel': easel(), 'desk': desk(), 'shelf': shelf(), 'globe': globeS(), 'rail': railW(),
            'floor': tiles([(248, 224, 184), (232, 204, 166), (208, 176, 146), (176, 142, 124), (138, 106, 100)], (164, 120, 100, 255), (255, 240, 206, 255), 9, pl, brick=False), 'low': lowW(), 'high': plate(210, ((184, 122, 68), (242, 192, 122), (96, 60, 44)), (212, 154, 56)), 'top': beamT(), 'foot': footW()}


if __name__ == '__main__':
    import sys
    for S, o in ((sky(), sys.argv[1]), (studio(), sys.argv[2])):
        W0 = 1200; x = y = rh = 0; im = Image.new('RGBA', (W0, 2200), (120, 170, 214, 255))
        for n, q in S.items():
            if x + q.width > W0: x, y, rh = 0, y + rh + 6, 0
            im.alpha_composite(q, (x, y)); x += q.width + 6; rh = max(rh, q.height)
        im.crop((0, 0, W0, y + rh)).save(o)
