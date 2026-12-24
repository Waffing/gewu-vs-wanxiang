"""Pen and brush for the portraits: smooth outlines, tapered ink lines, hard shadows that stay inside a shape, pointed locks of hair.
Coordinates are those of the finished picture (200 x 150, y down); it is drawn enlarged and scaled down to SCALE pixels per unit."""
import math
from PIL import Image, ImageChops, ImageDraw

W, H, SCALE, SS = 200, 150, 2, 2; F = SCALE * SS; INK = (16, 11, 22)
mix = lambda a, b, t: tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))

mix2 = lambda a, b, t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def curve(pts, closed=False, n=12):
    """Catmull-Rom through the points. A point with a third value is a sharp corner."""
    P = [tuple(p) for p in pts]; k = len(P)
    if k < 3: return [p[:2] for p in P]
    o = []; at = (lambda i: P[i % k]) if closed else (lambda i: P[max(0, min(k - 1, i))])
    for i in range(k if closed else k - 1):
        b, c = at(i), at(i + 1); a = b if len(b) > 2 else at(i - 1); d = c if len(c) > 2 else at(i + 2)
        for j in range(n): t = j / n; o.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in (0, 1)))
    return o if closed else o + [P[-1][:2]]


class Pen:
    def __init__(s, pal, ox=100, oy=52, k=1.0, rot=0.0): s.im = Image.new('RGBA', (W * F, H * F), (0, 0, 0, 0)); s.pal = pal; s.o = (ox, oy, k, math.radians(rot)); s.free = False
    def t(s, m, i): return tuple(s.pal[m][i])
    def q(s, p):
        if s.free: return p[0] * F, p[1] * F
        x, y, k, a = s.o; c, d = math.cos(a), math.sin(a); return (x + (p[0] * c - p[1] * d) * k) * F, (y + (p[0] * d + p[1] * c) * k) * F
    def mask(s, pts, closed=True): m = Image.new('L', s.im.size); ImageDraw.Draw(m).polygon([s.q(p) for p in (curve(pts, True) if closed else pts)], fill=255); return m
    def lay(s, m, col, clip=None):
        if clip is not None: m = ImageChops.multiply(m, clip)
        s.im.paste((*col, 255), (0, 0), m); return m
    def fill(s, pts, col, clip=None, raw=False): return s.lay(s.mask(pts, not raw), col, clip)
    def line(s, pts, w=1., a=.25, b=.25, col=INK, clip=None, raw=False):
        """An ink line: a and b are the shares of the full width left at the two ends."""
        P = pts if raw else curve(pts); n = len(P); A, B = [], []; L = [0.]
        for i in range(1, n): L.append(L[-1] + math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
        for i, (x, y) in enumerate(P):
            u, v = P[max(0, i - 1)], P[min(n - 1, i + 1)]; dx, dy = v[0] - u[0], v[1] - u[1]; l = math.hypot(dx, dy) or 1; t = L[i] / (L[-1] or 1); e = min(1, (a + (1 - a) * min(1, t * 2.6)) * (b + (1 - b) * min(1, (1 - t) * 2.6))) * w / 2; A.append((x - dy / l * e, y + dx / l * e)); B.append((x + dy / l * e, y - dx / l * e))
        return s.lay(s.mask(A + B[::-1], False), col, clip)
    def edge(s, pts, w=1.2, col=INK, clip=None): P = curve(pts, True); return s.line(P + [P[0]], w, 1, 1, col, clip, True)
    def oval(s, x, y, rx, ry, col, clip=None, rot=0): c, d = math.cos(rot), math.sin(rot); return s.fill([(x + math.cos(i * .2618) * rx * c - math.sin(i * .2618) * ry * d, y + math.cos(i * .2618) * rx * d + math.sin(i * .2618) * ry * c) for i in range(24)], col, clip, True)
    def form(s, pts, m, shade=None, light=None, w=1.2, clip=None):
        """A coloured shape with its shadow, its light and its outline."""
        k = s.fill(pts, s.t(m, 1), clip)
        for q in shade or []: s.fill(q, s.t(m, 0), k)
        for q in light or []: s.fill(q, s.t(m, 2), k)
        if w: s.edge(pts, w, clip=clip)
        return k
    def lock(s, pts, w, m=3, tip=.0, bulge=.35, side=1, glow=True, ink=1.0, tone=1, clip=None):
        """One pointed lock along a curve: swells a little, then runs out. side: which half lies in shadow."""
        P = curve(pts); n = len(P); A, B, C, G0, G1 = [], [], [], [], []
        for i, (x, y) in enumerate(P):
            u, v = P[max(0, i - 1)], P[min(n - 1, i + 1)]; dx, dy = v[0] - u[0], v[1] - u[1]; l = math.hypot(dx, dy) or 1; t = i / (n - 1); e = w / 2 * ((1 - bulge) + bulge * math.sin(min(1, t * 2.2) * math.pi / 2)) * (1 - max(0, (t - .28) / .72) ** 1.35 * (1 - tip)); nx, ny = -dy / l, dx / l
            A.append((x + nx * e, y + ny * e)); B.append((x - nx * e, y - ny * e)); C.append((x + nx * e * side * -.18, y + ny * e * side * -.18)); G0.append((x - nx * e * side * .62, y - ny * e * side * .62)); G1.append((x - nx * e * side * .28, y - ny * e * side * .28))
        k = s.lay(s.mask(A + B[::-1], False), s.t(m, tone), clip); S = (A if side > 0 else B); s.lay(s.mask(C + S[::-1], False), s.t(m, 0) if tone else s.t(m, 3), k)
        if glow and tone: s.streak(G0, G1, .1, .62, s.t(m, 2), k); s.streak(G0, G1, .2, .44, s.t(m, 4), k)
        if ink: s.line(A, ink, .7, .5, clip=clip, raw=True); s.line(B, ink, .7, .5, clip=clip, raw=True)
        return k
    def streak(s, A, B, a, b, col, k):
        n = len(A); a, b = int(n * a), max(int(n * b), int(n * a) + 3); I = range(a, min(b, n)); e = [math.sin((i - a) / (b - a - 1) * math.pi) ** .7 for i in I]; s.lay(s.mask([A[i] for i in I] + [mix2(A[i], B[i], e[i - a]) for i in reversed(I)], False), col, k)
    def locks(s, L, **o):
        for p, w, *r in L: s.lock(p, w, **{**o, **(r[0] if r else {})})
    def hatch(s, x0, y0, x1, y1, n, dx, dy, w=.7, col=INK, clip=None):
        for i in range(n): t = i / max(1, n - 1); x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; e = 1 - abs(t - .5) * .7; s.line([(x, y), (x + dx * e, y + dy * e)], w, 1, .1, col, clip, True)
    def done(s): return s.im.resize((W * SCALE, H * SCALE), Image.BOX)

    # ---- the parts of a face turned three quarters to the right. (0, 0) lies between the eyes.
    def eye(s, near=True, x0=-18., x1=-2., h=8., y=0., tilt=0., iris=(80, 140, 220), r=4.2, look=.12, lash=2.2, lid=0., glow=True, low=.55, cut=.32, white=(250, 248, 246), wing=0.):
        """x0 is the outer corner of the near eye or the inner corner of the far one. tilt lifts the outer corner; lid lets the upper lid hang; cut: how much of the iris the lid hides."""
        w = x1 - x0; oy, iy = (y - tilt, y + tilt * .35 + 1) if near else (y + tilt * .35 + .8, y - tilt); top = y - h * (.62 - lid * .35)
        up = [(x0, oy + 1.2, 1), (x0 + w * .2, top + (oy - y) * .5 + .8), (x0 + w * .55, top), (x0 + w * .84, top + h * .16 + (iy - y) * .4), (x1, iy, 1)]; dn = [(x1, iy, 1), (x0 + w * .78, y + h * low * .82), (x0 + w * .42, y + h * low), (x0 + w * .14, y + h * low * .7 + (oy - y) * .3), (x0, oy + 1.2, 1)]
        U, D = curve(up), curve(dn); k = s.lay(s.mask(U + D, False), white); s.lay(s.mask([(a, b - .5) for a, b in U] + [(a, b + h * .2) for a, b in reversed(U)], False), (178, 176, 200), k); cx, cy = x0 + w * (.5 + look), top + r * 1.2 * (1 - cut); rx = r * (1 if near else .74)
        s.oval(cx, cy, rx + .5, r * 1.24 + .5, INK, k); s.oval(cx, cy, rx - .2, r * 1.24 - .3, mix(iris, (10, 6, 24), .5), k); s.oval(cx, cy + r * .42, rx * .8, r * .78, iris, k); s.oval(cx, cy + r * .78, rx * .5, r * .32, mix(iris, (255, 255, 255), .55), k); s.oval(cx, cy + r * .08, rx * .38, r * .5, (12, 8, 18), k)
        if glow: s.oval(cx - rx * .36, cy - r * .32, rx * .27, r * .33, (255, 255, 255), k); s.oval(cx + rx * .4, cy + r * .5, rx * .13, r * .15, (255, 255, 255), k)
        a, b = (1, .35) if near else (.4, .9); s.line(U, lash, a, b, raw=True); s.line(D[len(D) // 5:-len(D) // 8], .8, .1, .5, s.t(2, 3), raw=True)
        if near: s.line([(x0 + .6, oy + 1.4), (x0 - 1.6 - wing, oy - .2 - wing * .6)], lash * .8, 1, .05)
        elif wing: s.line([(x1 - .4, iy), (x1 + 1. + wing * .4, iy - .6 - wing * .4)], lash * .6, 1, .05)
        s.line([(x0 + w * .1, top - 1.8 + (oy - y) * .6), (x0 + w * .5, top - 2.8), (x0 + w * .92, top - 1.4 + (iy - y) * .4)], .75, .1, .1, s.t(2, 3)); return k
    def brow(s, pts, w=3., col=None, a=.35, b=.1): return s.line(pts, w, a, b, col or s.t(3, 3))
    def nose(s, tip=(13.5, 13.5), bridge=(5.5, -3.), w=1.1, wing=True, shade=True):
        (x, y), (a, b) = tip, bridge
        if shade: s.fill([(a + .4, b + 1, 1), (a - 1.4, b + 7), (x - 7.4, y + .8), (x - 6., y + 3.), (x - 1.6, y + 2.6, 1), (x - 3.4, y - 1)], s.t(2, 0))
        s.line([(a + 1.4, b + 1.4), (a + 3.4, b + 7), (x, y - 1.2), (x + .4, y + .6), (x - 1.4, y + 2.4)], w, .1, .7)
        if wing: s.line([(x - 1.4, y + 2.4), (x - 3.6, y + 1.9), (x - 5.4, y + 2.6)], .9, .6, .2); s.line([(x - 6.4, y - .8), (x - 7.4, y + 1.2), (x - 6.2, y + 2.8)], .8, .2, .3)
        s.fill([(x - 1.6, y - 3), (x - .3, y - 1.6), (x - 1.5, y - .6)], s.t(2, 4))
    def shout(s, pts, teeth=True, w=1.2, low=False):
        """An open mouth: outline from the near corner over the top."""
        k = s.fill(pts, (74, 14, 30)); xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; a, b, c, d = min(xs), max(xs), min(ys), max(ys)
        s.oval((a + b) / 2 + .5, d + .4, (b - a) * .36, (d - c) * .36, (214, 92, 92), k)
        if teeth: s.fill([(a - 1, c - 3, 1), (b + 1, c - 3, 1), (b + 1, c + (d - c) * .24, 1), (a - 1, c + (d - c) * .3, 1)], (252, 249, 242), k)
        if low: s.fill([(a - 1, d + 3, 1), (b + 1, d + 3, 1), (b + 1, d - (d - c) * .16, 1), (a - 1, d - (d - c) * .2, 1)], (236, 230, 222), k)
        s.edge(pts, w); return k
