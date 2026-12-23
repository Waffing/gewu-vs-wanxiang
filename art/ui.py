"""Interface pixels: clock, flasks, digits, shadow and the hand-drawn title lettering."""
import math
import numpy as np
from PIL import Image, ImageDraw
import items
from fx import INK, BY

DIG = ['01110 11011 11011 11011 11011 11011 01110', '00110 01110 00110 00110 00110 00110 01111', '01110 11011 00011 00110 01100 11000 11111', '11110 00011 00011 01110 00011 00011 11110', '00110 01110 11010 11010 11111 00010 00010',
       '11111 11000 11110 00011 00011 11011 01110', '01110 11000 11110 11011 11011 11011 01110', '11111 00011 00110 00110 01100 01100 01100', '01110 11011 11011 01110 11011 11011 01110', '01110 11011 11011 11011 01111 00011 01110']


def digit(i, k, cols):
    im = Image.new('RGBA', (5 * k + 4, 7 * k + 4)); d = ImageDraw.Draw(im); rows = DIG[i].split()
    for o, c in (((0, 0), INK), ((2, 0), INK), ((0, 2), INK), ((2, 2), INK), ((1, 0), INK), ((1, 2), INK), ((0, 1), INK), ((2, 1), INK), ((1, 3), INK), ((1, 1), None)):
        for y, r in enumerate(rows):
            for x, b in enumerate(r):
                if b == '1': q = c or cols[min(len(cols) - 1, y * len(cols) // 7)]; d.rectangle((x * k + o[0], y * k + o[1], x * k + o[0] + k - 1, y * k + o[1] + k - 1), fill=q)
    return im


def plain(i, k, c):
    im = Image.new('RGBA', (5 * k + 2, 7 * k)); d = ImageDraw.Draw(im)
    for y, r in enumerate(DIG[i].split()):
        for x, b in enumerate(r):
            if b == '1': d.rectangle((x * k, y * k, x * k + k - 1, y * k + k - 1), fill=c)
    return im


def clock():
    im = Image.new('RGBA', (44, 44)); d = ImageDraw.Draw(im); d.ellipse((0, 0, 43, 43), fill=INK); d.ellipse((1, 1, 42, 42), fill=(146, 94, 28, 255)); d.ellipse((2, 2, 41, 40), fill=(255, 230, 136, 255)); d.ellipse((3, 3, 40, 40), fill=(222, 166, 56, 255)); d.ellipse((5, 5, 38, 38), fill=INK); d.ellipse((6, 6, 37, 37), fill=(250, 240, 214, 255)); d.pieslice((6, 6, 37, 37), 20, 160, fill=(236, 220, 186, 255))
    for i in range(12): a = i * math.pi / 6; r = 12.5 if i % 3 else 11; d.line((21.5 + r * math.cos(a), 21.5 + r * math.sin(a), 21.5 + 14.5 * math.cos(a), 21.5 + 14.5 * math.sin(a)), fill=(150, 112, 74, 255))
    return im


def flask(full, col=((40, 92, 196), (82, 152, 240), (176, 220, 255))):
    im = Image.new('RGBA', (20, 26)); d = ImageDraw.Draw(im); d.rectangle((6, 0, 13, 9), fill=INK); d.ellipse((0, 6, 19, 25), fill=INK); g = (206, 226, 232, 255); d.rectangle((8, 2, 11, 9), fill=g); d.ellipse((2, 8, 17, 23), fill=(66, 74, 100, 255) if not full else (*col[0], 255)); d.rectangle((7, 1, 12, 2), fill=(222, 166, 56, 255))
    if full: d.ellipse((2, 8, 16, 21), fill=(*col[1], 255)); d.ellipse((4, 10, 9, 15), fill=(*col[2], 255)); d.point([(12, 18), (13, 15), (10, 19)], fill=(*col[2], 255))
    else: d.arc((3, 9, 16, 22), 170, 260, fill=(128, 142, 168, 255))
    return im


def shadow(): im = Image.new('RGBA', (64, 14)); d = ImageDraw.Draw(im); d.ellipse((0, 0, 63, 13), fill=(24, 18, 40, 150)); d.ellipse((8, 2, 55, 11), fill=(24, 18, 40, 190)); return im


def ringui(): im = Image.new('RGBA', (48, 48)); d = ImageDraw.Draw(im); d.ellipse((0, 0, 47, 47), fill=INK); d.ellipse((1, 1, 46, 46), fill=(146, 94, 28, 255)); d.ellipse((1, 1, 45, 44), fill=(255, 230, 136, 255)); d.ellipse((2, 2, 45, 45), fill=(222, 166, 56, 255)); d.ellipse((4, 4, 43, 43), fill=INK); d.ellipse((5, 5, 42, 42), fill=(0, 0, 0, 0)); return im


GLY = {
    '格': [[(4, 32), (44, 31)], [(24, 8), (24, 94)], [(24, 36), (16, 56), (3, 70)], [(27, 42), (42, 58)], [(66, 5), (58, 24), (46, 38)], [(60, 19), (89, 18), (74, 40), (48, 58)], [(62, 30), (78, 46), (98, 58)], [(58, 62), (59, 94)], [(58, 63), (89, 62), (88, 94)], [(59, 88), (88, 88)]],
    '物': [[(14, 12), (4, 36)], [(10, 28), (43, 27)], [(26, 5), (26, 95)], [(3, 66), (44, 50)], [(60, 4), (54, 22), (45, 38)], [(56, 24), (95, 23), (92, 66), (84, 92), (72, 84)], [(70, 26), (62, 48), (44, 66)], [(84, 26), (74, 60), (48, 90)]],
    '万': [[(6, 17), (94, 15)], [(43, 17), (38, 52), (8, 94)], [(40, 44), (82, 42), (76, 78), (68, 93), (52, 84)]],
    '象': [[(42, 2), (18, 27)], [(38, 13), (68, 12), (57, 26)], [(24, 28), (25, 48)], [(24, 28), (80, 27), (78, 48)], [(25, 46), (78, 46)], [(51, 28), (50, 46)], [(48, 48), (10, 68)], [(38, 56), (56, 70), (55, 92), (42, 90)], [(50, 65), (12, 82)], [(54, 76), (10, 98)], [(84, 52), (60, 65)], [(58, 63), (74, 82), (96, 94)]],
    'V': [[(8, 10), (46, 92)], [(90, 8), (46, 92)]], 'S': [[(84, 18), (58, 6), (26, 14), (20, 34), (50, 50), (80, 64), (76, 86), (44, 95), (12, 82)]]}


def logo():
    k = .86; im = Image.new('L', (520, 116)); d = ImageDraw.Draw(im); x0 = 14; vs = Image.new('L', im.size); dv = ImageDraw.Draw(vs)
    for ch, w in (('格', 1), ('物', 1), ('V', .62), ('S', .62), ('万', 1), ('象', 1)):
        small = w < 1; g = dv if small else d; s = k * (1.0 if not small else .78); yy = 8 if not small else 26
        for st in GLY[ch]:
            P = [(x0 + (x * w / (1 if not small else .78) - (y - 50) * .12) * s, yy + y * s) for x, y in st]
            L = sum(math.dist(a, b) for a, b in zip(P, P[1:])); q = 0; m = 6.6 if not small else 5.6
            for a, b in zip(P, P[1:]):
                n = int(math.dist(a, b) * 2) + 1
                for i in range(n + 1):
                    t = i / n; u = (q + t * math.dist(a, b)) / L; r = m * (1.08 - .42 * u) * (.8 + .2 * min(1, u * 8)); x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; g.ellipse((x - r, y - r * .84, x + r, y + r * .84), fill=255)
                q += math.dist(a, b)
        x0 += 100 * k * w + 8 if not small else 54
    A, B = np.array(im) > 0, np.array(vs) > 0; H, W = A.shape; out = np.zeros((H, W, 4), np.uint8); Y, X = np.mgrid[0:H, 0:W]; by = BY[Y % 4, X % 4]
    def grow(m, r):
        o = m.copy()
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if dx * dx + dy * dy <= r * r + 1: o |= np.roll(m, (dy, dx), (0, 1))
        return o
    both = A | B; o3 = grow(both, 4); drop = np.roll(o3, (4, 3), (0, 1)); out[drop] = (*INK[:3], 150); out[o3] = INK; out[grow(both, 2)] = (122, 66, 30, 255)
    def fill(m, cols):
        t = (Y - 8) / 92 * (len(cols) - 1); i = np.clip(t.astype(int), 0, len(cols) - 2); f = np.clip(t - i, 0, 1); c = np.array(cols, np.uint8); z = np.where((f > by)[..., None], c[i + 1], c[i]); out[m, :3] = z[m]; out[m, 3] = 255; e = m & ~np.roll(m, 1, 0); out[e, :3] = (255, 255, 250)
    fill(A, [(255, 250, 220), (255, 226, 130), (244, 170, 60), (214, 112, 40)]); fill(B, [(224, 246, 255), (130, 206, 246), (62, 128, 220), (52, 78, 176)]); return Image.fromarray(out)


def build():
    r = {'clock': clock(), 'f0': flask(False), 'f1': flask(True), 'f2': flask(True, ((176, 78, 30), (242, 146, 60), (255, 226, 160))), 'f3': flask(True, ((24, 116, 132), (62, 200, 212), (204, 252, 255))), 'f4': flask(True, ((128, 34, 40), (214, 70, 52), (255, 176, 130))), 'f5': flask(True, ((96, 48, 160), (164, 100, 226), (232, 200, 255))), 'f6': flask(True, ((18, 98, 88), (44, 176, 146), (184, 250, 214))), 'f7': flask(True, ((156, 38, 88), (232, 88, 130), (255, 196, 200))), 'f8': flask(True, ((150, 100, 20), (232, 184, 54), (255, 242, 160))), 'f9': flask(True, ((150, 26, 34), (228, 62, 54), (255, 190, 160))), 'f10': flask(True, ((38, 46, 104), (92, 112, 190), (214, 226, 255))), 'f11': flask(True, ((44, 104, 32), (124, 192, 62), (226, 250, 160))), 'f12': flask(True, ((12, 92, 130), (40, 172, 212), (184, 244, 255))), 'shadow': shadow(), 'ring': ringui(), 'logo': logo()}
    r.update(items.build())
    for i in range(10): r[f'd{i}'] = digit(i, 3, [(255, 255, 240, 255), (255, 232, 140, 255), (250, 176, 60, 255), (226, 112, 40, 255)]); r[f't{i}'] = plain(i, 2, (58, 30, 46, 255))
    return r


if __name__ == '__main__':
    import os, tempfile
    B = build(); s = Image.new('RGBA', (530, 240), (92, 140, 190, 255)); x = 0; s.alpha_composite(B['logo'], (0, 0))
    for n, im in B.items():
        if n != 'logo': s.alpha_composite(im, (x % 520, 122 + (x // 520) * 52)); x += im.width + 2
    s.resize((1060, 480), 0).save(os.path.join(tempfile.gettempdir(), 'ui.png'))
