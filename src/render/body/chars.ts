import { Raster, pack, type Pal, type V } from './raster.ts';
import { add, at, norm, rot2, type Dim, type Joints, type Pose, type Ring, type Soft, type Strand } from './rig.ts';
const D = Math.PI / 180;
export interface Model { dim: Dim; pal: Uint32Array; alt: Uint32Array; flat: number; rings: Ring[]; strands: Strand[]; tcol: 'w' | 'o'; weapon: boolean; blade(J: Joints, p: Pose): [V, V]; draw(c: Raster, J: Joints, p: Pose, s: Soft): void; face: [number[], number[]] }
const mk = (p: Pal, o: Record<number, Pal[0]>) => pack(p.map((t, i) => o[i] ?? t)), Z3: Pal[0] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], DIM: Dim = { thigh: 21.5, shin: 21.5, arm: 14.5, fore: 14.5, spine: 21, neck: 18.5, shw: 9, hipw: 4.4, blade: 46 };
const back = (a: V, b: V, k: number): V => { const u = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); return add(b, u, -k); }, mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------------------------------------------------------------- Newton
const NP: Pal = [Z3, [[22, 40, 92], [38, 76, 152], [84, 134, 210]], [[196, 130, 104], [244, 194, 158], [255, 226, 198]], [[136, 140, 178], [202, 208, 232], [248, 250, 255]], [[38, 32, 54], [62, 56, 84], [100, 92, 124]], [[146, 94, 28], [222, 166, 56], [255, 230, 136]], [[170, 178, 204], [228, 234, 244], [255, 255, 255]], [[34, 24, 32], [62, 44, 50], [108, 82, 78]], [[96, 172, 214], [178, 232, 250], [255, 255, 255]], [[92, 24, 40], [150, 42, 56], [206, 80, 84]]];
const newton: Model = {
  dim: DIM, pal: pack(NP), alt: mk(NP, { 1: [[40, 24, 52], [74, 44, 92], [126, 88, 150]], 3: [[92, 58, 34], [150, 100, 52], [208, 158, 88]], 9: [[24, 60, 70], [36, 104, 110], [80, 164, 160]] }), flat: 1 << 8, tcol: 'w', weapon: true, face: [[66, 132, 226], [120, 124, 162]],
  rings: [{ on: 'hip', r1: 7, r2: 7.6, drop: -5, ang: [52, 80, 108, 136, 164, 196, 224, 252, 280, 308], seg: 5, len: 6.6, flare: .30, m: 1, back: 9, trim: 5, legs: true }],
  strands: [[[-1, 8, 5], [18, -26, 0], 3, 3.4, 3.6, 1.2, .5, 3], [[-3, 6, 7], [-14, -34, .1], 3, 3.2, 3.4, 1, .55, 3], [[1, 9, 3], [150, 14, 0], 4, 3.6, 3.8, 1, .32, 3], [[-5, 6, 4], [196, 20, 0], 5, 5.2, 4.2, 1, .1, 3], [[-6, 3, 5], [216, 12, 0], 5, 5.6, 4.2, .9, .08, 3], [[-6, 0, 1], [228, 10, -.1], 5, 6, 4.4, .9, .07, 3], [[-5, -3, 4], [240, 9, .05], 5, 5.4, 3.8, .8, .07, 3], [[-3, -2, 7], [258, 6, .1], 4, 4, 2.8, .8, .16, 3], [[-4, 4, -4], [214, 14, -.2], 5, 5.6, 4, 1, .08, 3]],
  blade: (J) => [add(J.nh, J.wd, 6), add(J.nh, J.wd, 46)],
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, hd, f, s, hf, hs } = J;
    for (const k of ['f', 'n'] as const) { const l = J[`${k}l`], q = J[`${k}k`], a = J[`${k}a`]; c.cap(l, q, 6, 4.7, 4); const m = mix(q, a, .1); c.cap(m, a, 4.7, 3.5, 7); c.cap(J[`${k}q`], J[`${k}t`], 3, 2.3, 7); c.cap(add(m, up, .3), add(m, up, -.6), 5, 5, 5); }
    c.cap(at(hip, up, -1), at(hip, up, 4), 6.6, 6.4, 4); c.cap(at(hip, up, 5), mid, 6.6, 7.4, 1, .85); c.cap(mid, ch, 7.4, 8.4, 1, .85); c.cap(at(hip, up, 4.6, hs, -5), at(hip, up, 4.6, hs, 5), 4.6, 4.6, 7); c.ell(at(hip, up, 4.6, hf, 7.2, hs, 1.5), 1.9, 2.2, 1.6, 5);
    const sm = at(mid, cu, 0, f, 5.2); c.cap(at(hip, up, 7, hf, 4.2), sm, 2.6, 3, 6); c.cap(sm, at(ch, cu, 3, f, 5.6), 3, 3.4, 6); for (const g of [1, -1]) { const m = at(mid, cu, 0, f, 5.1, s, 4.2 * g), mt = g > 0 ? 5 : 1; c.cap(at(hip, up, 7, hf, 4.4, hs, 3.4 * g), m, 1.4, 1.6, mt); c.cap(m, at(ch, cu, 3, f, 5.4, s, 5 * g), 1.6, 1.9, mt); }
    c.cap(J.fs, J.fe, 4.9, 4, 1); c.cap(J.fe, J.fh, 4, 3.2, 1); c.cap(back(J.fe, J.fh, 5.4), back(J.fe, J.fh, 3.6), 4.6, 4.8, 5); c.ell(J.fh, 3.2, 3.2, 3.2, 2); S.drawRing(c, 0);
    c.cap(at(ch, cu, 3), hd, 3.3, 3.3, 2); c.cap(at(ch, cu, 8.4, s, -3), at(ch, cu, 8.4, f, 3, s, 3), 4.2, 4.2, 9); c.cap(at(ch, cu, 7, f, 6.6), at(ch, cu, 0, f, 8.2), 2, 3, 9); c.ell(at(ch, cu, 7.6, f, 8), 1.7, 1.7, 1.4, 5);
    const a = (J.rot - J.ha) * D; c.ell(hd, 7.4, 8.7, 7.4, 2, a); c.ell(add(hd, rot2(-2.4, 2.7, -.8, a)), 8.7, 8.5, 8.5, 3, a); S.drawHair(c);
    c.cap(J.ns, J.ne, 5.1, 4.2, 1); c.cap(J.ne, J.nh, 4.2, 3.4, 1); c.cap(back(J.ne, J.nh, 5.6), back(J.ne, J.nh, 3.6), 4.7, 5, 5); c.ell(J.nh, 3.4, 3.4, 3.4, 2);
    const h = J.nh, d = J.wd, q: V = [-d[1], d[0], 0]; c.cap(add(h, d, -5), add(h, d, 3), 1.6, 1.6, 7); c.ell(add(h, d, -6), 2, 2, 2, 5); c.cap(at(h, d, 4, q, -5), at(h, d, 4, q, 5), 1.6, 1.6, 5); c.cap(add(h, d, 5), add(h, d, 38), 2.2, 1.7, 8); c.cap(add(h, d, 38), add(h, d, 46), 1.7, .5, 8);
  },
};

// ---------------------------------------------------------------- Anning
const AP: Pal = [Z3, [[20, 70, 60], [36, 120, 92], [88, 176, 128]], [[200, 132, 106], [246, 196, 164], [255, 230, 206]], [[122, 40, 28], [192, 76, 38], [242, 134, 64]], [[86, 50, 42], [138, 88, 62], [190, 138, 98]], [[146, 94, 28], [222, 166, 56], [255, 230, 136]], [[182, 172, 160], [234, 226, 208], [255, 253, 242]], [[40, 30, 40], [66, 52, 62], [106, 88, 94]], [[84, 90, 112], [146, 154, 176], [224, 230, 240]], [[16, 46, 48], [24, 74, 68], [40, 104, 88]]];
const anning: Model = {
  dim: { thigh: 20, shin: 20, spine: 19.5, neck: 18, arm: 13.5, fore: 13.5, shw: 7.8, hipw: 4, blade: 50, grip: true }, pal: pack(AP), alt: mk(AP, { 1: [[96, 34, 52], [156, 56, 74], [214, 108, 110]], 3: [[44, 34, 48], [76, 60, 78], [124, 102, 116]], 9: [[60, 20, 40], [92, 32, 52], [128, 52, 68]] }), flat: 0, tcol: 'o', weapon: true, face: [[52, 168, 112], [122, 44, 26]],
  rings: [{ on: 'hip', r1: 6.4, r2: 7.2, drop: -4, ang: [20, 55, 90, 125, 160, 200, 235, 270, 305, 340], seg: 4, len: 6.6, flare: .44, m: 1, back: 9, trim: 6, legs: true, closed: true }, { on: 'ch', r1: 5.6, r2: 9, drop: -7, ang: [48, 85, 122, 160, 200, 238, 275, 312], seg: 3, len: 5.4, flare: .62, m: 1, back: 9, trim: 6, w: 1.1 }],
  strands: [[[-1, 8, 5], [12, -30, 0], 3, 3.2, 3.4, 1.2, .5, 3], [[-3, 6, 7], [-24, -30, .1], 3, 3.4, 3.4, 1, .5, 3], [[0, 6, 7], [-8, -36, .1], 3, 2.8, 2.8, 1, .5, 3], [[-6, 0, 5], [206, 16, 0], 4, 5, 4, 1.4, .1, 3], [[-6, -2, 1], [220, 12, -.1], 5, 5, 4.2, 1.2, .08, 3], [[-5, -4, 5], [238, 8, .1], 4, 4.8, 3.6, 1.2, .09, 3], [[-3, -2, 7], [262, 4, .1], 3, 4, 2.6, .9, .2, 3]],
  blade: (J, p) => [add(J.nh, J.wd, 20 + p[39]), add(J.nh, J.wd, 58 + p[39])],
  draw(c, J, p, S) {
    const { hip, up, mid, ch, cu, hd, f, s, hf, hs } = J;
    for (const k of ['f', 'n'] as const) { const l = J[`${k}l`], q = J[`${k}k`], a = J[`${k}a`]; c.cap(l, q, 5.8, 4.5, 7); const m = mix(q, a, .25); c.cap(m, a, 4.5, 3.7, 4); c.cap(J[`${k}q`], J[`${k}t`], 3.3, 2.6, 4); c.cap(add(m, up, .4), add(m, up, -.8), 4.9, 4.9, 6); }
    c.cap(hip, at(hip, up, 4), 6.2, 6, 7); c.cap(at(hip, up, 5), mid, 5.8, 6.6, 6, .85); c.cap(mid, ch, 6.6, 7.4, 6, .85); c.cap(at(hip, up, 4.6, hs, -4.6), at(hip, up, 4.6, hs, 4.6), 4.6, 4.6, 4);
    for (const g of [1, -1]) { const m = at(mid, cu, 0, f, 4.8, s, 3.7 * g); c.cap(at(hip, up, 6, hf, 4, hs, 3 * g), m, 1.3, 1.4, 4); c.cap(m, at(ch, cu, 3, f, 5, s, 4.4 * g), 1.4, 1.5, 4); }
    c.cap(J.fs, J.fe, 4.3, 3.5, 6); c.cap(J.fe, J.fh, 3.5, 2.8, 6); c.ell(J.fh, 3.2, 3.2, 3.2, 2); S.drawRing(c, 0);
    c.cap(at(hip, up, 2, hs, 7.4, hf, -1.5), at(hip, up, -3, hs, 8, hf, -1.5), 3.8, 4.4, 4, .8); c.ell(at(hip, up, 1, hs, 11, hf, -1.2), 1.3, 1.3, 1, 5);
    c.cap(at(ch, cu, 3), hd, 3.1, 3.1, 2); S.drawRing(c, 1); c.ell(at(ch, cu, 7.4, f, 6.6), 2.8, 2.6, 2.2, 5); c.ell(at(ch, cu, 7.4, f, 7.6), 1.2, 1.2, 2, 6);
    const a = (J.rot - J.ha) * D, q = (x: number, y: number, z = 0) => add(hd, rot2(x, y, z, a)); c.ell(hd, 7.2, 8.4, 7.2, 2, a); c.ell(q(-2.4, 2.4, -.8), 8.5, 8.3, 8.4, 3, a); S.drawHair(c);
    c.ell(q(-1, 7.2), 12.4, 2.1, 11.4, 7, a - .1); c.cap(q(-1, 9), q(-2.2, 14), 7.6, 6.4, 7); c.cap(q(-1.4, 9.4), q(-1.6, 10.6), 8.1, 8, 4); c.cap(q(1, 10.6, 7.6), q(1.6, 10.6, 7.8), 2.9, 2.9, 5, .6); c.cap(q(1.2, 10.6, 9), q(1.6, 10.6, 9), 1.8, 1.8, 8, .5); c.cap(q(6, 10.6, 5), q(6.3, 10.6, 5), 2.6, 2.6, 5, .6);
    const h = J.nh, d = J.wd, pl = p[39], hh = add(h, d, 44 + pl), n: V = [-d[1], d[0], 0]; c.cap(add(h, d, pl - 16), hh, 1.6, 1.8, 4); c.cap(add(hh, d, -5), add(hh, d, -7), 2.6, 2.6, 5); c.cap(add(hh, n, 9), add(hh, n, -5), 6.2, 6, 8); c.cap(add(hh, n, 9.6), add(hh, n, 10.4), 6.7, 6.5, 7); c.cap(add(hh, n, -5), at(hh, n, -17, d, -2), 4.6, .8, 8);
    c.cap(J.ns, J.ne, 4.5, 3.7, 6); c.cap(J.ne, J.nh, 3.7, 3, 6); c.ell(J.nh, 3.4, 3.4, 3.4, 2);
  },
};

// ---------------------------------------------------------------- helpers called with O
interface Kit { coat: number; vest: number; leg: number; boot: number; sleeve: number; cuff: number; alt?: Record<number, Pal[0]>; blade?: Model['blade']; prop(c: Raster, J: Joints, q: (x: number, y: number, z?: number) => V): void }
/** One body plan for the assistants; colours, hair, coat and props set them apart. Materials: 1 coat 2 skin 3 hair 4 dark 5 brass 6 linen 7 leather 8 accent 9 lining. */
const helper = (pal: Pal, rings: Ring[], strands: Strand[], face: Model['face'], k: Kit): Model => ({
  dim: { ...DIM, spine: 20, shw: 8.4 }, pal: pack(pal), alt: mk(pal, k.alt ?? {}), flat: 1 << 8, tcol: 'w', weapon: !!k.blade, face, rings, strands, blade: k.blade ?? ((J) => [J.nh, J.nh]),
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, hd, f, s, hf, hs } = J; for (const e of ['f', 'n'] as const) { const m = mix(J[`${e}k`], J[`${e}a`], .3); c.cap(J[`${e}l`], J[`${e}k`], 5.8, 4.6, k.leg); c.cap(J[`${e}k`], m, 4.6, 4.4, k.leg); c.cap(m, J[`${e}a`], 4.6, 3.6, k.boot); c.cap(J[`${e}q`], J[`${e}t`], 3.1, 2.4, k.boot); }
    c.cap(hip, at(hip, up, 4), 6.4, 6.2, k.leg); c.cap(at(hip, up, 5), mid, 6.2, 7, k.vest, .85); c.cap(mid, ch, 7, 7.9, k.vest, .85); c.cap(at(hip, up, 4.6, hs, -4.8), at(hip, up, 4.6, hs, 4.8), 4.6, 4.6, 7); c.ell(at(hip, up, 4.6, hf, 7), 1.9, 2, 1.6, 5); c.cap(at(hip, up, 7, hf, 4.4), at(ch, cu, 3, f, 5.6), 2.2, 3, 6); for (const g of [1, -1]) c.cap(at(hip, up, 6, hf, 3.6, hs, 5 * g), at(ch, cu, 4, f, 4, s, 6.4 * g), 2.2, 2.8, k.coat);
    c.cap(J.fs, J.fe, 4.7, 3.9, k.sleeve); c.cap(J.fe, J.fh, 3.9, 3.2, k.sleeve); c.cap(back(J.fe, J.fh, 5), back(J.fe, J.fh, 3.4), 4.2, 4.4, k.cuff); c.ell(J.fh, 3.2, 3.2, 3.2, 2); S.rings.forEach((_, i) => S.drawRing(c, i));
    c.cap(at(ch, cu, 3), hd, 3.2, 3.2, 2); const a = (J.rot - J.ha) * D, q = (x: number, y: number, z = 0) => add(hd, rot2(x, y, z, a)); c.ell(hd, 7.3, 8.6, 7.3, 2, a); c.ell(q(-2.4, 2.6, -.8), 8.6, 8.4, 8.4, 3, a); S.drawHair(c);
    c.cap(J.ns, J.ne, 4.9, 4.1, k.sleeve); c.cap(J.ne, J.nh, 4.1, 3.3, k.sleeve); c.cap(back(J.ne, J.nh, 5), back(J.ne, J.nh, 3.4), 4.4, 4.6, k.cuff); c.ell(J.nh, 3.3, 3.3, 3.3, 2); k.prop(c, J, q);
  },
});
const SK: Pal[0] = [[198, 130, 104], [246, 194, 160], [255, 228, 202]], BR: Pal[0] = [[146, 94, 28], [222, 166, 56], [255, 230, 136]], LI: Pal[0] = [[176, 172, 188], [232, 230, 236], [255, 255, 255]], LE: Pal[0] = [[48, 32, 40], [84, 58, 58], [132, 98, 86]];
const coat = (o: Partial<Ring> = {}): Ring => ({ on: 'hip', r1: 7, r2: 7.6, drop: -5, ang: [52, 80, 108, 136, 164, 196, 224, 252, 280, 308], seg: 4, len: 6.6, flare: .34, m: 1, back: 9, trim: 5, legs: true, ...o });
const volta = helper([Z3, [[74, 36, 104], [116, 62, 152], [172, 116, 204]], SK, [[34, 38, 84], [58, 66, 134], [110, 126, 204]], [[32, 28, 50], [54, 48, 78], [90, 82, 118]], [[140, 70, 34], [212, 122, 62], [255, 194, 128]], LI, LE, [[230, 180, 40], [255, 226, 92], [255, 250, 200]], [[44, 20, 66], [70, 34, 100], [98, 56, 130]]], [coat({ flare: .38 })],
  [[[-1, 9, 5], [58, -20, 0], 3, 4, 4, .9, .6, 3], [[-3, 9, 2], [98, 6, 0], 3, 4.4, 4.2, .9, .55, 3], [[-6, 7, 3], [136, 6, 0], 3, 4.6, 4.2, .9, .5, 3], [[-8, 3, 3], [168, 8, 0], 3, 4.4, 4, .9, .45, 3], [[-7, -1, 4], [204, 8, 0], 3, 4, 3.6, .9, .4, 3], [[1, 8, 6], [10, -30, 0], 2, 3.6, 3.2, 1, .6, 8], [[-4, -9, 3], [196, 8, .1], 6, 4.6, 3, 1.2, .05, 8], [[-4, -10, 0], [214, 8, -.1], 5, 4.6, 3, 1.2, .05, 8]], [[230, 170, 30], [40, 44, 96]],
  { coat: 1, vest: 4, leg: 4, boot: 7, sleeve: 1, cuff: 5, prop(c, J) { c.cap(at(J.ch, J.cu, 7.6, J.s, -3), at(J.ch, J.cu, 7.6, J.f, 3, J.s, 3), 4.3, 4.3, 8); const h = J.fh; for (let i = 0; i < 6; i++) c.cap(at(h, J.cu, i * 2.6 + 1), at(h, J.cu, i * 2.6 + 2.2), 4.2, 4.2, i % 2 ? 6 : 5, 1); c.ell(at(h, J.cu, 18), 2.4, 2.4, 2.4, 8); } });
const darwin = helper([Z3, [[104, 112, 60], [156, 162, 92], [208, 210, 142]], SK, [[134, 84, 34], [202, 144, 66], [246, 202, 120]], [[62, 58, 70], [98, 92, 104], [146, 140, 148]], BR, LI, LE, [[176, 58, 44], [226, 94, 62], [255, 160, 112]], [[62, 70, 44], [90, 98, 58], [122, 130, 82]]], [coat({ seg: 3, len: 6, flare: .3 })],
  [[[-1, 7, 6], [-6, -30, 0], 3, 3.2, 3.2, 1, .5, 3], [[-3, 5, 7], [-34, -20, .1], 3, 3.2, 3, 1, .45, 3], [[-6, 1, 5], [210, 12, 0], 3, 4.2, 3.8, 1.2, .18, 3], [[-6, -2, 2], [226, 10, 0], 3, 4.2, 3.6, 1.2, .16, 3]], [[74, 122, 70], [136, 88, 40]],
  { coat: 1, vest: 6, leg: 4, boot: 7, sleeve: 6, cuff: 7, prop(c, J, q) { const a = (J.rot - J.ha) * D; c.cap(at(J.ch, J.cu, 7.6, J.s, -3), at(J.ch, J.cu, 7.6, J.f, 3, J.s, 3), 3.9, 3.9, 8); c.ell(q(-1, 6.8), 13.4, 2, 12.4, 5, a + .08); c.cap(q(-1, 8.4), q(-1.6, 12), 7.8, 6.6, 5); c.cap(q(-1.2, 8.8), q(-1.3, 9.6), 8.2, 8.1, 8); c.cap(at(J.hip, J.up, 1, J.hs, 8), at(J.hip, J.up, -5, J.hs, 8.6), 4.4, 5, 7, .8); const b = at(J.fs, J.cu, 6.5); c.ell(b, 3.4, 2.7, 2.6, 8, .3); c.ell(add(b, [3, 2, 0]), 2, 2, 2, 8); c.cap(add(b, [4.4, 2, 0]), add(b, [6, 1.6, 0]), .9, .4, 4); } });
const copernicus = helper([Z3, [[122, 28, 44], [184, 46, 58], [232, 104, 96]], SK, [[34, 26, 40], [62, 48, 66], [112, 92, 112]], [[44, 34, 54], [72, 56, 84], [112, 92, 124]], BR, LI, LE, [[244, 170, 60], [255, 220, 110], [255, 250, 210]], [[66, 14, 34], [104, 26, 44], [140, 48, 62]]], [coat({ ang: [30, 62, 96, 130, 164, 196, 230, 264, 298, 330], seg: 5, len: 7, flare: .28, closed: true, trim: 5 }), { on: 'ch', r1: 5.8, r2: 9.4, drop: -7, ang: [40, 80, 122, 160, 200, 238, 280, 320], seg: 2, len: 6, flare: .6, m: 1, back: 9, trim: 5, w: 1 }],
  [[[0, 8, 5], [-20, -30, 0], 3, 3.2, 3.4, 1.2, .5, 3], [[-3, 6, 7], [-46, -20, 0], 3, 3.4, 3.2, 1.2, .45, 3], [[-6, 2, 5], [228, 10, 0], 5, 4.8, 4.4, 1.6, .1, 3], [[-6, -1, 1], [238, 8, 0], 5, 4.8, 4.4, 1.6, .1, 3], [[-4, -2, 7], [256, 4, 0], 4, 4.4, 3.4, 1.4, .14, 3]], [[206, 128, 40], [52, 40, 56]],
  { coat: 1, vest: 4, leg: 4, boot: 7, sleeve: 1, cuff: 5, prop(c, J) { const o = at(J.nh, J.cu, 9); c.ell(o, 3.6, 3.6, 3.6, 8); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, b = (i + 1) / 14 * Math.PI * 2; c.cap([o[0] + Math.cos(a) * 8, o[1] + Math.cos(a) * 2 + Math.sin(a) * 1.4, o[2] + Math.sin(a) * 8], [o[0] + Math.cos(b) * 8, o[1] + Math.cos(b) * 2 + Math.sin(b) * 1.4, o[2] + Math.sin(b) * 8], .7, .7, 5); } } });

// ---------------------------------------------------------------- Faraday: waistcoat, coil gauntlets, a long scarf and a bar magnet
const faraday = helper([Z3, [[150, 70, 26], [226, 138, 44], [255, 206, 112]], SK, [[74, 40, 34], [128, 74, 50], [192, 126, 80]], [[28, 32, 62], [46, 56, 100], [84, 100, 156]], [[130, 58, 34], [206, 108, 62], [255, 188, 134]], LI, [[40, 28, 40], [70, 50, 60], [116, 90, 92]], [[22, 104, 136], [50, 180, 202], [178, 248, 246]], [[92, 38, 26], [138, 62, 38], [178, 96, 56]], [[136, 28, 36], [214, 56, 52], [255, 138, 112]], [[104, 114, 142], [172, 184, 206], [240, 246, 255]]],
  [coat({ ang: [100, 124, 148, 172, 190, 214, 238, 262], seg: 5, len: 6.8, flare: .42 })],
  [[[0, 8, 6], [24, -34, 0], 3, 3.6, 3.4, 1, .5, 3], [[-2, 7, 7], [-10, -36, .1], 3, 3, 3.2, 1, .5, 3], [[-2, 9, 2], [118, -10, 0], 3, 3.8, 4, .9, .45, 3], [[-5, 7, 3], [152, -8, 0], 3, 4.2, 4, .9, .42, 3], [[-7, 3, 3], [182, -6, 0], 3, 4, 3.8, .9, .4, 3], [[-7, -1, 4], [208, -4, 0], 3, 3.8, 3.4, .9, .35, 3], [[-5, -9, 3], [184, 5, .1], 7, 6, 3.6, 2.4, .035, 8], [[-5, -10, -1], [204, 5, -.1], 7, 5.4, 3.6, 2.2, .035, 8]], [[230, 138, 40], [92, 52, 38]],
  { coat: 1, vest: 1, leg: 4, boot: 7, sleeve: 6, cuff: 7, alt: { 1: [[34, 74, 92], [58, 122, 142], [120, 194, 204]], 3: [[120, 96, 60], [186, 158, 96], [240, 218, 150]], 8: [[140, 36, 60], [210, 70, 88], [255, 158, 150]], 9: [[20, 46, 62], [34, 72, 92], [58, 104, 124]] }, blade: (J) => [add(J.nh, J.wd, 4), add(J.nh, J.wd, 29)],
    prop(c, J) {
      c.cap(at(J.ch, J.cu, 7.8, J.s, -4), at(J.ch, J.cu, 7.8, J.f, 3, J.s, 4), 4.8, 4.8, 8); c.cap(at(J.ch, J.cu, 6, J.f, 6.4, J.s, 2), at(J.mid, J.cu, 0, J.f, 7.4, J.s, 2.6), 2.8, 2.2, 8);
      for (const [e, h] of [[J.ne, J.nh], [J.fe, J.fh]] as [V, V][]) for (let i = 0; i < 4; i++) c.cap(mix(e, h, .3 + i * .15), mix(e, h, .36 + i * .15), 4.9 - i * .2, 4.9 - i * .2, i % 2 ? 7 : 5);
      const h = J.nh, d = J.wd; c.cap(add(h, d, -5), add(h, d, 4), 1.8, 1.8, 7); const n: V = [-d[1], d[0], 0], U = (a: number): V => at(h, d, 13 - Math.sin(a) * 7, n, Math.cos(a) * 6.2); for (let i = 0; i < 6; i++) c.cap(U(i * Math.PI / 6), U((i + 1) * Math.PI / 6), 2.7, 2.7, 10); for (const g of [1, -1]) { c.cap(at(h, d, 13, n, 6.2 * g), at(h, d, 22, n, 6 * g), 2.7, 2.7, 10); c.cap(at(h, d, 23, n, 6 * g), at(h, d, 28, n, 6 * g), 2.7, 2.6, 11); } c.ell(add(h, d, 5), 2.2, 2.2, 2.6, 5);
    } });

// ---------------------------------------------------------------- Mozi: plain robe, rust sash and the box that turns into anything
const MP: Pal = [Z3, [[36, 42, 66], [66, 76, 110], [114, 130, 170]], [[190, 122, 92], [238, 184, 144], [255, 220, 184]], [[28, 24, 38], [54, 48, 68], [106, 98, 126]], [[78, 62, 58], [126, 106, 92], [182, 162, 136]], [[128, 84, 30], [204, 148, 58], [255, 224, 138]], [[176, 166, 160], [230, 224, 212], [255, 253, 244]], [[46, 32, 36], [80, 56, 52], [128, 96, 78]], [[146, 52, 28], [214, 94, 42], [255, 164, 92]], [[104, 36, 26], [160, 62, 36], [208, 104, 62]], [[118, 70, 40], [186, 122, 66], [244, 192, 120]], [[72, 42, 36], [118, 74, 50], [170, 118, 78]]];
const mozi: Model = {
  dim: { ...DIM, spine: 20.5, shw: 8.6, blade: 48, grip: true }, pal: pack(MP), alt: mk(MP, { 1: [[84, 62, 50], [142, 112, 84], [204, 174, 132]], 8: [[30, 84, 84], [48, 138, 130], [124, 206, 186]], 9: [[24, 58, 64], [38, 94, 98], [72, 140, 138]], 3: [[70, 66, 84], [120, 116, 140], [188, 186, 206]] }), flat: 0, tcol: 'o', weapon: true, face: [[150, 92, 40], [40, 34, 50]],
  rings: [{ on: 'hip', r1: 7, r2: 7.8, drop: -5, ang: [16, 52, 88, 124, 160, 200, 236, 272, 308, 344], seg: 4, len: 7, flare: .4, m: 1, back: 9, trim: 9, legs: true, closed: true }],
  strands: [[[1, 8, 5], [-4, -34, 0], 3, 3, 3, 1, .5, 3], [[-2, 7, 7], [-40, -26, .1], 3, 3.4, 3, 1, .45, 3], [[-5, 3, 7], [262, 6, .1], 4, 4, 2.8, .9, .2, 3], [[-4, 13, 1], [190, 18, 0], 5, 5, 3.6, 1, .1, 3], [[-4, 13, -1], [206, 16, -.1], 5, 4.8, 3.4, 1, .1, 3], [[-5, 11, 3], [196, 12, .2], 4, 4.4, 1.8, 1, .06, 8]],
  blade: (J, p) => [add(J.nh, J.wd, 16 + p[39] * .5), add(J.nh, J.wd, 52 + p[39])],
  draw(c, J, p, S) {
    const { hip, up, mid, ch, cu, hd, f, s, hf, hs } = J;
    for (const k of ['f', 'n'] as const) { const l = J[`${k}l`], q = J[`${k}k`], a = J[`${k}a`]; c.cap(l, q, 6, 4.8, 4); c.cap(q, a, 4.8, 3.6, 4); for (const t of [.45, .7, .95]) c.cap(mix(q, a, t - .06), mix(q, a, t), 4.6 - t * .5, 4.5 - t * .5, 6); c.cap(J[`${k}q`], J[`${k}t`], 3, 2.4, 7); }
    c.cap(hip, at(hip, up, 4), 6.8, 6.6, 1); c.cap(at(hip, up, 5), mid, 6.8, 7.4, 1, .85); c.cap(mid, ch, 7.4, 8.4, 1, .85); c.cap(at(hip, up, 5.6, hs, -5), at(hip, up, 5.6, hs, 5), 5.3, 5.3, 8); c.cap(at(hip, up, 7, hs, -5), at(hip, up, 7, hs, 5), 5, 5, 9);
    c.cap(at(ch, cu, 8, f, 2, s, -5), at(mid, cu, -1, f, 6.4, s, 3.4), 2.2, 2.6, 6); c.cap(at(ch, cu, 8, f, 3.4, s, 5.4), at(mid, cu, -2, f, 6.8, s, -2), 2.4, 2.6, 9); c.cap(at(hip, up, 4, hf, 6.8, hs, 4), at(hip, up, -9, hf, 9, hs, 5), 1.7, 2.4, 8);
    const sleeve = (a: V, e: V, h: V) => { c.cap(a, e, 5, 4.8, 1); c.cap(e, mix(e, h, .5), 4.7, 5.6, 1); c.cap(mix(e, h, .46), mix(e, h, .54), 5.9, 6, 9); c.cap(mix(e, h, .56), mix(e, h, .82), 3.6, 3.2, 6); c.cap(mix(e, h, .84), h, 2.8, 2.8, 2); c.ell(h, 3.4, 3.4, 3.4, 2); };
    sleeve(J.fs, J.fe, J.fh); S.drawRing(c, 0); c.cap(at(ch, cu, 3), hd, 3.3, 3.3, 2); c.cap(at(ch, cu, 7.8, s, -3), at(ch, cu, 7.8, f, 2.4, s, 3), 4, 4, 6);
    const a = (J.rot - J.ha) * D, q = (x: number, y: number, z = 0) => add(hd, rot2(x, y, z, a)); c.ell(hd, 7.4, 8.7, 7.4, 2, a); c.ell(q(-2.3, 2.7, -.8), 8.6, 8.4, 8.4, 3, a); c.ell(q(-3, 12.6), 5, 4.6, 5, 3, a); c.cap(q(-2.6, 8.8), q(-2.8, 10), 4.4, 4.2, 8); c.cap(q(-10, 13.6, 2), q(4, 12, 3), .9, .9, 5); S.drawHair(c);
    sleeve(J.ns, J.ne, J.nh); c.ell(at(J.ns, cu, 1.6, s, 1.6), 6.4, 5, 5.4, 10, a); c.ell(at(J.ns, cu, 2, s, 4), 2, 2, 3.4, 5);
    const h = J.nh, d = J.wd, pl = p[39], o = add(h, d, 28); c.cap(add(h, d, -4), add(h, d, 8), 1.8, 1.8, 7); c.box(o, d, 21, 8, 6.6, 10); for (const t of [-18, -1, 16]) c.box(add(o, d, t), d, 1.9, 8.7, 7.2, t === -1 ? 11 : 5);
    c.ell(at(o, d, 7.6, [0, 0, 1], 5.4), 4.6, 4.6, 3.4, 5); c.ell(at(o, d, 7.6, [0, 0, 1], 7), 2, 2, 2.6, 11); if (pl > 1) { c.box(add(h, d, 48 + pl * .5), d, pl * .5, 4, 3.6, 11); c.cap(add(h, d, 46 + pl), add(h, d, 50 + pl), 7, 7.6, 5); }
  },
};
export const MODELS: Record<string, Model> = { newton, anning, faraday, mozi, volta, darwin, copernicus };

const col = (c: number[]) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0, K = col([26, 20, 40]), WT = col([255, 255, 255]), LP = col([170, 84, 74]), IN = col([150, 46, 50]), TG = col([226, 110, 100]);
/** Pixel face on the head, turned with it and hidden where something covers it. mood: n calm, a fierce, x hurt, z closed, s smile. */
export function drawFace(c: Raster, J: Joints, M: Model, mood: string, dir: 1 | -1) {
  const a = (J.rot - J.ha) * D, hd = J.hd, I = col(M.face[0]), B = col(M.face[1]), put = (u: number, v: number, k: number) => { const q = rot2(u - .6, v, 0, a), x = Math.floor(hd[0] + q[0] + c.ox), y = Math.floor(c.oy - hd[1] - q[1]), i = y * c.w + x; if (x > 0 && x < c.w && y > 0 && y < c.h && (c.m[i] === 2 || c.m[i] === 3) && c.z[i] > hd[2] - 2) c.px[i] = k; }; void dir;
  if (mood === 'x') { for (const [u, v, k] of [[1, 0, K], [2, 1, K], [3, 0, K], [6, 0, K], [7, 1, K], [3, -5, LP], [4, -5, LP], [4, -6, LP]]) put(u, v, k); return; }
  if (mood === 'z') { for (const [u, v, k] of [[1, 0, K], [2, 0, K], [3, 0, K], [6, 0, K], [7, 0, K], [4, -5, LP], [5, -5, LP]]) put(u, v, k); return; }
  for (const [u, v, k] of [[1, 2, K], [2, 2, K], [3, 2, K], [1, 1, WT], [2, 1, I], [3, 1, K], [1, 0, WT], [2, 0, I], [3, 0, K], [2, -1, K], [3, -1, K], [6, 2, K], [7, 2, K], [6, 1, I], [7, 1, K], [6, 0, I], [7, 0, K], [6, -1, K]]) put(u, v, k);
  for (const [u, v, k] of mood === 'a' ? [[0, 5, B], [1, 5, B], [2, 4, B], [3, 4, B], [6, 4, B], [7, 5, B], [3, -5, K], [4, -5, IN], [5, -5, K], [4, -6, TG]] : mood === 's' ? [[1, 4, B], [2, 5, B], [3, 4, B], [6, 4, B], [7, 4, B], [3, -5, LP], [4, -6, LP], [5, -5, LP]] : [[1, 4, B], [2, 4, B], [3, 4, B], [6, 4, B], [7, 4, B], [4, -5, LP], [5, -5, LP]]) put(u, v, k);
}
