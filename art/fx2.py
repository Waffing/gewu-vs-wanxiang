"""Effects of Faraday (electricity, field lines) and Mozi (wooden machines)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from rig import Canvas, F
from fx import grid, paint, star, ring, K, L, INK

ELEC = ((34, 104, 178), (88, 200, 238), (206, 248, 255), (255, 255, 255)); SUN = ((196, 104, 28), (250, 190, 60), (255, 242, 170), (255, 255, 255))
Z3 = [(0, 0, 0)] * 3; COP = [(116, 50, 34), (198, 104, 62), (255, 190, 138)]; WOOD = [(112, 66, 40), (180, 118, 64), (240, 188, 118)]; WD2 = [(70, 42, 38), (116, 74, 52), (168, 118, 80)]; BRS = [(128, 84, 30), (206, 150, 58), (255, 226, 140)]; ROCK = [(92, 84, 96), (146, 136, 142), (206, 196, 190)]; RED = [(120, 34, 34), (196, 62, 44), (250, 130, 86)]; STEEL = [(84, 92, 116), (148, 158, 180), (228, 234, 244)]; ROPE = [(150, 122, 86), (212, 184, 136), (248, 228, 184)]


def zig(X, Y, f, rnd, x0, y0, x1, y1, amp, wd, n):
    P = [(x0 + (x1 - x0) * q / n + (rnd.uniform(-amp, amp) * .4 if 0 < q < n else 0), y0 + (y1 - y0) * q / n + (rnd.uniform(-amp, amp) if 0 < q < n else 0)) for q in range(n + 1)]
    for (ax, ay), (bx, by) in zip(P, P[1:]):
        dx, dy = bx - ax, by - ay; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / max(1e-6, dx * dx + dy * dy), 0, 1); f[:] = np.minimum(f, np.hypot(X - ax - dx * t, Y - ay - dy * t) / wd)
    return P


def arc(i, ln=104, h=64):
    w = ln + 18; X, Y, r, a, by = grid(w, h, 6, h / 2); rnd = random.Random(70 + i); f = np.full(X.shape, 99.); P = zig(X, Y, f, rnd, 0, 0, ln, rnd.uniform(-4, 4), 9, 3.4, 9)
    for q in rnd.sample(P[2:8], 3): zig(X, Y, f, rnd, *q, q[0] + rnd.uniform(12, 26), q[1] + rnd.choice((-1, 1)) * rnd.uniform(12, 24), 4, 1.7, 3)
    v = np.where(f < 1, 1 - f * .92, -1); e = np.hypot(X - ln, Y); v = np.where(e < 7, np.maximum(v, 1.1 - e / 8), v); return paint(np.minimum(v, 1), ELEC), 6, h / 2


def strike(i):
    w, h = 92, 320; X, Y, r, a, by = grid(w, h, w / 2, h - 8); rnd = random.Random(20 + i); f = np.full(X.shape, 99.); wd = [6.5, 9, 7, 4.4, 2][i]
    P = [(rnd.uniform(-10, 10) if 0 < k < 9 else 0, -k * 35) for k in range(10)]
    for (ax, ay), (bx, by2) in zip(P, P[1:]): dx, dy = bx - ax, by2 - ay; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1); f = np.minimum(f, np.hypot(X - ax - dx * t, Y - ay - dy * t) / wd)
    for q in rnd.sample(P[2:9], 4): s = rnd.choice((-1, 1)); zig(X, Y, f, rnd, *q, q[0] + s * rnd.uniform(18, 32), q[1] + rnd.uniform(16, 34), 5, 2.2, 3)
    v = np.where(f < 1, 1 - f * .95, -1); g = np.hypot(X, Y / .3); R = [16, 30, 36, 38, 40][i]; v = np.where((g < R) & (g > R - [16, 12, 7, 4, 2][i]), np.maximum(v, .5), v); return paint(np.minimum(v, 1), ELEC), w / 2, h - 8


def dipole(w, h, R, k, ph, cols, lines=(.34, .52, .74, 1.), th=1.5):
    """Field lines of a bar magnet, with dashes that run along them."""
    X, Y, r, a, by = grid(w, h); v = np.full(X.shape, -1.); sq = .72
    for i, q in enumerate(lines):
        A = R * q * k; s = np.abs(np.cos(a)); e = np.abs(np.hypot(X, Y / sq) - A * s ** .55 * (.55 + .45 * s)); on = e < th + .5; d = np.sin(a * (5 + i * 2) * np.where(X > 0, 1, -1) - ph * 2 * math.pi) > -.35
        v = np.where(on & d & (r > 5), np.maximum(v, np.where(e < th * .55, .95, .45)), v)
    return paint(v, cols), w / 2, h / 2


def stakeB(k):
    im, ox, oy = dipole(196, 150, 94, .25 + .75 * (1 - (1 - k) ** 2), k * 2, ELEC, (.4, .7, 1.), 2.6 * (1 - k) + .7); im2, _, _ = ring(4, 70, k, SUN, .8, .3); h, w = im2.shape[:2]; y, x = (150 - h) // 2, (196 - w) // 2; s = im[y:y + h, x:x + w]; on = im2[..., 3] > 0; s[on] = im2[on]; return im, ox, oy


def field(i, n=8):
    im, ox, oy = dipole(330, 216, 160, 1, i / n, ELEC, (.22, .36, .52, .68, .84, 1.), 2.5); rnd = random.Random(i); X, Y, r, a, by = grid(330, 216); f = np.full(X.shape, 99.)
    for s in (-1, 1): zig(X, Y, f, rnd, s * 8, 0, s * rnd.uniform(60, 130), rnd.uniform(-60, 60), 10, 2.4, 6)
    v = np.where(f < 1, 1 - f * .9, -1); e = paint(v, SUN); on = e[..., 3] > 0; im[on] = e[on]; core = r < 15 + i % 2 * 2; im[core] = (255, 255, 255, 255); rim = (r >= 15) & (r < 19); im[rim] = (255, 226, 120, 255); return im, ox, oy


def stake(i):
    c = Canvas(40, 62, 20, 54); P = [Z3, COP, STEEL, RED, [(60, 170, 200), (150, 240, 250), (255, 255, 255)]]; c.cap((0, 0, 0), (0, 5, 0), 9, 7, 2); c.cap((0, 6, 0), (0, 34, 0), 3.4, 3.4, 2)
    for k in range(6): y = 9 + k * 4; c.cap((-5, y, 3), (5, y + 1.4, 3), 2, 2, 1); c.cap((-5, y + 2, -3), (5, y, -3), 2, 2, 1)
    c.ell((0, 40, 0), (7, 7, 7), 4 if i % 2 else 3); im = c.shade(P); X, Y, r, a, by = grid(40, 62, 20, 14); rr = [10, 13, 16, 19][i]; e = np.abs(r - rr) < 1; im[e & (im[..., 3] == 0) & (by > i * .2)] = (150, 236, 250, 255); return im, 20, 54


def cage(i):
    w, h = 128, 140; im = Image.new('RGBA', (w, h)); a = np.array(im); X, Y, r, an, by = grid(w, h, w / 2, h - 10); R, H = 48, 112; y = -Y; c = Canvas(w, h, w / 2, h - 10); P = [Z3, [(130, 84, 30), (222, 166, 60), (255, 236, 150)], [(70, 160, 200), (160, 236, 250), (255, 255, 255)]]
    for k in range(10):
        t = k / 10 * 2 * math.pi + .3; pts = [(math.cos(t) * R * math.cos(u * 1.5) ** .5, u * H if u < .55 else H * (.55 + .45 * math.sin((u - .55) / .45 * 1.5708)), math.sin(t) * 30 * math.cos(u * 1.5) ** .5) for u in np.linspace(0, 1, 11)]
        for p, q in zip(pts, pts[1:]): c.cap(p, q, 1.3, 1.3, 1)
    for y0, k in ((3, 1.), (38, .96), (72, .8)):
        for j in range(28): t, t2 = j / 28 * 2 * math.pi, (j + 1) / 28 * 2 * math.pi; q = R * k; c.cap((math.cos(t) * q, y0, math.sin(t) * 30 * k), (math.cos(t2) * q, y0, math.sin(t2) * 30 * k), 1.6, 1.6, 1)
    c.ell((0, H + 3, 0), (4, 5, 4), 1); im = c.shade(P); f = np.full(X.shape, 99.); rnd = random.Random(i + 90)
    for _ in range(3): t = rnd.uniform(0, 6.3); zig(X, Y, f, rnd, math.cos(t) * 47, -rnd.uniform(6, 40), math.cos(t + .7) * 44, -rnd.uniform(50, 92), 9, 2, 5)
    e = paint(np.where(f < 1, 1 - f * .9, -1), ELEC); on = e[..., 3] > 0; im[on] = e[on]; return im, w / 2, h - 10


def coil(i, n=6):
    w, h = 214, 116; X, Y, r, a, by = grid(w, h); im = np.zeros((h, w, 4), np.uint8)
    for k in range(4):
        R = 34 + k * 20; yy = -34 + k * 22; e = np.abs(np.hypot(X, (Y - yy) / .26) - R) / np.maximum(1, np.hypot(np.cos(a), np.sin(a) / .3) * .7); d = np.sin(np.arctan2((Y - yy) / .26, X) * 3 + i / n * 2 * math.pi + k) > -.2; im[(e < 2.2) & d] = (88, 200, 238, 255); im[(e < 1.1) & d] = (240, 254, 255, 255)
        q = -(i / n * 2 * math.pi / 3 + k); b = np.hypot(X - math.cos(q) * R, Y - yy - math.sin(q) * R * .26); im[b < 4] = (255, 242, 170, 255); im[b < 2] = (255, 255, 255, 255)
    return im, w / 2, h / 2


def railF(i):
    w, h = 104, 18; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); d.rectangle((2, 7, 101, 10), fill=(116, 50, 34, 255)); d.rectangle((2, 7, 101, 8), fill=(255, 190, 138, 255))
    for x in range(2 + i * 4, 98, 16): d.rectangle((x, 4, min(101, x + 6), 13), fill=(88, 200, 238, 255)); d.rectangle((x + 1, 5, min(101, x + 4), 9), fill=(230, 252, 255, 255))
    return np.array(im), 52, 8


# ---------------------------------------------------------------- wood and rope
MP = [Z3, WOOD, WD2, BRS, STEEL, RED, ROPE, ROCK]


def arrow():
    im = Image.new('RGBA', (38, 11)); d = ImageDraw.Draw(im); d.rectangle((4, 4, 31, 6), fill=INK); d.line((5, 5, 30, 5), fill=(236, 190, 122, 255)); d.polygon([(28, 1), (37, 5), (28, 9)], fill=INK); d.polygon([(29, 3), (35, 5), (29, 7)], fill=(228, 234, 244, 255)); d.polygon([(0, 1), (7, 1), (10, 5), (7, 9), (0, 9), (3, 5)], fill=INK); d.polygon([(2, 2), (6, 2), (8, 5), (6, 8), (2, 8), (5, 5)], fill=(214, 94, 42, 255)); return np.array(im), 19, 5


def wall(i):
    c = Canvas(56, 112, 28, 104); hs = [(86, 92, 88, 94), (70, 92, 60, 82), (52, 66, 40, 60)][i]
    for k, hh in enumerate(hs): x = -13.5 + k * 9; c.cap((x, 0, k % 2 * 2), (x, hh - 6, k % 2 * 2), 4.6, 4.6, 1 if k % 2 else 2); c.cap((x, hh - 6, k % 2 * 2), (x, hh, k % 2 * 2), 4.4, .8, 1)
    for y in (20, 50, 74)[:3 - i]: c.cap((-19, y, 7), (19, y + 1.5, 7), 3, 3, 2); [c.ell((x, y, 9), (1.8, 1.8, 2.4), 3) for x in (-13, 0, 13)]
    c.ell((0, 36, 9), (8, 8, 3.4), 3); c.ell((0, 36, 11), (4, 4, 3), 2); return c.shade(MP), 28, 104


def stone(i):
    c = Canvas(40, 40, 20, 20); rnd = random.Random(4); t = i / 4 * math.pi * 2
    for k in range(9): a = k * 2.4; r = 6.5 * math.sqrt(k / 9) + 1; x, y = math.cos(a + t) * r, math.sin(a + t) * r; c.ell((x, y, rnd.uniform(-2, 3)), (9, 8, 8), 7, a + t)
    c.cap((math.cos(t) * -13, math.sin(t) * -13, 8), (math.cos(t) * 13, math.sin(t) * 13, 8), 1.4, 1.4, 6); return c.shade(MP), 20, 20


def beast(i, n=6):
    """A wooden running lion on hinged legs."""
    c = Canvas(120, 84, 56, 74); q = i / n * 2 * math.pi; b = math.sin(q * 2) * 2; C = c.cap; C((-20, 30 + b, 0), (18, 32 + b, 0), 11, 12, 1)
    for x in (-18, -6, 6): C((x, 20 + b, 10), (x, 43 + b, 6), 2, 2, 2)
    for x, ph, z in ((-20, 0, 7), (-20, 2.6, -7), (17, 3.4, 7), (17, 6, -7)): s = math.sin(q + ph); u = math.cos(q + ph); kx, ky = x + s * 8, 17 + b; C((x, 27 + b, z), (kx, ky, z), 5.4, 4.2, 1 if z > 0 else 2); fx, fy = x + s * 17 - 3, max(3, 3 + u * 9); C((kx, ky, z), (fx, fy, z), 3.8, 3.2, 2); C((fx, fy, z), (fx + 5, fy - .5, z), 3.4, 3, 3); c.ell((x, 27 + b, z * 1.7), (2.6, 2.6, 2), 3)
    hx, hy = 33, 44 + b; c.ell((hx - 5, hy, 0), (14, 15, 12), 5); c.ell((hx + 3, hy, 2), (10.5, 10, 10), 1); C((hx + 8, hy - 1, 3), (hx + 15, hy - 2, 3), 6, 5.4, 1); C((hx + 8, hy - 8, 3), (hx + 14, hy - 10 - abs(math.sin(q)) * 3, 3), 3.6, 3, 2); c.ell((hx + 18, hy, 5), (2.4, 2, 2), 2); c.ell((hx + 6, hy + 4, 11), (2.4, 2.6, 2), 3); c.ell((hx - 1, hy + 10, 6), (3.4, 4, 3), 2)
    P = [(-31, 34 + b), (-40, 42 + b), (-42, 52 + b + math.sin(q) * 3), (-36, 58 + b + math.sin(q) * 4)]; [C((*p, 0), (*r, 0), 2.6, 2.4, 2) for p, r in zip(P, P[1:])]; c.ell((*P[-1], 0), (5, 5, 5), 5); return c.shade(MP), 56, 74


def kite(i):
    c = Canvas(150, 76, 75, 44); f = [0, 4, 7, 4][i]; pal = [Z3, WOOD, WD2, BRS, STEEL, RED, [(168, 142, 118), (234, 214, 176), (255, 250, 230)]]; N = np.array([0, .3, 1.], F)
    for s, m in ((1, 6), (-1, 6)):
        a, b, d, e = [np.array(v, F) for v in ((s * 5, 6, 0), (s * 40, 15 + f, -4), (s * 66, 4 + f * 1.6, -8), (s * 16, -9, 0))]; c.tri(a, b, e, N, N, N, m); c.tri(b, d, e, N * .8, N * .8, N * .8, m)
        for p, q in ((a, b), (b, d), (d, e), (b, e)): c.cap(p + [0, 0, 1], q + [0, 0, 1], 1.5, 1.2, 1)
        c.cap(d * .75 + e * .25 + [0, 0, 1.5], b * .8 + e * .2 + [0, 0, 1.5], 2, 2, 5)
    c.cap((0, -16, 2), (0, 14, 2), 4.6, 4, 1); c.ell((0, 19, 3), (5.4, 5, 5), 2); c.cap((0, 21, 5), (0, 27, 6), 2.4, .6, 3); c.ell((-3, 20, 7), (1.2, 1.2, 1), 3); c.ell((3, 20, 7), (1.2, 1.2, 1), 3); c.cap((-7, -18, 1), (7, -18, 1), 3, 3, 5); return c.shade(pal), 75, 44


def gearpts(c, cx, cy, R, m, ph=0., n=10, z=0): c.ell((cx, cy, z), (R, R, 3), m); [c.cap((cx + math.cos(ph + k * 2 * math.pi / n) * R * .9, cy + math.sin(ph + k * 2 * math.pi / n) * R * .9, z), (cx + math.cos(ph + k * 2 * math.pi / n) * (R + 4), cy + math.sin(ph + k * 2 * math.pi / n) * (R + 4), z), 2.8, 2.2, m) for k in range(n)]; c.ell((cx, cy, z + 2), (R * .55, R * .55, 2.6), 2); c.ell((cx, cy, z + 4), (R * .25, R * .25, 2), 3)


def form(i):
    """Nine shapes of the box: saw, spear, hammer, fan, drill, shield, bow, gear, ram."""
    c = Canvas(112, 92, 44, 46); C = c.cap
    if i == 0: gearpts(c, 4, 0, 22, 4, .2, 16)
    elif i == 1: C((-24, 0, 0), (32, 0, 0), 2.6, 2.6, 1); C((30, 0, 0), (56, 0, 0), 7, .8, 4); C((26, 0, 0), (30, 0, 0), 4.4, 4.4, 3); C((22, -3, 2), (14, -14, 2), 2.4, .8, 5)
    elif i == 2: C((-18, 0, 0), (18, 0, 0), 2.6, 2.6, 1); C((22, -17, 0), (22, 17, 0), 11, 11, 2); C((22, -19, 1), (22, -15, 1), 11.8, 11.8, 3); C((22, 15, 1), (22, 19, 1), 11.8, 11.8, 3)
    elif i == 3:
        for k in range(7): a = (k - 3) * .3; C((-10, 0, k * .4), (-10 + math.cos(a) * 44, math.sin(a) * 44, k * .4), 1.6, 6.4, 1 if k % 2 else 5, .4)
        c.ell((-10, 0, 6), (4, 4, 3), 3)
    elif i == 4: [C((-14 + k * 6, 0, 0), (-9 + k * 6, 0, 0), 17 - k * 1.7, 15.4 - k * 1.7, 4 if k % 2 else 3) for k in range(10)]
    elif i == 5: c.ell((8, 0, 0), (16, 34, 6), 1); c.ell((8, 0, 3), (12.5, 29, 5), 5); c.ell((8, 0, 7), (7, 7, 4), 3); [c.ell((8 + math.cos(a) * 14, math.sin(a) * 31, 5), (1.8, 1.8, 2), 3) for a in np.linspace(0, 6.28, 11)]
    elif i == 6:
        P = [(math.cos(a) * 14 + 6, math.sin(a) * 38, 0) for a in np.linspace(-1.35, 1.35, 11)]; [C(p, q, 2.8, 2.8, 1) for p, q in zip(P, P[1:])]; C(P[0], (-12, 0, 0), .8, .8, 6); C(P[-1], (-12, 0, 0), .8, .8, 6); C((-20, 0, 2), (38, 0, 2), 2, 2, 2); C((38, 0, 2), (52, 0, 2), 5, .8, 4)
    elif i == 7: gearpts(c, 2, 8, 17, 3, .1, 10); gearpts(c, 28, -14, 13, 1, .4, 8, 3)
    else: C((-34, 0, 0), (20, 0, 0), 11, 13, 2); [C((x, -11, 7), (x, 11, 7), 2, 2, 3) for x in (-26, -10, 6)]; c.ell((30, 2, 0), (17, 16, 14), 3); c.ell((42, -3, 4), (9, 8, 8), 3); [C((26, 14 * s + 2, 6), (12, 25 * s + 2, 6), 4.4, 1.2, 4) for s in (1, -1)]; c.ell((36, 7, 13), (2.6, 2.4, 2), 5)
    return c.shade(MP), 44, 46


def gate():
    """A stretch of city wall with its tower, risen from the ground."""
    c = Canvas(300, 216, 150, 206); C = c.cap; BR = [Z3, [(92, 74, 84), (138, 116, 116), (186, 164, 150)], WOOD, WD2, RED, [(38, 52, 78), (62, 86, 118), (112, 146, 176)], BRS]
    for y in range(3, 92, 7): C((-128, y, 0), (128, y, 0), 4.4, 4.4, 1)
    for y in range(3, 92, 14):
        for x in range(-126, 127, 18): c.cap((x + (y // 14 % 2) * 9, y, 4), (x + (y // 14 % 2) * 9, y + 3, 4), .7, .7, 3)
    for x in range(-124, 125, 16): C((x - 4, 96, 1), (x + 4, 96, 1), 5, 5, 1); C((x - 4, 102, 1), (x + 4, 102, 1), 4.4, 4.4, 1)
    for x in np.linspace(-20, 20, 9): C((x, 3, 6), (x, 52 - (x / 20) ** 2 * 14, 6), 3.2, 3.2, 3)
    for k in range(9): a, b = k / 8 * math.pi, (k + 1) / 8 * math.pi; C((math.cos(a) * 26, 40 + math.sin(a) * 22, 7), (math.cos(b) * 26, 40 + math.sin(b) * 22, 7), 3, 3, 6) if k < 8 else None
    for s in (-1, 1): C((s * 26, 2, 7), (s * 26, 40, 7), 3, 3, 6); [c.ell((s * 8, y, 10), (2, 2, 2), 6) for y in (14, 28, 40)]
    for x in np.linspace(-46, 46, 8): C((x, 100, 0), (x, 142, 0), 2.8, 2.8, 4)
    for x in np.linspace(-44, 44, 23): C((x, 104, -4), (x, 140, -4), 2.2, 2.2, 2)
    for y0, wd, up in ((146, 66, 1), (174, 40, 1)):
        for k in range(7): q = wd - k * (wd * .1); C((-q, y0 + k * 3, 0), (q, y0 + k * 3, 0), 3, 3, 5)
        for s in (-1, 1): C((s * wd, y0, 0), (s * (wd + 11), y0 + 7, 0), 2.6, 1, 5)
        C((-wd * .4, y0 + 22, 0), (wd * .4, y0 + 22, 0), 2.4, 2.4, 6)
    C((-28, 168, 0), (28, 168, 0), 4, 4, 2)
    for s in (-1, 1): C((s * 96, 100, 2), (s * 96, 158, 2), 1.4, 1.2, 3); [C((s * 96 + 1, 154 - k * 5, 2), (s * 96 + 20 - k % 2 * 3, 153 - k * 5, 2), 2.6, 2.2, 4) for k in range(6)]
    return c.shade(BR), 150, 206


def build2():
    return {'hitE': K(lambda k: star(28, 11, k, 5, .3, SUN), 6), 'zap': K(lambda k: star(30, 9, k, 9, .22, ELEC), 6), 'arc': L(arc, 5), 'strike': L(strike, 5), 'stake': L(stake, 4), 'stakeB': K(stakeB, 8), 'field': L(field, 8), 'cage': L(cage, 4), 'coil': L(coil, 6), 'railF': L(railF, 4),
            'arrow': [arrow()], 'wall': L(wall, 3), 'stone': L(stone, 4), 'beast': L(beast, 6), 'kite': L(kite, 4), 'form': L(form, 9), 'gate': [gate()], 'chip': [chip(i) for i in range(4)]}


def chip(i): c = Canvas(16, 12, 8, 6); c.cap((-4 + i, -1 + i % 2, 0), (4, 1 - i % 2, 0), 2 + i % 2 * .6, 1.2, 1 + i % 2); return c.shade(MP), 8, 6


if __name__ == '__main__':
    import os, sys
    B = build2(); x = y = hh = 0; s = Image.new('RGBA', (1500, 2400), (104, 132, 166, 255))
    for n, fr in B.items():
        for im, ox, oy in fr:
            h, w = im.shape[:2]
            if x + w > 1500: x, y, hh = 0, y + hh, 0
            s.alpha_composite(Image.fromarray(im), (x, y)); x += w; hh = max(hh, h)
    s.crop((0, 0, 1500, y + hh)).save(sys.argv[1]); print(y + hh)
