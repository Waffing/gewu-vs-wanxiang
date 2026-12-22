"""The two original fighters: volumes, cloth, hair and face pixels."""
import math
import numpy as np
from rig import Rig, Canvas, rz, W, H, OX, OY

Z3 = [(0, 0, 0)] * 3


def lerp(a, b, t): return a + (b - a) * t


def face(img, c, J, skin, iris, brow, mood, hair):
    """Pixel face laid over the head, rotated with it and hidden when covered."""
    a = -J['ha'] + J['rot']; hd = J['hd']; K = (26, 20, 40); Wt = (255, 255, 255); L = (170, 84, 74)
    P = []
    if mood == 'x':                                            # eyes shut in pain
        P = [(1, 0, K), (2, 1, K), (3, 0, K), (6, 0, K), (7, 1, K), (3, -5, L), (4, -5, L), (4, -6, L)]
    elif mood == 'z':
        P = [(1, 0, K), (2, 0, K), (3, 0, K), (6, 0, K), (7, 0, K), (4, -5, L), (5, -5, L)]
    else:
        P = [(1, 2, K), (2, 2, K), (3, 2, K), (1, 1, Wt), (2, 1, iris), (3, 1, K), (1, 0, Wt), (2, 0, iris), (3, 0, K), (2, -1, K), (3, -1, K),
             (6, 2, K), (7, 2, K), (6, 1, iris), (7, 1, K), (6, 0, iris), (7, 0, K), (6, -1, K)]
        if mood == 'a': P += [(0, 5, brow), (1, 5, brow), (2, 4, brow), (3, 4, brow), (6, 4, brow), (7, 5, brow), (3, -5, K), (4, -5, (150, 46, 50)), (5, -5, K), (4, -6, (226, 110, 100))]
        elif mood == 's': P += [(1, 4, brow), (2, 5, brow), (3, 4, brow), (6, 4, brow), (7, 4, brow), (3, -5, L), (4, -6, L), (5, -5, L)]
        else: P += [(1, 4, brow), (2, 4, brow), (3, 4, brow), (6, 4, brow), (7, 4, brow), (4, -5, L), (5, -5, L)]
    for u, v, col in P:
        q = hd + rz((u - .6, v, 0), a); x, y = int(math.floor(q[0] + OX)), int(math.floor(OY - q[1]))
        if 0 <= x < W and 0 <= y < H and c.m[y, x] in (skin, hair) and c.z[y, x] > hd[2] - 2: img[y, x, :3] = col


class Newton(Rig):
    pal = [Z3, [(22, 40, 92), (38, 76, 152), (84, 134, 210)], [(196, 130, 104), (244, 194, 158), (255, 226, 198)], [(136, 140, 178), (202, 208, 232), (248, 250, 255)],
           [(38, 32, 54), (62, 56, 84), (100, 92, 124)], [(146, 94, 28), (222, 166, 56), (255, 230, 136)], [(170, 178, 204), (228, 234, 244), (255, 255, 255)],
           [(34, 24, 32), (62, 44, 50), (108, 82, 78)], [(96, 172, 214), (178, 232, 250), (255, 255, 255)], [(92, 24, 40), (150, 42, 56), (206, 80, 84)]]
    alt = {1: [(40, 24, 52), (74, 44, 92), (126, 88, 150)], 3: [(92, 58, 34), (150, 100, 52), (208, 158, 88)], 9: [(24, 60, 70), (36, 104, 110), (80, 164, 160)]}
    blade_len = 46
    rings = (dict(name='coat', at=lambda J: (J['hip'], 7.0, 7.6, -5), ang=(52, 80, 108, 136, 164, 196, 224, 252, 280, 308), seg=5, len=6.6, flare=.30, m=1, back=9, trim=5, legs=True, w=1.0),)
    strands = tuple([
        ((-1, 8, 5), (18, -26, 0), 3, 3.4, 3.6, 1.2, .5, 3), ((-3, 6, 7), (-14, -34, .1), 3, 3.2, 3.4, 1.0, .55, 3), ((1, 9, 3), (150, 14, 0), 4, 3.6, 3.8, 1.0, .32, 3),
        ((-5, 6, 4), (196, 20, 0), 5, 5.2, 4.2, 1.0, .10, 3), ((-6, 3, 5), (216, 12, 0), 5, 5.6, 4.2, .9, .08, 3), ((-6, 0, 1), (228, 10, -.1), 5, 6.0, 4.4, .9, .07, 3),
        ((-5, -3, 4), (240, 9, .05), 5, 5.4, 3.8, .8, .07, 3), ((-3, -2, 7), (258, 6, .1), 4, 4.0, 2.8, .8, .16, 3), ((-4, 4, -4), (214, 14, -.2), 5, 5.6, 4.0, 1.0, .08, 3)])

    def blade(self, J):
        h, d = J['nh'], J['wd']; return h + d * 6, h + d * self.blade_len

    def draw(self, J, big=None):
        c = big or Canvas(); p = J['p']; hip, ch, hd, up, f, s = J['hip'], J['ch'], J['hd'], J['up'], J['f'], J['s']
        for k in 'fn':
            c.cap(J[k + 'l'], J[k + 'k'], 6.0, 4.7, 4); mid = J[k + 'k'] * .9 + J[k + 'a'] * .1
            c.cap(mid, J[k + 'a'], 4.7, 3.5, 7); c.cap(J[k + 'q'], J[k + 't'], 3.0, 2.3, 7); c.cap(mid + up * .3, mid - up * .6, 5.0, 5.0, 5)
        c.cap(hip - up * 1, hip + up * 4, 6.6, 6.4, 4); c.cap(hip + up * 5, ch, 6.6, 8.4, 1, .85); c.cap(hip + up * 4.6 - s * 5, hip + up * 4.6 + s * 5, 4.6, 4.6, 7)
        c.ell(hip + up * 4.6 + f * 7.2 + s * 1.5, (1.9, 2.2, 1.6), 5)
        c.cap(hip + up * 7 + f * 4.2, ch + f * 5.6 + up * 3, 2.6, 3.4, 6)                     # shirt front
        for sg in (1, -1): c.cap(hip + up * 7 + f * 4.4 + s * 3.4 * sg, ch + f * 5.4 + s * 5 * sg + up * 3, 1.4, 1.9, 5 if sg > 0 else 1)
        c.cap(J['fs'], J['fe'], 4.9, 4.0, 1); c.cap(J['fe'], J['fh'], 4.0, 3.2, 1)
        u = J['fh'] - J['fe']; u /= np.linalg.norm(u); c.cap(J['fh'] - u * 5.4, J['fh'] - u * 3.6, 4.6, 4.8, 5); c.ell(J['fh'], (3.2, 3.2, 3.2), 2)
        self.draw_ring(c, self.rings[0], self.S[0][0])
        c.cap(ch + up * 3, hd, 3.3, 3.3, 2); c.cap(ch + up * 8.4 - s * 3, ch + up * 8.4 + f * 3 + s * 3, 4.2, 4.2, 9); c.cap(ch + up * 7 + f * 6.6, ch + up * 0 + f * 8.2, 2.0, 3.0, 9); c.ell(ch + up * 7.6 + f * 8, (1.7, 1.7, 1.4), 5)
        a = math.radians(-J['ha'] + J['rot']); c.ell(hd, (7.4, 8.7, 7.4), 2, a); c.ell(hd + rz((-2.4, 2.7, -.8), math.degrees(a)), (8.7, 8.5, 8.5), 3, a)
        self.draw_hair(c)
        c.cap(J['ns'], J['ne'], 5.1, 4.2, 1); c.cap(J['ne'], J['nh'], 4.2, 3.4, 1)
        u = J['nh'] - J['ne']; u /= np.linalg.norm(u); c.cap(J['nh'] - u * 5.6, J['nh'] - u * 3.6, 4.7, 5.0, 5); c.ell(J['nh'], (3.4, 3.4, 3.4), 2)
        h, d = J['nh'], J['wd']
        if not p.get('nowpn'):
            c.cap(h - d * 5, h + d * 3, 1.6, 1.6, 7); c.ell(h - d * 6, (2, 2, 2), 5); q = np.array([-d[1], d[0], 0]); c.cap(h + d * 4 - q * 5, h + d * 4 + q * 5, 1.6, 1.6, 5)
            c.cap(h + d * 5, h + d * (self.blade_len - 8), 2.2, 1.7, 8); c.cap(h + d * (self.blade_len - 8), h + d * self.blade_len, 1.7, .5, 8)
        img = c.shade(self.pal, flat=(8, 2) if big else (8,))
        if big: return img
        face(img, c, J, 2, (66, 132, 226), (120, 124, 162), p['face'], 3); return img


class Anning(Rig):
    thigh, shin, spine, neck, arm, fore = 20, 20, 19.5, 18, 13.5, 13.5
    shw, hipw = 7.8, 4.0
    pal = [Z3, [(20, 70, 60), (36, 120, 92), (88, 176, 128)], [(200, 132, 106), (246, 196, 164), (255, 230, 206)], [(122, 40, 28), (192, 76, 38), (242, 134, 64)],
           [(86, 50, 42), (138, 88, 62), (190, 138, 98)], [(146, 94, 28), (222, 166, 56), (255, 230, 136)], [(182, 172, 160), (234, 226, 208), (255, 253, 242)],
           [(40, 30, 40), (66, 52, 62), (106, 88, 94)], [(84, 90, 112), (146, 154, 176), (224, 230, 240)], [(16, 46, 48), (24, 74, 68), (40, 104, 88)]]
    alt = {1: [(96, 34, 52), (156, 56, 74), (214, 108, 110)], 3: [(44, 34, 48), (76, 60, 78), (124, 102, 116)], 9: [(60, 20, 40), (92, 32, 52), (128, 52, 68)]}
    blade_len = 50
    rings = (dict(name='skirt', at=lambda J: (J['hip'], 6.4, 7.2, -4), ang=(20, 55, 90, 125, 160, 200, 235, 270, 305, 340), seg=4, len=6.6, flare=.44, m=1, back=9, trim=6, legs=True, closed=True),
             dict(name='cape', at=lambda J: (J['ch'], 5.6, 9.0, -7), ang=(48, 85, 122, 160, 200, 238, 275, 312), seg=3, len=5.4, flare=.62, m=1, back=9, trim=6, w=1.1))
    strands = tuple([
        ((-1, 8, 5), (12, -30, 0), 3, 3.2, 3.4, 1.2, .5, 3), ((-3, 6, 7), (-24, -30, .1), 3, 3.4, 3.4, 1.0, .5, 3), ((0, 6, 7), (-8, -36, .1), 3, 2.8, 2.8, 1.0, .5, 3),
        ((-6, 0, 5), (206, 16, 0), 4, 5.0, 4.0, 1.4, .10, 3), ((-6, -2, 1), (220, 12, -.1), 5, 5.0, 4.2, 1.2, .08, 3), ((-5, -4, 5), (238, 8, .1), 4, 4.8, 3.6, 1.2, .09, 3), ((-3, -2, 7), (262, 4, .1), 3, 4.0, 2.6, .9, .2, 3)])

    def blade(self, J):
        h, d = J['nh'], J['wd']; e = h + d * (self.blade_len - 30 + J['p']['pull']); return e, h + d * (self.blade_len + 8 + J['p']['pull'])

    def draw(self, J, big=None):
        c = big or Canvas(); p = J['p']; hip, ch, hd, up, f, s = J['hip'], J['ch'], J['hd'], J['up'], J['f'], J['s']
        for k in 'fn':
            c.cap(J[k + 'l'], J[k + 'k'], 5.8, 4.5, 7); mid = J[k + 'k'] * .75 + J[k + 'a'] * .25
            c.cap(mid, J[k + 'a'], 4.5, 3.7, 4); c.cap(J[k + 'q'], J[k + 't'], 3.3, 2.6, 4); c.cap(mid + up * .4, mid - up * .8, 4.9, 4.9, 6)
        c.cap(hip, hip + up * 4, 6.2, 6.0, 7); c.cap(hip + up * 5, ch, 5.8, 7.4, 6, .85); c.cap(hip + up * 4.6 - s * 4.6, hip + up * 4.6 + s * 4.6, 4.6, 4.6, 4)
        for sg in (1, -1): c.cap(hip + up * 6 + f * 4 + s * 3 * sg, ch + f * 5 + s * 4.4 * sg + up * 3, 1.3, 1.5, 4)
        c.cap(J['fs'], J['fe'], 4.3, 3.5, 6); c.cap(J['fe'], J['fh'], 3.5, 2.8, 6); c.ell(J['fh'], (3.2, 3.2, 3.2), 2)
        self.draw_ring(c, self.rings[0], self.S[0][0])
        c.cap(hip + up * 2 + s * 7.4 - f * 1.5, hip - up * 3 + s * 8 - f * 1.5, 3.8, 4.4, 4, .8); c.ell(hip + up * 1 + s * 11 - f * 1.2, (1.3, 1.3, 1), 5)
        c.cap(ch + up * 3, hd, 3.1, 3.1, 2); self.draw_ring(c, self.rings[1], self.S[1][0])
        c.ell(ch + up * 7.4 + f * 6.6, (2.8, 2.6, 2.2), 5); c.ell(ch + up * 7.4 + f * 7.6, (1.2, 1.2, 2.0), 6)
        A = -J['ha'] + J['rot']; a = math.radians(A); c.ell(hd, (7.2, 8.4, 7.2), 2, a); c.ell(hd + rz((-2.4, 2.4, -.8), A), (8.5, 8.3, 8.4), 3, a)
        self.draw_hair(c)
        q = lambda x, y, z=0: hd + rz((x, y, z), A)                                             # field hat with goggles
        c.ell(q(-1, 7.2), (12.4, 2.1, 11.4), 7, a - .1); c.cap(q(-1, 9), q(-2.2, 14), 7.6, 6.4, 7); c.cap(q(-1.4, 9.4), q(-1.6, 10.6), 8.1, 8.0, 4)
        c.cap(q(1, 10.6, 7.6), q(1.6, 10.6, 7.8), 2.9, 2.9, 5, .6); c.cap(q(1.2, 10.6, 9.0), q(1.6, 10.6, 9.0), 1.8, 1.8, 8, .5); c.cap(q(6, 10.6, 5), q(6.3, 10.6, 5), 2.6, 2.6, 5, .6)
        h, d = J['nh'], J['wd']; hh = h + d * (self.blade_len - 6 + p['pull']); n = np.array([-d[1], d[0], 0])

        def hammer():
            c.cap(h - d * (16 - p['pull']), hh, 1.6, 1.8, 4); c.cap(hh - d * 5, hh - d * 7, 2.6, 2.6, 5)
            c.cap(hh + n * 9, hh - n * 5, 6.2, 6.0, 8); c.cap(hh + n * 9.6, hh + n * 10.4, 6.7, 6.5, 7); c.cap(hh - n * 5, hh - n * 17 - d * 2, 4.6, .8, 8)
        if not p.get('nowpn'): hammer()
        c.cap(J['ns'], J['ne'], 4.5, 3.7, 6); c.cap(J['ne'], J['nh'], 3.7, 3.0, 6); c.ell(J['nh'], (3.4, 3.4, 3.4), 2)
        img = c.shade(self.pal, flat=(2,) if big else ())
        if big: return img
        face(img, c, J, 2, (52, 168, 112), (122, 44, 26), p['face'], 3); return img


NS = dict(hy=43.5, lean=8, yaw=40, nh=(23, -9, 13), fh=(-14, -10, -9), nf=(15, 0, 6), ff=(-19, 0, -6), w=28, fe=(-1, -.3, -.6))
AS = dict(hy=41, lean=9, yaw=38, nh=(13, -13, 14), fh=(20, -15, 1), nf=(14, 0, 6), ff=(-17, 0, -6), w=146, fe=(.2, -1, -.3), ne=(-1, -.6, .5))
