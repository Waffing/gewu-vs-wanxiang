"""Effects of Franklin (kite, jars), Alhazen (lenses, dark box), Lovelace (cards, engine) and Mendeleev (elements, glassware)."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from rig import Canvas, F
from fx import grid, paint, puff, K, L, INK
from fx2 import gearpts, Z3, WOOD, WD2, BRS, RED, STEEL, COP

GLASS = [(96, 142, 172), (160, 206, 224), (240, 254, 255)]; CREAM = [(196, 170, 124), (240, 222, 176), (255, 250, 226)]; TIN = [(104, 112, 134), (170, 180, 200), (238, 244, 252)]; NAVY = [(26, 30, 66), (44, 54, 108), (92, 112, 176)]; GOLD = [(128, 78, 24), (214, 154, 54), (255, 232, 146)]; LIQ = [(24, 110, 158), (56, 180, 222), (190, 244, 255)]
P4 = [Z3, WOOD, WD2, BRS, STEEL, RED, GLASS, CREAM, TIN, NAVY, GOLD, COP, LIQ]
GL = 6; CR = 7; TI = 8; NV = 9; GO = 10; CO = 11; LQ = 12; N = np.array([0, .3, 1.], F)
tris = lambda c, P, m, n=N: [c.tri(np.array(P[0], F), np.array(P[i], F), np.array(P[i + 1], F), n, n, n, m) for i in range(1, len(P) - 1)]


def outline(im, P, col, wd=1):
    p = Image.fromarray(im); ImageDraw.Draw(p).line(P, fill=(*col, 255), width=wd); return np.array(p)


def kite4(i):
    """A paper diamond on a cross of cedar, its pointed wire at the top; the tail is drawn by the game."""
    s = [0, 2, 3, 1][i]; c = Canvas(66, 84, 33, 40); T, R, B, Lf, O = (0, 31, 0), (25, 6 + s, -5), (0, -32, 0), (-25, 6 - s, -5), (0, 6, 5)
    for a, b, m, n in ((T, R, 5, (.35, .3, .9)), (R, B, 7, (.4, -.2, .9)), (B, Lf, 5, (-.3, -.1, .95)), (Lf, T, 7, (-.35, .4, .85))): c.tri(*(np.array(q, F) for q in (O, a, b)), *(np.array(n, F),) * 3, m)
    c.cap((0, 31, 6), (0, -32, 6), 1.5, 1.3, 1); c.cap((-25, 6 - s, 1), (0, 9, 7), 1.4, 1.5, 1); c.cap((0, 9, 7), (25, 6 + s, 1), 1.5, 1.4, 1); c.cap((0, 31, 6), (0, 39, 6), 1.4, .6, GO); c.ell((0, 8, 8), (3, 3, 2), GO); return c.shade(P4), 33, 40


def key():
    c = Canvas(28, 14, 9, 7); [c.cap((math.cos(t) * 4 - 1, math.sin(t) * 4, 0), (math.cos(t + .7) * 4 - 1, math.sin(t + .7) * 4, 0), 1.6, 1.6, GO) for t in np.arange(0, 6.3, .7)]; c.cap((3, 0, 0), (16, 0, 0), 1.6, 1.5, GO); c.cap((12, 0, 0), (12, -4, 0), 1.3, 1.3, GO); c.cap((15.6, 0, 0), (15.6, -4, 0), 1.3, 1.3, GO); return c.shade(P4), 9, 7


def jar(i):
    """A Leyden jar: foil round glass, a rod with a ball on top."""
    c = Canvas(34, 48, 17, 28); c.cap((0, -11, 0), (0, 4, 0), 10, 10, TI); c.cap((0, 4, 0), (0, 8, 0), 10, 9, GL); c.cap((0, 9, 0), (0, 10, 0), 6, 5.6, 2); c.cap((0, 10, 0), (0, 17, 0), 1.5, 1.5, GO); c.ell((0, 20, 0), (4, 4, 4), GO); im = c.shade(P4)
    if i: X, Y, r, a, by = grid(34, 48, 17, 28); z = np.abs(X - 4 * np.sin(Y * .8 + i * 2.4)) < 1; on = z & (Y > -9) & (Y < 9) & (im[..., 3] > 0); im[on] = (206, 248, 255, 255)
    return im, 17, 28


def harp(i):
    """Glass bowls threaded on one turning rod; a wet finger makes them sing."""
    c = Canvas(110, 56, 55, 30); c.cap((-44, 0, 0), (46, 0, 0), 1.8, 1.8, GO)
    for k in range(9): x = -34 + k * 8.4; R = 18 - k * 1.45; c.cap((x, 0, k * .4), (x + 3, 0, k * .4), R, R * .92, GL if k % 3 else LQ)
    c.cap((-44, 0, 6), (-44, -17, 6), 2.4, 2.4, 1); c.cap((44, 0, 6), (44, -17, 6), 2.4, 2.4, 1); c.cap((-49, -20, 4), (49, -20, 4), 3.6, 3.6, 2); im = c.shade(P4); X, Y, r, a, by = grid(110, 56, 55, 30)
    for k in range(9): x = -34 + k * 8.4; R = 18 - k * 1.45; on = (np.abs(X - x - 2) < .8) & (np.abs(Y + math.sin(i * 1.57 + k) * R * .5) < R * .3); im[on & (im[..., 3] > 0)] = (255, 255, 255, 255)
    return im, 55, 30


def lentil():
    c = Canvas(20, 30, 10, 15); c.ell((0, 0, 0), (5, 12, 5), GL); c.cap((0, 12, 0), (0, 13, 0), 1.6, 1.6, GO); c.cap((0, -12, 0), (0, -13, 0), 1.6, 1.6, GO); return c.shade(P4), 10, 15


def camera(i):
    """The dark box: a pinhole in front, and on its screen the world upside down."""
    im = Image.new('RGBA', (92, 78)); d = ImageDraw.Draw(im); d.polygon([(6, 16), (70, 10), (70, 66), (6, 62)], fill=(44, 54, 108, 255), outline=INK); d.polygon([(70, 10), (86, 18), (86, 60), (70, 66)], fill=(26, 30, 66, 255), outline=INK); d.polygon([(12, 22), (63, 17), (63, 59), (12, 56)], fill=(16, 16, 36, 255), outline=(128, 78, 24, 255))
    for a in ((6, 16, 70, 10), (6, 62, 70, 66)): d.line(a, fill=(214, 154, 54, 255), width=2)
    x = 26 + i * 6; d.ellipse((x, 38, x + 9, 47), fill=(255, 232, 146, 255)); d.polygon([(14, 24), (30, 23), (24, 33)], fill=(120, 150, 206, 255)); d.polygon([(30, 23), (60, 20), (46, 37)], fill=(170, 200, 236, 255)); d.line((14, 23, 61, 19), fill=(240, 246, 255, 255)); d.ellipse((75, 34, 82, 42), fill=(255, 255, 255, 255), outline=(214, 154, 54, 255)); d.line((82, 38, 91, 36 + i % 2 * 3), fill=(255, 250, 214, 255), width=2); return np.array(im), 46, 40


def card(i, w=34, h=22):
    """A punched card, tumbling; its holes differ from frame to frame."""
    q = [1, .72, .3, .72][i]; H = max(3, round(h * q)); im = Image.new('RGBA', (w + 4, h + 4)); d = ImageDraw.Draw(im); y0 = (h + 4 - H) // 2; d.rectangle((1, y0, w + 2, y0 + H), fill=(240, 222, 176, 255), outline=INK); d.line((2, y0 + 1, w + 1, y0 + 1), fill=(255, 250, 226, 255)); rnd = random.Random(3)
    if q > .5:
        d.line((2, y0 + H - 1, w + 1, y0 + H - 1), fill=(196, 170, 124, 255))
        for a in range(7):
            for b in range(3):
                if rnd.random() < .55: x = 5 + a * 4; y = y0 + 3 + b * round((H - 6) / 2.4); d.rectangle((x, y, x + 1, y + (2 if q == 1 else 1)), fill=(74, 48, 40, 255))
    return np.array(im), w / 2 + 2, h / 2 + 2


def cog(i): c = Canvas(28, 28, 14, 14); gearpts(c, 0, 0, 8, 3, i * .16, 8); return c.shade(P4), 14, 14


def wheels(im, ox, oy, x, y0, n, R, dy, ph):
    """A column of numbered brass wheels, seen edge on."""
    h = max(3, int(dy) - 2)
    for k in range(n):
        y = int(oy - y0 - k * dy); pal = P4[(3, GO, CR, 3, GO, 3)[(k * 2 + int(abs(x))) % 6]]
        for u in range(-R, R + 1):
            q = u / R; X = int(ox + x) + u; t = 2 if -.62 < q < -.22 else 0 if q > .55 or q < -.88 else 1; im[y - h:y, X] = (*pal[t], 255); im[y - h, X, :3] = pal[min(2, t + 1)]; im[y - 1, X, :3] = pal[0]; im[y, X] = INK; im[y - h - 1, X] = INK
        for X in (int(ox + x) - R - 1, int(ox + x) + R + 1): im[y - h:y, X] = INK
        for j in range(5):
            a = ((ph + k * 2) * .2 + j) * 2 * math.pi / 5
            if math.cos(a) > .1: X = int(ox + x + math.sin(a) * R * .9); im[y - h + 2:y - 1, X] = (58, 36, 40, 255)


def over(a, b): x = Image.fromarray(a); x.alpha_composite(Image.fromarray(b)); return np.array(x)


def engine(i):
    c = Canvas(96, 82, 42, 76); c.cap((-27, 4, 0), (27, 4, 0), 4.4, 4.4, 2); c.cap((-27, 66, 0), (27, 66, 0), 3.2, 3.2, 1); f = Canvas(96, 82, 42, 76)
    for x in (-27, 27): f.cap((x, 4, 4), (x, 66, 4), 2.6, 2.4, 1)
    im = c.shade(P4)
    for k, x in enumerate((-16, 0, 16)): im[14:70, 41 + x:43 + x] = (84, 92, 116, 255); wheels(im, 42, 76, x, 11, 7, 6, 7.4, i + k)
    gearpts(f, 30, 24, 9, 3, i * .2, 9, 8); f.cap((30, 24, 12), (30 + math.cos(i * 1.05) * 10, 24 + math.sin(i * 1.05) * 10, 12), 1.5, 1.5, 4); f.ell((30 + math.cos(i * 1.05) * 10, 24 + math.sin(i * 1.05) * 10, 13), (2.4, 2.4, 2.4), 5); return over(im, f.shade(P4)), 42, 76


def tower(i):
    """The great engine: four tall columns behind its maker."""
    c = Canvas(204, 190, 102, 182); c.cap((-68, 6, 0), (68, 6, 0), 6.5, 6.5, 2); c.cap((-68, 164, 0), (68, 164, 0), 5, 5, 1); c.cap((-58, 172, 0), (58, 172, 0), 3, 3, GO); f = Canvas(204, 190, 102, 182)
    for x in (-68, 68): f.cap((x, 6, 5), (x, 166, 5), 4, 3.6, 1)
    im = c.shade(P4)
    for k, x in enumerate((-45, -15, 15, 45)): im[22:176, 100 + x:104 + x] = (84, 92, 116, 255); wheels(im, 102, 182, x, 16, 14, 11, 10, i + k * 2)
    gearpts(f, -72, 46, 19, 3, i * .13, 14, 10); gearpts(f, 74, 96, 15, GO, -i * .17, 11, 10); gearpts(f, 60, 32, 11, 11, i * .22, 9, 12); return over(im, f.shade(P4)), 102, 182


NA, CU, NE = (232, 122, 40), (40, 164, 150), (240, 84, 128)
TXT = {'N': ('10001', '11001', '10101', '10011', '10001', '10001', '10001'), 'C': ('01110', '10001', '10000', '10000', '10000', '10001', '01110'), 'a': ('0000', '0000', '0110', '0001', '0111', '1001', '0111'), 'u': ('0000', '0000', '1001', '1001', '1001', '1001', '0111'), 'e': ('0000', '0000', '0110', '1001', '1111', '1000', '0111')}
def elem(i, w=20, h=26):
    """Element cards: Na, Cu, Ne and the back."""
    im = Image.new('RGBA', (w + 2, h + 2)); d = ImageDraw.Draw(im); col = (NA, CU, NE, (56, 66, 110))[i]; d.rectangle((0, 0, w + 1, h + 1), fill=INK); d.rectangle((1, 1, w, h), fill=(*(min(255, int(v * .35 + 168)) for v in col), 255) if i < 3 else (*col, 255)); d.rectangle((1, 1, w, 5), fill=(*col, 255)); d.rectangle((1, h - 2, w, h), fill=(*col, 255)); d.line((1, 1, w, 1), fill=(255, 255, 255, 255))
    if i == 3: [d.rectangle((4 + a * 5, 9 + b * 5, 6 + a * 5, 11 + b * 5), fill=(120, 140, 200, 255)) for a in range(3) for b in range(3)]
    else:
        x = 5
        for ch in (('N', 'a'), ('C', 'u'), ('N', 'e'))[i]:
            for y, row in enumerate(TXT[ch]):
                for k, v in enumerate(row):
                    if v == '1': d.point((x + k, 11 + y), fill=INK)
            x += len(TXT[ch][0]) + 1
        n = (11, 29, 10)[i]; [d.point((3 + k * 2, 3), fill=(255, 255, 255, 255)) for k in range(min(8, n // 3))]
    return np.array(im), w / 2 + 1, h / 2 + 1


def slot(i):
    """What a hole means: empty, ahead, up, low, heavy."""
    im = Image.new('RGBA', (15, 15)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 14, 14), fill=INK); d.rectangle((1, 1, 13, 13), fill=(196, 170, 124, 255) if not i else (240, 222, 176, 255)); D = (74, 48, 40, 255)
    if i == 0: d.rectangle((6, 6, 8, 8), fill=(150, 126, 90, 255))
    if i == 1: d.polygon([(4, 3), (11, 7), (4, 11)], fill=D)
    if i == 2: d.polygon([(3, 10), (7, 3), (11, 10)], fill=D)
    if i == 3: d.polygon([(3, 4), (7, 11), (11, 4)], fill=D)
    if i == 4: d.rectangle((4, 4, 10, 10), fill=(196, 62, 44, 255), outline=D)
    return np.array(im), 7.5, 7.5


def lump(): c = Canvas(26, 24, 13, 12); c.ell((0, 0, 0), (9, 7, 7), TI); c.ell((4, 3, 3), (4.6, 4, 4), TI); c.ell((-4, -2, 4), (4.6, 4, 4), GO); return c.shade(P4), 13, 12


def erlen(i):
    """Conical flask with the liquid of one element."""
    c = Canvas(40, 46, 20, 30); m = (GO, LQ, 5)[i]; c.cap((0, -9, 0), (0, 5, 0), 13, 4, m); c.cap((0, 5, 0), (0, 12, 0), 4.4, 3.6, GL); c.cap((-4, 13, 0), (4, 13, 0), 2, 2, GL); c.ell((-5, -6, 11), (1.6, 3.4, 1), GL); return c.shade(P4), 20, 30


def bubble(i):
    X, Y, r, a, by = grid(40, 40); R = 15 + [0, .8, 0, -.8][i]; im = np.zeros((40, 40, 4), np.uint8); e = (r < R) & (r > R - 2.4); im[e] = (120, 214, 236, 255); im[e & (np.sin(a * 2 + i) > .3)] = (255, 176, 210, 255); im[(r < R + 1) & (r >= R)] = INK; im[np.hypot(X + 6, Y + 6) < 3] = (255, 255, 255, 255); im[np.hypot(X - 6, Y - 6) < 1.5] = (255, 255, 255, 255); return im, 20, 20


def copperT(k):
    """A copper tree: crystals that branch as they grow."""
    w, h = 220, 200; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); g = min(1, k * 2.6); fade = k > .8; rnd = random.Random(12); segs = []
    def grow(x, y, th, l, n):
        x1, y1 = x + math.cos(th) * l, y - math.sin(th) * l; segs.append((x, y, x1, y1, n))
        if n: [grow(x + (x1 - x) * t, y + (y1 - y) * t, th + s, l * q, n - 1) for t, s, q in ((.42, .82, .5), (.5, -.82, .5), (.74, .7, .42), (.8, -.7, .42), (1, rnd.uniform(-.1, .1), .66))]
    for x, th, l in ((110, 1.57, 78), (84, 1.98, 58), (136, 1.16, 58), (58, 2.3, 40), (162, .84, 40)): grow(x, h - 6, th, l * (.2 + .8 * g), 3)
    for col, ad in ((INK, 2), ((116, 50, 34, 255), 0)):
        for x, y, x1, y1, n in segs: d.line((x, y, x1, y1), fill=col, width=max(1, n + ad + (1 if n > 1 else 0)))
    for x, y, x1, y1, n in segs:
        d.line((x - 1, y - 1, x1 - 1, y1 - 1), fill=(198, 104, 62, 255) if n > 1 else (255, 190, 138, 255), width=max(1, n - 1))
        if n < 2 and rnd.random() < .4: d.point((x1, y1), fill=(255, 250, 230, 255))
    a = np.array(im)
    if fade: a[(np.indices(a.shape[:2]).sum(0) % 2) == 0] = 0
    return a, 110, h - 6


def copperW(i):
    """Copper crystals running along the ground."""
    c = Canvas(74, 66, 37, 62); rnd = random.Random(i + 4)
    for x, hh, t in ((-24, 22, -.22), (-11, 38, -.1), (4, 52, .06), (18, 36, .2), (28, 20, .3)): hh *= rnd.uniform(.86, 1.12); c.cap((x, 0, 0), (x + hh * t, hh, 0), 6, .8, CO); c.cap((x + hh * t * .5, hh * .5, 2), (x + hh * t * .5 + 7, hh * .66, 2), 2.6, .6, CO)
    return c.shade(P4), 37, 62


def build4():
    return {'kiteF': L(kite4, 4), 'key': [key()], 'jar': L(jar, 3), 'harp': L(harp, 4), 'lentil': [lentil()], 'camera': L(camera, 4), 'card': L(card, 4), 'cog': L(cog, 4), 'engine': L(engine, 6), 'tower': L(tower, 6), 'elem': L(elem, 4), 'slot': L(slot, 5), 'lump': [lump()], 'erlen': L(erlen, 3), 'bubble': L(bubble, 4), 'cuTree': K(copperT, 7), 'cuWave': L(copperW, 3)}


if __name__ == '__main__':
    import sys
    B = build4(); x = y = hh = 0; s = Image.new('RGBA', (1100, 2200), (104, 132, 166, 255))
    for n, fr in B.items():
        for im, ox, oy in fr:
            h, w = im.shape[:2]
            if x + w > 1100: x, y, hh = 0, y + hh, 0
            s.alpha_composite(Image.fromarray(im), (x, y)); x += w; hh = max(hh, h)
    s = s.crop((0, 0, 1100, y + hh)); s.resize((1760, int((y + hh) * 1.6)), 0).save(sys.argv[1]); print(y + hh)
