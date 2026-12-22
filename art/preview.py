"""Contact sheet for one clip: python3 art/preview.py out.png char anim [anim...]"""
import sys
import numpy as np
from PIL import Image
from rig import bake, W, H
import anims


def sheet(fr, path, k=2, cols=7, box=(30, 20, 290, 206), bg=(108, 132, 160)):
    w, h = box[2] - box[0], box[3] - box[1]; n = len(fr); cols = min(cols, n); s = Image.new('RGBA', (w * cols, h * ((n + cols - 1) // cols)), (*bg, 255))
    for i, im in enumerate(fr): s.alpha_composite(Image.fromarray(im).crop(box), ((i % cols) * w, (i // cols) * h))
    s.resize((s.width * k, s.height * k), 0).save(path)


if __name__ == '__main__':
    rig, table = anims.CHARS[sys.argv[2]]; r = rig(); fr = []
    for a in sys.argv[3:]: fr += [f[1] for f in bake(r, table[a])]
    sheet(fr, sys.argv[1], k=int(1 if len(fr) > 12 else 2)); print(len(fr))
