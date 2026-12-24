import { type Pal, type V } from './raster.ts';
import { add, at, rot2 } from './rig.ts';
import { ALL, BR, DIM, LE, LI, Z3, arm, balls, belt, chain, coat, legs, loop, mix, skin, sheet, side, skull, trunk, tufts, type Model } from './model.ts';

// ---------------------------------------------------------------- Franklin: portly and cheerful, bare crown with long grey hair at the sides, round spectacles, crimson coat with a fur collar, stockings and buckled shoes, a kite and an iron rod
const TP: Pal = [Z3, [[112, 26, 42], [188, 48, 54], [244, 112, 94]], [[206, 128, 106], [250, 196, 164], [255, 232, 212]], [[102, 90, 84], [164, 150, 140], [222, 212, 200]], [[70, 56, 54], [116, 96, 86], [172, 150, 132]], BR, LI, [[36, 26, 34], [64, 46, 52], [110, 86, 84]], [[36, 78, 146], [70, 134, 214], [160, 214, 255]], [[74, 44, 30], [126, 82, 50], [184, 134, 86]], [[92, 98, 122], [152, 162, 188], [226, 234, 248]], [[170, 40, 44], [232, 84, 66], [255, 170, 130]]];
export const franklin: Model = {
  size: 1.025, hk: .94, dim: { ...DIM, thigh: 20.6, shin: 20.6, spine: 21, neck: 17.2, shw: 10, hipw: 5.2 }, ...skin(TP, 'ccshcmclcfmc', { 1: [[30, 70, 82], [48, 120, 128], [118, 194, 184]], 11: [[40, 120, 130], [80, 186, 180], [176, 240, 216]], 3: [[92, 60, 44], [150, 106, 76], [212, 166, 122]], 9: [[64, 62, 78], [106, 104, 124], [164, 164, 184]] }), tcol: 'w', weapon: true,
  face: { w: 8, h: 8.9, iris: [66, 106, 150], eye: 'kind', y: 4, age: 2, glasses: true, blush: true },
  rings: [coat({ r1: 9.4, r2: 9.8, ang: [60, 86, 112, 138, 164, 196, 222, 248, 274, 300], seg: 4, len: 6.8, flare: .3, trim: 1, w: 1.15 })],
  strands: [[[-6, 3, 4], [206, 12, .03], 5, 4, 2.9, 1.3, .16, 3], [[-7, 1.4, 1], [218, 10, 0], 6, 4, 3.2, 1.3, .14, 3], [[-7, -1.4, 3], [232, 8, 0], 5, 3.8, 3, 1.2, .15, 3], [[6.8, 0, -5], [-84, 4, 0], 3, 3.2, 1.9, .9, .24, 3]],
  blade: (J) => [add(J.nh, J.wd, 10), add(J.nh, J.wd, 47)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [6.8, 5, 3.4], up: 4, low: 6, shoe: 7, foot: [3, 2.6] }); for (const e of ['f', 'n'] as const) { c.cap(J[`${e}k`], mix(J[`${e}k`], J[`${e}a`], .12), 5.4, 5.2, 4); c.cap(mix(J[`${e}k`], J[`${e}a`], .12), mix(J[`${e}k`], J[`${e}a`], .17), 5.3, 5.2, 5); c.ell(mix(J[`${e}k`], J[`${e}a`], .36), 4.7, 5.4, 4.6, 6); c.ell(add(J[`${e}t`], [-1.8, 2, .6]), 1.7, 1.4, 2.4, 5); }
    // the belly leads: white waistcoat with a row of buttons and a watch chain
    trunk(c, J, [7.6, 8.4, 9, 8.8], 4, 6, .95); c.ell(at(mid, cu, -4, f, 4), 8.8, 8.8, 8.4, 6); for (let i = 0; i < 5; i++) c.ell(at(mid, cu, i * 3.6 - 9, f, [11, 12.2, 12.4, 11, 9][i]), 1, 1, .9, 5); chain(c, at(mid, cu, -7, f, 11.4, s, 1), at(mid, cu, -6, f, 8, s, 7), 4, 2.4, .7, 5);
    for (const g of [1, -1]) { const m = at(mid, cu, -2, f, 2, s, 8 * g); c.cap(at(ch, cu, 6, f, 2, s, 7 * g), m, 4.4, 4.2, 1); c.cap(m, at(hip, up, 4, hf, .6, hs, 8 * g), 4.2, 4, 1); c.cap(at(ch, cu, 7, f, 3.6, s, 5 * g), at(mid, cu, -1, f, 6.6, s, 6.6 * g), 2.6, 2.4, 9); }
    const u = J.cu, b: V = [-u[1], u[0], 0], o = at(J.ch, u, 1, b, 11, [0, 0, 1], -4), K = (x: number, y: number, z = 0): V => at(o, u, y, b, x, [0, 0, 1], z), top = K(5, 25), l = K(-6, 7, 9), r = K(9, 7, -9), bot = K(-1, -22); sheet(c, [top, l, r, bot, K(1, 7)], [[0, 1, 4], [0, 4, 2], [1, 3, 4], [4, 3, 2]], [11, 6, 6, 11]); c.cap(top, bot, 1, 1, 7); c.cap(l, r, 1, 1, 7);
    arm(c, J.fs, J.fe, J.fh, [5.8, 4.8, 3.4], 1, 1, [[.52, .72, 4.9, 9], [.74, .82, 3.7, 6]], 3.5); S.drawRing(c, 0);
    for (let i = 0; i < 7; i++) { const t = -1.1 + i * .52; c.ell(at(ch, cu, 7.2 - Math.cos(t) * 1.6, f, Math.cos(t) * 6 - 1, s, Math.sin(t) * 8), 3.5, 3.2, 3.4, 9); } c.cap(at(ch, cu, 8.4, s, -2.6), at(ch, cu, 8.4, f, 3, s, 2.6), 4, 4, 6); c.ell(at(ch, cu, 4.6, f, 8.6), 2.4, 3.4, 1.8, 6); const [q, a] = skull(c, J, franklin, { jaw: [2, -4.8, 6, 4.6], nose: [5.8, .8, 7.1, -1.7, 1.1, 1.5], ear: [-2.8, -.6, 2.4], neck: 4.2 });
    // fur round the neck, a tied stock, a second chin resting on it
       c.ell(q(3, -7.6, 1.6), 4.8, 2.6, 4.6, 2, a);
    c.ell(q(-5.4, 1.4, -.4), 5, 5.6, 7.6, 3, a); tufts(c, q, 3, [[-3.4, 4.4, 6, -10.6, 7.4, 5, 2.4], [-3, 2, 6.8, -4.6, -5, 7.4, 2]]); S.drawHair(c);
    const h = J.nh, d = J.wd, n = side(d); c.cap(add(h, d, -8), add(h, d, 9), 2.2, 2.2, 7); c.ell(add(h, d, -9), 2.8, 2.8, 2.8, 5); c.cap(add(h, d, 9), add(h, d, 11.6), 3.6, 3.4, 5); c.cap(add(h, d, 12), add(h, d, 43), 1.9, 1.5, 10); c.ell(add(h, d, 44), 3, 3, 3, 5); c.cap(add(h, d, 45), add(h, d, 51), 1.4, .4, 10);
    const e = at(h, d, 25, n, -1.6), k: V = [e[0] - d[0] * 6 - 1, e[1] - 10, e[2] + 1]; chain(c, e, k, 3, 1, .7, 6); c.ell(k, 2.2, 2.2, 1.4, 5); c.cap(k, [k[0] - .6, k[1] - 6, k[2]], 1, 1, 5); c.cap([k[0] - .6, k[1] - 5, k[2]], [k[0] + 2, k[1] - 5, k[2]], .9, .9, 5);
    arm(c, J.ns, J.ne, J.nh, [6, 5, 3.5], 1, 1, [[.52, .72, 5.1, 9], [.74, .82, 3.9, 6]], 3.7);
  },
};

// ---------------------------------------------------------------- Alhazen: tall and spare, a great wound turban, full black beard, striped gown under a night-blue mantle, a dark box at the hip and a blade of polished mirror
const HP: Pal = [Z3, [[24, 28, 62], [42, 52, 104], [84, 100, 164]], [[138, 82, 56], [188, 124, 84], [230, 176, 130]], [[16, 14, 24], [34, 30, 44], [78, 72, 96]], [[18, 18, 34], [32, 34, 58], [66, 72, 108]], BR, [[166, 156, 152], [232, 224, 208], [255, 252, 238]], LE, [[172, 104, 40], [230, 160, 66], [255, 220, 138]], [[120, 60, 44], [176, 96, 62], [226, 148, 100]], [[96, 112, 146], [170, 190, 220], [255, 255, 255]]];
export const alhazen: Model = {
  size: 1.087, hk: .94, dim: { ...DIM, thigh: 22, shin: 22, spine: 21.4, neck: 18.6, shw: 8.4, hipw: 4 }, ...skin(HP, 'ccshlmclkkm', { 1: [[84, 26, 40], [138, 46, 58], [204, 98, 96]], 6: [[96, 92, 116], [150, 146, 170], [214, 212, 230]], 8: [[70, 130, 160], [126, 200, 220], [220, 252, 255]], 9: [[40, 84, 110], [70, 134, 160], [130, 196, 214]] }), tcol: 'w', weapon: true,
  face: { w: 7.1, h: 8.9, iris: [92, 58, 34], eye: 'almond', y: 4, thick: true, age: 1, mouth: 'beard' },
  rings: [coat({ r1: 6.8, r2: 7.6, ang: ALL, seg: 6, len: 6.9, flare: .28, closed: true, m: 6, back: 9, trim: 9 }), { on: 'ch', r1: 6.4, r2: 10.2, drop: -8.2, ang: [84, 108, 132, 156, 180, 204, 228, 252, 276], seg: 7, len: 7.2, flare: .22, m: 1, back: 4, trim: 8, w: 1.3 }],
  strands: [[[4.6, -8, 2.6], [-90, 0, 0], 4, 3.2, 3.2, 1.2, .24, 3], [[2, -7.8, 4.6], [-88, 0, 0], 4, 3, 3, 1.1, .26, 3], [[-6, 7, 5], [206, 14, .05], 7, 4.6, 2.2, 1.9, .1, 6], [[-6.4, 6.4, 3], [218, 10, .02], 6, 4.6, 2, 1.7, .1, 6]],
  blade: (J) => [add(J.nh, J.wd, 8), add(J.nh, J.wd, 47)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [5.6, 4.4, 3.4], up: 6, low: 6, shoe: 9, foot: [2.9, 2.1] }); for (const e of ['f', 'n'] as const) c.cap(add(J[`${e}t`], [.6, 0, 0]), add(J[`${e}t`], [2.8, 2, 0]), 1.8, .9, 9);
    trunk(c, J, [6.4, 6, 6.6, 7.6], 6, 6); belt(c, J, 5.6, 4.4, 5, 8); belt(c, J, 8, 4.4, 5, 9); c.cap(at(hip, up, 6, hf, 6.2, hs, 2), at(hip, up, -8, hf, 9, hs, 3), 1.6, 2.2, 8); for (const g of [-3.4, 0, 3.4]) c.cap(at(ch, cu, 5, f, 5.2, s, g * 1.2), at(hip, up, 9, hf, 5.6, hs, g), .8, .8, 9);
    c.cap(at(ch, cu, 7.6, f, 3, s, -6), at(mid, cu, 0, f, 3.6, s, -5.4), 2.6, 2.8, 1); c.cap(at(ch, cu, 7.6, f, 3, s, 6), at(mid, cu, 0, f, 3.6, s, 5.4), 2.6, 2.8, 1); c.cap(at(ch, cu, 8, f, 3, s, -6), at(ch, cu, 8, f, 3, s, 6), 2.4, 2.4, 8);
    const sl = (A: V, e: V, h: V) => { arm(c, A, e, h, [4.6, 4.6, 3.2], 6, 6, [], 3.2); const w = mix(e, h, .7), n: V = [w[0] - 2, w[1] - 6, w[2]]; c.cap(mix(e, h, .3), n, 4.4, 4.6, 6); c.cap(w, n, 4.2, 4.6, 6); c.cap(mix(w, n, .1), mix(w, n, 1.02), 3.6, 4.8, 9, .92); };
    sl(J.fs, J.fe, J.fh); S.drawRing(c, 0); S.drawRing(c, 1);
    const [q, a] = skull(c, J, alhazen, { jaw: [2.2, -5.6, 4.2, 3.6], nose: [5.4, 1.6, 7.2, -2, .9, 1.3], ear: [-2.4, -.8, 2], neck: 3 }); c.ell(q(-3.4, 1, -1), 7, 6, 7.2, 3, a);
    c.ell(q(2.8, -6.8, 1), 5.4, 3.8, 5.6, 3, a); tufts(c, q, 3, [[-1.8, -2.4, 6.4, -1.6, -9, 6, 2.2]]); c.cap(q(2, -3.8, 7), q(7, -3.8, 4.8), 1.4, 1.2, 3); c.ell(q(-2.2, 13, -.4), 5.6, 5, 5.6, 6, a + .1); c.ell(q(-1.8, 9.4, -.4), 11.2, 5.2, 10.6, 6, a + .14); for (const [x0, y0, x1, y1, z] of [[8, 7.6, -9, 13, 4], [8.6, 10.4, -8, 15, 2.6], [6, 5.2, -11, 9.4, 5]] as const) c.cap(q(x0, y0, z), q(x1, y1, z + 2), 2.1, 2.5, 6); c.cap(q(7.6, 5.6, 3), q(-1, 5, 9), 2, 2, 1); c.cap(q(-1, 5, 9), q(-9.6, 7, 5), 2, 1.8, 1); c.ell(q(6.4, 6.6, 6.4), 1.7, 2, 1.4, 5, a); c.ell(q(6.6, 6.6, 7.4), .9, 1.2, 1, 10, a); S.drawHair(c);
    const o = at(hip, up, -5, hf, 3, hs, 9.5); c.box(o, up, 6, 6.6, 5, 4); c.cap(at(o, up, 6, hf, -5), at(o, up, 6, hf, 5), 1.1, 1.1, 5); c.ell(at(o, hf, 6.4, hs, 1), 2, 2, 2, 8); chain(c, at(o, up, 6), at(hip, up, 6, hs, 6), 2, 0, 1, 7);
    const h = J.nh, d = J.wd, n = side(d), P = (x: number, y: number) => at(h, d, x, n, y); c.cap(add(h, d, -7), add(h, d, 6), 2, 2, 7); c.ell(add(h, d, -8), 2.6, 2.6, 2.6, 8); loop(c, 10, (t) => at(add(h, d, 9), d, Math.cos(t) * 3.6, n, Math.sin(t) * 5.6), 1.4, 5); c.cap(P(13, 0), P(30, 1.4), 3, 3.1, 10, .5); c.cap(P(30, 1.4), P(47, 5), 3.1, .6, 10, .5); c.cap(P(13, -1.8), P(30, -.6), 1, 1, 4); c.cap(P(30, -.6), P(46, 4.2), 1, .4, 4);
    sl(J.ns, J.ne, J.nh);
  },
};

// ---------------------------------------------------------------- Lovelace: court dress: braids looped over the ears, a gold flower in a high knot, black lace up to the chin with a string of pearls, long white gloves and a bell of green silk; a strip of cards at the waist
const VP: Pal = [Z3, [[38, 84, 44], [78, 150, 66], [170, 222, 122]], [[222, 156, 138], [255, 218, 198], [255, 242, 230]], [[44, 26, 30], [80, 48, 48], [134, 90, 80]], [[22, 20, 34], [44, 40, 62], [94, 88, 120]], BR, [[182, 172, 170], [244, 238, 226], [255, 255, 250]], [[62, 36, 44], [104, 62, 66], [160, 108, 98]], [[196, 118, 40], [244, 178, 76], [255, 234, 156]], [[24, 54, 40], [44, 92, 52], [92, 146, 82]]];
export const lovelace: Model = {
  size: 1.014, hk: .94, dim: { ...DIM, spine: 20.6, neck: 20.4, shw: 7.6, hipw: 3.8, arm: 14.2, fore: 14.2 }, ...skin(VP, 'ckshkmkwkk', { 1: [[84, 40, 116], [138, 78, 174], [206, 156, 232]], 9: [[54, 24, 82], [90, 50, 122], [136, 92, 170]], 3: [[122, 70, 28], [194, 126, 52], [248, 198, 110]] }), tcol: 'w', weapon: true,
  face: { w: 7, h: 8.4, iris: [92, 128, 74], eye: 'lady', y: 5, age: 0, mouth: 'lips', blush: true },
  rings: [coat({ r1: 7.6, r2: 8.4, drop: -6, ang: ALL, seg: 6, len: 6.2, flare: .98, closed: true, trim: 6, w: 1.1 }), coat({ r1: 8.8, r2: 9.6, drop: -4.4, ang: ALL, seg: 3, len: 4.6, flare: 1.12, closed: true, m: 4, back: 4, trim: 8, w: 1.1 }), { on: 'ch', r1: 6, r2: 10, drop: -3.6, ang: [96, 124, 152, 180, 208, 236, 264], seg: 5, len: 6, flare: .34, m: 4, back: 4, trim: 4, w: 1.3 }],
  strands: [[[-6.8, 9.4, 0], [178, 18, 0], 8, 4.4, 3, 1.4, .1, 3], [[-7, 8.4, 1.6], [196, 13, .02], 7, 4.2, 2.6, 1.2, .1, 3], [[-2.4, 1.6, 7], [262, 4, .04], 5, 3.6, 1.7, .9, .2, 3], [[6.4, 4.4, -2.4], [-84, -2, 0], 4, 3.4, 1.5, .8, .24, 3], [[3.4, 7, 4], [-34, -22, .04], 3, 2.6, 1.4, .7, .36, 3], [[-6, 9.4, 2.4], [170, 20, .02], 5, 4, 1.4, 1.2, .1, 8]],
  blade: (J) => [add(J.nh, J.wd, 8), add(J.nh, J.wd, 48)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [5.2, 4.1, 3], up: 6, low: 6, shoe: 9, foot: [2.5, 1.8] });
    // laced bodice narrowing to a point under a yoke of black lace
    trunk(c, J, [5.8, 4.8, 5.4, 6.8], 1, 1, .9); c.cap(at(ch, cu, 5, s, -5.4), at(ch, cu, 5, s, 5.4), 4.1, 4.1, 4); c.ell(at(ch, cu, 3.4, f, 3), 5.4, 3.8, 4, 4); c.cap(at(ch, cu, -.6, f, 5.2, s, -4.6), at(ch, cu, -.6, f, 5.2, s, 4.6), 1.7, 1.7, 8); c.cap(at(mid, cu, 4, f, 5.4), at(hip, up, 1, hf, 7), 1.5, 1.3, 8); for (let i = 0; i < 3; i++) c.cap(at(mid, cu, i * 3 - 4, f, 5.8, s, -2.2), at(mid, cu, i * 3 - 4, f, 5.8, s, 2.2), .7, .7, 4); belt(c, J, 5, 3.6, 4.2, 9);
    const sl = (A: V, e: V, h: V) => { c.cap(A, e, 3.8, 3.4, 4); c.ell(mix(A, e, .3), 5.6, 5, 5.4, 1); c.ell(mix(A, e, .48), 4.8, 2.4, 4.8, 6); arm(c, mix(A, e, .66), e, h, [3.4, 3.2, 2.6], 6, 6, [], 2.9, 6); c.cap(mix(A, e, .68), mix(A, e, .74), 3.9, 3.9, 4); };
    sl(J.fs, J.fe, J.fh); S.rings.forEach((_, i) => S.drawRing(c, i));
     const [q, a] = skull(c, J, lovelace, { jaw: [2.4, -5, 3.9, 3.7], nose: [6, 0, 6.6, -1.4, .7, .8], neck: 2.5 }); c.cap(at(ch, cu, 6), at(ch, cu, 12.6, f, .8), 3.6, 2.9, 4); for (const z of [-2.4, 0, 2.4]) c.ell(at(ch, cu, 13, f, 3.4 - Math.abs(z) * .3, s, z), 1, 1, 1, 6); c.ell(at(ch, cu, 8.6, f, 4.4), 1.4, 1.7, 1.2, 8);  
    // smooth hair from a middle parting, a braid looped over each ear, a coil high at the back
    c.ell(q(-2.6, 2.6, -.8), 7.7, 7.6, 7.7, 3, a); c.cap(q(3.6, 7.2, 4), q(-3, 3.6, 7), 2.4, 2.2, 3); c.cap(q(4.6, 7, .4), q(7, 3.6, -2.6), 1.8, 1.6, 3); loop(c, 9, (t) => q(-3.6 + Math.cos(t) * 2.7, -1.6 + Math.sin(t) * 3.7, 7.4), 1.6, 3); c.ell(q(-6.8, 8.4, 0), 4.6, 4.2, 4.6, 3, a); c.ell(q(-7.4, 11.2, 0), 3.2, 2.4, 3.4, 3, a);
    c.cap(q(5.6, 7.8, 2), q(-4.6, 7.2, 6.4), .8, .8, 5); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; c.ell(add(q(-3.4, 8.4, 6), rot2(Math.cos(t) * 2.2, Math.sin(t) * 2.2, 0, 0)), 1.4, 1.4, 1.2, 8); } c.ell(q(-3.4, 8.4, 7.2), 1.3, 1.3, 1.2, 5); S.drawHair(c);
    let p: V = at(hip, up, -6, hs, 15, hf, -2); const sw = Math.sin(J.nh[0] * .06) * 1.4; for (let i = 0; i < 4; i++) { const e: V = [p[0] - 2.6 - i * .5 + sw, p[1] - 6.2, p[2] + 2.2]; c.cap(p, e, 2.7, 2.7, 6, .35); for (const y of [.3, .7]) c.ell([p[0] + (e[0] - p[0]) * y + (i % 2 ? 1 : -.9), p[1] + (e[1] - p[1]) * y, e[2] + 2], .8, .9, 1, 4); p = [e[0] - .3, e[1] - .6, e[2]]; }
    const h = J.nh, d = J.wd; c.cap(add(h, d, -9), add(h, d, 5), 1.9, 1.9, 7); c.ell(add(h, d, -10), 3, 3, 2.8, 5); c.ell(add(h, d, 7), 4.4, 4.4, 2.4, 5); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283, n = side(d); c.ell(at(add(h, d, 7), d, Math.cos(t) * 4.6, n, Math.sin(t) * 4.6), 1.1, 1.1, 1.4, 8); } c.cap(add(h, d, 10), add(h, d, 36), 1.7, 1.5, 8); c.cap(add(h, d, 26), add(h, d, 29), 2.6, 2.6, 5); c.cap(add(h, d, 36), add(h, d, 49), 2, .4, 6);
    sl(J.ns, J.ne, J.nh);
  },
};

// ---------------------------------------------------------------- Mendeleev: a bear of a man: hair to the shoulders, a beard that covers the chest, blue gown faced with scarlet, element cards at the belt and a glass staff with a flask at its end
const EP: Pal = [Z3, [[20, 54, 92], [34, 94, 142], [92, 164, 206]], [[188, 126, 104], [234, 184, 154], [255, 222, 198]], [[58, 48, 52], [106, 92, 92], [176, 160, 154]], [[36, 30, 44], [62, 54, 72], [108, 100, 122]], BR, LI, LE, [[24, 128, 168], [64, 200, 226], [190, 250, 255]], [[122, 28, 40], [190, 46, 50], [246, 108, 90]], [[128, 166, 184], [196, 226, 234], [255, 255, 255]], [[198, 92, 32], [250, 160, 60], [255, 230, 140]]];
export const mendeleev: Model = {
  size: 1.118, hk: .94, dim: { ...DIM, thigh: 21, shin: 21, spine: 21.4, neck: 17.6, shw: 11, hipw: 5 }, ...skin(EP, 'ccshcmcwgkgg', { 1: [[96, 74, 40], [158, 128, 74], [220, 196, 134]], 9: [[40, 70, 50], [66, 112, 74], [118, 168, 112]], 3: [[128, 126, 132], [194, 192, 194], [246, 244, 240]], 8: [[150, 40, 90], [222, 80, 136], [255, 186, 214]] }), tcol: 'w', weapon: true,
  face: { w: 7.8, h: 9.2, iris: [52, 124, 158], eye: 'heavy', y: 3, thick: true, age: 1, mouth: 'beard' },
  rings: [coat({ r1: 8.4, r2: 9.2, ang: [40, 70, 100, 130, 160, 200, 230, 260, 290, 320], seg: 6, len: 6.6, flare: .3, m: 1, trim: 1, w: 1.1 })],
  strands: [[[5, -7.4, 2.4], [-80, -4, 0], 5, 3.8, 4, 1.6, .17, 3], [[1.6, -7.6, 5.2], [-94, 2, .03], 6, 3.8, 4.2, 1.6, .15, 3], [[-2, -5, 6.4], [-112, 6, .03], 5, 3.6, 3.4, 1.4, .18, 3], [[-3, 8, 4.4], [172, 16, .04], 6, 4.4, 3.6, 1.6, .16, 3], [[-5.4, 6.4, 3], [190, 14, .02], 7, 4.4, 3.9, 1.6, .13, 3], [[-6.8, 3.4, 1], [208, 11, 0], 7, 4.4, 3.9, 1.5, .12, 3], [[-6.8, 0, 2], [222, 9, 0], 6, 4.2, 3.7, 1.4, .13, 3], [[-5.4, -3, 5], [236, 6, .03], 5, 3.8, 3, 1.2, .16, 3]],
  blade: (J) => [add(J.nh, J.wd, 14), add(J.nh, J.wd, 50)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [6.8, 5.2, 4], up: 4, low: 4, shoe: 7, foot: [3.5, 2.8] });
    trunk(c, J, [7.6, 7.4, 8.4, 9.6], 4, 4, .92); belt(c, J, 5, 5, 6.2, 7);
    for (const g of [1, -1]) { const A = at(ch, cu, 6.6, f, 2, s, 7.4 * g), m = at(mid, cu, -1, f, 4, s, 7.4 * g), b = at(hip, up, 3, hf, 4, hs, 7.6 * g); c.cap(A, m, 4.6, 4.6, 1); c.cap(m, b, 4.6, 4.4, 1); c.cap(at(ch, cu, 7.6, f, 4.6, s, 4.6 * g), at(mid, cu, -1, f, 7, s, 5.6 * g), 2.8, 2.8, 9); c.cap(at(mid, cu, -1, f, 7, s, 5.6 * g), at(hip, up, -2, hf, 8, hs, 6 * g), 2.8, 2.6, 9); }
    // wide doctor's sleeves, turned back in scarlet
    const sl = (A: V, e: V, h: V) => { arm(c, A, e, h, [6.4, 6, 3.6], 1, 4, [], 3.9); const w = mix(e, h, .56), n: V = [w[0] - 3, w[1] - 7, w[2]]; c.cap(e, w, 6, 6, 1); c.cap(mix(e, h, .1), n, 5, 5.4, 1); c.cap(w, n, 5.6, 5.4, 1); c.cap(mix(e, h, .52), mix(e, h, .6), 6.3, 6.3, 9); c.cap(mix(w, n, .2), mix(w, n, 1.03), 4.6, 5.7, 9, .94); c.cap(mix(e, h, .74), mix(e, h, .82), 3.9, 3.9, 6); };
    sl(J.fs, J.fe, J.fh); S.drawRing(c, 0);
    const [q, a] = skull(c, J, mendeleev, { nose: [5.6, 1.4, 7.2, -1.9, 1.1, 1.5], neck: 4 });
    // hair swept back from a high brow, one cloud of it; the beard is as wide as the face
    c.ell(q(-3.8, 2.4, -1), 8, 8.6, 8.2, 3, a); tufts(c, q, 3, [[1.4, 8, 2, -5, 16, 1, 3.6], [2.6, 8, 0, 1, 15.6, -1, 3], [3.6, 7.6, 1, 8.4, 13, 0, 2.6], [-2, 7.4, 4, -11.6, 14, 3, 3.6], [6, 4, -4, 10.6, -3, -4, 2.8], [6.4, -2, -4, 10, -9.6, -4, 2.8]]); c.ell(q(2.4, -7, .6), 7.2, 4.4, 6.6, 3, a); tufts(c, q, 3, [[-2.4, -2.6, 6.4, -6, -10, 6.4, 2.8]]); c.cap(q(1, -4, 7.2), q(7.6, -4, 5), 2, 1.8, 3); S.drawHair(c);
    for (let i = 0; i < 3; i++) { const o = at(hip, up, 6, hs, 9.6, hf, i * 3.4 - 4.4); c.cap(o, add(o, [(i - 1) * 1.8, 6.4, .6]), 1.9, 1.9, 6, .35); c.ell(add(o, [(i - 1) * 1.4, 4.6, 1.6]), 1.2, 1.2, .8, [11, 5, 8][i]); }
    const h = J.nh, d = J.wd, n = side(d); c.cap(add(h, d, -16), add(h, d, 32), 1.9, 1.9, 7); for (const k of [-16, 10, 30]) c.cap(add(h, d, k), add(h, d, k + 2.4), 2.8, 2.8, 5); c.cap(add(h, d, 33), add(h, d, 38), 2, 2.4, 10); c.ell(add(h, d, 43.4), 7, 7, 6, 10); c.ell(at(h, d, 42.4, n, -.6), 5.4, 5, 6.2, 8); c.ell(at(h, d, 45.4, n, 2.6), 1.6, 1.6, 6.6, 6); c.cap(add(h, d, 36), add(h, d, 37.4), 3, 3, 5);
    sl(J.ns, J.ne, J.nh);
  },
};
