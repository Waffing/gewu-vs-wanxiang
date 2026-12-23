"""Large busts: super cut-in, character select and the HUD icon. The body comes from the live model, the face is painted here."""
import json, math, os, subprocess, tempfile
from PIL import Image, ImageDraw

PW, PH = 200, 150; HERE = os.path.dirname(os.path.abspath(__file__)); TMP = tempfile.mkdtemp()
subprocess.run(['node', '--no-warnings', os.path.join(HERE, 'bust.mjs'), TMP], check=True); INFO = json.load(open(os.path.join(TMP, 'info.json')))
rgb = lambda v: (v & 255, v >> 8 & 255, v >> 16 & 255)


def rot(u, v, a): a = math.radians(a); return u * math.cos(a) - v * math.sin(a), u * math.sin(a) + v * math.cos(a)


def bust(name, iris, brow, lash, mood):
    I = INFO[name]; img = Image.frombytes('RGBA', (PW, PH), open(os.path.join(TMP, f"{name}_{'cut' if mood == 'a' else 'sel'}.raw"), 'rb').read()); d = ImageDraw.Draw(img); hd, k = I['hd'], I['k']; A = I['a']; sh = rgb(I['skin'])
    q = lambda u, v: (lambda p: ((hd[0] + p[0]) * k + I['ox'], I['oy'] - (hd[1] + p[1]) * k))(rot(u, v, A))
    P = lambda pts, col: d.polygon([q(*p) for p in pts], fill=col)
    K, Wt = (30, 22, 44), (252, 250, 246); dark = tuple(int(v * .55) for v in iris); lite = tuple(min(255, int(v * .5 + 140)) for v in iris)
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


CUT = {'newton': ((72, 138, 232), (120, 124, 166), (44, 40, 78)), 'anning': ((54, 170, 116), (126, 46, 28), (72, 26, 30)), 'faraday': ((236, 146, 44), (94, 52, 38), (56, 30, 32)), 'mozi': ((164, 102, 46), (44, 38, 56), (24, 20, 34)),
       'galileo': ((150, 92, 216), (96, 44, 34), (54, 26, 32)), 'zhangheng': ((34, 138, 116), (44, 40, 58), (22, 20, 34)), 'davinci': ((70, 146, 180), (168, 108, 44), (92, 50, 40)), 'archimedes': ((74, 128, 176), (86, 96, 114), (44, 48, 66)),
       'franklin': ((66, 128, 206), (130, 84, 52), (74, 46, 44)), 'alhazen': ((112, 86, 58), (52, 40, 44), (28, 22, 34)), 'lovelace': ((106, 166, 60), (70, 38, 36), (44, 24, 34)), 'mendeleev': ((44, 150, 176), (92, 72, 70), (80, 58, 56))}


def make(name): return {'cut': bust(name, *CUT[name], 'a'), 'sel': bust(name, *CUT[name], 's')}


def alt(name): return [[list(rgb(a)), list(rgb(b))] for a, b in INFO[name]['swap']]


if __name__ == '__main__':
    import sys
    s = Image.new('RGBA', (PW * 2, PH * len(CUT)), (92, 116, 150, 255))
    for i, n in enumerate(CUT):
        m = make(n); s.alpha_composite(m['cut'], (0, i * PH)); s.alpha_composite(m['sel'], (PW, i * PH))
    s.resize((PW * 5, PH * len(CUT) * 5 // 2), 0).save(sys.argv[1])
