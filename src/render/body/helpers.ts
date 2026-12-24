import { type Pal, type V } from './raster.ts';
import { at } from './rig.ts';
import { ALL, BR, D, DIM, LE, LI, Z3, arm, balls, belt, coat, legs, loop, skin, skull, trunk, type Model } from './model.ts';
const plain = (p: Pal, mat: string): Pick<Model, 'pal' | 'alt' | 'mat' | 'tcol' | 'weapon' | 'blade'> => ({ ...skin(p, mat), tcol: 'w', weapon: false, blade: (J) => [J.nh, J.nh] });

// ---------------------------------------------------------------- Volta: short grey hair brushed forward, a high white stock, court coat in violet with gold, his pile in the hand
export const volta: Model = {
  ...plain([Z3, [[56, 34, 96], [92, 60, 146], [148, 112, 200]], [[196, 130, 106], [244, 194, 162], [255, 228, 204]], [[92, 86, 92], [150, 144, 148], [214, 208, 206]], [[32, 28, 50], [54, 48, 78], [90, 82, 118]], [[150, 98, 28], [224, 170, 60], [255, 232, 140]], LI, LE, [[230, 180, 40], [255, 226, 92], [255, 250, 200]], [[150, 98, 28], [224, 170, 60], [255, 232, 140]]], 'ckshcmclmm'), size: 1.035, hk: 1.12, dim: { ...DIM, shw: 8.8 },
  face: { w: 7.3, h: 8.6, iris: [76, 60, 52], eye: 'round', age: 1 }, rings: [coat({ ang: [80, 106, 132, 158, 202, 228, 254, 280], seg: 5, len: 6.6, flare: .28, trim: 5 })], strands: [[[2, 8.4, 5], [-30, -26, 0], 2, 2.6, 2.4, 1, .5, 3], [[-1.4, 8, 6], [-54, -10, .1], 2, 2.8, 2.4, 1, .5, 3]],
  draw(c, J, _p, S) {
    const { mid, ch, cu, f, s, hip, up, hf, hs } = J; legs(c, J, { r: [5.8, 4.4, 3.3], up: 6, low: 6, boot: [.2, 7, 5], shoe: 7 }); trunk(c, J, [6.4, 6.2, 7, 8], 6, 6); belt(c, J, 6, 4.8, 5, 8); for (const g of [1, -1]) { c.cap(at(ch, cu, 6, f, 2, s, 6 * g), at(mid, cu, -1, f, 2.4, s, 5.8 * g), 4, 3.8, 1); c.cap(at(mid, cu, -1, f, 2.4, s, 5.8 * g), at(hip, up, 6, hf, 0, hs, 6 * g), 3.8, 3.4, 1); c.cap(at(ch, cu, 6, f, 5.4, s, 4 * g), at(mid, cu, -2, f, 5.6, s, 4.4 * g), 1.2, 1.2, 5); }
    arm(c, J.fs, J.fe, J.fh, [4.8, 4.1, 3.2], 1, 1, [[.6, .74, 4.2, 5], [.76, .82, 3.6, 6]]); S.drawRing(c, 0); c.cap(at(ch, cu, 9, s, -2.6), at(ch, cu, 9, f, 2.6, s, 2.6), 4.4, 4.4, 6); c.ell(at(ch, cu, 5, f, 7), 2.4, 3, 1.8, 6); const [q, a] = skull(c, J, volta, { jaw: [2, -5, 4.6, 3.8], ear: [-2.4, -.6, 2.2] });  
    c.ell(q(-3, 3.4, -.8), 7.5, 7, 7.7, 3, a); c.cap(q(-2, 1.4, 6.8), q(-1, -3.6, 6.4), 1.7, 1, 3); S.drawHair(c); arm(c, J.ns, J.ne, J.nh, [5, 4.3, 3.3], 1, 1, [[.6, .74, 4.4, 5], [.76, .82, 3.8, 6]]); const h = J.fh; for (let i = 0; i < 6; i++) c.cap(at(h, cu, i * 2.6 + 1), at(h, cu, i * 2.6 + 2.2), 4.2, 4.2, i % 2 ? 6 : 5, 1); c.ell(at(h, cu, 18), 2.4, 2.4, 2.4, 8);
  },
};
// ---------------------------------------------------------------- Darwin: great white beard, bare dome under a round felt hat, a dark cloak, a finch on the shoulder
export const darwin: Model = {
  ...plain([Z3, [[48, 44, 46], [80, 74, 72], [128, 120, 112]], [[190, 128, 104], [238, 186, 154], [255, 222, 198]], [[150, 146, 148], [214, 210, 206], [255, 253, 246]], [[70, 58, 48], [110, 92, 74], [160, 138, 112]], BR, LI, LE, [[176, 58, 44], [226, 94, 62], [255, 160, 112]], [[78, 70, 56], [112, 102, 80], [152, 142, 116]]], 'ccshcmclfc'), size: 1.066, hk: 1.12, dim: { ...DIM, neck: 17.8, shw: 9 },
  face: { w: 7.6, h: 8.8, iris: [90, 74, 60], eye: 'old', y: 2, thick: true, age: 2, mouth: 'beard' }, rings: [coat({ ang: ALL, seg: 4, len: 6.6, flare: .3, closed: true, trim: 1 }), { on: 'ch', r1: 6.6, r2: 11, drop: -7.6, ang: [40, 72, 104, 136, 168, 200, 232, 264, 296, 326], seg: 5, len: 6.2, flare: .4, m: 1, back: 9, trim: 1, w: 1.1 }], strands: [[[4.6, -7.4, 2.4], [-88, 0, 0], 5, 3.6, 4.2, 1.6, .14, 3], [[1.2, -7.6, 5], [-98, 2, .04], 5, 3.6, 4.2, 1.6, .14, 3], [[-1.6, -4, 6.4], [-106, 4, .04], 4, 3.4, 3.2, 1.8, .18, 3]],
  draw(c, J, _p, S) {
    const { ch, cu, f, s } = J; legs(c, J, { r: [5.8, 4.6, 3.6], up: 4, low: 4, shoe: 7 }); trunk(c, J, [6.6, 6.6, 7.4, 8.2], 4, 4); arm(c, J.fs, J.fe, J.fh, [4.8, 4, 3.2], 4, 4); S.drawRing(c, 0); const [q, a] = skull(c, J, darwin, { ear: [-2.6, 0, 2.4], neck: 3.4 }); c.ell(q(-5, .4, 0), 4.6, 5, 6.6, 3, a); c.ell(q(2.8, -6.6, 1), 6, 3.8, 6, 3, a); balls(c, q, 3, [[-2.4, -3.4, 6, 2.4, 3.4]]); c.cap(q(1.6, -3.8, 7), q(7, -3.8, 5), 1.7, 1.5, 3); c.ell(q(-.6, 6.2), 11.4, 1.8, 10.8, 1, a + .04); c.ell(q(-1.4, 8.6), 7.8, 5.6, 7.8, 1, a); c.cap(q(-.8, 6.8), q(-.9, 7.8), 8, 8, 4); S.drawHair(c); arm(c, J.ns, J.ne, J.nh, [5, 4.2, 3.3], 4, 4); S.drawRing(c, 1); const b = at(J.fs, cu, 7.5, f, 2); c.ell(b, 3.4, 2.7, 2.6, 8, .3); c.ell([b[0] + 3, b[1] + 2, b[2]], 2, 2, 2, 8); c.cap([b[0] + 4.4, b[1] + 2, b[2]], [b[0] + 6, b[1] + 1.6, b[2]], .9, .4, 4); void s; void D;
  },
};
// ---------------------------------------------------------------- Copernicus: a square black bob, clean face, red doublet under a fur-edged gown, the sun and an orbit in the hand
export const copernicus: Model = {
  ...plain([Z3, [[122, 28, 34], [190, 48, 48], [240, 108, 92]], [[194, 126, 100], [240, 186, 152], [255, 224, 200]], [[26, 20, 24], [50, 38, 42], [100, 82, 82]], [[34, 28, 40], [58, 48, 64], [98, 84, 108]], BR, LI, LE, [[244, 170, 60], [255, 220, 110], [255, 250, 210]], [[70, 44, 34], [116, 78, 56], [172, 126, 92]]], 'ckshcmclmf'), size: 1.014, hk: 1.12, dim: { ...DIM, shw: 9 },
  face: { w: 7.3, h: 8.8, iris: [64, 48, 42], eye: 'heavy', age: 1 }, rings: [coat({ r1: 7.4, r2: 8.4, ang: ALL, seg: 6, len: 6.6, flare: .28, closed: true, m: 4, back: 9, trim: 9 })], strands: [],
  draw(c, J, _p, S) {
    const { mid, ch, cu, f, s, hip, up, hf, hs } = J; legs(c, J, { r: [5.8, 4.6, 3.6], up: 4, low: 4, shoe: 7 }); trunk(c, J, [7, 6.8, 7.6, 8.4], 1, 1); belt(c, J, 6, 4.8, 5.8, 7); for (const g of [1, -1]) { c.cap(at(ch, cu, 7, f, 2, s, 6 * g), at(mid, cu, -1, f, 4, s, 6.2 * g), 4, 3.8, 4); c.cap(at(ch, cu, 8, f, 4, s, 4 * g), at(mid, cu, -2, f, 6.6, s, 4.6 * g), 2.2, 2.2, 9); c.cap(at(mid, cu, -2, f, 6.6, s, 4.6 * g), at(hip, up, 2, hf, 7.4, hs, 5 * g), 2.2, 2.2, 9); }
    arm(c, J.fs, J.fe, J.fh, [5, 4.8, 3.2], 4, 1, [[.36, .46, 5.2, 9]]); S.drawRing(c, 0); const [q, a] = skull(c, J, copernicus, { jaw: [2, -5.2, 4.8, 3.8], }); c.ell(q(-3, 3, -.8), 7.9, 7.6, 8, 3, a); balls(c, q, 3, [[-4, -1, 6, 3.2, 5], [-6.6, -2, 2, 4, 5.4], [6.6, -.6, -4, 2.6, 5]]); c.cap(q(5, 6.4, 4), q(-1, 6.6, 7), 2, 2.2, 3); c.cap(q(6.6, 6, 0), q(5, 6.4, 4), 1.8, 2, 3);
    arm(c, J.ns, J.ne, J.nh, [5.2, 5, 3.3], 4, 1, [[.36, .46, 5.4, 9]]); const o: V = at(J.nh, cu, 9); c.ell(o, 3.6, 3.6, 3.6, 8); loop(c, 14, (t) => [o[0] + Math.cos(t) * 8, o[1] + Math.cos(t) * 2 + Math.sin(t) * 1.4, o[2] + Math.sin(t) * 8], .7, 5);
  },
};
