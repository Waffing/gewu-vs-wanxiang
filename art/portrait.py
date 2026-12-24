"""Portraits in the manner of an action comic: the cut-in of a big special (cut), the calm picture (sel) and a small framed face (icon).
Every person has a drawing function of their own in faces1.py to faces4.py. The features follow likenesses that have been in the public
domain for a century or more; everything is drawn from scratch. python3 art/portrait.py out.png [ids] shows them, ALT=1 the second outfit."""
import json, math, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import faces1, faces2, faces3, faces4
from ink import H, INK, SCALE, W, Pen, mix
from PIL import Image, ImageDraw

FACES = {**faces1.FACES, **faces2.FACES, **faces3.FACES, **faces4.FACES}
PAL = json.loads(subprocess.run(['node', '--no-warnings', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pal.mjs')], capture_output=True, check=True, text=True).stdout)


CORNER = 9          # how much of each corner the frame of an icon cuts off
TIGHT = {}          # name -> (dx, dy, zoom) of the icon, where the usual crop does not suit
CLOSE = {}          # the same for the cut-in


def look(name, mood, alt, **o): fn, base = FACES[name]; p = Pen(PAL[name]['alt' if alt else 'pal'], **{**base, **o}); fn(p, mood); return p


def cut(name, alt):
    """The cut-in: close up, leaning into the blow."""
    dx, dy, z = CLOSE.get(name, (0, 0, 1)); return look(name, 'a', alt, ox=108 + dx, oy=50 + dy, k=1.24 * z, rot=6).done().crop((0, 0, W * SCALE, 100 * SCALE))


def icon(name, alt):
    """The face alone in a frame with cut corners, on the fighter's own colour: 64 x 64 units."""
    dx, dy, z = TIGHT.get(name, (0, 0, 1)); p = look(name, 's', alt, ox=100 + dx, oy=72 + dy, k=.8 * z); c = tuple(int(PAL[name]['color'][i:i + 2], 16) for i in (1, 3, 5)); q = Pen(PAL[name]['pal'], 0, 0, 1); x0, y0 = 68, 43
    q.fill([(0, 0), (W, 0), (W, H), (0, H)], mix(c, INK, .45), raw=True)
    for i in range(16): a = i * .3927 + .1; q.fill([(100, 78), (100 + math.cos(a) * 90, 78 + math.sin(a) * 90), (100 + math.cos(a + .19) * 90, 78 + math.sin(a + .19) * 90)], mix(c, (255, 255, 255), .12), raw=True)
    q.im.alpha_composite(p.im); im = q.done().crop((x0 * SCALE, y0 * SCALE, (x0 + 64) * SCALE, (y0 + 64) * SCALE)); n = im.width; k = CORNER * SCALE; d = ImageDraw.Draw(im)
    for a, b, u, v in ((0, 0, 1, 1), (n - 1, 0, -1, 1), (0, n - 1, 1, -1), (n - 1, n - 1, -1, -1)): d.polygon([(a, b), (a + u * k, b), (a, b + v * k)], fill=(0, 0, 0, 0))
    return im


def draw(a): name, kind, alt = a; return cut(name, alt) if kind == 'cut' else icon(name, alt) if kind == 'icon' else look(name, 's', alt, ox=112, oy=58, k=.98).done().crop((28 * SCALE, 0, 178 * SCALE, H * SCALE))


def make():
    """All pictures by name: newton_cut, newton_sel, newton_icon, each once more with a 2 behind it in the second outfit; the assistants only need an icon."""
    J = [(n, m, alt) for n in FACES for m in ('cut', 'sel', 'icon') for alt in (False, True) if n not in faces4.FACES or (m == 'icon' and not alt)]
    with ProcessPoolExecutor() as ex: return {f"{n}_{m}{'2' if alt else ''}": im for (n, m, alt), im in zip(J, ex.map(draw, J))}


if __name__ == '__main__':
    ids = [i for i in sys.argv[2:] if i in FACES] or list(FACES); alt = bool(os.environ.get('ALT')); w, h = W * SCALE, H * SCALE; s = Image.new('RGBA', ((w * 2 + 150) * 2, h * ((len(ids) + 1) // 2)), (96, 112, 138, 255))
    for i, n in enumerate(ids):
        x, y = i % 2 * (w * 2 + 150), i // 2 * h
        for j, k in enumerate(('cut', 'sel', 'icon')): s.alpha_composite(draw((n, k, alt)), (x + j * w + (j > 1) * 10, y))
    s.convert('RGB').save(sys.argv[1])
