import { type Pal, type V } from './raster.ts';
import { add, at } from './rig.ts';
import { ALL, BR, DIM, Z3, arm, balls, belt, coat, legs, loop, mix, skin, side, skull, trunk, tufts, type Model } from './model.ts';

// ---------------------------------------------------------------- Newton: tall and lean, a long face, silver waves parted in the middle, an open shirt under a scholar's gown
const NP: Pal = [Z3, [[22, 28, 66], [40, 54, 112], [82, 106, 176]], [[188, 126, 108], [238, 190, 162], [255, 224, 204]], [[92, 96, 124], [164, 170, 192], [232, 236, 246]], [[44, 34, 46], [74, 58, 72], [116, 96, 108]], BR, [[170, 168, 186], [230, 228, 234], [255, 255, 255]], [[36, 24, 30], [62, 44, 48], [106, 80, 76]], [[96, 172, 214], [178, 232, 250], [255, 255, 255]], [[92, 40, 34], [148, 74, 52], [204, 124, 84]]];
export const newton: Model = {
  size: 1.087, hk: 1.12, dim: { ...DIM, thigh: 22, shin: 22, spine: 21.5, neck: 19.6, shw: 8.2, hipw: 4 }, ...skin(NP, 'ckshcmclmk', { 1: [[52, 26, 38], [96, 48, 62], [156, 92, 104]], 3: [[70, 44, 32], [122, 80, 54], [186, 136, 92]], 9: [[24, 60, 70], [36, 104, 110], [80, 164, 160]] }), tcol: 'w', weapon: true,
  face: { w: 6.9, h: 9.1, iris: [78, 142, 214], eye: 'stern', y: 3, age: 1 },
  rings: [coat({ r1: 6.6, r2: 7.6, ang: [50, 78, 106, 134, 164, 196, 226, 254, 282, 310], seg: 6, len: 6.9, flare: .3, m: 1, trim: 1 })],
  strands: [[[-3, 7.6, 4], [190, 17, .08], 6, 4.2, 3.6, 1.6, .13, 3], [[-5.6, 5.4, 3], [206, 13, .05], 7, 4.3, 3.8, 1.4, .11, 3], [[-6.6, 2.6, 0], [220, 10, 0], 7, 4.3, 3.8, 1.4, .1, 3], [[-6, -1.4, 3], [236, 7, .03], 6, 4, 3.4, 1.2, .13, 3], [[-2.6, 1.6, 6.8], [262, 5, .05], 5, 3.8, 2.6, 1, .2, 3], [[6, 5, -3.6], [-72, -6, 0], 5, 3.8, 2.4, 1, .2, 3]],
  blade: (J) => [add(J.nh, J.wd, 6), add(J.nh, J.wd, 46)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [5.4, 4.2, 3.2], up: 4, low: 6, shoe: 7, foot: [2.9, 2.4] }); for (const e of ['f', 'n'] as const) c.ell(add(J[`${e}t`], [-1.6, 1.8, .6]), 1.6, 1.3, 2.2, 5);
    trunk(c, J, [6, 5.6, 6.2, 6.8], 4, 6); belt(c, J, 5, 4.4, 4.9, 9); c.ell(at(hip, up, 5, hf, 6.6), 1.8, 2, 1.4, 5);
    // the gown hangs open: a broad lapel on either side of the shirt
    for (const g of [1, -1]) { const a = at(ch, cu, 7, f, 2, s, 5 * g), m = at(mid, cu, 0, f, 3.4, s, 5.6 * g), b = at(hip, up, 3, hf, 3.4, hs, 5.6 * g); c.cap(a, m, 3.6, 3.7, 1); c.cap(m, b, 3.7, 3.6, 1); c.cap(at(a, f, 2.6, s, -1.6 * g), at(m, f, 2.4, s, -1.8 * g), 1.9, 2.1, 9); }
    arm(c, J.fs, J.fe, J.fh, [4.8, 4.9, 3.1], 1, 6, [[0, .44, 5.4, 1], [.4, .48, 5.6, 9], [.72, .8, 3.7, 6]]); S.drawRing(c, 0);
    // open collar with two loose points, throat showing
    c.cap(at(ch, cu, 7, f, 4), at(ch, cu, 1.6, f, 6.8), 2.2, 1, 2); for (const g of [1, -1]) c.cap(at(ch, cu, 8.4, f, 2.6, s, 2.8 * g), at(ch, cu, 2, f, 7, s, 2.6 * g), 1.9, 1.3, 6);
    const [q, a] = skull(c, J, newton, { jaw: [2.4, -6.4, 3.9, 3.9], neck: 3 });
    // the parting: two waves rising from the middle of the brow, a full mass at each jaw
    c.ell(q(-3, 2.6, -1), 7.6, 8.2, 7.6, 3, a); tufts(c, q, 3, [[1.6, 7.6, 3, -7, 11.4, 5, 3.4], [2, 8, 1, -9.4, 9.4, 1, 3.4], [2.2, 7.6, 4.6, -2.6, 1.6, 8.4, 2.6], [2.8, 8, 0, 8.8, 4.6, -1, 2.4], [2.6, 7.6, 3, 7.4, 3, 4.4, 1.5]]); S.drawHair(c);
    arm(c, J.ns, J.ne, J.nh, [5, 5.1, 3.2], 1, 6, [[0, .44, 5.7, 1], [.4, .48, 5.9, 9], [.72, .8, 3.9, 6]], 3.4);
    const h = J.nh, d = J.wd, n: V = [-d[1], d[0], 0]; c.cap(add(h, d, -5), add(h, d, 3), 1.6, 1.6, 7); c.ell(add(h, d, -6), 2, 2, 2, 5); c.cap(at(h, d, 4, n, -5), at(h, d, 4, n, 5), 1.6, 1.6, 5); c.cap(add(h, d, 5), add(h, d, 38), 2.2, 1.7, 8); c.cap(add(h, d, 38), add(h, d, 46), 1.7, .5, 8);
  },
};

// ---------------------------------------------------------------- Anning: small and sturdy, straw bonnet tied under the chin, plaid shawl, apron, a basket of finds
const AP: Pal = [Z3, [[58, 66, 60], [94, 108, 90], [146, 162, 130]], [[204, 128, 104], [250, 196, 162], [255, 230, 206]], [[112, 44, 26], [178, 80, 38], [232, 136, 70]], [[86, 50, 42], [138, 88, 62], [190, 138, 98]], BR, [[186, 174, 158], [238, 228, 208], [255, 253, 242]], [[48, 34, 36], [82, 60, 56], [128, 98, 86]], [[18, 74, 58], [34, 122, 88], [96, 182, 132]], [[42, 42, 42], [68, 74, 66], [100, 108, 92]], [[142, 98, 48], [212, 166, 92], [252, 220, 152]], [[122, 28, 42], [188, 50, 58], [240, 112, 104]], [[84, 90, 112], [146, 154, 176], [224, 230, 240]]];
const APR = [-52, -30, -8, 14, 36, 58, 86, 118, 150, 182, 214, 246, 278].map((a) => (a + 360) % 360);
export const anning: Model = {
  size: 0.963, hk: 1.12, dim: { thigh: 20.5, shin: 20.5, spine: 20, neck: 17.4, arm: 14, fore: 14, shw: 8.4, hipw: 4.6, blade: 52, grip: true }, ...skin(AP, 'ccshlmclccfkm', { 1: [[70, 58, 78], [112, 94, 122], [164, 146, 176]], 8: [[96, 34, 52], [156, 56, 74], [214, 108, 110]], 11: [[28, 60, 108], [48, 102, 164], [118, 172, 222]], 3: [[44, 34, 48], [76, 60, 78], [124, 102, 116]] }), tcol: 'o', weapon: true,
  face: { w: 7.3, h: 7.9, iris: [60, 158, 104], eye: 'big', age: 0, blush: true },
  rings: [coat({ r1: 7, r2: 8, ang: APR, seg: 6, len: 6.4, flare: .46, closed: true, trim: 9, front: [59, 6] }), { on: 'ch', r1: 6, r2: 10, drop: -7.4, ang: [44, 80, 118, 158, 202, 242, 280, 316], seg: 3, len: 5, flare: .66, m: 8, back: 9, trim: 11, w: 1.1 }],
  strands: [[[-3.6, 1, 7], [-98, 6, .04], 4, 3, 2, 1.2, .24, 3], [[-5.2, 0, 6.4], [-108, 6, .06], 4, 3, 2.4, 1.4, .22, 3], [[-6, -5, 1], [236, 10, 0], 3, 3.6, 3, 1.6, .2, 3], [[1.6, -10, 6.4], [-112, 4, .08], 3, 3, 1.2, 1.3, .2, 11], [[3.6, -10, 6], [-70, -4, .08], 3, 3, 1.2, 1.3, .2, 11]],
  blade: (J, p) => [add(J.nh, J.wd, 20 + p[39]), add(J.nh, J.wd, 58 + p[39])],
  draw(c, J, p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [5.8, 4.6, 3.9], up: 6, low: 6, boot: [.35, 7], shoe: 7, foot: [3.4, 2.8] });
    trunk(c, J, [6.6, 6, 6.6, 7.4], 1, 6); belt(c, J, 5, 4.8, 5, 4); for (const g of [1, -1]) c.cap(at(hip, up, 6, hf, 4, hs, 3.2 * g), at(ch, cu, 3, f, 5, s, 4.4 * g), 1.5, 1.6, 6);
    arm(c, J.fs, J.fe, J.fh, [4.5, 4, 3], 6, 6, [[0, .2, 4.5, 6]], 3.2); S.drawRing(c, 0);
    // basket on the far hip with an ammonite in it
    const b = at(hip, up, -2, hs, 8.6, hf, -4.6); c.cap(at(b, up, -3), at(b, up, 2), 4.6, 5.4, 10, .8); c.cap(at(b, up, 3, hf, -4.4), at(b, up, 3, hf, 4.4), 1.4, 1.4, 4); c.ell(at(b, up, 5.4, hf, .6), 3.6, 3.4, 2.6, 12); c.ell(at(b, up, 5.6, hf, .8, hs, 2), 1.8, 1.7, 1.4, 6);
    S.drawRing(c, 1); c.ell(at(ch, cu, 5.6, f, 7.4), 2.4, 2.2, 2, 5);
    const [q, a] = skull(c, J, anning, { jaw: [1.6, -4.4, 5.2, 4], neck: 3 }); c.ell(q(-3.4, 1.8, -1), 7.6, 7.4, 7.6, 3, a); tufts(c, q, 3, [[-1, 7.4, 4, 6.4, 5, 5, 2], [-1.4, 7, 5, 2.6, 4.2, 7.4, 1.8], [-2, 6.4, 5.4, -3.4, -5.4, 7.8, 2.2]]);
    // the bonnet: a deep crown behind, and the wide straw brim that frames the face like a halo, lined with linen, a red band where they meet
    c.ell(q(-9.4, 5.2, -7), 7, 8.4, 6, 10, a + .2); c.ell(q(-2.6, 4.4, -5.6), 9.8, 12.2, 3, 10, a - .1); c.ell(q(-1.8, 4, -4.6), 8.4, 10.6, 2.8, 6, a - .1); c.cap(q(-10.4, 12, -4), q(-11.6, -2.6, -4), 1.5, 1.5, 11); c.ell(q(-9.6, 11.4, -2), 2.6, 2.2, 2, 11);
    c.cap(q(-1.6, -5, 8), q(2.4, -9.4, 6), 1.2, 1.1, 11); c.ell(q(.6, -10, 7), 2.6, 1.7, 1.8, 11, .5); c.ell(q(4.6, -10, 6.4), 2.6, 1.7, 1.8, 11, -.5); S.drawHair(c);
    const h = J.nh, d = J.wd, pl = p[39], hh = add(h, d, 44 + pl), n: V = [-d[1], d[0], 0]; c.cap(add(h, d, pl - 16), hh, 1.6, 1.8, 4); c.cap(add(hh, d, -5), add(hh, d, -7), 2.6, 2.6, 5); c.cap(add(hh, n, 9), add(hh, n, -5), 6.2, 6, 12); c.cap(add(hh, n, 9.6), add(hh, n, 10.4), 6.7, 6.5, 7); c.cap(add(hh, n, -5), at(hh, n, -17, d, -2), 4.6, .8, 12);
    arm(c, J.ns, J.ne, J.nh, [4.8, 4.2, 3.1], 6, 6, [[0, .2, 4.7, 6]], 3.4);
  },
};

// ---------------------------------------------------------------- Faraday: slim, dark waves on both sides of a middle parting, black tail coat and neckcloth, copper coils on the forearms
const FP: Pal = [Z3, [[24, 22, 36], [48, 46, 66], [92, 90, 118]], [[202, 134, 110], [248, 200, 170], [255, 232, 212]], [[48, 28, 28], [88, 54, 44], [142, 94, 70]], [[108, 90, 74], [164, 142, 114], [212, 194, 162]], [[130, 58, 34], [206, 108, 62], [255, 188, 134]], [[176, 172, 188], [236, 234, 238], [255, 255, 255]], [[32, 24, 32], [56, 42, 50], [100, 82, 86]], [[22, 104, 136], [50, 180, 202], [178, 248, 246]], [[140, 66, 22], [216, 124, 38], [255, 196, 98]], [[136, 28, 36], [214, 56, 52], [255, 138, 112]], [[104, 114, 142], [172, 184, 206], [240, 246, 255]]];
export const faraday: Model = {
  size: 1.025, hk: 1.12, dim: { ...DIM, spine: 20.6, neck: 18.8, shw: 8.4, hipw: 4 }, ...skin(FP, 'ccshcmckgkmm', { 1: [[34, 54, 66], [58, 92, 106], [112, 156, 166]], 9: [[120, 30, 50], [186, 56, 76], [240, 126, 130]], 3: [[120, 88, 50], [186, 146, 86], [240, 208, 140]], 4: [[62, 58, 74], [98, 94, 114], [150, 146, 168]] }), tcol: 'w', weapon: true,
  face: { w: 7.2, h: 8.6, iris: [96, 66, 44], eye: 'round', age: 0 },
  rings: [coat({ r1: 6.2, r2: 7, ang: [118, 142, 166, 194, 218, 242], seg: 6, len: 6.6, flare: .3, m: 1, trim: 1, legs: true })],
  strands: [[[-3, 8, 3], [160, 20, .04], 4, 3.8, 3, 1.4, .26, 3], [[-5.8, 5.4, 4], [186, 17, .05], 4, 3.9, 3.2, 1.4, .23, 3], [[-6.8, 2, 2], [206, 14, 0], 4, 3.7, 3.2, 1.3, .23, 3], [[-6, -1.6, 3], [222, 10, 0], 3, 3.4, 2.8, 1.2, .26, 3], [[3.4, 7.4, 4], [-24, -26, .04], 3, 2.8, 1.7, .8, .36, 3]],
  blade: (J) => [add(J.nh, J.wd, 4), add(J.nh, J.wd, 29)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [5.6, 4.3, 3.3], up: 4, low: 4, shoe: 7, foot: [2.9, 2.2] });
    trunk(c, J, [6, 5.6, 6.4, 7.4], 4, 9); belt(c, J, 5.4, 4.4, 4.7, 7); for (let i = 0; i < 3; i++) c.ell(at(mid, cu, i * 3.6 - 6, f, 6.6), 1, 1, .9, 5);
    // cut-away coat over an orange waistcoat, white shirt, black neckcloth
    for (const g of [1, -1]) { const m = at(mid, cu, -1, f, 2.6, s, 5.4 * g); c.cap(at(ch, cu, 6, f, 2.2, s, 5.6 * g), m, 3.7, 3.3, 1); c.cap(at(ch, cu, 7, f, 4, s, 4 * g), at(ch, cu, -2.6, f, 5.6, s, 3.4 * g), 1.8, 1.5, 7); c.cap(m, at(hip, up, 7, hf, 0, hs, 5.6 * g), 3.2, 3, 1); }
    c.cap(at(ch, cu, 7, f, 5), at(ch, cu, 0, f, 6.8), 2.4, 1.1, 6);
    const coil = (e: V, h: V, w: number) => { for (let i = 0; i < 6; i++) c.cap(mix(e, h, .18 + i * .1), mix(e, h, .22 + i * .1), w - i * .12, w - i * .12, i % 2 ? 7 : 5); };
    arm(c, J.fs, J.fe, J.fh, [4.5, 3.9, 3], 1, 1, [[.76, .82, 3.6, 6]]); coil(J.fe, J.fh, 4.7); S.drawRing(c, 0);
    c.cap(at(ch, cu, 8.8, s, -2.6), at(ch, cu, 8.8, f, 2.4, s, 2.6), 4.1, 4.1, 6); c.cap(at(ch, cu, 8.4, s, -2.6), at(ch, cu, 8.2, f, 3, s, 2.6), 3.9, 4, 7, .98); c.ell(at(ch, cu, 7, f, 6.6, s, 1.6), 2.4, 1.6, 1.4, 7, .4); c.ell(at(ch, cu, 7, f, 6.8, s, -1.6), 2.2, 1.5, 1.4, 7, -.4); const [q, a] = skull(c, J, faraday, { jaw: [2, -5, 4.6, 3.8], ear: [-2.2, -.6, 2], neck: 3 });
       
    // waves that swing out over the ears, a clear parting between them, and side whiskers
    c.ell(q(-3, 3.2, -1), 7.4, 7.4, 7.6, 3, a); tufts(c, q, 3, [[1.4, 7.4, 2, -4.4, 14.4, 1, 3.4], [2, 8, 0, 2.4, 13.6, -1, 3], [3, 7.6, 1, 9.4, 11, -1, 2.7], [3.4, 7, 3, 10, 5.6, 2, 2.2], [-2, 7, 4.6, -10.6, 11.6, 4, 3.2], [-3, 3, 6.4, -7.4, -1.6, 7.4, 2.4], [-1.8, 1, 7, -.4, -5, 6.8, 1.5]]); S.drawHair(c);
    arm(c, J.ns, J.ne, J.nh, [4.7, 4, 3.1], 1, 1, [[.76, .82, 3.8, 6]], 3.4); coil(J.ne, J.nh, 4.9);
    const h = J.nh, d = J.wd, n = side(d), U = (t: number): V => at(h, d, 13 - Math.sin(t) * 7, n, Math.cos(t) * 6.2); c.cap(add(h, d, -5), add(h, d, 4), 1.8, 1.8, 7); for (let i = 0; i < 6; i++) c.cap(U(i * Math.PI / 6), U((i + 1) * Math.PI / 6), 2.7, 2.7, 10); for (const g of [1, -1]) { c.cap(at(h, d, 13, n, 6.2 * g), at(h, d, 22, n, 6 * g), 2.7, 2.7, 10); c.cap(at(h, d, 23, n, 6 * g), at(h, d, 28, n, 6 * g), 2.7, 2.6, 11); } c.ell(add(h, d, 5), 2.2, 2.2, 2.6, 5);
  },
};

// ---------------------------------------------------------------- Mozi: wiry and sunburnt, short black hemp jacket, bare arms and shins, straw sandals, a bamboo hat on the back and the box that turns into anything
const MP: Pal = [Z3, [[26, 26, 40], [50, 50, 68], [92, 92, 114]], [[134, 78, 52], [192, 126, 86], [234, 178, 132]], [[22, 20, 30], [46, 42, 56], [98, 92, 112]], [[92, 76, 62], [146, 126, 98], [202, 184, 148]], [[128, 84, 30], [204, 148, 58], [255, 224, 138]], [[142, 126, 104], [204, 190, 160], [244, 236, 212]], [[46, 32, 36], [80, 56, 52], [128, 96, 78]], [[136, 46, 26], [202, 84, 38], [250, 152, 86]], [[104, 36, 26], [160, 62, 36], [208, 104, 62]], [[118, 70, 40], [186, 122, 66], [244, 192, 120]], [[72, 42, 36], [118, 74, 50], [170, 118, 78]], [[150, 112, 52], [214, 176, 92], [250, 226, 150]]];
export const mozi: Model = {
  size: 1.014, hk: 1.12, dim: { ...DIM, spine: 20.5, neck: 18, shw: 8.4, hipw: 4.2, blade: 48, grip: true }, ...skin(MP, 'ccshcmclccwwf', { 1: [[84, 62, 50], [142, 112, 84], [204, 174, 132]], 8: [[30, 84, 84], [48, 138, 130], [124, 206, 186]], 9: [[24, 58, 64], [38, 94, 98], [72, 140, 138]], 3: [[70, 66, 84], [120, 116, 140], [188, 186, 206]] }), tcol: 'o', weapon: true,
  face: { w: 6.9, h: 8.6, iris: [60, 40, 30], eye: 'deep', y: 3, thick: true, age: 1, mouth: 'beard' },
  rings: [coat({ r1: 6.8, r2: 7.4, ang: ALL, seg: 3, len: 5.6, flare: .46, closed: true, trim: 4, m: 1, back: 9 })],
  strands: [[[4.6, -7.4, 2.6], [-86, 4, 0], 3, 2.8, 2, .8, .26, 3], [[4.4, -4, 6], [-108, 10, .06], 2, 2.4, 1, .5, .36, 3], [[6.4, -4, 3], [-62, -10, 0], 2, 2.2, 1, .5, .36, 3], [[-4.4, 11.4, 0], [150, 22, 0], 6, 3.8, 3, 1.6, .13, 3], [[-4.6, 11, 1.4], [178, 16, .03], 5, 3.6, 2.6, 1.3, .13, 3], [[-6.8, 5, 4], [196, 12, .03], 6, 4, 1.3, 1, .08, 8], [[-6.8, 4.4, 2], [212, 8, 0], 6, 3.8, 1.3, 1, .08, 8]],
  blade: (J, p) => [add(J.nh, J.wd, 16 + p[39] * .5), add(J.nh, J.wd, 52 + p[39])],
  draw(c, J, p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [5.8, 4.5, 3], up: 4, low: 2, shoe: 2, foot: [2.6, 2.2] });
    for (const e of ['f', 'n'] as const) { const k = J[`${e}k`], n = J[`${e}a`]; c.cap(J[`${e}k`], mix(k, n, .12), 5, 4.9, 4); for (const t of [.5, .66, .82]) c.cap(mix(k, n, t), mix(k, n, t + .1), 4 - t * .7, 3.9 - t * .7, 6); const g = J[`${e}q`], t = J[`${e}t`]; c.cap(add(g, up, -1.4), add(t, up, -1.4), 2.5, 2.1, 12); c.cap(mix(g, t, .55), mix(g, t, .7), 3, 2.8, 12); }
    trunk(c, J, [6.4, 6, 6.6, 7.8], 4, 1); belt(c, J, 5.6, 4.6, 5.1, 8); c.cap(at(hip, up, 5, hf, 6, hs, 3), at(hip, up, -8, hf, 9, hs, 4), 1.5, 2, 8); c.cap(at(hip, up, 5, hf, 6, hs, 2), at(hip, up, -5, hf, 8.6, hs, 1), 1.4, 1.8, 9);
    // crossed collar over a bony chest
    c.cap(at(ch, cu, 6.4, f, 4.4), at(ch, cu, 1, f, 6.4), 2.4, 1.2, 2); c.cap(at(ch, cu, 8, f, 2, s, -5), at(mid, cu, -1, f, 6, s, 3.2), 1.7, 2, 6); c.cap(at(ch, cu, 8, f, 3.2, s, 5.2), at(mid, cu, -2, f, 6.4, s, -2), 1.9, 2.1, 6);
    // the bamboo hat, slung between the shoulders
    const b: V = [-cu[1], cu[0], 0], o = at(ch, cu, 1.6, b, 7.4); c.ell(o, 2.2, 14, 14, 12, Math.atan2(cu[1], cu[0]) - Math.PI / 2 + .12); c.cap(add(o, b, .4), add(o, b, 5.8), 8.6, 1, 12); c.cap(add(o, b, 2), add(o, b, 2.6), 6.9, 6.5, 10); c.cap(add(o, b, 5.4), add(o, b, 6.4), 1.6, 1.2, 7); c.cap(at(ch, cu, 7, f, 5, s, 3), at(ch, cu, 5, f, -3, s, 7.4), .8, .8, 7);
    arm(c, J.fs, J.fe, J.fh, [4.5, 3.5, 2.8], 1, 2, [[.52, .8, 3.3, 6]], 3.2); c.cap(mix(J.fs, J.fe, .72), mix(J.fs, J.fe, .84), 4.7, 4.7, 4); S.drawRing(c, 0);
    const [q, a] = skull(c, J, mozi, { jaw: [2.6, -5.6, 3.7, 3.4], ear: [-2, -.8, 2.2], neck: 2.9 }); c.cap(q(1.4, -1.6, 6), q(3, -2, 6.4), 1.4, 1, 2);
    // tight topknot in a strip of cloth
    c.ell(q(-2.6, 3.8, -.8), 7.6, 6.6, 7.6, 3, a + .1); c.cap(q(-3, 8, 0), q(-4.2, 11, 0), 3.4, 2.8, 3); c.cap(q(-3.9, 10, 0), q(-4.2, 11.2, 0), 3.5, 3.4, 8); c.ell(q(-1.2, 4.4, -.4), 8.6, 1.5, 8.6, 8, a + .2); tufts(c, q, 3, [[3, 6.4, 3, 8.6, 9.6, 2, 1.8], [1.6, 7.4, 4, 4.4, 11.6, 4, 1.8], [-3.6, 2, 6.6, -6.6, -2.6, 7.4, 1.9], [-1.6, 1.4, 7, -1.4, -3.4, 7, 1.2]]); c.cap(q(3, -4, 6), q(6.4, -4, 4.4), 1.1, .9, 3); S.drawHair(c);
    const h = J.nh, d = J.wd, pl = p[39], O = add(h, d, 28); c.cap(add(h, d, -4), add(h, d, 8), 1.8, 1.8, 7); c.box(O, d, 21, 8, 6.6, 10); for (const t of [-18, -1, 16]) c.box(add(O, d, t), d, 1.9, 8.7, 7.2, t === -1 ? 11 : 5);
    c.ell(at(O, d, 7.6, [0, 0, 1], 5.4), 4.6, 4.6, 3.4, 5); c.ell(at(O, d, 7.6, [0, 0, 1], 7), 2, 2, 2.6, 11); if (pl > 1) { c.box(add(h, d, 48 + pl * .5), d, pl * .5, 4, 3.6, 11); c.cap(add(h, d, 46 + pl), add(h, d, 50 + pl), 7, 7.6, 5); }
    arm(c, J.ns, J.ne, J.nh, [4.7, 3.7, 2.9], 1, 2, [[.52, .8, 3.4, 6]], 3.4); c.cap(mix(J.ns, J.ne, .72), mix(J.ns, J.ne, .84), 4.9, 4.9, 4);
  },
};
void loop;
