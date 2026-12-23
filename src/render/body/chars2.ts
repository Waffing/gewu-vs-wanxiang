import { Raster, pack, type Pal, type V } from './raster.ts';
import { add, at, rot2, type Joints } from './rig.ts';
import { BR, D, DIM, LE, LI, SK, Z3, back, coat, helper, mix, mk, type Model } from './model.ts';
const up2 = (u: V): V => [u[1], -u[0], 0];                      // forward in the picture plane, seen from an upward direction
const loop = (c: Raster, n: number, at: (a: number) => V, r: number, m: number) => { for (let i = 0; i < n; i++) c.cap(at(i / n * Math.PI * 2), at((i + 1) / n * Math.PI * 2), r, r, m); };

// ---------------------------------------------------------------- Galileo: dark doublet, ruff, lilac-lined cape and a long telescope
export const galileo = helper([Z3, [[46, 34, 78], [80, 58, 126], [134, 104, 190]], SK, [[82, 38, 30], [142, 72, 44], [208, 124, 72]], [[30, 28, 48], [50, 48, 76], [86, 84, 120]], BR, LI, LE, [[216, 164, 60], [255, 214, 104], [255, 246, 196]], [[122, 84, 176], [172, 130, 224], [220, 190, 252]], [[110, 34, 44], [172, 58, 60], [230, 112, 92]], [[70, 150, 200], [160, 226, 250], [255, 255, 255]]],
  [coat({ ang: [16, 52, 88, 124, 160, 200, 236, 272, 308, 344], seg: 2, len: 6, flare: .5, closed: true, trim: 5 }), { on: 'ch', r1: 6.4, r2: 10, drop: -8.4, ang: [92, 116, 140, 164, 188, 212, 236, 262], seg: 6, len: 6.5, flare: .26, m: 1, back: 9, trim: 5, w: 1.25 }],
  [[[0, 8, 5], [16, -26, 0], 3, 3.4, 3.4, 1, .5, 3], [[-3, 7, 7], [-20, -30, .1], 3, 3, 3.2, 1, .5, 3], [[-3, 9, 1], [128, 14, 0], 3, 4, 4, 1, .4, 3], [[-6, 6, 3], [164, 12, 0], 3, 4.2, 4, 1, .36, 3], [[-7, 1, 3], [196, 10, 0], 4, 4, 3.8, 1, .26, 3], [[-6, -2, 1], [218, 10, 0], 3, 3.8, 3.4, 1, .24, 3], [[3.2, -8, 2.4], [-84, 10, 0], 2, 2.6, 2.7, .8, .5, 3]], [[150, 92, 216], [96, 44, 34]],
  { coat: 1, vest: 4, leg: 4, boot: 7, sleeve: 1, cuff: 6, alt: { 1: [[96, 40, 36], [156, 70, 52], [218, 124, 86]], 3: [[44, 46, 66], [78, 82, 110], [140, 146, 176]], 9: [[176, 120, 40], [228, 178, 76], [255, 228, 150]], 10: [[30, 74, 84], [52, 120, 126], [118, 190, 184]] }, blade: (J) => [add(J.nh, J.wd, 12), add(J.nh, J.wd, 46)],
    prop(c, J) {
      const a = (J.rot - J.ha) * D; c.ell(at(J.ch, J.cu, 8.6, J.f, 1.4), 9, 2.7, 8.6, 6, a * .6 - .06); for (const g of [-1, 0, 1]) c.ell(at(J.ch, J.cu, 8.2, J.f, 7.4, J.s, g * 4.6), 2.5, 2.2, 2.4, 6);
      for (let i = 0; i < 3; i++) c.ell(at(J.mid, J.cu, i * 4.6 - 3, J.f, 7.4), 1.1, 1.1, 1, 5);
      const h = J.nh, d = J.wd; c.cap(add(h, d, -9), add(h, d, 11), 2.6, 2.9, 10); c.cap(add(h, d, -11), add(h, d, -9), 3.1, 3.1, 5); c.cap(add(h, d, 11), add(h, d, 13), 3.6, 3.6, 5); c.cap(add(h, d, 13), add(h, d, 27), 3.4, 3.6, 10); c.cap(add(h, d, 27), add(h, d, 29), 4.3, 4.3, 5); c.cap(add(h, d, 29), add(h, d, 43), 4.1, 4.5, 10); c.cap(add(h, d, 43), add(h, d, 46), 5.2, 5.4, 5); c.cap(add(h, d, 46.6), add(h, d, 47.2), 4.2, 4.2, 11);
    } });

// ---------------------------------------------------------------- Zhang Heng: Han robe with wide sleeves, scholar's cap and a bronze armillary ring
const HP: Pal = [Z3, [[14, 66, 70], [24, 112, 110], [72, 176, 158]], [[190, 122, 92], [240, 188, 148], [255, 222, 188]], [[24, 22, 38], [46, 44, 66], [96, 94, 126]], [[28, 26, 44], [50, 46, 72], [92, 86, 122]], [[112, 72, 26], [190, 134, 48], [250, 208, 112]], [[178, 170, 158], [234, 228, 212], [255, 254, 246]], [[46, 32, 36], [80, 56, 52], [128, 96, 78]], [[150, 36, 36], [214, 64, 52], [255, 134, 102]], [[8, 40, 50], [16, 64, 72], [36, 100, 100]], [[70, 142, 122], [128, 206, 176], [214, 255, 232]]];
export const zhangheng: Model = {
  dim: { ...DIM, spine: 21, shw: 8.8 }, pal: pack(HP), alt: mk(HP, { 1: [[60, 40, 92], [100, 70, 146], [160, 124, 208]], 9: [[34, 22, 58], [56, 38, 88], [88, 66, 124]], 8: [[24, 92, 96], [44, 146, 140], [120, 214, 192]] }), flat: 0, tcol: 'o', weapon: true, face: [[34, 138, 116], [44, 40, 58]],
  rings: [{ on: 'hip', r1: 7.2, r2: 8, drop: -5, ang: [14, 50, 86, 122, 158, 202, 238, 274, 310, 346], seg: 5, len: 6.9, flare: .34, m: 1, back: 9, trim: 8, legs: true, closed: true }],
  strands: [[[1, 8, 5], [-8, -30, 0], 3, 2.8, 2.9, 1, .5, 3], [[-2, 7, 7], [-52, -16, .1], 3, 3.2, 2.8, 1, .45, 3], [[-6, 1, 6], [262, 6, .1], 4, 4, 2.6, .9, .2, 3], [[-7, 0, 1], [240, 8, 0], 3, 3.8, 3, 1, .2, 3], [[-6, 10, 3], [206, 12, .1], 5, 4.4, 1.5, .9, .15, 8], [[-6, 10, -3], [216, 10, -.1], 5, 4.4, 1.5, .9, .15, 8]],
  blade: (J) => [add(J.nh, J.wd, 4), add(J.nh, J.wd, 33)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, hd, f, s, hf, hs } = J;
    for (const k of ['f', 'n'] as const) { const l = J[`${k}l`], q = J[`${k}k`], a = J[`${k}a`]; c.cap(l, q, 6, 4.8, 6); c.cap(q, a, 4.8, 3.8, 6); c.cap(mix(q, a, .7), a, 4.2, 4, 4); c.cap(J[`${k}q`], J[`${k}t`], 3.2, 2.7, 4); c.ell(add(J[`${k}t`], [1.6, 1, 0]), 2.2, 2.2, 2.4, 8); }
    c.cap(hip, at(hip, up, 4), 7, 6.8, 1); c.cap(at(hip, up, 5), mid, 7, 7.5, 1, .85); c.cap(mid, ch, 7.5, 8.5, 1, .85); c.cap(at(hip, up, 6, hs, -5), at(hip, up, 6, hs, 5), 5.4, 5.4, 4); c.cap(at(hip, up, 6, hf, 5.2, hs, -1.5), at(hip, up, 6, hf, 5.2, hs, 1.5), 3, 3, 10);
    c.cap(at(ch, cu, 8, f, 2, s, -5), at(mid, cu, -1, f, 6.6, s, 3.2), 2.2, 2.5, 6); c.cap(at(ch, cu, 8, f, 3.4, s, 5.4), at(mid, cu, -2, f, 7, s, -2), 2.5, 2.7, 8);
    c.cap(at(hip, up, 4, hf, 7, hs, 1), at(hip, up, -12, hf, 9.6, hs, 1.6), 1.2, 1.5, 8); c.ell(at(hip, up, -6, hf, 8.6, hs, 1.4), 2.6, 2.6, 1.6, 10);
    const sleeve = (a: V, e: V, h: V) => { c.cap(a, e, 5.2, 5.2, 1); const w = mix(e, h, .74), dn: V = [w[0] - cu[0] * 4 - f[0] * 2, w[1] - Math.max(3, Math.abs(cu[1]) * 5), w[2]]; c.cap(e, w, 5, 5.6, 1); c.cap(e, dn, 4.6, 6.2, 1); c.cap(mix(e, h, .74), mix(e, h, .78), 6, 6, 5); c.ell(at(dn, cu, -4.6), 4.6, 1.7, 4.6, 5); c.cap(mix(e, h, .78), h, 3, 2.8, 2); c.ell(h, 3.3, 3.3, 3.3, 2); };
    sleeve(J.fs, J.fe, J.fh); S.drawRing(c, 0); c.cap(at(ch, cu, 3), hd, 3.3, 3.3, 2); c.cap(at(ch, cu, 7.8, s, -3), at(ch, cu, 7.8, f, 2.4, s, 3), 4, 4, 6);
    const a = (J.rot - J.ha) * D, q = (x: number, y: number, z = 0) => add(hd, rot2(x, y, z, a)); c.ell(hd, 7.4, 8.7, 7.4, 2, a); c.ell(q(-2.3, 2.7, -.8), 8.5, 8.3, 8.3, 3, a); S.drawHair(c);
    c.cap(q(-1.6, 7.6), q(-1.8, 9.4), 7.8, 7.4, 4); c.ell(q(-1.7, 7.6, -.6), 9.1, 1.9, 8.9, 5, a + .08); for (const z of [-4, 0, 4]) c.cap(q(5, 9.6, z), q(-1.4, 19, z * .8), 1.7, 1.7, 4); c.cap(q(-1.4, 19, -3.4), q(-1.4, 19, 3.4), 2, 2, 5); for (const z of [-3, 0, 3]) c.cap(q(-1.6, 18.6, z), q(-7, 10.4, z), 2.3, 2.5, 4); c.cap(q(-11, 12, 2), q(5, 11.6, 3), .9, .9, 5);
    sleeve(J.ns, J.ne, J.nh); const h = J.nh, d = J.wd, n: V = [-d[1], d[0], 0], o = add(h, d, 18), R = (r: number, k: number, z: number) => (t: number): V => at(o, d, Math.cos(t) * r, n, Math.sin(t) * r * k, [0, 0, 1], Math.sin(t) * z);
    loop(c, 14, R(14.5, 1, 1.4), 2.1, 5); loop(c, 12, R(11, .34, 10), 1.3, 10); c.cap(add(o, d, -13), add(o, d, 13), 1.1, 1.1, 5); c.ell(o, 3.2, 3.2, 3.2, 8); for (let i = 0; i < 4; i++) c.ell(R(14.5, 1, 1.4)(i * Math.PI / 2 + .78), 3.1, 3.1, 3.1, 5); c.cap(add(h, d, -3), add(h, d, 4), 1.9, 1.9, 7);
  },
};

// ---------------------------------------------------------------- Leonardo: rose tunic, beret, drawing compass and a pair of canvas wings
const LP: Pal = [Z3, [[128, 34, 66], [204, 70, 100], [250, 140, 146]], [[204, 138, 108], [250, 202, 168], [255, 234, 210]], [[158, 98, 36], [230, 168, 72], [255, 226, 144]], [[36, 42, 74], [60, 72, 116], [102, 122, 172]], BR, [[186, 170, 160], [242, 230, 212], [255, 253, 244]], LE, [[92, 104, 128], [158, 172, 194], [236, 242, 250]], [[84, 22, 48], [130, 40, 68], [170, 66, 88]], [[176, 148, 112], [236, 214, 168], [255, 246, 214]], [[92, 54, 36], [150, 96, 56], [214, 156, 96]]];
const WP = new Float32Array(15), WN = new Float32Array(15);
/** One canvas wing on wooden ribs. o: 0 folded on the back, 1 fully spread. g: 1 is the near side. */
function wing(c: Raster, J: Joints, o: number, g: number) {
  const u = J.cu, b = up2(u), P = (x: number, y: number, z: number): V => at(B, b, x, u, y, [0, 0, 1], z * g), B: V = at(J.ch, u, 3, b, -7, [0, 0, 1], 3 * g), L = (p: number, q: number) => p + (q - p) * o;
  const e = P(L(-7, -13), L(7, 21), L(3, 8)), t = P(L(-13, -45), L(-21, 33), L(4, 17)), m = P(L(-12, -37), L(-17, 9), L(4, 12)), k = P(L(-7, -21), L(-21, -7), L(3, 7)), pt = [B, e, t, m, k];
  pt.forEach((p, i) => { WP.set(p, i * 3); WN.set([-.25 - i * .05, .5 + (i % 2) * .22, g > 0 ? .8 : .5], i * 3); }); for (const [i, j, q] of [[0, 1, 4], [1, 3, 4], [1, 2, 3]]) c.tri(WP, WN, i, j, q, g > 0 ? 10 : 9, g > 0 ? 10 : 9);
  c.cap(B, e, 2.1, 1.7, 11); c.cap(e, t, 1.7, 1, 11); c.cap(e, m, 1.2, .9, 11); c.cap(e, k, 1.2, .9, 11); c.ell(e, 2.4, 2.4, 2.2, 5);
}
export const davinci: Model = {
  dim: { ...DIM, spine: 20.5, shw: 8.3 }, pal: pack(LP), alt: mk(LP, { 1: [[28, 74, 104], [48, 124, 156], [116, 192, 212]], 3: [[70, 40, 32], [122, 76, 50], [184, 128, 84]], 9: [[18, 48, 74], [32, 76, 104], [54, 108, 138]], 10: [[150, 112, 126], [214, 176, 180], [252, 226, 222]] }), flat: 1 << 10, tcol: 'w', weapon: true, face: [[70, 146, 180], [168, 108, 44]],
  rings: [{ on: 'hip', r1: 7, r2: 7.8, drop: -5, ang: [16, 52, 88, 124, 160, 200, 236, 272, 308, 344], seg: 3, len: 6.2, flare: .52, m: 1, back: 9, trim: 5, legs: true, closed: true }],
  strands: [[[1, 7, 6], [2, -34, 0], 3, 3.2, 3.2, 1, .5, 3], [[-2, 6, 7], [-30, -26, .1], 3, 3.4, 3.2, 1, .45, 3], [[-5, 3, 6], [246, 14, .1], 4, 4.4, 3.8, 1.4, .13, 3], [[-6, 2, 2], [224, 16, 0], 5, 4.8, 4.2, 1.4, .1, 3], [[-6, -1, 4], [236, 14, 0], 5, 4.6, 3.8, 1.2, .1, 3], [[-5, 1, -3], [220, 14, -.1], 4, 4.8, 3.8, 1.2, .11, 3], [[-6, 13, 3], [150, 22, 0], 5, 4, 1.5, .7, .3, 6]],
  blade: (J) => [add(J.nh, J.wd, 8), add(J.nh, J.wd, 48)],
  draw(c, J, p, S) {
    const { hip, up, mid, ch, cu, hd, f, s, hf, hs } = J, o = Math.max(0, Math.min(1.15, p[39] / 40)); wing(c, J, o, -1);
    for (const k of ['f', 'n'] as const) { const l = J[`${k}l`], q = J[`${k}k`], a = J[`${k}a`], n = k === 'n'; c.cap(l, q, 5.8, 4.5, n ? 4 : 9); c.cap(q, mix(q, a, .4), 4.5, 4.2, n ? 4 : 9); c.cap(mix(q, a, .42), a, 4.5, 3.5, 7); c.cap(mix(q, a, .36), mix(q, a, .46), 5, 5, 6); c.cap(J[`${k}q`], J[`${k}t`], 3, 2.3, 7); }
    c.cap(hip, at(hip, up, 4), 6.4, 6.2, 4); c.cap(at(hip, up, 5), mid, 6.4, 7, 1, .85); c.cap(mid, ch, 7, 8, 1, .85); c.cap(at(hip, up, 4.8, hs, -4.8), at(hip, up, 4.8, hs, 4.8), 4.8, 4.8, 7); c.ell(at(hip, up, 4.8, hf, 7), 2, 2, 1.6, 5); c.cap(at(hip, up, 8, hf, 5), at(ch, cu, 4, f, 5.8), 1.7, 2.5, 6);
    for (const g of [1, -1]) c.cap(at(ch, cu, 6, f, 3, s, 5.6 * g), at(mid, cu, -3, f, 4.6, s, 5.8 * g), 1.4, 1.4, 7);
    const arm = (a: V, e: V, h: V) => { c.ell(mix(a, e, .3), 6, 6.2, 6, 1, 0); c.cap(mix(a, e, .55), mix(a, e, .66), 5.1, 5, 6); c.cap(mix(a, e, .5), e, 4.4, 3.8, 6); c.cap(e, h, 3.8, 3.1, 6); c.cap(back(e, h, 6), back(e, h, 3.4), 3.8, 3.9, 7); c.ell(h, 3.2, 3.2, 3.2, 2); };
    arm(J.fs, J.fe, J.fh); S.drawRing(c, 0); wing(c, J, o, 1); c.cap(at(ch, cu, 3), hd, 3.2, 3.2, 2); c.cap(at(ch, cu, 7.6, s, -3), at(ch, cu, 7.6, f, 2.6, s, 3), 3.9, 3.9, 6);
    const a = (J.rot - J.ha) * D, q = (x: number, y: number, z = 0) => add(hd, rot2(x, y, z, a)); c.ell(hd, 7.2, 8.5, 7.2, 2, a); c.ell(q(-2.4, 2.4, -.8), 8.4, 8.2, 8.3, 3, a); S.drawHair(c);
    c.ell(q(-3.4, 9.6), 12.6, 4.6, 11.4, 1, a + .24); c.cap(q(-1, 7.4), q(-1.2, 8.4), 8.2, 8.1, 9); c.ell(q(4.4, 9.6, 6), 1.9, 1.9, 1.6, 5);
    arm(J.ns, J.ne, J.nh); const h = J.nh, d = J.wd, n: V = [-d[1], d[0], 0], w = 3.4 + 2 * o; c.cap(add(h, d, -3), add(h, d, 5), 2, 2, 5); c.ell(add(h, d, 7), 3.4, 3.4, 3.2, 5); c.ell(add(h, d, -4.4), 1.6, 1.6, 1.6, 5); for (const g of [1, -1]) { const k = at(h, d, 30, n, w * g); c.cap(add(h, d, 8), k, 1.8, 1.5, 8); c.cap(k, at(h, d, g > 0 ? 48 : 44, n, w * 1.25 * g), 1.5, .5, 8); } c.cap(at(h, d, 21, n, -w * .66), at(h, d, 21, n, w * .66), 1, 1, 5);
  },
};

// ---------------------------------------------------------------- Archimedes: white chiton, golden mantle, curls and a very long lever
const CP: Pal = [Z3, [[164, 164, 184], [226, 226, 232], [255, 255, 255]], [[176, 110, 78], [226, 166, 120], [255, 212, 168]], [[72, 82, 100], [122, 136, 154], [192, 206, 214]], [[42, 74, 104], [66, 116, 150], [124, 180, 204]], [[116, 70, 30], [194, 128, 56], [250, 200, 118]], [[164, 164, 184], [226, 226, 232], [255, 255, 255]], [[70, 44, 34], [118, 76, 50], [172, 124, 80]], [[166, 118, 26], [230, 184, 56], [255, 236, 138]], [[122, 82, 20], [172, 128, 38], [214, 172, 74]], [[104, 64, 38], [166, 110, 62], [226, 172, 108]]];
export const archimedes: Model = {
  dim: { ...DIM, spine: 20.5, shw: 9.2, blade: 62, grip: true }, pal: pack(CP), alt: mk(CP, { 8: [[124, 36, 44], [188, 62, 62], [244, 126, 104]], 9: [[84, 22, 36], [128, 38, 50], [166, 60, 68]], 3: [[72, 44, 34], [122, 80, 54], [184, 134, 90]], 4: [[70, 84, 44], [112, 130, 66], [174, 190, 112]] }), flat: 1 << 1, tcol: 'o', weapon: true, face: [[74, 128, 176], [86, 96, 114]],
  rings: [{ on: 'hip', r1: 7, r2: 7.8, drop: -5, ang: [14, 50, 86, 122, 158, 202, 238, 274, 310, 346], seg: 3, len: 6.8, flare: .42, m: 1, back: 6, trim: 8, legs: true, closed: true }, { on: 'ch', r1: 6.6, r2: 9.8, drop: -7, ang: [112, 136, 160, 184, 208, 232], seg: 6, len: 6.4, flare: .22, m: 8, back: 9, trim: 5, w: 1.1 }],
  strands: [[[2, 8, 5], [-14, -30, 0], 2, 3, 3.4, 2, .5, 3], [[-2, 8, 7], [-60, -20, .1], 2, 3, 3.4, 2, .5, 3], [[-6, 5, 6], [-110, -10, .1], 2, 3, 3.4, 2.2, .5, 3], [[-6, 8, 2], [172, 30, 0], 6, 5, 1.9, .9, .06, 4], [[-6, 7, 0], [184, 26, -.1], 5, 5, 1.8, .9, .06, 4]],
  blade: (J, p) => [add(J.nh, J.wd, 26 + p[39]), add(J.nh, J.wd, 63 + p[39])],
  draw(c, J, p, S) {
    const { hip, up, mid, ch, cu, hd, f, s, hf, hs } = J;
    for (const k of ['f', 'n'] as const) { const l = J[`${k}l`], q = J[`${k}k`], a = J[`${k}a`]; c.cap(l, q, 6, 4.6, 2); c.cap(q, mix(q, a, .3), 4.6, 4.4, 2); c.cap(mix(q, a, .3), a, 4.7, 3.7, 5); c.ell(mix(q, a, .1), 3.6, 3.8, 3.6, 5); for (const t of [.42, .74]) c.cap(mix(q, a, t), mix(q, a, t + .05), 5, 4.9, 8); c.cap(J[`${k}q`], J[`${k}t`], 3, 2.4, 7); }
    c.cap(hip, at(hip, up, 4), 6.6, 6.4, 1); c.cap(at(hip, up, 5), mid, 6.6, 7.4, 1, .85); c.cap(mid, ch, 7.4, 8.8, 1, .85); c.cap(at(hip, up, 5, hs, -5), at(hip, up, 5, hs, 5), 5, 5, 4); c.ell(at(hip, up, 5, hf, 7.2), 2.2, 2.2, 1.6, 8);
    c.cap(at(ch, cu, 7, f, 1, s, 7), at(mid, cu, -1, f, 6.2, s, 1), 3.6, 4, 8); c.cap(at(mid, cu, -1, f, 6.2, s, 1), at(hip, up, 6, hf, 5, hs, -5.6), 4, 3.8, 8); c.cap(at(ch, cu, 5, f, 4, s, 7.6), at(mid, cu, -3, f, 7, s, 3), 1.6, 1.8, 9);
    const arm = (a: V, e: V, h: V, n: boolean) => { if (n) c.ell(a, 6, 5.6, 5.8, 8); c.cap(a, e, 5, 4.2, 2); c.cap(e, h, 4.2, 3.2, 2); c.cap(mix(e, h, .46), mix(e, h, .82), 4.4, 4, 5); c.cap(mix(e, h, .6), mix(e, h, .66), 4.7, 4.7, 8); c.ell(h, 3.5, 3.5, 3.5, 2); };
    arm(J.fs, J.fe, J.fh, false); S.drawRing(c, 0); S.drawRing(c, 1); c.cap(at(ch, cu, 3), hd, 3.6, 3.4, 2);
    const a = (J.rot - J.ha) * D, q = (x: number, y: number, z = 0) => add(hd, rot2(x, y, z, a)); c.ell(hd, 7.4, 8.7, 7.4, 2, a); c.ell(q(-2.4, 2.8, -.8), 8.5, 8.3, 8.3, 3, a); for (const [x, y, z, r] of [[-9, 4, 3, 4], [-9.6, -1, 2, 3.8], [-6, 10, 2, 4.2], [-1, 11, 3, 4], [4, 10, 2, 3.6], [-7.4, -5, 4, 3.4], [-5, 0, 7, 3]]) c.ell(q(x, y, z), r, r, r, 3);
    c.ell(q(2.2, -8, 1), 5.6, 4.2, 5.6, 3, a); c.ell(q(5, -9.6, 3), 3, 3.4, 3, 3); c.ell(q(-1.4, -7.6, 4), 3.6, 3.6, 3, 3); S.drawHair(c); c.ell(q(-1.6, 5.6, -.6), 9.9, 2.1, 9.7, 4, a + .16);
    const h = J.nh, d = J.wd, pl = p[39], n: V = [-d[1], d[0], 0], T = add(h, d, 58 + pl); c.cap(add(h, d, pl - 24), T, 2, 2, 10); c.cap(add(h, d, pl - 26), add(h, d, pl - 21), 3, 3, 5); for (const k of [20, 40]) c.cap(add(h, d, k + pl), add(h, d, k + 2.4 + pl), 2.8, 2.8, 5); c.cap(add(h, d, 52 + pl), add(h, d, 57 + pl), 3.2, 3.6, 5); c.cap(T, at(T, d, 7, n, 1.4), 3.4, 1.2, 5); c.cap(add(T, n, 2.6), at(T, d, 5, n, 5), 1.8, .9, 5);
    arm(J.ns, J.ne, J.nh, true);
  },
};
