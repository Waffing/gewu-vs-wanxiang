/** What every character model is made of: the interface, shared colours and one general body plan. */
import { Raster, pack, type Pal, type V } from './raster.ts';
import { add, at, norm, rot2, type Dim, type Joints, type Pose, type Ring, type Soft, type Strand } from './rig.ts';
export const D = Math.PI / 180;
export interface Model { dim: Dim; pal: Uint32Array; alt: Uint32Array; flat: number; rings: Ring[]; strands: Strand[]; tcol: 'w' | 'o'; weapon: boolean; blade(J: Joints, p: Pose): [V, V]; draw(c: Raster, J: Joints, p: Pose, s: Soft): void; face: [number[], number[]] }
export const mk = (p: Pal, o: Record<number, Pal[0]>) => pack(p.map((t, i) => o[i] ?? t)), Z3: Pal[0] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], DIM: Dim = { thigh: 21.5, shin: 21.5, arm: 14.5, fore: 14.5, spine: 21, neck: 18.5, shw: 9, hipw: 4.4, blade: 46 };
export const back = (a: V, b: V, k: number): V => { const u = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); return add(b, u, -k); }, mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export interface Kit { coat: number; vest: number; leg: number; boot: number; sleeve: number; cuff: number; alt?: Record<number, Pal[0]>; blade?: Model['blade']; prop(c: Raster, J: Joints, q: (x: number, y: number, z?: number) => V): void }
/** One body plan for the assistants; colours, hair, coat and props set them apart. Materials: 1 coat 2 skin 3 hair 4 dark 5 brass 6 linen 7 leather 8 accent 9 lining. */
export const helper = (pal: Pal, rings: Ring[], strands: Strand[], face: Model['face'], k: Kit): Model => ({
  dim: { ...DIM, spine: 20, shw: 8.4 }, pal: pack(pal), alt: mk(pal, k.alt ?? {}), flat: 1 << 8, tcol: 'w', weapon: !!k.blade, face, rings, strands, blade: k.blade ?? ((J) => [J.nh, J.nh]),
  draw(c, J, _p, S) {
    const { hip, up, mid, ch, cu, hd, f, s, hf, hs } = J; for (const e of ['f', 'n'] as const) { const m = mix(J[`${e}k`], J[`${e}a`], .3); c.cap(J[`${e}l`], J[`${e}k`], 5.8, 4.6, k.leg); c.cap(J[`${e}k`], m, 4.6, 4.4, k.leg); c.cap(m, J[`${e}a`], 4.6, 3.6, k.boot); c.cap(J[`${e}q`], J[`${e}t`], 3.1, 2.4, k.boot); }
    c.cap(hip, at(hip, up, 4), 6.4, 6.2, k.leg); c.cap(at(hip, up, 5), mid, 6.2, 7, k.vest, .85); c.cap(mid, ch, 7, 7.9, k.vest, .85); c.cap(at(hip, up, 4.6, hs, -4.8), at(hip, up, 4.6, hs, 4.8), 4.6, 4.6, 7); c.ell(at(hip, up, 4.6, hf, 7), 1.9, 2, 1.6, 5); c.cap(at(hip, up, 7, hf, 4.4), at(ch, cu, 3, f, 5.6), 2.2, 3, 6); for (const g of [1, -1]) c.cap(at(hip, up, 6, hf, 3.6, hs, 5 * g), at(ch, cu, 4, f, 4, s, 6.4 * g), 2.2, 2.8, k.coat);
    c.cap(J.fs, J.fe, 4.7, 3.9, k.sleeve); c.cap(J.fe, back(J.fe, J.fh, 2.4), 3.9, 3.2, k.sleeve); c.cap(back(J.fe, J.fh, 5), back(J.fe, J.fh, 3.4), 4.2, 4.4, k.cuff); c.ell(J.fh, 3.2, 3.2, 3.2, 2); S.rings.forEach((_, i) => S.drawRing(c, i));
    c.cap(at(ch, cu, 3), hd, 3.2, 3.2, 2); const a = (J.rot - J.ha) * D, q = (x: number, y: number, z = 0) => add(hd, rot2(x, y, z, a)); c.ell(hd, 7.3, 8.6, 7.3, 2, a); c.ell(q(-2.4, 2.6, -.8), 8.6, 8.4, 8.4, 3, a); S.drawHair(c);
    c.cap(J.ns, J.ne, 4.9, 4.1, k.sleeve); c.cap(J.ne, back(J.ne, J.nh, 2.4), 4.1, 3.3, k.sleeve); c.cap(back(J.ne, J.nh, 5), back(J.ne, J.nh, 3.4), 4.4, 4.6, k.cuff); c.ell(J.nh, 3.3, 3.3, 3.3, 2); k.prop(c, J, q);
  },
});
export const SK: Pal[0] = [[198, 130, 104], [246, 194, 160], [255, 228, 202]], BR: Pal[0] = [[146, 94, 28], [222, 166, 56], [255, 230, 136]], LI: Pal[0] = [[176, 172, 188], [232, 230, 236], [255, 255, 255]], LE: Pal[0] = [[48, 32, 40], [84, 58, 58], [132, 98, 86]];
export const coat = (o: Partial<Ring> = {}): Ring => ({ on: 'hip', r1: 7, r2: 7.6, drop: -5, ang: [52, 80, 108, 136, 164, 196, 224, 252, 280, 308], seg: 4, len: 6.6, flare: .34, m: 1, back: 9, trim: 5, legs: true, ...o });
