"""Effects of Galileo (stars), Zhang Heng (bronze), Leonardo (wings and paper) and Archimedes (water, light, levers)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from rig import Canvas, BY, F
from fx import grid, paint, star, ring, puff, K, L, INK
from fx2 import zig, Z3, WOOD, WD2, BRS, RED, SUN

VIO = ((86, 50, 150), (154, 98, 216), (222, 186, 255), (255, 255, 255)); JADE = ((18, 88, 84), (46, 168, 146), (168, 244, 214), (255, 255, 255)); WAT = ((34, 92, 168), (74, 160, 224), (170, 224, 250), (255, 255, 255)); ROSE = ((160, 44, 84), (232, 92, 124), (255, 190, 196), (255, 255, 255))
BZ = [(38, 86, 82), (72, 146, 128), (156, 220, 186)]; GOLD = [(128, 78, 24), (214, 154, 54), (255, 232, 146)]; CLO = [(170, 140, 108), (234, 212, 168), (255, 248, 222)]; IRON = [(58, 62, 84), (108, 116, 144), (190, 200, 220)]; ROCK = [(86, 78, 92), (138, 128, 138), (200, 190, 188)]
P3 = [Z3, WOOD, WD2, BRS, BZ, GOLD, CLO, IRON, RED, ROCK]
seg = lambda n, f: [(f(i / n * 2 * math.pi), f((i + 1) / n * 2 * math.pi)) for i in range(n)]


def ball3(R, cols, tex, rot=0., tilt=.3, pad=3, light=(-.5, .62, .6)):
    """Shaded ball. tex(lon, lat) gives the colour set of every point; cols: sets of dark, mid, light."""
    w = int(R * 2 + pad * 2 + 2); X, Y, r, a, by = grid(w, w); Y = -Y; q = np.clip(R * R - X * X - Y * Y, 0, None); Z = np.sqrt(q); nx, ny, nz = X / R, Y / R, Z / R
    c, s = math.cos(tilt), math.sin(tilt); u, v = nx * c + ny * s, -nx * s + ny * c; lon = np.arctan2(u, nz) + rot; lat = np.arcsin(np.clip(v, -1, 1)); t = tex(lon, lat).astype(int)
    l = nx * light[0] + ny * light[1] + nz * light[2]; tone = np.where(l + (by - .5) * .12 > .74, 2, np.where(l + (by - .5) * .1 > .22, 1, 0)); C = np.array(cols, np.uint8); im = np.zeros((w, w, 4), np.uint8); on = r < R; im[on, :3] = C[t[on], tone[on]]; im[on, 3] = 255; rim = (r >= R) & (r < R + 1.3); im[rim] = INK; return im, w / 2, w / 2


def glint(i):
    w, h = 66, 26; X, Y, r, a, by = grid(w, h, 48, h / 2); q = np.abs(Y); tl = np.where((X < 0) & (X > -46), (1 + X / 46) * 3.4 - q, -1); v = np.where(tl > 0, .15 + tl * .22, -1); k = [1, .8, 1, .7][i]
    for th, ln, wd in ((0, 16, 3.6), (math.pi / 2, 11 * k, 2.6)): u = X * math.cos(th) + Y * math.sin(th); p = np.abs(-X * math.sin(th) + Y * math.cos(th)); e = wd * (1 - np.abs(u) / ln) - p; v = np.maximum(v, np.where(e > 0, .5 + e * .3, -1))
    for j in range(3): x, y = -14 - j * 11 - i * 2 % 7, (-1) ** (j + i) * 5; v = np.where((np.abs(X - x) < 1) & (np.abs(Y - y) < 1), .8, v)
    return paint(np.clip(v, -1, 1), VIO), 48, h / 2


def lens(k):
    a, ox, oy = star(26, 4, k, 2, .34, VIO); b, bx, _ = ring(3, 22, k, VIO, 1, .14); s = b.shape[0]; o = int(ox - bx); sub = a[o:o + s, o:o + s]; on = (b[..., 3] > 0) & (sub[..., 3] == 0); sub[on] = b[on]; return a, ox, oy


def bob3():
    c = Canvas(44, 50, 22, 26); c.ell((0, 0, 0), (16, 16, 16), 5); c.cap((-15, 0, 5), (15, 0, 5), 2.2, 2.2, 3); c.cap((0, 15, 0), (0, 20, 0), 3, 2.2, 7); return c.shade(P3), 22, 26


MOON = [[(150, 104, 26), (226, 178, 60), (255, 240, 150)], [(104, 136, 176), (178, 212, 236), (255, 255, 255)], [(98, 74, 66), (160, 128, 108), (224, 200, 174)], [(58, 54, 88), (104, 98, 140), (172, 168, 206)], [(176, 70, 36), (232, 118, 60), (255, 196, 130)]]
def moon(i): return ball3(9, MOON, lambda lo, la: np.where(np.sin(lo * 3 + i * 2) * np.sin(la * 4 + i) > .55, [4, 0, 3, 2][i], i), .4)


JOV = [[(150, 92, 58), (218, 160, 112), (250, 214, 168)], [(176, 140, 108), (240, 212, 172), (255, 246, 220)], [(126, 62, 48), (186, 104, 74), (232, 158, 116)], [(150, 50, 40), (216, 86, 58), (252, 150, 104)]]
def jove(i, n=6):
    def tex(lo, la):
        w = la * 7.4 + .22 * np.sin(lo * 5 + la * 6) + .1 * np.sin(lo * 11); t = np.where(np.sin(w * 1.9) > .45, 2, np.where(np.sin(w * 1.9) > -.3, 0, 1)); d = (lo + math.pi) % (2 * math.pi) - math.pi - .2; return np.where((d / .42) ** 2 + ((la + .42) / .2) ** 2 < 1, 3, t)
    return ball3(56, JOV, tex, i / n * 2 * math.pi, .1)


def venus(i, n=6):
    R = 30; w = 92; X, Y, r, a, by = grid(w, w); ph = i / (n - 1); X2 = X * .92 + Y * .4; Yq = -X * .4 + Y * .92; edge = np.sqrt(np.clip(R * R - Yq * Yq, 0, None)); lit = X2 > edge * (1 - 2 * ph * .97); im = np.zeros((w, w, 4), np.uint8); disc = r < R
    im[disc] = (62, 44, 96, 255); f = np.clip((X2 - edge * (1 - 2 * ph * .97)) / 14, 0, 1); C = np.array(((226, 172, 84), (255, 226, 140), (255, 250, 214)), np.uint8); im[disc & lit, :3] = C[np.clip((f * 2.99 + by * .6 - .3).astype(int), 0, 2)][disc & lit]; im[(r >= R) & (r < R + 1.4)] = INK
    g = (r > R + 3 + i * 1.6) & (r < R + 5 + i * 1.6) & (np.sin(a * 12 + i) > -.2); im[g] = (222, 186, 255, 255); return im, w / 2, w / 2


def slope(k):
    w, h = 132, 60; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); s = min(1, k * 2.2); e = max(0, (k - .5) * 2); c = ((255, 255, 255, 255), (222, 186, 255, 255), (154, 98, 216, 255))[min(2, int(k * 3))]; x1 = 6 + 118 * s; x0 = 6 + 118 * e
    if x1 > x0: d.line((x0, 54 - 44 * (1 - x0 / 124), x1, 54 - 44 * (1 - x1 / 124)), fill=c, width=2); d.line((x0, 55, x1, 55), fill=(154, 98, 216, 255))
    for j, x in enumerate((14, 26, 46, 74, 110)):                       # marks at 1, 4, 9 ... apart: equal times on a slope
        if x0 < x < x1: y = 54 - 44 * (1 - x / 124); d.line((x, y - 5, x, y + 5), fill=(255, 255, 255, 255)); d.rectangle((x - 1, y - 9, x + 1, y - 7), fill=c)
    return np.array(im), 30, 56


def hoop(i, n=6):
    c = Canvas(48, 48, 24, 24); t = i / n * math.pi
    for p, q in seg(16, lambda a: (math.cos(a) * 17, math.sin(a) * 17, 0)): c.cap(p, q, 2.2, 2.2, 5)
    for p, q in seg(14, lambda a: (math.cos(a) * 13 * math.cos(t) - 0, math.sin(a) * 13, math.cos(a) * 13 * math.sin(t))): c.cap(p, q, 1.5, 1.5, 4)
    for j in range(4): a = j * math.pi / 2 + t * 2; c.ell((math.cos(a) * 17, math.sin(a) * 17, 0), (3.4, 3.4, 3.4), 3)
    c.ell((0, 0, 4), (3.6, 3.6, 3.6), 8); return c.shade(P3), 24, 24


def toad(i):
    """A bronze toad that waits with its mouth open for the ball."""
    c = Canvas(48, 40, 22, 35); C = c.cap; o = [0, 3.6][i]
    c.ell((-1, 10, 0), (13, 9.4, 11), 4); C((-11, 4, 7), (-3, 3, 9), 4.4, 3.4, 4); C((-3, 3, 10), (3, 2, 11), 2.4, 1.6, 4); C((8, 9, 7), (10, 2.4, 8), 3, 2.4, 4); C((8, 2, 9), (14, 1.6, 9), 2, 1.4, 4)
    c.ell((9, 14, 0), (9.6, 6, 9), 4, .35); C((8, 16 + o, 0), (17, 18 + o, 0), 4.4, 2.6, 4); C((8, 13, 4), (17, 14, 4), 2.6, 1.8, 8 if o else 4); c.ell((7, 21 + o * .6, 6), (3.6, 3.8, 3.4), 5); c.ell((8.4, 21.6 + o * .6, 9), (1.4, 1.8, 1.2), 8)
    [c.ell((x, y, 9), (1.6, 1.6, 1.6), 5) for x, y in ((-7, 15), (-2, 17), (-10, 11), (-4, 11))]
    if o: c.ell((13, 19, 2), (4, 4, 4), 5)
    return c.shade(P3), 22, 35


def toadB(k):
    w, h = 104, 150; X, Y, r, a, by = grid(w, h, w / 2, h - 10); y = -Y; H = 128 * (1 - (1 - min(1, k * 1.7)) ** 2); lo = max(0, (k - .5) * 2) * 118; wd = (15 - 9 * y / 130) * (1 - k * .72); e = 1 - np.abs(X + np.sin(y * .1 + k * 9) * 3) / np.maximum(wd, .1)
    v = np.where((y > lo) & (y < H) & (e > 0), .2 + e * .9, -1); im = paint(np.minimum(v, 1), JADE); f, _, _ = ring(8, 46, k, JADE, .24, .22); fh, fw = f.shape[:2]; o = im[h - 10 - fh // 2:h - 10 - fh // 2 + fh, w // 2 - fw // 2:w // 2 - fw // 2 + fw]; q = f[:o.shape[0], :o.shape[1]]; on = q[..., 3] > 0; o[on] = q[on]
    if k < .85: b, bx, _ = ball3(8, [GOLD], lambda lo, la: lo * 0, 0); s = b.shape[0]; yy = int(h - 10 - min(H, 122) - s / 2); yy = max(0, yy); o = im[yy:yy + s, w // 2 - s // 2:w // 2 - s // 2 + s]; q = b[:o.shape[0]]; on = q[..., 3] > 0; o[on] = q[on]
    return im, w / 2, h - 10


def quakeW(i):
    c = Canvas(64, 50, 32, 44); rnd = random.Random(i + 3)
    for k in range(6): x = -20 + k * 8; hh = [8, 14, 22, 26, 17, 8][k] * (.8 + .3 * math.sin(i * 1.6 + k)); c.cap((x, 0, 0), (x + 4, hh, rnd.uniform(-2, 2)), 5.4, 1.6, 9 if k % 2 else 2)
    im = c.shade(P3); X, Y, r, a, by = grid(64, 50, 32, 44); e = np.abs(-Y - 30 * np.exp(-((X - 3) / 12) ** 2) - 4 - (i % 2)); on = (e < 1.6) & (im[..., 3] == 0) & (np.abs(X) < 27); im[on] = (168, 244, 214, 255); im[on & (e < .7)] = (255, 255, 255, 255); return im, 32, 44


def bead():
    c = Canvas(26, 26, 13, 13); c.ell((0, 0, 0), (10, 10, 10), 5); return c.shade(P3), 13, 13


def dome(i, n=8):
    """The armillary sphere as a cage of turning rings, stars on its shell."""
    R = 88; w = 200; c = Canvas(w, w, 100, 100); t = i / n * math.pi * 2 / 4; C = c.cap
    def circ(r, ax, wd, m, n=30):
        u = np.array(ax, float); u /= np.linalg.norm(u); p = np.cross(u, (0, 0, 1) if abs(u[2]) < .9 else (1, 0, 0)); p /= np.linalg.norm(p); q = np.cross(u, p)
        for a, b in seg(n, lambda a: tuple(r * (p * math.cos(a) + q * math.sin(a)))): C(a, b, wd, wd, m)
    circ(R, (0, 0, 1), 3, 5); circ(R - 3, (0, 1, .25), 2.4, 5); circ(R - 7, (.42, .9, .1), 2.2, 4)
    for k in range(4): a = t + k * math.pi / 4; circ(R - 9, (math.cos(a), .12, math.sin(a)), 1.5, 4)
    im = c.shade(P3); X, Y, r, a, by = grid(w, w); rnd = random.Random(9)
    for k in range(46):
        th = rnd.uniform(-1.2, 1.2); ph = rnd.uniform(0, 6.283) + t; x, y, z = 80 * math.cos(th) * math.sin(ph), 80 * math.sin(th), math.cos(ph)
        if z > -.2: s = 1.6 if k % 5 == 0 else .8; on = (np.abs(X - x) <= s) & (np.abs(Y - y) <= s) & ((np.abs(X - x) < .8) | (np.abs(Y - y) < .8)); im[on] = (255, 255, 255, 255) if k % 3 else (168, 244, 214, 255)
    return im, 100, 100


def drip(i):
    w, h = 22, 34; X, Y, r, a, by = grid(w, h, 11, 22); q = np.hypot(X, Y * (1.0 if i else .94)); v = np.where((Y < 0) & (np.abs(X) < (1 + Y / 20) * 7), .7, -1); v = np.where(q < 8, 1 - q / 14, v); im = paint(v, WAT); on = np.hypot(X, Y) < 4.6; im[on] = (214, 154, 54, 255); im[np.hypot(X + 1.6, Y + 1.6) < 2] = (255, 232, 146, 255); return im, 11, 22


def gust(i, n=6, cols=JADE, w=120, h=128, turns=5):
    X, Y, r, a, by = grid(w, h, w / 2, h - 8); im = np.zeros((h, w, 4), np.uint8)
    for k in range(turns):
        R = 16 + k * 40 / turns; yy = -8 - k * 108 / turns; an = np.arctan2((Y - yy) / .28, X); e = np.abs(np.hypot(X, (Y - yy) / .28) - R) / np.maximum(1, np.hypot(np.cos(an), np.sin(an) / .32) * .8); d = np.sin(an * 2 + i / n * 2 * math.pi + k * 1.1) > -.35
        for th, c in ((2.8, cols[1]), (1.8, cols[2]), (.8, cols[3])): im[(e < th) & d] = (*c, 255)
    return im, w / 2, h - 8


def screw(i, n=6):
    """The aerial screw: a canvas spiral on a mast."""
    c = Canvas(64, 66, 32, 52); C = c.cap; t = i / n * 2 * math.pi; C((0, -10, 0), (0, 42, 0), 1.6, 1.3, 1); C((-13, -10, 3), (13, -10, 3), 2.4, 2.4, 2); m = 24
    N = np.array([-.2, .9, .4], F)
    for k in range(m):
        u, v = k / m, (k + 1) / m; a, b = t + u * 2.2 * 2 * math.pi, t + v * 2.2 * 2 * math.pi; R, S = 24 - 13 * u, 24 - 13 * v; y0, y1 = -2 + 38 * u, -2 + 38 * v; A = np.array((math.cos(a) * R, y0, math.sin(a) * R * .9), F); B = np.array((math.cos(b) * S, y1, math.sin(b) * S * .9), F); O = np.array((0, y0 + 3, 0), F); Q = np.array((0, y1 + 3, 0), F)
        n2 = N + np.array([math.cos(a) * -.3, 0, math.sin(a) * .4], F); c.tri(O, A, B, n2, n2, n2, 6); c.tri(O, B, Q, n2, n2, n2, 6); C(tuple(A), tuple(B), 1, 1, 1)
    return c.shade(P3), 32, 52


def car(i):
    """The clockwork cart."""
    c = Canvas(72, 48, 36, 43); C = c.cap; t = i / 4 * 2 * math.pi / 6
    for z, m in ((-9, 2), (9, 1)): C((-20, 16, z), (22, 16, z), 2.6, 2.6, m); C((-20, 24, z), (18, 25, z), 1.8, 1.8, m)
    C((-14, 18, 0), (16, 18, 0), 7, 7, 2, .7)
    for x, y, R, m in ((-9, 26, 8, 3), (6, 27, 7, 5)):
        c.ell((x, y, 5), (R, R, 2.4), m); [c.cap((x + math.cos(t + k * .785) * R * .9, y + math.sin(t + k * .785) * R * .9, 5), (x + math.cos(t + k * .785) * (R + 2.4), y + math.sin(t + k * .785) * (R + 2.4), 5), 1.7, 1.3, m) for k in range(8)]; c.ell((x, y, 8), (2.2, 2.2, 2), 2)
    for x, z in ((-15, 13), (17, 13)):
        for p, q in seg(12, lambda a: (x + math.cos(a) * 10, 11 + math.sin(a) * 10, z)): C(p, q, 2.2, 2.2, 2)
        for k in range(3): a = t + k * math.pi / 3; C((x - math.cos(a) * 9, 11 - math.sin(a) * 9, z), (x + math.cos(a) * 9, 11 + math.sin(a) * 9, z), 1.3, 1.3, 1)
        c.ell((x, 11, z + 2), (3, 3, 2.4), 5)
    C((22, 19, 5), (31, 22, 5), 2.6, .8, 7); return c.shade(P3), 36, 43


def orni(i, n=8):
    """The flapping machine with its flyer's frame."""
    w, h = 236, 150; c = Canvas(w, h, 112, 84); C = c.cap; q = i / n * 2 * math.pi; f = math.sin(q); e = math.sin(q - .8)
    C((-34, 0, 0), (36, 2, 0), 5, 4, 2); C((-30, -7, 3), (26, -6, 3), 2, 2, 1); C((36, 2, 0), (52, 5, 0), 3.6, .8, 3); c.ell((-6, -3, 4), (13, 7, 7), 8); c.ell((14, 1, 5), (6.4, 6, 6), 6)
    N = np.array([-.3, .55, .8], F); V = lambda *v: np.array(v, F)
    for s, z in ((-1, -8), (1, 8)):
        a, b, d, g = V(16, 7, z), V(8 - s * 3, 34 + f * 20, z * 2.4), V(-22 - s * 6, 48 + f * 26 + e * 14, z * 3.6), V(-34, 5, z); x = V(-46 - s * 4, 26 + f * 12 + e * 8, z * 3)
        for A, B, D in ((a, b, g), (b, x, g), (b, d, x)): c.tri(A, B, D, N * (1 if s > 0 else .6), N, N * (1 if s > 0 else .6), 6)
        for A, B, r0 in ((a, b, 2.2), (b, d, 1.8), (b, x, 1.2), (b, g, 1.2)): C(tuple(A + V(0, 0, 1)), tuple(B + V(0, 0, 1)), r0, r0 * .7, 1)
    t = [V(-34, 2, 0), V(-74, 12 - e * 5, 10), V(-78, 2 - e * 6, -2), V(-72, -8 - e * 4, -10)]; c.tri(t[0], t[1], t[2], N, N, N, 6); c.tri(t[0], t[2], t[3], N * .8, N * .8, N * .8, 6)
    for p in t[1:]: C(tuple(t[0]), tuple(p), 1.5, 1, 1)
    return c.shade(P3), 112, 84


def quill(big=False):
    c = Canvas(40, 16, 20, 8); C = c.cap; C((-15, 0, 0), (4, 0, 0), 1, 1.2, 6)
    for k in range(6): C((-13 + k * 2.6, 0, 1), (-17 + k * 2.6, 4.6 - k * .4, 1), 1.6, .7, 6); C((-13 + k * 2.6, 0, 1), (-17 + k * 2.6, -4.6 + k * .4, 1), 1.6, .7, 8 if k < 2 else 6)
    C((4, 0, 1), (16, 0, 1), 1.8, .5, 7); return c.shade(P3), 20, 8


def chute(i):
    c = Canvas(64, 72, 32, 58); C = c.cap; s = [0, 2][i]; b = [(-24 + s, 16, 8), (20 + s, 15, 12), (26 - s, 18, -8), (-18 - s, 19, -12)]; top = np.array((0, 50, 0), F); V = [np.array(p, F) for p in b]
    for k, nn in enumerate(((-.2, .4, .9), (.7, .3, .5), (0, .4, -.8), (-.8, .4, .3))): N = np.array(nn, F); c.tri(top, V[k], V[(k + 1) % 4], N, N, N, 6)
    for k in range(4): C(b[k], b[(k + 1) % 4], 1.6, 1.6, 1); C(b[k], (0, 50, 0), 1, 1, 1); C(b[k], (0, -6, 0), .7, .7, 2)
    c.ell((0, -9, 0), (5, 5, 5), 9); C((-5, -9, 4), (5, -9, 4), 1, 1, 8); return c.shade(P3), 32, 58


def feather(k):
    w = 130; im = Image.new('RGBA', (w, w)); d = ImageDraw.Draw(im); rnd = random.Random(6)
    for j in range(12):
        a = j / 12 * 2 * math.pi + rnd.uniform(-.2, .2); R = (14 + 44 * (1 - (1 - k) ** 2)) * rnd.uniform(.7, 1); x, y = 65 + math.cos(a) * R, 65 + math.sin(a) * R * .8 + k * k * 12; l = 9 * (1 - k * .6); t = a + 1.2 + k * 2; ux, uy = math.cos(t) * l, math.sin(t) * l; nx, ny = -uy * .32, ux * .32
        d.polygon([(x - ux, y - uy), (x + nx, y + ny), (x + ux, y + uy), (x - nx, y - ny)], fill=(255, 248, 222, 255) if j % 3 else (232, 92, 124, 255)); d.line((x - ux, y - uy, x + ux, y + uy), fill=(170, 140, 108, 255))
    return np.array(im), 65, 65


def vitru(i, n=6):
    """A circle and a square drawn around the target, with the pen marks of a study sheet."""
    w = 176; im = Image.new('RGBA', (w, w)); d = ImageDraw.Draw(im); c = 88; u = min(1, (i + 1) / 3); A, B, W2 = (232, 92, 124, 255), (255, 190, 196, 255), (255, 255, 255, 255); t = i * 7
    d.arc((c - 78, c - 78, c + 78, c + 78), -90 + t, -90 + t + 360 * u, fill=A, width=4); d.arc((c - 77, c - 77, c + 77, c + 77), -90 + t, -90 + t + 360 * u, fill=W2, width=2)
    q = 60; P = [(c - q, c + 74), (c - q, c - 46), (c + q, c - 46), (c + q, c + 74), (c - q, c + 74)]; m = max(1, round(4 * u))
    for a, b in zip(P[:m], P[1:m + 1]): d.line((*a, *b), fill=A, width=4); d.line((*a, *b), fill=B, width=2)
    if i >= 2:
        for k in range(24): a = k / 24 * 2 * math.pi + i * .1; r0 = 82; r1 = 86 if k % 3 else 87.5; d.line((c + math.cos(a) * r0, c + math.sin(a) * r0, c + math.cos(a) * r1, c + math.sin(a) * r1), fill=B)
        d.line((c - 55, c - 55, c + 55, c + 55), fill=(160, 44, 84, 255)); d.line((c - 55, c + 55, c + 55, c - 55), fill=(160, 44, 84, 255)); r = 26 + (i % 2) * 2; d.arc((c - r, c - r, c + r, c + r), 0, 360, fill=B, width=1)
    return np.array(im), 88, 88


def helix(i): return gust(i, 6, ROSE, 124, 150, 6)


def jet(i, n=4):
    w, h = 100, 50; X, Y, r, a, by = grid(w, h, 40, h / 2); ph = i / n * 2 * math.pi; en = np.clip((52 - X) / 24, 0, 1) * np.clip((X + 38) / 18, 0, 1); im = np.zeros((h, w, 4), np.uint8); H = 15 * en ** .6
    body = np.abs(Y) < H; im[body] = (74, 160, 224, 255)
    for k in range(2): y = np.sin(X * .19 - ph + k * math.pi) * H; e = np.abs(Y - y); dep = np.cos(X * .19 - ph + k * math.pi); im[(e < 4.4) & (dep > -.4) & (H > 2)] = (170, 224, 250, 255); im[(e < 2) & (dep > -.1) & (H > 2)] = (255, 255, 255, 255)
    im[(np.abs(Y) >= H) & (np.abs(Y) < H + 1.6) & (H > 1)] = (34, 92, 168, 255); rnd = random.Random(i)
    for _ in range(9): x, y = rnd.uniform(-34, 54), rnd.choice((-1, 1)) * rnd.uniform(14, 22); im[np.hypot(X - x, Y - y) < rnd.uniform(1, 2.2)] = (170, 224, 250, 255)
    return im, 40, h / 2


def splash(k): return puff(26, k, 5, WAT, 9, 1.25, 1.1)


def claw(i):
    """The iron claw that lifts ships."""
    c = Canvas(76, 62, 38, 14); C = c.cap; o = [18, 11, 4][i]; c.ell((0, 0, 0), (9, 7, 8), 7); C((-9, 0, 4), (9, 0, 4), 2.6, 2.6, 5); C((0, 6, 0), (0, 12, 0), 3, 2.4, 5)
    for s, z in ((-1, 3), (1, 3), (0, 8)): C((s * 6, -5, z), (s * (11 + o * .7), -18, z), 3.4, 3, 7); C((s * (11 + o * .7), -18, z), (s * (3 + o), -36, z), 3, 1.2, 7); c.ell((s * (11 + o * .7), -18, z + 2), (3, 3, 3), 5)
    return c.shade(P3), 38, 14


def geyser(i, n=6):
    w, h = 104, 262; X, Y, r, a, by = grid(w, h, w / 2, h - 10); y = -Y; ph = i / n * 2 * math.pi; wd = 20 + 6 * np.sin(y * .05 - ph) + np.clip((y - 180) / 50, 0, 1) * 20; e = 1 - np.abs(X) / wd; top = 226 + 8 * np.sin(X * .22 + ph) - np.abs(X) * .7
    st = np.sin(X * .32 + np.sin(y * .045 - ph) * 2.2) + np.sin(y * .12 - ph * 2) * .5; v = np.where((y > 0) & (y < top) & (e > 0), np.clip(.3 + st * .24 + e * .24, .02, .98), -1); v = np.where((e < .14) & (v > 0), .1, v); base = np.hypot(X / 40, (y - 4) / 11); v = np.where((base < 1) & (y > -8), np.maximum(v, .55 + .3 * np.sin(a * 9 + ph)), v); rnd = random.Random(i + 40)
    for _ in range(16): x, q = rnd.uniform(-46, 46), rnd.uniform(130, 246); v = np.where(np.hypot(X - x, y - q) < rnd.uniform(1.2, 3.4), .7, v)
    return paint(np.minimum(v, .99), WAT), w / 2, h - 10


EAR = [[(24, 74, 140), (52, 128, 196), (138, 208, 240)], [(44, 100, 70), (92, 160, 88), (186, 220, 130)], [(130, 98, 62), (196, 160, 100), (244, 220, 156)], [(150, 176, 206), (222, 236, 246), (255, 255, 255)]]
def globe(i, n=6):
    """An imagined world: the land shapes are made up."""
    def tex(lo, la):
        f = np.sin(lo * 2 + 1.3) * np.cos(la * 2.4 - .4) + .55 * np.sin(lo * 5 + la * 3) * np.cos(la * 5 + 1) + .3 * np.sin(lo * 9 - la * 7); t = np.where(f > .35, np.where(f > .95, 2, 1), 0); cl = np.sin(lo * 3 + la * 8 + 2) * np.cos(la * 9 + lo) > .74; return np.where(cl | (np.abs(la) > 1.22), 3, t)
    return ball3(68, EAR, tex, i / n * 2 * math.pi, .38)


def floatB(i):
    R = 42 + [0, 2, 3, 1][i]; w = 100; X, Y, r, a, by = grid(w, w); im = np.zeros((w, w, 4), np.uint8); r2 = np.hypot(X * (1 + .03 * math.sin(i * 1.6)), Y); e = R - r2
    im[(e > 0) & (e < 2.4)] = (170, 224, 250, 255); im[(e > 0) & (e < 1.1)] = (255, 255, 255, 255); im[(e >= 2.4) & (e < 5) & (by > .45)] = (74, 160, 224, 255); g = (np.abs(r - R * .74) < 1.7) & (a < -2) & (a > -2.7); im[g] = (255, 255, 255, 255); im[np.hypot(X - R * .5, Y - R * .52) < 3] = (170, 224, 250, 255); return im, w / 2, w / 2


def rubble(k):
    c = Canvas(110, 84, 55, 76); rnd = random.Random(8); u = 1 - (1 - k) ** 2
    for j in range(8): a = math.pi * (.12 + j / 8 * .78); R = u * rnd.uniform(26, 50); x, y = math.cos(a) * R, math.sin(a) * R * 1.3 - k * k * 26; s = rnd.uniform(4, 8) * (1 - k * .55); c.ell((x, max(s * .6, y), 0), (s, s * .8, s), 9 if j % 3 else 2, j + k * 4)
    return c.shade(P3), 55, 76


def mirror(i):
    c = Canvas(60, 92, 30, 46); [c.ell((0, 0, 0), (13, 40, 5), 3), c.ell((3, 0, 2), (10.5, 36, 5), 5)]; im = c.shade(P3); X, Y, r, a, by = grid(60, 92, 30, 46); on = (np.hypot((X - 3) / 9.5, Y / 34) < 1); g = np.sin((X + Y) * .16 + i * 1.6); im[on] = (255, 232, 146, 255); im[on & (g > .1)] = (255, 250, 214, 255); im[on & (g > .75)] = (255, 255, 255, 255); im[on & (np.abs(X - 3) < .7)] = (214, 154, 54, 255)
    for y in (-18, 0, 18): im[on & (np.abs(Y - y) < .7)] = (214, 154, 54, 255)
    return im, 30, 46


def beam(i):
    w, h = 330, 50; X, Y, r, a, by = grid(w, h, 4, h / 2); H = (20 - 12 * np.clip(X / 300, 0, 1)) * [1, .84, .94, .78][i]; e = 1 - np.abs(Y) / H; f = np.sin(X * .06 - i * 1.57) * .12; v = np.where((e > 0) & (X > 0) & (X < 316), .18 + e * .95 + f, -1); v = np.where((X >= 300) & (np.hypot(X - 304, Y) < 15 + i % 2 * 3), np.maximum(v, 1 - np.hypot(X - 304, Y) / 26), v); return paint(np.clip(v, -1, 1), SUN), 4, h / 2


def pulley():
    c = Canvas(48, 60, 24, 30); C = c.cap
    for p, q in seg(16, lambda a: (math.cos(a) * 15, math.sin(a) * 15, 0)): C(p, q, 3.2, 3.2, 1)
    [C((0, 0, 1), (math.cos(k * 1.047) * 14, math.sin(k * 1.047) * 14, 1), 1.6, 1.6, 2) for k in range(6)]; c.ell((0, 0, 4), (4.6, 4.6, 4), 5); C((0, 0, 6), (0, 25, 6), 2.4, 2.4, 7); return c.shade(P3), 24, 30


def ink(k):
    """Lines of a sketch that flash where paper wings pass."""
    a, ox, oy = star(24, 6, k, 12, .2, ROSE); return a, ox, oy


def hitW(k): return star(27, 8, k, 21, .32, WAT)


def build3():
    return {'glint': L(glint, 4), 'lens': K(lens, 6), 'ballA': [ball3(14, [IRON], lambda lo, la: lo * 0)], 'ballB': [ball3(8, [WOOD, WD2], lambda lo, la: np.sin(la * 9 + np.sin(lo * 2)) > .5)], 'bob3': [bob3()], 'moon': L(moon, 4), 'jove': L(jove, 6), 'venus': L(venus, 6), 'slope': K(slope, 7),
            'hoop': L(hoop, 6), 'toad': L(toad, 2), 'toadB': K(toadB, 8), 'quakeW': L(quakeW, 4), 'bead': [bead()], 'dome': L(dome, 8), 'drip': L(drip, 2), 'gust': L(gust, 6),
            'screw': L(screw, 6), 'car': L(car, 4), 'orni': L(orni, 8), 'quill': [quill()], 'chute': L(chute, 2), 'feather': K(feather, 7), 'vitru': L(vitru, 6), 'helix': L(helix, 6),
            'jet': L(jet, 4), 'splash': K(splash, 7), 'claw': L(claw, 3), 'geyser': L(geyser, 6), 'globe': L(globe, 6), 'float': L(floatB, 4), 'rubble': K(rubble, 7), 'mirror': L(mirror, 2), 'beam': L(beam, 4), 'pulley': [pulley()]}


if __name__ == '__main__':
    import sys
    B = build3(); x = y = hh = 0; s = Image.new('RGBA', (1500, 3000), (104, 132, 166, 255))
    for n, fr in B.items():
        for im, ox, oy in fr:
            h, w = im.shape[:2]
            if x + w > 1500: x, y, hh = 0, y + hh, 0
            s.alpha_composite(Image.fromarray(im), (x, y)); x += w; hh = max(hh, h)
    s.crop((0, 0, 1500, y + hh)).save(sys.argv[1]); print(y + hh)
