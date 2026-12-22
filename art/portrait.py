"""Large busts: super cut-in, character select and the HUD icon."""
import math
import numpy as np
from PIL import Image, ImageDraw
from rig import Canvas, Anim, rz
from chars import Newton, Anning, NS, AS

PW, PH = 200, 150


def bust(cls, stance, pose, iris, brow, lash, mood, k=4.1, cx=84, cy=66, vx=5):
    r = cls(); an = Anim({**stance, **pose, 'vx': vx}, 60, [(0, {})]); J = r.joints(an.at(0)); r.reset(J)
    for _ in range(70): r.step(J)
    hd = J['hd']; c = Canvas(PW, PH, cx - hd[0] * k, cy + hd[1] * k, k); img = Image.fromarray(r.draw(J, c)); d = ImageDraw.Draw(img)
    A = -J['ha'] + J['rot']
    q = lambda u, v: tuple((lambda p: (p[0] * k + c.ox, c.oy - p[1] * k))(hd + rz((u, v, 0), A)))
    P = lambda pts, col: d.polygon([q(*p) for p in pts], fill=col)
    K, Wt = (30, 22, 44), (252, 250, 246); dark = tuple(int(v * .55) for v in iris); lite = tuple(min(255, int(v * .5 + 140)) for v in iris)
    sh = r.pal[2][0]
    sq = {'a': .0, 's': .5, 'n': .15}[mood]
    for x0, w, s in ((.1, 3.5, 1), (4.9, 2.5, 1)):                     # near eye, far eye (3/4 view)
        x1 = x0 + w; t = 2.5 - sq; b = -1.5 + sq * .4
        P([(x0, t - .5), (x1, t), (x1 - .1, b + .5), (x0 + w * .55, b), (x0 + .3, b + .7)], Wt)
        i0, i1 = x0 + w * .30, x0 + w * .86
        P([(i0, t), (i1, t), (i1, b + .5), ((i0 + i1) / 2, b), (i0, b + .5)], iris); P([(i0, t), (i1, t), (i1, 1.0), (i0, 1.0)], dark); P([(i0 + .3, b + 1), (i1 - .3, b + 1), ((i0 + i1) / 2, b + .3)], lite)
        P([((i0 + i1) / 2 - .4, 1.5), ((i0 + i1) / 2 + .5, 1.5), ((i0 + i1) / 2 + .5, -.1), ((i0 + i1) / 2 - .4, -.1)], K); P([(i0 + .1, t - .3), (i0 + .95, t - .3), (i0 + .95, t - 1.3), (i0 + .1, t - 1.3)], (255, 255, 255))
        P([(x0 - .5, t - 1.0), (x0 + .2, t + .15), (x1, t + .55), (x1 + .3, t + .1), (x1, t - .2), (x0 + .4, t - .55)], lash); P([(x0 + .4, b + .5), (x0 + w * .6, b - .15), (x1 - .4, b + .3), (x0 + w * .6, b + .1)], dark)
        lift = {'a': -.9, 's': .5, 'n': 0}[mood]
        if x0 < 3: P([(x0 - .8, 4.7 - lift * .8), (x1 + .4, 4.3 + lift), (x1 + .3, 3.6 + lift), (x0 - .4, 4.1 - lift * .8)], brow)
        else: P([(x0 - .2, 4.2 + lift), (x1 + .2, 4.7 - lift * .6), (x1, 4.0 - lift * .6), (x0 - .1, 3.5 + lift)], brow)
    P([(5.3, -.2), (6.0, -2.0), (4.9, -2.3), (5.4, -1.9)], sh)                                    # nose
    if mood == 'a': P([(2.5, -3.7), (5.9, -3.9), (5.4, -5.7), (3.4, -5.6)], (96, 26, 40)); P([(2.7, -3.8), (5.8, -4.0), (5.6, -4.5), (2.9, -4.4)], Wt); P([(3.4, -5.0), (5.3, -5.1), (5.0, -5.7), (3.6, -5.6)], (214, 96, 92))
    elif mood == 's': P([(2.6, -3.9), (4.4, -4.6), (6.0, -4.1), (5.8, -4.5), (4.4, -5.1), (2.8, -4.5)], (150, 70, 66))
    else: P([(3.1, -4.3), (5.6, -4.4), (5.5, -4.9), (3.3, -4.8)], (150, 70, 66))
    return img


CUT = {'newton': (Newton, NS, dict(lean=10, yaw=46, nh=(21, -3, 14), w=64, fh=(-14, 2, -9)), (72, 138, 232), (120, 124, 166), (44, 40, 78)),
       'anning': (Anning, AS, dict(lean=8, yaw=44, nh=(24, -5, 13), fh=(8, -15, 4), w=62, pull=-16), (54, 170, 116), (126, 46, 28), (72, 26, 30))}


def make(name):
    cls, st, pose, iris, brow, lash = CUT[name]
    return {'cut': bust(cls, st, pose, iris, brow, lash, 'a', vx=8), 'sel': bust(cls, st, pose, iris, brow, lash, 's', vx=2)}


if __name__ == '__main__':
    import os, tempfile
    s = Image.new('RGBA', (PW * 2, PH * 2), (92, 116, 150, 255))
    for i, n in enumerate(CUT):
        m = make(n); s.alpha_composite(m['cut'], (0, i * PH)); s.alpha_composite(m['sel'], (PW, i * PH))
    s.resize((PW * 6, PH * 6), 0).save(os.path.join(tempfile.gettempdir(), 'port.png'))
