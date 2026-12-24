"""Bakes every sprite into src/assets: python3 art/build.py"""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import anims, clips, fx, fx2, fx3, fx4, stage, stage2, stage3, portrait, ui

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
    if len(cols) > 256:                         # fold the rarest colours into their nearest neighbours so the file keeps a palette
        n = np.bincount(inv.ravel()); c4 = cols.view(np.uint8).reshape(-1, 4).astype(int); to = np.arange(len(cols)); drop = np.argsort(n, kind='stable')[:len(cols) - 256]; keep = np.setdiff1d(to, drop)
        for q in drop: to[q] = keep[(np.abs(c4[keep] - c4[q]) * (1, 1, 1, 9)).sum(1).argmin()]
        cols, inv = np.unique(cols[to[inv.ravel()]], return_inverse=True)
    if len(cols) <= 256:
        pal = cols.view(np.uint8).reshape(-1, 4); p = Image.fromarray(inv.reshape(H, width).astype(np.uint8), 'P'); p.putpalette(pal[:, :3].tobytes()); p.save(path, optimize=True, transparency=bytes(pal[:, 3].tolist()))
    else: Image.fromarray(im).save(path, optimize=True)
    print(f'{name}: {width}x{H}, {len(items)} pictures, {len(cols)} colours, {os.path.getsize(path) // 1024} KB')
    return [[*map(int, pos[i]), items[i].shape[1], items[i].shape[0], ox, oy] for i, ox, oy in ref], [width, H]


def faces(width=2048):
    """The portraits are smooth drawings with many colours, so they go into a lossless WebP, untrimmed and side by side."""
    P = sorted(portrait.make().items(), key=lambda q: (-q[1].height, -q[1].width)); F, N, x, y, rh = [], {}, 1, 1, 0
    for k, im in P:
        if x + im.width + 1 > width: x, y, rh = 1, y + rh + 2, 0
        N[k] = len(F); F.append([x, y, im.width, im.height, 0, 0]); x += im.width + 2; rh = max(rh, im.height)
    s = Image.new('RGBA', (width, y + rh + 1), (0, 0, 0, 0)); path = os.path.join(OUT, 'faces.webp')
    for (k, im), f in zip(P, F): s.paste(im, (f[0], f[1]))
    s.save(path, lossless=True, quality=90, method=4); print(f'faces: {s.width}x{s.height}, {len(P)} pictures, {os.path.getsize(path) // 1024} KB'); return F, [s.width, s.height], N


if __name__ == '__main__':
    if sys.argv[1:] == ['faces']:                                   # only the portraits: python3 art/build.py faces
        path = os.path.join(OUT, 'atlas.json'); meta = json.load(open(path)); f, size, an = faces(); meta['faces'] = dict(size=size, frames=f, names=an); json.dump(meta, open(path, 'w'), separators=(',', ':')); sys.exit()
    os.makedirs(OUT, exist_ok=True); meta = {}; clips.build()
    fr, an = [], {}
    for n, lst in {**fx.build(), **fx2.build2(), **fx3.build3(), **fx4.build4()}.items(): an[n] = [len(fr), len(lst)]; fr += lst
    f, size = pack('fx', fr); meta['fx'] = dict(size=size, frames=f, anims=an)
    for name, make in (('stage1', stage.layers), ('stage2', stage2.hall), ('stage3', stage2.city), ('stage4', stage3.sky), ('stage5', stage3.studio)):
        fr, an = [], {}
        for n, im in make().items(): an[n] = len(fr); fr.append((np.array(im), 0, 0))
        f, size = pack(name, fr, 1200); meta[name] = dict(size=size, frames=f, names=an)
    f, size, an = faces(); meta['faces'] = dict(size=size, frames=f, names=an)
    fr, an = [], {}
    for n, im in ui.build().items(): an[n] = len(fr); fr.append((np.array(im), 0, 0))
    f, size = pack('ui', fr, 540); meta['ui'] = dict(size=size, frames=f, names=an)
    json.dump(meta, open(os.path.join(OUT, 'atlas.json'), 'w'), separators=(',', ':')); print('atlas.json', os.path.getsize(os.path.join(OUT, 'atlas.json')) // 1024, 'KB')
