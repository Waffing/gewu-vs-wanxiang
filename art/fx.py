"""Effect sprites. Every effect is a list of frames (RGBA, origin x, origin y)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from rig import Canvas, BY, rz, F

INK = (20, 16, 32, 255)
BONE = [(0, 0, 0)] * 3, [(112, 116, 124), (196, 196, 184), (250, 246, 226)], [(74, 92, 104), (134, 156, 160), (196, 214, 208)], [(20, 60, 74), (40, 128, 140), (130, 226, 220)]
STONE = [(0, 0, 0)] * 3, [(88, 66, 66), (150, 116, 98), (208, 172, 134)], [(66, 54, 66), (112, 92, 92), (166, 140, 122)], [(120, 90, 70), (190, 150, 104), (240, 210, 154)]
SPEC = [((226, 58, 60), (255, 170, 160)), ((246, 134, 44), (255, 210, 150)), ((250, 210, 70), (255, 246, 190)), ((84, 200, 108), (196, 250, 190)), ((64, 176, 240), (190, 236, 255)), ((84, 104, 232), (190, 200, 255)), ((158, 88, 222), (226, 190, 255))]


def grid(w, h, ox=None, oy=None):
    ox = w / 2 if ox is None else ox; oy = h / 2 if oy is None else oy
    X, Y = np.meshgrid(np.arange(w) + .5 - ox, np.arange(h) + .5 - oy); return X, Y, np.hypot(X, Y), np.arctan2(Y, X), BY[np.indices((h, w))[0] % 4, np.indices((h, w))[1] % 4]


def paint(v, cols, alpha=None):
    """v: field, 0 or less is empty, 1 is the hottest colour (cols from outer to inner)."""
    n = len(cols); i = np.clip((v * n).astype(int), 0, n - 1); img = np.zeros((*v.shape, 4), np.uint8); c = np.array(cols, np.uint8); on = v > 0
    img[on, :3] = c[i[on]][:, :3]; img[on, 3] = 255 if alpha is None else alpha; return img


def star(R, n, k, seed, inner=.3, cols=((190, 84, 40), (250, 160, 60), (255, 236, 150), (255, 255, 255))):
    """k 0..1 life. Spiky impact star."""
    w = int(R * 2 + 8); X, Y, r, a, by = grid(w, w); rnd = random.Random(seed); L = [rnd.uniform(.5, 1) * (1 if i % 2 == 0 else .62) for i in range(n)]
    grow = min(1, .55 + k * 1.1); fade = max(0, (k - .35) / .65); v = np.full(r.shape, -1.)
    for i in range(n):
        th = i * 2 * math.pi / n + rnd.uniform(-.16, .16); u = X * math.cos(th) + Y * math.sin(th); q = np.abs(-X * math.sin(th) + Y * math.cos(th)); l = R * L[i] * grow; s = l * fade * .85
        wd = R * .13 * (1 - fade * .8) * np.clip(1 - (u - s) / max(1, l - s), 0, 1) ** .8 * np.clip((u - s) / (R * .1) + .4, 0, 1); v = np.maximum(v, np.where((u > s) & (u < l), (wd - q) / np.maximum(R * .13, 1) + .12 * (wd > q), -1))
    c = R * inner * (1 - fade); v = np.maximum(v, np.where(r < c, .55 + .6 * (1 - r / max(c, .1)), -1)); return paint(np.where(v > .02, np.clip(v * 2.4, .01, 1), -1), cols), w / 2, w / 2


def crescent(R, k, flip=1, cols=((66, 108, 196), (120, 178, 240), (206, 236, 255), (255, 255, 255))):
    w = int(R * 2 + 8); X, Y, r, a, by = grid(w, w); t = (a * flip + 1.5) / 3.0; head = min(1.05, .3 + k * 1.6); tail = max(-.05, k * 1.5 - .55); u = (t - tail) / max(.05, head - tail); th = R * .34 * np.sin(np.clip(u, 0, 1) * math.pi) ** .7
    v = np.where((u > 0) & (u < 1), (r - (R - th)) / np.maximum(th, .5), -1); return paint(np.where((r < R) & (v > 0), v, -1), cols), w / 2, w / 2


def ring(R0, R1, k, cols, sq=1.0, th=.2):
    w = int(R1 * 2 + 8); h = int(R1 * 2 * sq + 8); X, Y, r, a, by = grid(w, h); r = np.hypot(X, Y / sq); R = R0 + (R1 - R0) * (1 - (1 - k) ** 2); t = max(1.2, R1 * th * (1 - k)); v = 1 - np.abs(r - R + t / 2) / (t / 2 + .6)
    return paint(np.where((v > 0) & (v + .7 - k * .9 > by), v, -1), cols), w / 2, h / 2


def puff(R, k, seed, cols=((150, 132, 124), (206, 188, 166), (246, 236, 214)), n=7, spread=1.0, up=.5, w=None):
    w = w or int(R * 4); h = int(R * 3); X, Y, r, a, by = grid(w, h, w / 2, h - 4); rnd = random.Random(seed); v = np.full(X.shape, -1.)
    for i in range(n):
        ang = math.pi * (i + .5) / n; d = R * spread * (.3 + 1.1 * (1 - (1 - k) ** 2)) * rnd.uniform(.6, 1.1); cx, cy = math.cos(ang) * d * 1.3, -math.sin(ang) * d * up - 2; s = R * rnd.uniform(.3, .52) * (math.sin(min(1, k * 1.5 + .25) * math.pi * .5)) * (1 - max(0, k - .5) * 1.7)
        q = np.hypot(X - cx, Y - cy); l = 1 - q / max(s, .1); v = np.maximum(v, np.where(l > 0, .4 + (-(X - cx) - (Y - cy) * 1.5) / max(s, 1) * .3 + .1, -1))
    return paint(np.where(v > -1, np.clip(v, .02, 1), -1), cols), w / 2, h - 4


def rays(k, L=128, spread=22, h=120):
    """Prism dispersion: white light in, seven colours out."""
    w = L + 14; X, Y, r, a, by = grid(w, h, 4, h / 2); img = np.zeros((h, w, 4), np.uint8); grow = min(1, k * 2.4); fade = max(0, (k - .55) / .45)
    for i, (c, hi) in enumerate(SPEC):
        th = math.radians((i - 3) * spread / 3.5); u = X * math.cos(th) + Y * math.sin(th); q = np.abs(-X * math.sin(th) + Y * math.cos(th)); l = L * grow * (1 - .05 * abs(i - 3)); s = l * fade
        wd = (1.6 + 4.2 * np.clip(u / L, 0, 1)) * (1 - fade * .75) * np.clip((l - u) / 14 + .1, 0, 1); on = (u > s) & (u < l) & (q < wd); img[on] = (*c, 255); on &= q < wd * .45; img[on] = (*hi, 255)
    return img, 4, h / 2


def prism(k):
    im = Image.new('RGBA', (34, 34)); d = ImageDraw.Draw(im); s = [.6, 1, 1.08, 1][min(3, int(k * 4))]; p = lambda x, y: (17 + x * s, 18 + y * s)
    d.polygon([p(-14, 11), p(14, 11), p(0, -14)], fill=(168, 226, 248, 255), outline=INK); d.polygon([p(-11, 9), p(0, 9), p(0, -11)], fill=(226, 248, 255, 255)); d.polygon([p(-9, 8), p(-4, 8), p(-1, -7)], fill=(255, 255, 255, 255)); d.line([p(0, -12), p(0, 10)], fill=(120, 180, 220, 255)); return np.array(im), 17, 18


def well(t, n=8, R=44):
    w = R * 2 + 8; X, Y, r, a, by = grid(w, w); rr = np.hypot(X, Y); ph = t / n; swirl = np.sin(a * 3 + rr * .22 - ph * 2 * math.pi); f = 1 - rr / R
    v = np.where((rr < R) & (rr > 12), np.where(swirl > .35 + .4 * (rr / R), .3 + f * .8, -1), -1); v = np.where((v > 0) & (f * 1.7 > by), v, -1); img = paint(v, ((44, 46, 120), (72, 98, 200), (130, 186, 250), (226, 246, 255)))
    core = rr < 13; img[core] = (24, 18, 50, 255); rim = (rr >= 12) & (rr < 14.5); img[rim] = (190, 226, 255, 255); img[(rr < 9) & (X + Y < -5)] = (62, 54, 120, 255)
    e = np.abs(np.hypot(X, Y / .32) - R * .82) < 1.6; img[e & ((Y > 0) | (rr > 14))] = (255, 226, 130, 255); q = ph * 2 * math.pi; bx, by2 = math.cos(q) * R * .82, math.sin(q) * R * .82 * .32
    if by2 > 0 or abs(bx) > 14: b = np.hypot(X - bx, Y - by2); img[b < 4.4] = INK; img[b < 3.4] = (240, 120, 70, 255); img[(b < 2) & (X < bx)] = (255, 220, 170, 255)
    return img, w / 2, w / 2


def orb(t):
    X, Y, r, a, by = grid(22, 22); img = paint(np.where(r < 9 - (t % 2), 1 - r / 10, -1), ((66, 108, 196), (120, 190, 250), (214, 242, 255), (255, 255, 255))); return img, 11, 11


def sword(i):
    im = Image.new('RGBA', (60, 13)); d = ImageDraw.Draw(im); c, hi = SPEC[i]; d.polygon([(2, 6), (14, 1), (48, 3), (59, 6), (48, 9), (14, 11)], fill=(*c, 255)); d.polygon([(8, 6), (16, 4), (48, 5), (56, 6), (48, 7), (16, 8)], fill=(*hi, 255)); d.line([(16, 6), (50, 6)], fill=(255, 255, 255, 255)); return np.array(im), 30, 6


def orbit(k):
    """Third-law rings: nested elliptical orbits that close in with k."""
    w, h = 460, 230; X, Y, r, a, by = grid(w, h); img = np.zeros((h, w, 4), np.uint8); P = ((240, 120, 70), (250, 210, 90), (90, 200, 160), (110, 170, 250), (190, 130, 240))
    for i in range(5):
        R = (212 - i * 36) * (1 - k * .86) + 5; sq = .40; e = np.abs(np.hypot(X, Y / sq) - R); s = np.hypot(np.cos(a) * 1, np.sin(a) / sq) ; e = e / np.maximum(s, 1); img[e < 1.9] = (92, 104, 190, 255); img[e < 1.1] = (236, 240, 255, 255)
        q = i * 1.9 + k * 7; bx, yy = math.cos(q) * R, math.sin(q) * R * sq; b = np.hypot(X - bx, Y - yy); z = 9 - i * .9; img[b < z + 1.2] = INK; img[b < z] = (*P[i], 255); img[(b < z) & (X - bx + Y - yy > z * .4)] = (*(int(v * .62) for v in P[i]), 255); img[np.hypot(X - bx + z * .35, Y - yy + z * .35) < z * .3] = (255, 255, 255, 255)
    return img, w / 2, h / 2


def lance(k):
    w, h = 116, 26; X, Y, r, a, by = grid(w, h, 4, h / 2); f = max(0, (k - .3) / .7); u = X / 108; wd = 8.5 * np.sin(np.clip((u - f * .75) / max(.05, 1 - f * .75), 0, 1) * math.pi) ** .6 * (1 - .55 * f); v = np.where((u > f * .75) & (u < 1), 1 - np.abs(Y) / np.maximum(wd, .1), -1); return paint(np.where(v > 0, v, -1), ((66, 108, 196), (120, 190, 246), (214, 242, 255), (255, 255, 255))), 4, h / 2


# -- fossils ------------------------------------------------------------
def ammonite(t, n=8, R=17):
    s = 58; c = Canvas(s, s, s / 2, s / 2); rot = -t / n * 2 * math.pi
    for i in range(150):
        q = i / 150; th = q * 5.2 * math.pi; rr = R * (.13 + .87 * q ** 1.25); b = (1.6 + 6.2 * q ** 1.15) * (1.0 if int(q * 46) % 2 else .86); c.ell((math.cos(th + rot) * rr, math.sin(th + rot) * rr, q * 2), (b, b, b * .8), 1 if int(q * 46) % 2 else 3)
    return c.shade(STONE), s / 2, s / 2


def ptero(t, n=6):
    c = Canvas(210, 150, 105, 92); fl = math.sin(t / n * 2 * math.pi); c.cap((-20, 2, 0), (14, 4, 0), 4, 5, 1); c.cap((14, 5, 0), (28, 16, 0), 3, 2.6, 1); c.ell((33, 19, 0), (8, 5.4, 5), 1, .1); c.cap((38, 18, 0), (62, 11, 0), 3.4, .8, 1); c.cap((37, 14, 0), (58, 8, 0), 2, .7, 1); c.cap((30, 22, 0), (14, 33, 0), 3, .7, 1); c.ell((34, 20, 4), (1.6, 1.6, 2.2), 3)
    for i in range(6): c.cap((-14 + i * 5, 3, 4), (-15 + i * 5, -8, 3), 1.2, .8, 1)
    for z in (-1, 1):
        m = 1 if z > 0 else 2; e = (6 - 2, 26 + fl * 16, 12 * z); w = (-20, 44 + fl * 26, 16 * z); tip = (-88, 12 + fl * 46 * (1 if z > 0 else .8), 14 * z); c.cap((6, 6, 5 * z), e, 3, 2.4, m); c.cap(e, w, 2.4, 2, m); c.cap(w, tip, 1.9, .8, m)
        a, b, d, q = [np.array(v, F) for v in (w, tip, (-22, 0, 4 * z), (4, 2, 4 * z))]; N = np.array([0, .2, 1.], F) * 1
        for tr in ((a, b, d), (a, d, q)): c.tri(*[v - np.array([0, 0, 3], F) for v in tr], N, N, N, 3 if z > 0 else 2)
    return c.shade(BONE), 105, 92


def ichthyo(t, n=8, big=1.0):
    c = Canvas(250, 120, 130, 62); W0 = lambda x: math.sin(t / n * 2 * math.pi - x * .026) * (4 + max(0, -x) * .10); P = [(x, W0(x)) for x in range(-92, 50, 7)]
    for i, (x, y) in enumerate(P): q = 1 - abs(x - 6) / 110; c.ell((x, y, 0), (4.2, 2 + 3 * q, 3.4), 1); c.cap((x, y, 0), (x - 3, y + 5 + 7 * q, 0), 1.5, 1, 1)
    for i, (x, y) in enumerate(P):
        if -44 < x < 44: L = 24 * math.sin((x + 50) / 100 * math.pi) + 4; c.cap((x, y, 3), (x - 4, y - L * .6, 9), 1.5, 1.4, 1); c.cap((x - 4, y - L * .6, 9), (x - 1, y - L, 5), 1.4, .8, 1); c.cap((x + 3, y, -4), (x - 1, y - L * .85, -7), 1.3, .8, 2)
    y = W0(50); c.ell((62, y + 1, 0), (18, 12, 10), 1); c.cap((72, y + 1, 0), (116, y - 4, 0), 6, 1.6, 1); c.cap((64, y - 7, 0), (112, y - 10, 0), 4.6, 1.2, 1); c.ell((66, y + 4, 8), (6.4, 6.4, 5), 2); c.ell((66, y + 4, 11), (3.4, 3.4, 4), 3)
    for i in range(9): c.cap((78 + i * 4, y - 3 - i * .3, 4), (78 + i * 4, y - 6.4 - i * .2, 4), 1, .5, 3)
    f = math.sin(t / n * 2 * math.pi) * 6; c.cap((34, W0(34) - 8, 9), (8, -36 + f, 16), 6, 2, 1); c.cap((36, W0(36) - 8, -9), (14, -34 - f, -14), 5, 2, 2); y = W0(-92); c.cap((-92, y, 0), (-120, y + 25, 0), 4, 1.4, 1); c.cap((-92, y, 0), (-118, y - 21, 0), 3.4, 1.4, 1); c.cap((2, W0(2) + 10, 0), (-12, W0(0) + 27, 0), 5, 1, 2)
    return c.shade(BONE), 130, 62


def pillar(k):
    c = Canvas(64, 120, 32, 108); hgt = [16, 52, 88, 94, 92][k]; rnd = random.Random(5)
    for j, (dx, r, h) in enumerate(((0, 11, 1), (-12, 8, .66), (12, 8, .74), (6, 7, .9))):
        for i in range(6): y0 = hgt * h * i / 6; c.cap((dx * (1 - .3 * i / 6), y0 - 4, -abs(dx) + j), (dx * (1 - .3 * (i + 1) / 6) + rnd.uniform(-1, 1), y0 + hgt * h / 6 - 5, -abs(dx) + j), r * (1 - i * .1), r * (1 - (i + .8) * .12), (1, 2, 3)[(i + j) % 3])
    c.cap((0, hgt - 6, 2), (1, hgt + 6, 2), 5, .6, 3); img = c.shade(STONE); img[109:] = 0; return img, 32, 108


def shard(i):
    c = Canvas(16, 16, 8, 8); c.cap((-3, -2 + i % 2, 0), (3, 2 - i % 3, 0), 3.4 - i * .4, 2, 1 + i % 3); return c.shade(STONE), 8, 8


def dart():
    c = Canvas(34, 14, 17, 7); c.cap((-12, 0, 0), (4, 0, 0), 3, 3.2, 3); c.cap((4, 0, 0), (14, 0, 0), 3.2, .5, 1); return c.shade(STONE), 17, 7


def plesio(t, n=8):
    c = Canvas(300, 190, 128, 122); w = math.sin(t / n * 2 * math.pi)
    for i in range(12): x = -44 + i * 8; c.ell((x, 6 - abs(x) * .06, 0), (5, 4.4, 4), 1); c.cap((x, 6, 0), (x - 2, 15, 0), 1.8, 1, 1)
    for i in range(10): x = -36 + i * 8; L = 30 * math.sin((x + 52) / 104 * math.pi) + 5; c.cap((x, 5, 5), (x - 4, 5 - L * .6, 13), 1.8, 1.6, 1); c.cap((x - 4, 5 - L * .6, 13), (x + 1, 5 - L, 5), 1.6, 1, 1); c.cap((x + 4, 5, -6), (x + 1, 5 - L * .9, -9), 1.5, 1, 2)
    px, py = 48, 5
    for i in range(15): a = .62 - i * .055 + w * .05; nx, ny = px + math.cos(a) * 7, py + math.sin(a) * 7; c.ell((px, py, 0), (4.6, 4 - i * .09, 3.6), 1); px, py = nx, ny
    c.ell((px + 5, py - 1, 0), (10, 6, 6), 1); c.cap((px + 8, py - 1, 0), (px + 25, py - 6, 0), 4.4, 1.6, 1); c.cap((px + 5, py - 6, 0), (px + 22, py - 12 - w * 2, 0), 3, 1.2, 1); c.ell((px + 6, py + 1, 5), (2.8, 2.8, 3), 3)
    for i in range(5): c.cap((px + 11 + i * 3, py - 4 - i, 3), (px + 11 + i * 3, py - 8 - i, 3), .9, .4, 1)
    for x, z, s in ((34, 13, 1), (-38, 12, -1), (40, -12, -1), (-32, -12, 1)): c.cap((x, -14, z), (x - 34, -34 + 24 * w * s, z + 5), 7.5, 2, 1 if z > 0 else 2)
    for i in range(9): c.ell((-52 - i * 8, 4 - i * .4 + w * i * .8, 0), (4.4 - i * .3, 3.6 - i * .3, 3), 1)
    return c.shade(BONE), 128, 122


def crack(k):
    w, h = 190, 60; X, Y, r, a, by = grid(w, h, w / 2, h - 10); img = np.zeros((h, w, 4), np.uint8); rnd = random.Random(9); im = Image.fromarray(img); d = ImageDraw.Draw(im); e = 1 - (1 - k) ** 2
    for i in range(13):
        x = (i - 6) * 14 * (.4 + .7 * e); H2 = (1 - abs(i - 6) / 8) * 42 * math.sin(min(1, k * 1.25 + .2) * math.pi); b = 6 * (1 - k * .5)
        if H2 > 2: q = rnd.uniform(-3, 3) + (i - 6) * 1.6; d.polygon([(w / 2 + x - b, h - 9), (w / 2 + x + b, h - 9), (w / 2 + x + q, h - 9 - H2)], fill=(188, 110, 60, 255)); d.polygon([(w / 2 + x - b * .5, h - 9), (w / 2 + x + b * .3, h - 9), (w / 2 + x + q, h - 9 - H2 * .8)], fill=(250, 206, 120, 255))
    return np.array(im), w / 2, h - 10


def smoke(k, seed=3): return puff(24, k, seed, ((96, 150, 130), (170, 214, 186), (246, 255, 242)), n=9, spread=.9, up=1.5, w=110)


def aura(t, n=6):
    w, h = 78, 118; X, Y, r, a, by = grid(w, h, w / 2, h - 6); ph = t / n; y = -Y / 104; f = np.sin(X * .32 + ph * 6.28) * .10 + np.sin(X * .75 - ph * 12.56) * .07; wd = 33 * (1 - np.clip(y + f, 0, 1) ** 1.6); v = (wd - np.abs(X)) / 12
    img = np.zeros((h, w, 4), np.uint8); on = (y > -.02) & (y + f < 1) & (v > 0) & (v < 1.05) & (by < 1.15 - y); img[on] = (255, 255, 255, 255); return img, w / 2, h - 6


def wave(t, n=6):
    w, h = 128, 64; X, Y = np.meshgrid(np.arange(w), np.arange(h)); ph = t / n * 2 * math.pi; s = 10 + 4 * np.sin(X / w * 2 * math.pi * 2 + ph) + 2 * np.sin(X / w * 2 * math.pi * 5 - ph); by = BY[Y % 4, X % 4]; img = np.zeros((h, w, 4), np.uint8); dep = Y - s
    img[dep > 0] = (38, 118, 156, 255); img[(dep > 0) & (dep < 14) & (dep / 14 < by)] = (74, 170, 196, 255); img[(dep > 22) & ((dep - 22) / 30 > by)] = (24, 84, 128, 255); img[(dep > 0) & (dep < 3)] = (236, 252, 255, 255); img[(dep >= 3) & (dep < 5)] = (150, 220, 232, 255); return img, 0, 0


def bubble(i): X, Y, r, a, by = grid(14, 14); R = 5.5 - i; img = np.zeros((14, 14, 4), np.uint8); img[r < R] = (120, 200, 222, 255); img[(r < R) & (r > R - 1.4)] = (220, 248, 255, 255); img[np.hypot(X + 2, Y + 2) < 1.3] = (255, 255, 255, 255); return img, 7, 7


def bolt(i, L=150, h=92):
    """Forked discharge between the pile and the target; a new shape every frame."""
    w = L + 20; X, Y, r, a, by = grid(w, h, 8, h / 2); rnd = random.Random(40 + i); f = np.full(X.shape, 99.); VIO = ((116, 62, 176), (176, 120, 240), (246, 226, 130), (255, 255, 255))
    def path(x0, y0, x1, y1, amp, wd, n):
        P = [(x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n + (rnd.uniform(-amp, amp) if 0 < q < n else 0)) for q in range(n + 1)]
        for (ax, ay), (bx, by2) in zip(P, P[1:]):
            dx, dy = bx - ax, by2 - ay; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1); f[:] = np.minimum(f, np.hypot(X - ax - dx * t, Y - ay - dy * t) / wd)
        return P
    for k in (-1, 0, 1):
        P = path(0, 0, L - abs(k) * 16, k * 24 + rnd.uniform(-6, 6), 11, 4.4 if k == 0 else 3, 8); q = rnd.choice(P[2:6]); path(q[0], q[1], q[0] + 26, q[1] + rnd.choice((-1, 1)) * 20, 5, 2, 3)
    return paint(np.where(f < 1, 1 - f * .92, -1), VIO), 8, h / 2


def finch(t, n=6):
    c = Canvas(40, 40, 20, 20); q = math.sin(t / n * 2 * math.pi); P = [(0, 0, 0)] * 3, [(120, 66, 40), (184, 112, 58), (238, 178, 104)], [(150, 130, 104), (228, 208, 168), (255, 246, 220)], [(60, 40, 44), (98, 66, 58), (150, 108, 80)], [(150, 96, 28), (232, 170, 56), (255, 230, 140)]
    c.cap((-7, 1, 0), (-15, 2.5 + q, 0), 2.2, .8, 3); c.ell((-1, 0, 0), (8, 5.4, 5), 1, .12); c.ell((1, -2, 1), (6, 3.6, 4.6), 2, .1); c.ell((7, 3.4, 0), (4.4, 4.2, 4), 1); c.cap((10.5, 3.2, 0), (14, 2.4, 0), 1.5, .4, 4)
    for sg, z in ((1, 4), (-1, -4)): c.cap((1, 1, z), (-3, 1 + q * 9, z * 1.8), 3, 2.2, 3, .5); c.cap((-3, 1 + q * 9, z * 1.8), (-9, 2 + q * 14, z * 2.2), 2.2, .7, 3, .5)
    im = c.shade(P); x, y = int(20 + 8.4), int(20 - 4.6); im[y, x] = (26, 20, 40, 255); im[y - 1, x] = (255, 255, 255, 255); return im, 20, 20


def planet(i):
    c = Canvas(44, 34, 22, 17); P = [(0, 0, 0)] * 3, [[(150, 66, 48), (222, 118, 70), (255, 196, 136)], [(40, 92, 150), (72, 156, 212), (190, 236, 250)], [(150, 104, 50), (226, 178, 96), (255, 238, 178)]][i], [(110, 78, 60), (186, 146, 96), (250, 224, 160)]
    R = (8, 9.5, 8.5)[i]; c.ell((0, 0, 0), (R, R, R), 1)
    if i == 2:
        for k in range(40): a, b = k / 40 * 2 * math.pi, (k + 1) / 40 * 2 * math.pi; c.cap((math.cos(a) * 17, math.sin(a) * 4, math.sin(a) * -15), (math.cos(b) * 17, math.sin(b) * 4, math.sin(b) * -15), 1.2, 1.2, 2)
    im = c.shade(P); yy, xx = np.nonzero((c.m == 1) & (c.z > -9000)); 
    for y, x in zip(yy, xx):
        if (y * 7 // 9 + i) % 3 == 0 and im[y, x, 3] and (x + y) % 2 == 0: im[y, x, :3] = (im[y, x, :3] * .86).astype(np.uint8)
    return im, 22, 17


def speed(i):
    """Thin streaks left behind by a dash."""
    r = random.Random(i + 3); im = Image.new('RGBA', (92, 70)); d = ImageDraw.Draw(im)
    for _ in range(9): y = r.randrange(4, 66); x = r.randrange(0, 40); l = r.randrange(20, 52); d.line((x, y, x + l, y), fill=(236, 246, 255, 255) if r.random() < .6 else (160, 206, 246, 255), width=1 + (r.random() < .3))
    return np.array(im), 80, 66


def apple():
    im = Image.new('RGBA', (15, 16)); d = ImageDraw.Draw(im); d.ellipse((0, 3, 14, 15), fill=INK); d.ellipse((1, 4, 13, 14), fill=(206, 50, 46, 255)); d.ellipse((2, 4, 8, 10), fill=(244, 110, 80, 255)); d.point((4, 6), fill=(255, 230, 200, 255)); d.line((7, 4, 8, 1), fill=(92, 56, 40, 255)); d.polygon([(8, 3), (12, 0), (11, 3)], fill=(104, 180, 84, 255)); return np.array(im), 7, 9


def leaf(i): im = Image.new('RGBA', (8, 6)); d = ImageDraw.Draw(im); d.polygon([(0, 3 + i), (4, 0), (7, 2), (4, 5 - i)], fill=((126, 190, 92, 255), (90, 150, 80, 255), (232, 190, 90, 255))[i % 3]); return np.array(im), 4, 3


COLD = ((66, 108, 196), (120, 190, 246), (214, 242, 255), (255, 255, 255)); GUARD = ((40, 96, 130), (90, 190, 200), (200, 250, 240), (255, 255, 255)); GOLD = ((170, 96, 30), (236, 170, 60), (255, 232, 150), (255, 255, 255)); GREEN = ((24, 92, 82), (60, 170, 130), (170, 240, 190), (255, 255, 255))
L = lambda f, n: [f(i) for i in range(n)]
K = lambda f, n: [f(i / (n - 1)) for i in range(n)]


def build():
    return {
        'hitS': K(lambda k: star(26, 10, k, 1), 6), 'hitC': K(lambda k: star(26, 9, k, 4, .26, COLD), 6), 'hitH': K(lambda k: star(46, 14, k, 2, .32), 8), 'hitB': K(lambda k: star(62, 18, k, 6, .3), 9),
        'cut': K(lambda k: crescent(34, k), 5), 'guard': K(lambda k: star(20, 8, k, 3, .4, GUARD), 5), 'gring': K(lambda k: ring(6, 26, k, GUARD, 1, .22), 5), 'break': K(lambda k: star(56, 22, k, 8, .2, GUARD), 9),
        'dust': K(lambda k: puff(12, k, 2), 6), 'dustB': K(lambda k: puff(24, k, 5, n=11), 8), 'ring': K(lambda k: ring(8, 84, k, COLD, 1, .2), 8), 'ringF': K(lambda k: ring(10, 96, k, GOLD, .28, .22), 8), 'burst': K(lambda k: ring(10, 112, k, GOLD, 1, .3), 9),
        'smoke': K(smoke, 8), 'aura': L(aura, 6), 'prism': K(prism, 4), 'rays': K(rays, 9), 'raysA': K(lambda k: rays(k, 104, 17, 90), 8), 'well': L(well, 8), 'orb': L(orb, 2), 'sword': L(sword, 7), 'orbit': K(orbit, 13), 'lance': K(lance, 6), 'apple': [apple()], 'leaf': L(leaf, 3),
        'ammo': L(ammonite, 8), 'ptero': L(ptero, 6), 'ichthyo': L(ichthyo, 8), 'plesio': L(plesio, 8), 'pillar': L(pillar, 5), 'shard': L(shard, 4), 'dart': [dart()], 'crack': K(crack, 8), 'wave': L(wave, 6), 'bubble': L(bubble, 3), 'spark': K(lambda k: star(12, 6, k, 7, .4), 5), 'volt': L(bolt, 5), 'finch': L(finch, 6), 'planet': L(planet, 3), 'speed': L(speed, 3)}


if __name__ == '__main__':
    import os, tempfile
    B = build(); x = y = hh = 0; s = Image.new('RGBA', (1500, 2200), (84, 104, 134, 255))
    for n, fr in B.items():
        for im, ox, oy in (fr if len(fr) < 9 and im.shape[1] < 240 else fr[::3]) if (im := fr[0][0]) is not None else ():
            h, w = im.shape[:2]
            if x + w > 1500: x, y, hh = 0, y + hh, 0
            s.alpha_composite(Image.fromarray(im), (x, y)); x += w; hh = max(hh, h)
    s.crop((0, 0, 1500, y + hh)).save(os.path.join(tempfile.gettempdir(), 'fx.png')); print(y + hh)
