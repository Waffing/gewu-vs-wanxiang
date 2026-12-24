import { type Pal, type Pen, type V } from './raster.ts';
import { add, at, type Joints } from './rig.ts';
import { ALL, BR, D, DIM, LE, LI, Z3, arm, balls, belt, chain, coat, legs, loop, mix, skin, sheet, skull, trunk, tufts, type Model } from './model.ts';
const up2 = (u: V): V => [u[1], -u[0], 0];                      // forward in the picture plane, seen from an upward direction

// ---------------------------------------------------------------- Galileo: heavy-set, high bare forehead, a full grizzled beard over a broad white collar, long black gown, telescope
const GP: Pal = [Z3, [[28, 22, 44], [52, 42, 76], [98, 82, 132]], [[190, 120, 96], [236, 180, 146], [255, 220, 192]], [[70, 56, 54], [124, 104, 96], [186, 166, 152]], [[24, 20, 34], [42, 36, 56], [78, 70, 100]], BR, LI, LE, [[96, 60, 156], [146, 100, 206], [204, 166, 246]], [[70, 40, 116], [108, 68, 164], [156, 114, 210]], [[110, 34, 44], [172, 58, 60], [230, 112, 92]], [[70, 150, 200], [160, 226, 250], [255, 255, 255]]];
export const galileo: Model = {
  size: 1.035, hk: .94, dim: { ...DIM, spine: 20.6, neck: 17.6, shw: 10, hipw: 5, arm: 14.5, fore: 14.5 }, ...skin(GP, 'ccshcmclkklg', { 1: [[62, 30, 28], [110, 54, 46], [172, 98, 78]], 8: [[176, 120, 40], [228, 178, 76], [255, 228, 150]], 9: [[120, 78, 24], [170, 118, 44], [214, 164, 84]], 3: [[96, 98, 112], [160, 164, 178], [226, 230, 238]], 10: [[30, 74, 84], [52, 120, 126], [118, 190, 184]] }), tcol: 'w', weapon: true,
  face: { w: 7.9, h: 8.8, iris: [104, 70, 46], eye: 'heavy', y: 3, thick: true, age: 2, mouth: 'beard' },
  rings: [coat({ r1: 8.4, r2: 9.6, ang: ALL, seg: 5, len: 7, flare: .3, closed: true, m: 1, trim: 1 }), { on: 'ch', r1: 7.2, r2: 11, drop: -7.4, ang: [104, 128, 152, 176, 200, 224, 248], seg: 6, len: 6.6, flare: .24, m: 1, back: 8, trim: 1, w: 1.2 }],
  strands: [[[4.8, -7.4, 2.6], [-82, 0, 0], 3, 3.2, 3.6, 1.8, .3, 3], [[1.6, -7.6, 5], [-96, 0, .04], 3, 3, 3.6, 1.6, .3, 3], [[-6.4, 4, 3], [196, 14, .02], 4, 3.6, 3, 1.3, .22, 3], [[-6.8, 1, 2], [214, 12, 0], 4, 3.6, 3, 1.3, .22, 3], [[-6.4, -2.4, 3], [230, 9, 0], 3, 3.4, 2.8, 1.2, .24, 3]],
  blade: (J) => [add(J.nh, J.wd, 12), add(J.nh, J.wd, 46)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [6.6, 5, 3.9], up: 4, low: 4, shoe: 7, foot: [3.3, 2.6] });
    trunk(c, J, [7.8, 8, 8.8, 9], 1, 1, .92); c.ell(at(mid, cu, -2.6, f, 3), 7.4, 7.8, 7, 1); c.cap(at(hip, up, 3.6), at(hip, up, 7), 9.5, 9.3, 8, .96); c.cap(at(hip, up, 5, hf, 8.4, hs, 3.4), at(hip, up, -9, hf, 11, hs, 4), 1.5, 2.2, 8); for (let i = 0; i < 4; i++) c.ell(at(mid, cu, i * 3.4 - 3.4, f, 9.6 - i * .4), 1, 1, .9, 5);
    arm(c, J.fs, J.fe, J.fh, [5.8, 5, 3.4], 1, 1, [[.68, .8, 4.1, 6]], 3.4); S.drawRing(c, 0); S.drawRing(c, 1);
    // falling collar: two broad points on the chest
    c.ell(at(ch, cu, 7.4, f, .6), 10.4, 3, 9.8, 6, (J.rot - J.ha) * D * .6); for (const g of [1, -1]) { const o = at(ch, cu, 8, f, 4, s, 1.4 * g), p = at(ch, cu, 7, f, 1.6, s, 9.8 * g), t = at(ch, cu, -.6, f, 8.4, s, 7.4 * g), i = at(ch, cu, 1.6, f, 10.4, s, 1.4 * g); sheet(c, [o, p, t, i], [[0, 1, 2], [0, 2, 3]], [6]); c.cap(p, t, 1, 1, 6); c.cap(t, i, .9, .9, 6); }
    const [q, a] = skull(c, J, galileo, { jaw: [2, -4.6, 5.2, 4], nose: [5.6, 1, 7.2, -2, 1.1, 1.5], ear: [-2.4, -.4, 2.4], neck: 3.8 });
    // hair only at the sides and back, one thin lock left on top; a beard as broad as the jaw
    c.ell(q(-4.4, 3.6, -.6), 6.2, 6.4, 7.6, 3, a); tufts(c, q, 3, [[1.6, 7.6, 2, -7.4, 11.4, 2, 2.2], [0, 7, 4.6, -10.4, 8.6, 4, 2.6], [-2.4, 4, 6.4, -11, 4.4, 6, 2.4], [-2.6, 1.4, 7, -4, -5, 7.2, 1.8], [2.6, 8, 0, -3, 12, 0, 1.7]]); c.ell(q(2.6, -6.6, 1), 6, 3.6, 6, 3, a); tufts(c, q, 3, [[-2.6, -3.6, 5.6, -4, -11, 5.6, 2.8], [.4, -7, 6, -.6, -13, 6, 2.8], [6.4, -6.4, 1, 8.6, -12, 1, 2.4]]); c.cap(q(1.8, -3.9, 7), q(6.8, -3.7, 5), 1.5, 1.3, 3); S.drawHair(c);
    const h = J.nh, d = J.wd; c.cap(add(h, d, -9), add(h, d, 11), 2.6, 2.9, 10); c.cap(add(h, d, -11), add(h, d, -9), 3.1, 3.1, 5); c.cap(add(h, d, 11), add(h, d, 13), 3.6, 3.6, 5); c.cap(add(h, d, 13), add(h, d, 27), 3.4, 3.6, 10); c.cap(add(h, d, 27), add(h, d, 29), 4.3, 4.3, 5); c.cap(add(h, d, 29), add(h, d, 43), 4.1, 4.5, 10); c.cap(add(h, d, 43), add(h, d, 46), 5.2, 5.4, 5); c.cap(add(h, d, 46.6), add(h, d, 47.2), 4.2, 4.2, 11);
    arm(c, J.ns, J.ne, J.nh, [6, 5.2, 3.5], 1, 1, [[.68, .8, 4.3, 6]], 3.6);
  },
};

// ---------------------------------------------------------------- Zhang Heng: court astronomer in full dress: tall cap, long drooping whiskers, sleeves that sweep the knee, a sash with jade
const HP: Pal = [Z3, [[12, 58, 64], [22, 104, 104], [72, 172, 156]], [[196, 132, 98], [246, 200, 158], [255, 230, 198]], [[20, 18, 32], [40, 36, 54], [88, 84, 114]], [[22, 20, 36], [42, 38, 60], [84, 78, 112]], [[112, 72, 26], [190, 134, 48], [250, 208, 112]], [[178, 170, 158], [234, 228, 212], [255, 254, 246]], [[46, 32, 36], [80, 56, 52], [128, 96, 78]], [[136, 28, 32], [202, 54, 48], [252, 122, 96]], [[8, 36, 46], [14, 58, 66], [34, 94, 94]], [[70, 142, 122], [128, 206, 176], [214, 255, 232]]];
export const zhangheng: Model = {
  size: 1.066, hk: .94, dim: { ...DIM, spine: 21, neck: 18.4, shw: 9, hipw: 4.4 }, ...skin(HP, 'ckshcmclkcg', { 1: [[60, 40, 92], [100, 70, 146], [160, 124, 208]], 9: [[34, 22, 58], [56, 38, 88], [88, 66, 124]], 8: [[24, 92, 96], [44, 146, 140], [120, 214, 192]] }), tcol: 'o', weapon: true,
  face: { w: 7.4, h: 8.7, iris: [44, 34, 40], eye: 'narrow', y: 4, age: 0 },
  rings: [coat({ r1: 7.2, r2: 8.2, ang: ALL, seg: 6, len: 6.8, flare: .32, closed: true, m: 1, trim: 4 }), coat({ r1: 8, r2: 7.6, drop: -4, ang: [-20, 4, 28], seg: 6, len: 5.4, flare: .34, m: 8, back: 8, trim: 5 })],
  strands: [[[4.8, -8, 2.4], [-90, 0, 0], 5, 3.2, 1.6, .6, .18, 3], [[3.4, -4.2, 6.6], [-118, 16, .05], 4, 2.7, .9, .5, .26, 3], [[7, -4.2, 3], [-58, -14, 0], 4, 2.7, .9, .5, .26, 3], [[-6, 2, 3], [232, 8, .02], 8, 4.2, 3.2, 1.4, .09, 3], [[-6.6, 0, 0], [226, 8, 0], 8, 4.2, 3.4, 1.4, .08, 3], [[-3, 1, 6.8], [258, 3, .02], 6, 3.6, 1.7, .9, .15, 3], [[-4.4, 6, 7], [-100, 2, .04], 6, 3.8, .9, .9, .14, 8]],
  blade: (J) => [add(J.nh, J.wd, 4), add(J.nh, J.wd, 33)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [6, 4.8, 3.9], up: 6, low: 6, boot: [.6, 4], shoe: 4, foot: [3.3, 2.8] }); for (const e of ['f', 'n'] as const) c.cap(add(J[`${e}t`], [1.4, .4, 0]), add(J[`${e}t`], [2.6, 2.6, 0]), 1.9, 1.3, 8);
    trunk(c, J, [7, 7, 7.7, 8.6], 1, 1, .88); belt(c, J, 6, 4.8, 5.8, 4); c.cap(at(hip, up, 6, hf, 5.6, hs, -1.8), at(hip, up, 6, hf, 5.6, hs, 1.8), 3, 3, 10);
    c.cap(at(ch, cu, 8, f, 2, s, -5), at(mid, cu, -1, f, 7, s, 3.4), 2.1, 2.4, 6); c.cap(at(ch, cu, 8.4, f, 3.2, s, 5.6), at(mid, cu, -2, f, 7.2, s, -2), 3, 3.1, 4); c.cap(at(ch, cu, 7.8, f, 4.4, s, 4.2), at(mid, cu, 0, f, 7.8, s, -1), 1.2, 1.3, 8);
    c.ell(at(hip, up, -5, hf, 9.4, hs, 5), 2.8, 2.8, 1.6, 10); c.ell(at(hip, up, -5, hf, 9.8, hs, 5.4), 1.1, 1.1, 1.6, 4); c.cap(at(hip, up, -8, hf, 9.6, hs, 5), at(hip, up, -15, hf, 11, hs, 5.4), .8, 1.7, 8);
    // sleeves: a hanging bag of cloth from the forearm, dark at the mouth
    const sleeve = (A: V, e: V, h: V) => { c.cap(A, e, 5.3, 5.8, 1); const w = mix(e, h, .76), n: V = [w[0] - cu[0] * 6 - f[0] * 3, w[1] - Math.max(5, Math.abs(cu[1]) * 9), w[2]], b = mix(e, h, .3); c.cap(e, w, 5.6, 5.4, 1); c.cap(b, n, 5.6, 6.6, 1); c.cap(w, n, 5.2, 6.4, 1); c.cap(mix(w, n, .02), mix(w, n, 1), 3.4, 6.8, 4, .9); c.cap(mix(e, h, .74), h, 3.4, 2.9, 6); c.ell(h, 3.3, 3.3, 3.3, 2); };
    sleeve(J.fs, J.fe, J.fh); S.drawRing(c, 0); S.drawRing(c, 1);
    c.cap(at(ch, cu, 8, s, -3), at(ch, cu, 8, f, 2.4, s, 3), 4, 4, 6); const [q, a] = skull(c, J, zhangheng, { jaw: [2, -5, 4.8, 3.9], nose: [5.8, .4, 6.7, -1.6, .8, 1], ear: [-2.4, -.6, 2.2] }); 
    c.ell(q(-3, 3.4, -.8), 7.7, 6.8, 7.8, 3, a + .1); c.cap(q(-2.2, 1, 6.8), q(-1.6, -2.4, 6.8), 1.3, .7, 3); c.ell(q(4.8, -7.8, 2), 2.2, 1.7, 2.4, 3, a);
    // the cap: a stiff front that leans back to a cross-bar, open at the sides, tied with red cords
    c.cap(q(-1.8, 7, 0), q(-2, 9.6, 0), 8, 7.6, 4); c.ell(q(-1.6, 6.6, -.4), 9, 1.7, 8.8, 5, a + .06); for (const z of [-5, -2.5, 0, 2.5, 5]) { c.cap(q(5.4, 9, z), q(4, 19.6, z), 1.6, 1.5, 4); c.cap(q(4, 19.6, z), q(-10, 12.6, z), 1.5, 1.6, 4); c.cap(q(4.6, 15, z), q(-9, 10.6, z), 2.3, 2, 4); } for (const z of [-5.4, 5.8]) c.cap(q(4.2, 20.2, z), q(-10.2, 13, z), 1, 1, 5); c.cap(q(4.2, 20.2, -5.6), q(4.2, 20.2, 5.8), 1.3, 1.3, 5); c.cap(q(-12.4, 11.4, 3), q(6.4, 11.8, 5.4), .9, .9, 5); c.ell(q(5.8, 13.4, 1.6), 1.6, 2, 1.8, 10, a);
    c.cap(q(-3, 6, 7), q(1.6, -8.6, 5.6), .8, .8, 8); S.drawHair(c); sleeve(J.ns, J.ne, J.nh);
    const h = J.nh, d = J.wd, n: V = [-d[1], d[0], 0], o = add(h, d, 18), R = (r: number, k: number, z: number) => (t: number): V => at(o, d, Math.cos(t) * r, n, Math.sin(t) * r * k, [0, 0, 1], Math.sin(t) * z);
    loop(c, 14, R(14.5, 1, 1.4), 2.1, 5); loop(c, 12, R(11, .34, 10), 1.3, 10); c.cap(add(o, d, -13), add(o, d, 13), 1.1, 1.1, 5); c.ell(o, 3.2, 3.2, 3.2, 8); for (let i = 0; i < 4; i++) c.ell(R(14.5, 1, 1.4)(i * Math.PI / 2 + .78), 3.1, 3.1, 3.1, 5); c.cap(add(h, d, -3), add(h, d, 4), 1.9, 1.9, 7);
  },
};

// ---------------------------------------------------------------- Leonardo: an old master: hair and beard run together to the chest, flat velvet cap, rose tunic to the knee, a pair of canvas wings
const LP: Pal = [Z3, [[136, 48, 72], [204, 88, 108], [248, 152, 154]], [[196, 134, 108], [240, 192, 158], [255, 226, 200]], [[146, 130, 118], [212, 198, 180], [252, 246, 232]], [[44, 40, 60], [76, 70, 98], [124, 116, 150]], BR, [[186, 170, 160], [242, 230, 212], [255, 253, 244]], LE, [[92, 104, 128], [158, 172, 194], [236, 242, 250]], [[48, 26, 50], [84, 46, 80], [134, 86, 124]], [[176, 148, 112], [236, 214, 168], [255, 246, 214]], [[92, 54, 36], [150, 96, 56], [214, 156, 96]]];
const WP = new Float32Array(15), WN = new Float32Array(15);
/** One canvas wing on wooden ribs. o: 0 folded on the back, 1 fully spread. g: 1 is the near side. */
function wing(c: Pen, J: Joints, o: number, g: number) {
  const u = J.cu, b = up2(u), P = (x: number, y: number, z: number): V => at(B, b, x, u, y, [0, 0, 1], z * g), B: V = at(J.ch, u, 3, b, -7, [0, 0, 1], 3 * g), L = (p: number, q: number) => p + (q - p) * o;
  const e = P(L(-7, -13), L(7, 21), L(3, 8)), t = P(L(-13, -45), L(-21, 33), L(4, 17)), m = P(L(-12, -37), L(-17, 9), L(4, 12)), k = P(L(-7, -21), L(-21, -7), L(3, 7)), pt = [B, e, t, m, k];
  pt.forEach((p, i) => { WP.set(p, i * 3); WN.set([-.25 - i * .05, .5 + (i % 2) * .22, g > 0 ? .8 : .5], i * 3); }); for (const [i, j, q] of [[0, 1, 4], [1, 3, 4], [1, 2, 3]]) c.tri(WP, WN, i, j, q, g > 0 ? 10 : 9, g > 0 ? 10 : 9);
  c.cap(B, e, 2.1, 1.7, 11); c.cap(e, t, 1.7, 1, 11); c.cap(e, m, 1.2, .9, 11); c.cap(e, k, 1.2, .9, 11); c.ell(e, 2.4, 2.4, 2.2, 5);
}
export const davinci: Model = {
  size: 1.056, hk: .94, dim: { ...DIM, spine: 20.8, neck: 18, shw: 8.6 }, ...skin(LP, 'ccshcmclmkcw', { 1: [[28, 74, 104], [48, 124, 156], [116, 192, 212]], 3: [[84, 60, 48], [142, 108, 84], [204, 168, 132]], 9: [[18, 48, 74], [32, 76, 104], [54, 108, 138]], 10: [[150, 112, 126], [214, 176, 180], [252, 226, 222]] }), tcol: 'w', weapon: true,
  face: { w: 7.2, h: 8.8, iris: [90, 116, 120], eye: 'old', y: 2, thick: true, age: 2, mouth: 'beard' },
  rings: [coat({ r1: 7, r2: 7.8, ang: ALL, seg: 3, len: 7, flare: .44, closed: true, trim: 5 })],
  strands: [[[5, -7.2, 2], [-84, -3, 0], 5, 3.7, 3.2, 1.3, .16, 3], [[2, -7.4, 5], [-96, 2, .03], 6, 3.7, 3.4, 1.4, .15, 3], [[-1, -4.4, 6.4], [-104, 5, .03], 5, 3.5, 2.8, 1.2, .18, 3], [[-5.6, 4.6, 5], [214, 11, .03], 7, 4.2, 3.2, 1.4, .11, 3], [[-6.6, 2.4, 2], [224, 9, 0], 7, 4.2, 3.4, 1.4, .1, 3], [[-6, -1, 4], [238, 7, .02], 6, 4, 3, 1.2, .12, 3]],
  blade: (J) => [add(J.nh, J.wd, 8), add(J.nh, J.wd, 48)],
  draw(c, J, p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J, o = Math.max(0, Math.min(1.15, p[39] / 40)); wing(c, J, o, -1);
    for (const e of ['f', 'n'] as const) { const l = J[`${e}l`], k = J[`${e}k`], n = J[`${e}a`], t = e === 'n' ? 9 : 4; c.cap(l, k, 5.6, 4.2, t); c.cap(k, n, 4.2, 3.2, t); c.cap(J[`${e}q`], J[`${e}t`], 2.8, 2.2, 7); c.cap(mix(k, n, .92), n, 3.7, 3.6, 7); }
    trunk(c, J, [6.4, 6.4, 7, 8], 9, 1); belt(c, J, 5, 4.8, 4.9, 7); c.ell(at(hip, up, 5, hf, 7), 2, 2, 1.6, 5); c.cap(at(hip, up, 3, hs, 7, hf, 2), at(hip, up, -3, hs, 8, hf, 2), 3, 3.4, 7, .8); for (const g of [1, -1]) c.cap(at(ch, cu, 7, f, 2.6, s, 5.6 * g), at(mid, cu, -3, f, 4.6, s, 5.8 * g), 1.4, 1.4, 7);
    const pf = (A: V, e: V, h: V, k: number) => { c.ell(mix(A, e, .34), 5.9, 6.2, 5.9, 1); c.cap(mix(A, e, .6), mix(A, e, .7), 4.8, 4.7, 9); arm(c, mix(A, e, .5), e, h, [4.1 + k, 3.6 + k, 2.9], 6, 6, [[.7, .8, 3.5, 9]], 3.2); };
    pf(J.fs, J.fe, J.fh, 0); S.drawRing(c, 0); wing(c, J, o, 1);
    c.cap(at(ch, cu, 7.6, s, -3), at(ch, cu, 7.6, f, 2.4, s, 3), 3.8, 3.8, 6); const [q, a] = skull(c, J, davinci, { nose: [5.4, 1.6, 7.4, -2, 1, 1.2], neck: 3 }); 
    c.ell(q(-3.2, 1.6, -.8), 7.7, 7.8, 7.8, 3, a); tufts(c, q, 3, [[-1.6, 5, 6, -4.4, -6, 7.6, 2.5], [6.4, 3, -3.4, 8, -5, -3, 2.2]]); c.ell(q(3, -6.6, 1), 5.2, 3.2, 5.4, 3, a); c.cap(q(2, -3.8, 7), q(7, -4.2, 4.6), 1.6, 1.4, 3); c.cap(q(.6, 3.2, 7), q(3.4, 3, 7), 1, .8, 3); c.ell(q(-3, 9.6, -.4), 11.4, 3.8, 10.6, 9, a + .16); c.cap(q(-1.2, 6.6, 0), q(-1.4, 7.8, 0), 8.1, 8, 4); c.ell(q(4.8, 7.8, 5), 1.7, 1.7, 1.4, 5); S.drawHair(c);
    const h = J.nh, d = J.wd, n: V = [-d[1], d[0], 0], w = 3.4 + 2 * o; c.cap(add(h, d, -3), add(h, d, 5), 2, 2, 5); c.ell(add(h, d, 7), 3.4, 3.4, 3.2, 5); c.ell(add(h, d, -4.4), 1.6, 1.6, 1.6, 5); for (const g of [1, -1]) { const k = at(h, d, 30, n, w * g); c.cap(add(h, d, 8), k, 1.8, 1.5, 8); c.cap(k, at(h, d, g > 0 ? 48 : 44, n, w * 1.25 * g), 1.5, .5, 8); } c.cap(at(h, d, 21, n, -w * .66), at(h, d, 21, n, w * .66), 1, 1, 5);
    pf(J.ns, J.ne, J.nh, .2);
  },
};

// ---------------------------------------------------------------- Archimedes: a broad bare-armed old Greek, tight white curls under a band, a round curly beard, golden mantle off one shoulder, a very long lever
const CP: Pal = [Z3, [[160, 158, 172], [226, 222, 220], [255, 255, 250]], [[156, 92, 62], [208, 142, 98], [248, 194, 146]], [[120, 120, 128], [186, 186, 188], [246, 244, 236]], [[24, 66, 116], [44, 112, 172], [112, 178, 224]], [[116, 70, 30], [194, 128, 56], [250, 200, 118]], [[160, 158, 172], [226, 222, 220], [255, 255, 250]], [[70, 44, 34], [118, 76, 50], [172, 124, 80]], [[166, 118, 26], [230, 184, 56], [255, 236, 138]], [[122, 82, 20], [172, 128, 38], [214, 172, 74]], [[104, 64, 38], [166, 110, 62], [226, 172, 108]]];
export const archimedes: Model = {
  size: 1.035, hk: .94, dim: { ...DIM, thigh: 21, shin: 21, spine: 21, neck: 17.4, shw: 11.4, hipw: 5, arm: 15, fore: 14.6, blade: 62, grip: true }, ...skin(CP, 'ccshcmclccw', { 8: [[124, 36, 44], [188, 62, 62], [244, 126, 104]], 9: [[84, 22, 36], [128, 38, 50], [166, 60, 68]], 3: [[62, 44, 38], [108, 78, 62], [166, 128, 100]], 4: [[70, 84, 44], [112, 130, 66], [174, 190, 112]] }), tcol: 'o', weapon: true,
  face: { w: 7.8, h: 8.4, iris: [70, 118, 164], eye: 'old', y: 3, thick: true, age: 2, mouth: 'beard' },
  rings: [coat({ r1: 7.6, r2: 8.6, ang: ALL, seg: 3, len: 6.4, flare: .38, closed: true, m: 1, back: 6, trim: 4 }), { on: 'ch', r1: 7, r2: 11.4, drop: -7, ang: [112, 136, 160, 184, 208, 232], seg: 6, len: 6.6, flare: .2, m: 8, back: 9, trim: 9, w: 1.1 }],
  strands: [[[-6.4, 7, 2], [178, 30, 0], 5, 3.8, 1.3, .8, .08, 4], [[-6.4, 6, 0], [196, 24, -.1], 5, 3.8, 1.3, .8, .08, 4]],
  blade: (J, p) => [add(J.nh, J.wd, 26 + p[39]), add(J.nh, J.wd, 63 + p[39])],
  draw(c, J, p, S) {
    const { hip, up, mid, ch, cu, f, s, hf, hs } = J; legs(c, J, { r: [6.8, 5.4, 3.7], up: 2, low: 2, shoe: 7, foot: [3, 2.5] });
    for (const e of ['f', 'n'] as const) { const k = J[`${e}k`], n = J[`${e}a`]; c.ell(mix(k, n, .28), 5.2, 6, 5.2, 2); for (const t of [.42, .62, .82]) c.cap(mix(k, n, t), mix(k, n, t + .045), 5.6 - t * 1.7, 5.5 - t * 1.7, 7); }
    // bare chest on the far side, mantle across the rest
    trunk(c, J, [7, 7.2, 8.2, 9.6], 1, 2, .9); c.ell(at(ch, cu, 1.6, f, 4, s, -4), 5, 4.2, 4.2, 2); c.ell(at(ch, cu, 1.6, f, 4.4, s, 3.6), 4.8, 4.2, 4, 2); belt(c, J, 5, 5.2, 5.9, 4);
    c.cap(at(hip, up, 5, hs, -5), at(hip, up, 5, hs, 5), 5.8, 5.8, 4); c.cap(at(ch, cu, 7, f, 1, s, 8.6), at(mid, cu, 0, f, 6.6, s, 1.6), 4.4, 4.8, 8); c.cap(at(mid, cu, 0, f, 6.6, s, 1.6), at(hip, up, 6, hf, 5.4, hs, -6), 4.8, 4.2, 8); for (const g of [0, 3.2]) c.cap(at(ch, cu, 5 - g, f, 4.6, s, 8 - g * .4), at(mid, cu, -3 - g * .4, f, 8.4, s, 3), 1.2, 1.3, 9);
    arm(c, J.fs, J.fe, J.fh, [6.2, 5, 3.7], 2, 2, [[.6, .8, 4.3, 7]], 3.8); c.ell(mix(J.fs, J.fe, .46), 5.8, 5.4, 5.6, 2); S.drawRing(c, 0); S.drawRing(c, 1);
    const [q, a] = skull(c, J, archimedes, { jaw: [2, -4.6, 5.2, 4], nose: [5.8, 1.4, 7.2, -1.7, 1.1, 1.5], ear: [-2.4, -.2, 2.2], neck: 4.4 });
    c.ell(q(-3, 3.4, -.8), 7.6, 7.4, 7.8, 3, a); tufts(c, q, 3, [[2.6, 7.4, 2, 6.4, 13, 1, 2.6], [0, 8, 1, .6, 14.6, 0, 2.8], [-2.6, 7.6, 2, -6, 14, 1, 3], [-4.8, 5.6, 3, -11.6, 10.6, 3, 3], [-5.6, 2.6, 4, -13, 5, 4, 2.8], [-5.6, -.6, 3, -12.4, -1.4, 3, 2.7], [-4.6, -3.4, 4, -9.4, -6.8, 4, 2.4], [-2, 3, 6.8, -5.4, -2.4, 7.6, 2]]);
    c.ell(q(2.4, -6.8, 1), 6.2, 4, 6, 3, a); tufts(c, q, 3, [[-2.4, -2.6, 6.2, -5.6, -9.4, 6, 2.4], [-1, -5.4, 6, -2.8, -13, 5.6, 2.8], [2, -7, 5.6, 1.6, -15, 5, 3], [5, -7, 3.4, 6, -14, 3, 2.8], [6.8, -5, 0, 10, -10.4, 0, 2.2]]); c.cap(q(1.8, -3.8, 7), q(6.8, -3.6, 5), 1.7, 1.5, 3);
    c.ell(q(-1.6, 5.4, -.6), 9.4, 1.4, 9.4, 4, a + .16); S.drawHair(c);
    const h = J.nh, d = J.wd, pl = p[39], n: V = [-d[1], d[0], 0], T = add(h, d, 58 + pl); c.cap(add(h, d, pl - 24), T, 2, 2, 10); c.cap(add(h, d, pl - 26), add(h, d, pl - 21), 3, 3, 5); for (const k of [20, 40]) c.cap(add(h, d, k + pl), add(h, d, k + 2.4 + pl), 2.8, 2.8, 5); c.cap(add(h, d, 52 + pl), add(h, d, 57 + pl), 3.2, 3.6, 5); c.cap(T, at(T, d, 7, n, 1.4), 3.4, 1.2, 5); c.cap(add(T, n, 2.6), at(T, d, 5, n, 5), 1.8, .9, 5);
    c.ell(J.ns, 6.8, 6.2, 6.4, 8); arm(c, J.ns, J.ne, J.nh, [6.2, 5.2, 3.8], 2, 2, [[.6, .8, 4.5, 7]], 4); c.ell(mix(J.ns, J.ne, .56), 5.8, 5.4, 5.6, 2);
  },
};
void chain;
