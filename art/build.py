"""Bakes every sprite into src/assets: python3 art/build.py"""
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import anims, fx, stage, portrait, ui
from rig import bake, OX, OY

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets')


def trim(a):
    ys, xs = np.nonzero(a[..., 3]); 
    return (0, 0, 1, 1) if not len(ys) else (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)


def pack(name, frames, width=2048):
    """frames: [(RGBA array, ox, oy)] -> atlas PNG and [[x, y, w, h, ox, oy]] with identical pictures shared."""
    seen, items, ref = {}, [], []
    for a, ox, oy in frames:
        x0, y0, x1, y1 = trim(a); c = a[y0:y1, x0:x1]; k = (c.shape, c.tobytes())
        if k not in seen: seen[k] = len(items); items.append(c)
        ref.append((seen[k], round(float(ox - x0), 1), round(float(oy - y0), 1)))
    pos = [None] * len(items); x = y = 1; rh = 0
    for i in sorted(range(len(items)), key=lambda i: (-items[i].shape[0], -items[i].shape[1])):
        h, w = items[i].shape[:2]
        if x + w + 1 > width: x, y, rh = 1, y + rh + 2, 0
        pos[i] = (x, y); x += w + 2; rh = max(rh, h)
    H = y + rh + 1; im = np.zeros((H, width, 4), np.uint8)
    for (px, py), c in zip(pos, items): im[py:py + c.shape[0], px:px + c.shape[1]] = c
    im[im[..., 3] == 0] = 0; flat = im.reshape(-1, 4); cols, inv = np.unique(flat.view(np.uint32).ravel(), return_inverse=True); path = os.path.join(OUT, name + '.png')
    if len(cols) <= 256:
        pal = cols.view(np.uint8).reshape(-1, 4); p = Image.fromarray(inv.reshape(H, width).astype(np.uint8), 'P'); p.putpalette(pal[:, :3].tobytes()); p.save(path, optimize=True, transparency=bytes(pal[:, 3].tolist()))
    else: Image.fromarray(im).save(path, optimize=True)
    print(f'{name}: {width}x{H}, {len(items)} pictures, {len(cols)} colours, {os.path.getsize(path) // 1024} KB')
    return [[*map(int, pos[i]), items[i].shape[1], items[i].shape[0], ox, oy] for i, ox, oy in ref], [width, H]


def one(job):
    c, a = job; cls, table = anims.CHARS[c]; return c, a, [(t, img) for t, img, _ in bake(cls(), table[a])]


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); meta = {}
    with Pool() as p: res = p.map(one, [(c, a) for c in anims.CHARS for a in anims.CHARS[c][1]], chunksize=2)
    for c, (cls, table) in anims.CHARS.items():
        fr, an = [], {}
        for cc, a, lst in res:
            if cc == c: an[a] = dict(n=table[a].total, loop=table[a].loop, t=[t for t, _ in lst], f=[len(fr) + i for i in range(len(lst))]); fr += [(im, OX, OY) for _, im in lst]
        f, size = pack(c, fr); alt = [[list(map(int, x)), list(map(int, y))] for k, v in cls.alt.items() for x, y in zip(cls.pal[k], v)]
        alt += [[[int(v * .5) for v in cls.pal[k][0]], [int(v * .5) for v in v2[0]]] for k, v2 in cls.alt.items()]; meta[c] = dict(size=size, frames=f, anims=an, alt=alt)
    fr, an = [], {}
    for n, lst in fx.build().items(): an[n] = [len(fr), len(lst)]; fr += lst
    f, size = pack('fx', fr); meta['fx'] = dict(size=size, frames=f, anims=an)
    fr, an = [], {}
    for n, im in stage.layers().items(): an[n] = len(fr); fr.append((np.array(im), 0, 0))
    f, size = pack('stage1', fr, 1200); meta['stage1'] = dict(size=size, frames=f, names=an)
    fr, an = [], {}
    for c in anims.CHARS:
        for k, im in portrait.make(c).items(): an[f'{c}_{k}'] = len(fr); fr.append((np.array(im), 0, 0))
    f, size = pack('faces', fr, 820); meta['faces'] = dict(size=size, frames=f, names=an)
    fr, an = [], {}
    for n, im in ui.build().items(): an[n] = len(fr); fr.append((np.array(im), 0, 0))
    f, size = pack('ui', fr, 540); meta['ui'] = dict(size=size, frames=f, names=an)
    json.dump(meta, open(os.path.join(OUT, 'atlas.json'), 'w'), separators=(',', ':')); print('atlas.json', os.path.getsize(os.path.join(OUT, 'atlas.json')) // 1024, 'KB')
