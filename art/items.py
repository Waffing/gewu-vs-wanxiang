"""The things that can be packed on an endless run, 28 pixels square, inked all round."""
import numpy as np
from PIL import Image, ImageDraw
from fx import INK

N = 28


def ink(im):
    a = np.array(im); m = a[..., 3] > 0; o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]
    a[o & ~m] = INK; return Image.fromarray(a)


def new(): im = Image.new('RGBA', (N, N)); return im, ImageDraw.Draw(im)


def c(h): return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def tea():
    im, d = new(); d.arc((17, 11, 25, 20), -90, 90, fill=c('b8743c'), width=2); d.polygon([(2, 13), (8, 17), (8, 20), (3, 16)], fill=c('d8924c')); d.rounded_rectangle((6, 10, 20, 24), 5, fill=c('c8793a')); d.rounded_rectangle((6, 10, 17, 22), 5, fill=c('e6a458')); d.rectangle((8, 12, 10, 17), fill=c('ffdc9c')); d.rectangle((7, 8, 19, 10), fill=c('a85a2c')); d.rectangle((12, 5, 14, 7), fill=c('ffdc9c')); d.rectangle((6, 19, 20, 20), fill=c('a85a2c'))
    im = ink(im); d = ImageDraw.Draw(im)
    for x, y in ((8, 4), (9, 3), (8, 2), (9, 1), (18, 4), (17, 3), (18, 2), (17, 1)): d.point((x, y), fill=c('ffffff')); d.point((x + 1, y), fill=c('d6ecf6'))
    return im


def book():
    im, d = new(); d.rectangle((5, 3, 22, 24), fill=c('7a2f34')); d.rectangle((5, 3, 21, 22), fill=c('b8444a')); d.rectangle((7, 21, 22, 23), fill=c('f6e8c4')); d.line((8, 22, 22, 22), fill=c('c8b48a')); d.rectangle((5, 3, 7, 24), fill=c('8c343a')); d.rectangle((10, 6, 19, 13), fill=c('f6e8c4')); d.line((12, 8, 17, 8), fill=c('8a6a4a')); d.line((12, 10, 16, 10), fill=c('8a6a4a')); d.rectangle((16, 16, 18, 26), fill=c('f0c040')); d.point((17, 26), fill=(0, 0, 0, 0)); d.line((9, 4, 20, 4), fill=c('dc6a64')); return ink(im)


def lens():
    im, d = new(); d.line((16, 16, 24, 24), fill=c('8a4a24'), width=4); d.line((17, 16, 24, 23), fill=c('c87a3c'), width=2); d.ellipse((2, 2, 19, 19), fill=c('b8801c')); d.ellipse((2, 2, 18, 18), fill=c('f0c040')); d.ellipse((4, 4, 17, 17), fill=c('5aa8e0')); d.ellipse((5, 5, 16, 16), fill=c('a4dcf8')); d.polygon([(7, 11), (11, 7), (13, 7), (7, 13)], fill=c('ffffff')); d.line((13, 13, 14, 11), fill=c('ffffff')); return ink(im)


def coat():
    im, d = new(); d.polygon([(9, 3), (18, 3), (25, 9), (23, 17), (20, 16), (21, 25), (6, 25), (7, 16), (4, 17), (2, 9)], fill=c('3a5a8c')); d.polygon([(9, 3), (13, 3), (13, 24), (7, 24), (8, 12), (4, 15), (3, 9)], fill=c('5480bc')); d.polygon([(9, 2), (18, 2), (16, 9), (13, 12), (11, 9)], fill=c('f0dcb0')); d.polygon([(12, 2), (15, 2), (14, 7), (13, 7)], fill=c('c84848')); d.line((13, 12, 13, 24), fill=c('24385c'))
    for y in (14, 18, 22): d.rectangle((15, y, 16, y + 1), fill=c('f0c040'))
    return ink(im)


def inkpot():
    im, d = new(); d.rounded_rectangle((4, 12, 19, 25), 3, fill=c('28408c')); d.rounded_rectangle((4, 12, 17, 23), 3, fill=c('4468d0')); d.rectangle((6, 14, 7, 19), fill=c('a8c4ff')); d.rectangle((8, 8, 15, 11), fill=c('6c84b4')); d.rectangle((8, 8, 13, 10), fill=c('b4c8ec')); d.polygon([(12, 9), (16, 4), (25, 1), (24, 8), (17, 12)], fill=c('f4f0e4')); d.line((12, 10, 24, 2), fill=c('a89878')); d.line((18, 9, 23, 7), fill=c('c8bca0')); return ink(im)


def dove():
    im, d = new(); d.polygon([(1, 13), (8, 12), (6, 18)], fill=c('c4ccdc')); d.ellipse((5, 9, 20, 21), fill=c('d4dcea')); d.ellipse((5, 9, 19, 19), fill=c('f8fafe')); d.ellipse((15, 5, 23, 13), fill=c('f8fafe')); d.polygon([(23, 8), (27, 10), (23, 11)], fill=c('f0a030')); d.point((20, 8), fill=INK); d.polygon([(7, 12), (15, 11), (10, 2), (4, 3)], fill=c('b4c0d8')); d.polygon([(7, 11), (13, 11), (9, 3), (5, 4)], fill=c('e4eaf6')); d.rectangle((12, 20, 21, 26), fill=c('f6e0a8')); d.line((12, 20, 16, 23), fill=c('b08a4a')); d.line((21, 20, 17, 23), fill=c('b08a4a')); d.rectangle((16, 23, 17, 24), fill=c('c83838')); return ink(im)


def candy():
    im, d = new(); d.rounded_rectangle((3, 11, 24, 25), 2, fill=c('a83a5c')); d.rounded_rectangle((3, 11, 22, 23), 2, fill=c('e0607c')); d.rectangle((12, 11, 14, 25), fill=c('ffe08c'))
    for x, y, q in ((4, 5, '62c8a4'), (10, 3, 'ffcf4c'), (16, 4, '7cb4f4'), (20, 7, 'f48c5c')): d.ellipse((x, y, x + 6, y + 6), fill=c(q)); d.rectangle((x + 1, y + 1, x + 2, y + 2), fill=c('ffffff'))
    d.rectangle((2, 10, 25, 13), fill=c('f08ca0')); d.line((2, 13, 25, 13), fill=c('a83a5c')); d.rectangle((12, 10, 14, 13), fill=c('fff0b4')); return ink(im)


def boots():
    im, d = new()
    for x, y, a, b in ((11, 2, '7a4422', 'a8642f'), (4, 5, '94552a', 'cc823e')):
        d.polygon([(x, y), (x + 8, y), (x + 8, y + 11), (x + 14, y + 14), (x + 14, y + 18), (x, y + 18)], fill=c(a)); d.polygon([(x, y), (x + 6, y), (x + 6, y + 12), (x + 11, y + 15), (x, y + 16)], fill=c(b)); d.rectangle((x, y, x + 8, y + 2), fill=c('f0d08c')); d.rectangle((x, y + 18, x + 14, y + 19), fill=c('4a2a1c')); d.line((x + 5, y + 6, x + 8, y + 6), fill=c('fff0c0')); d.line((x + 5, y + 9, x + 8, y + 9), fill=c('fff0c0'))
    return ink(im)


def candle():
    im, d = new(); d.ellipse((3, 20, 24, 26), fill=c('a87820')); d.ellipse((3, 19, 23, 24), fill=c('f0c040')); d.arc((20, 17, 27, 24), -120, 130, fill=c('d09a2c'), width=2); d.rectangle((9, 13, 17, 21), fill=c('d8ccb0')); d.rectangle((9, 13, 15, 21), fill=c('fff8e4')); d.rectangle((8, 14, 9, 18), fill=c('fff8e4')); d.ellipse((9, 11, 17, 14), fill=c('ffeec0')); d.polygon([(13, 0), (17, 6), (16, 11), (10, 11), (9, 6)], fill=c('f07028')); d.polygon([(13, 3), (15, 7), (14, 11), (11, 11), (11, 7)], fill=c('ffd848')); d.rectangle((12, 8, 13, 11), fill=c('fffce0')); return ink(im)


def flask():
    im, d = new(); d.rectangle((10, 2, 17, 4), fill=c('dea638')); d.rectangle((11, 5, 16, 11), fill=c('cfe4ea')); d.ellipse((4, 9, 23, 26), fill=c('cfe4ea')); d.chord((5, 10, 22, 25), 0, 180, fill=c('2c9c6c')); d.chord((5, 10, 20, 23), 0, 180, fill=c('58d494')); d.rectangle((6, 16, 21, 17), fill=c('b4f8d0')); d.rectangle((8, 12, 9, 15), fill=c('ffffff')); d.point([(12, 20), (15, 21), (10, 22)], fill=c('e0ffee')); d.rectangle((14, 13, 15, 14), fill=c('58d494')); return ink(im)


def watch():
    im, d = new(); d.arc((9, 0, 17, 8), 150, 390, fill=c('d09a2c'), width=2); d.rectangle((11, 5, 15, 7), fill=c('f0c040')); d.ellipse((3, 7, 23, 26), fill=c('a87820')); d.ellipse((3, 7, 22, 25), fill=c('f0c040')); d.ellipse((5, 9, 21, 24), fill=c('fdf6e0'))
    for x, y in ((13, 10), (13, 22), (7, 16), (19, 16)): d.point([(x, y), (x, y + 1)], fill=c('8a6a4a'))
    d.line((13, 16, 13, 12), fill=c('38304c')); d.line((13, 16, 17, 18), fill=c('c83838')); return ink(im)


def build(): return {'it_' + k: f() for k, f in dict(tea=tea, book=book, lens=lens, coat=coat, ink=inkpot, dove=dove, candy=candy, boots=boots, candle=candle, flask=flask, watch=watch).items()}


if __name__ == '__main__':
    import sys
    B = build(); s = Image.new('RGBA', (len(B) * 32, 32), (60, 48, 84, 255))
    for i, im in enumerate(B.values()): s.alpha_composite(im, (i * 32 + 2, 2))
    s.resize((s.width * 5, 160), 0).save(sys.argv[1])
