/** What every character model is made of: the interface, shared colours and the parts bodies are put together from. */
import { pack, type Pal, type Pen, type V } from './raster.ts';
import { add, at, norm, rot2, type Dim, type Joints, type Pose, type Ring, type Soft, type Strand } from './rig.ts';
export const D = Math.PI / 180;
export type Eye = 'big' | 'lady' | 'round' | 'stern' | 'narrow' | 'old' | 'kind' | 'deep' | 'almond' | 'heavy';
/** The face. w, h: half width and height of the skull. y: how high the brows sit. mouth: beard means only a shout shows. age: 0 young, 1 lined, 2 old. */
export interface Look { w: number; h: number; iris: number[]; eye: Eye; y?: number; thick?: boolean; mouth?: 'skin' | 'beard' | 'lips'; age?: number; glasses?: boolean; blush?: boolean }
/** size: height against the average. hk: size of the head against the body. mat: which materials shine (see KIND). */
export interface Model { size: number; hk: number; dim: Dim; pal: Uint32Array; alt: Uint32Array; mat: string; rings: Ring[]; strands: Strand[]; tcol: 'w' | 'o'; weapon: boolean; blade(J: Joints, p: Pose): [V, V]; draw(c: Pen, J: Joints, p: Pose, s: Soft): void; face: Look }
export type Q = (x: number, y: number, z?: number) => V;
/** Colours and surfaces of a model; o holds what changes in the second outfit. */
export const skin = (p: Pal, mat: string, o: Record<number, Pal[0]> = {}): Pick<Model, 'pal' | 'alt' | 'mat'> => ({ mat, pal: pack(p), alt: pack(p.map((t, i) => o[i] ?? t)) });
export const Z3: Pal[0] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], DIM: Dim = { thigh: 21.5, shin: 21.5, arm: 14.5, fore: 14.5, spine: 21, neck: 18.5, shw: 9, hipw: 4.4, blade: 46 };
export const back = (a: V, b: V, k: number): V => { const u = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); return add(b, u, -k); }, mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const BR: Pal[0] = [[146, 94, 28], [222, 166, 56], [255, 230, 136]], LI: Pal[0] = [[176, 172, 188], [232, 230, 236], [255, 255, 255]], LE: Pal[0] = [[48, 32, 40], [84, 58, 58], [132, 98, 86]];
export const coat = (o: Partial<Ring> = {}): Ring => ({ on: 'hip', r1: 7, r2: 7.6, drop: -5, ang: [52, 80, 108, 136, 164, 196, 224, 252, 280, 308], seg: 4, len: 6.6, flare: .34, m: 1, back: 9, trim: 5, legs: true, ...o });
export const ALL = [14, 50, 86, 122, 158, 202, 238, 274, 310, 346];

/** Legs. r: hip, knee, ankle. boot: where it begins on the shin (0 knee, 1 ankle), its material, and one for the turned-down top. */
export const legs = (c: Pen, J: Joints, o: { r?: [number, number, number]; up: number; low: number; boot?: [number, number, number?]; shoe: number; foot?: [number, number]; sole?: number }) => {
  const [a, b, d] = (o.r ?? [6, 4.7, 3.5]).map((v) => v * .9), [g, h] = (o.foot ?? [3, 2.3]).map((v) => v * .88); for (const e of ['f', 'n'] as const) {
    const l = J[`${e}l`], k = J[`${e}k`], n = J[`${e}a`], q = J[`${e}q`], t = J[`${e}t`]; c.cap(l, mix(l, k, .55), a, (a + b) * .53, o.up); c.cap(mix(l, k, .55), k, (a + b) * .53, b, o.up); const calf = mix(k, n, .34), w: V = [k[0] - n[0], k[1] - n[1], 0], u = norm(w), bk: V = [-u[1], u[0], 0], cf = add(calf, bk, .9);
    c.cap(k, cf, b * .98, b * .96, o.low); c.cap(cf, n, b * .96, d, o.low); if (o.boot) { const [p, m, top] = o.boot, P = mix(k, n, p), r = b + (d - b) * p; c.cap(P, n, r + .5, d + .3, m); if (top !== undefined) c.cap(mix(k, n, p - .07), mix(k, n, p + .05), r + .9, r + .8, top); }
    // heel, instep and toe, on a thin sole
    const f = norm([t[0] - q[0], t[1] - q[1], t[2] - q[2]]), dn: V = [f[1], -f[0], 0], heel = add(q, f, -1.2); c.cap(heel, q, g * .92, g, o.shoe); c.cap(n, mix(q, t, .55), d * .92, h * .95, o.boot ? o.boot[1] : o.shoe); c.cap(q, add(t, f, .8), g, h * .82, o.shoe); if (o.sole !== undefined) { c.cap(add(heel, dn, g * .8), add(t, dn, h * .62), .8, .7, o.sole); }
  }
};
/** A closed hand and its thumb. d: direction of what it holds. */
export const fist = (c: Pen, h: V, d: V, r: number, m: number) => { const n: V = [-d[1], d[0], 0]; c.ell(h, r, r * .96, r, m, Math.atan2(d[1], d[0])); c.cap(at(h, d, -r * .5, n, r * .7, [0, 0, 1], r * .5), at(h, d, r * .7, n, r * .4, [0, 0, 1], r * .8), r * .42, r * .36, m); };
/** Trunk from hip to chest: three radii, the material of the hips and of the body. sq flattens it front to back. */
export const trunk = (c: Pen, J: Joints, r: [number, number, number, number], hips: number, body: number, sq = .85) => { c.cap(at(J.hip, J.up, -1), at(J.hip, J.up, 4), r[0], r[0] - .2, hips); c.cap(at(J.hip, J.up, 5), J.mid, r[1], r[2], body, sq); c.cap(J.mid, J.ch, r[2], r[3], body, sq); };
export const belt = (c: Pen, J: Joints, y: number, w: number, r: number, m: number) => c.cap(at(J.hip, J.up, y, J.hs, -w), at(J.hip, J.up, y, J.hs, w), r, r, m);
/** An arm: radii at shoulder, elbow, wrist; upper and lower material; cuff [from, to, radius, material] along the forearm. hold: direction of the thing in the hand. */
export const arm = (c: Pen, a: V, e: V, h: V, r: [number, number, number], up: number, low: number, cuffs: [number, number, number, number][] = [], hand = 3.3, skin = 2, hold?: V) => {
  const [p, q, w] = r.map((v) => v * .9), d = norm([h[0] - e[0], h[1] - e[1], h[2] - e[2]]); c.cap(a, mix(a, e, .5), p, (p + q) * .52, up); c.cap(mix(a, e, .5), e, (p + q) * .52, q * .94, up); c.cap(e, mix(e, h, .3), q * .94, q * .98, low); c.cap(mix(e, h, .3), mix(e, h, .84), q * .98, w, low); for (const [f, g, k, m] of cuffs) c.cap(mix(e, h, f), mix(e, h, g), k * .92, k * .92, m); c.cap(mix(e, h, .78), h, w * .8, hand * .66, skin); fist(c, h, hold ?? [-d[1], d[0], 0], hand * .86, skin);
};
/** Points on the head: x towards the face, y up, z towards the viewer; and the angle the head is turned to. */
export const headOf = (J: Joints): [Q, number] => { const a = (J.rot - J.ha) * D; return [(x, y, z = 0) => add(J.hd, rot2(x, y, z, a)), a]; };
/** The bare head. Everything drawn after it, up to the hair that hangs, belongs to the head and shares its scale. */
export const skull = (c: Pen, J: Joints, M: Model, o: { jaw?: [number, number, number, number]; nose?: [number, number, number, number, number, number]; ear?: [number, number, number]; neck?: number; m?: number } = {}): [Q, number] => {
  const [q, a] = headOf(J), { w, h } = M.face, nk = o.neck ?? 3.2; c.cap(at(J.ch, J.cu, 3), J.hd, nk, nk, 2); c.grp(J.hd, M.hk); c.ell(J.hd, w, h, w, o.m ?? 2, a); if (o.jaw) c.ell(q(o.jaw[0], o.jaw[1], 1.4), o.jaw[2], o.jaw[3], o.jaw[2] + .4, 2, a);
  if (o.nose) { const [x0, y0, x1, y1, r0, r1] = o.nose; c.cap(q(x0, y0, 5), q(x1, y1, 5.4), r0 * .9, r1 * .8, 2); } if (o.ear) c.ell(q(o.ear[0], o.ear[1], 6.6), o.ear[2] * .62, o.ear[2], 1.3, 2, a); return [q, a];
};
/** Pointed tufts of hair: from, to, thickness at the root. */
export const tufts = (c: Pen, q: Q, m: number, L: number[][]) => { for (const [x, y, z, u, v, w, r] of L) { const p = q(x, y, z), e = q(u, v, w), h = mix(p, e, .55); c.cap(p, h, r, r * .72, m); c.cap(h, e, r * .72, .3, m); } };
/** Several balls of one material: curls, fur, clouds of hair. Each is x, y, z, radius. */
export const balls = (c: Pen, q: Q, m: number, L: number[][]) => { for (const [x, y, z, r, ry] of L) c.ell(q(x, y, z), r, ry ?? r, r, m); };
export const loop = (c: Pen, n: number, f: (a: number) => V, r: number, m: number) => { for (let i = 0; i < n; i++) c.cap(f(i / n * Math.PI * 2), f((i + 1) / n * Math.PI * 2), r, r, m); };
const TP = new Float32Array(18), TN = new Float32Array(18);
/** A flat piece spanned by points, seen from either side. */
export function sheet(c: Pen, pts: V[], faces: number[][], m: number[], n: V = [-.3, .4, .85]) { pts.forEach((p, i) => { TP.set(p, i * 3); TN.set([n[0] + (i % 2) * .2, n[1] - (i % 3) * .14, n[2]], i * 3); }); faces.forEach(([a, b, d], i) => c.tri(TP, TN, a, b, d, m[i % m.length], m[i % m.length])); }
export const side = (d: V): V => [-d[1], d[0], 0];
export const chain = (c: Pen, a: V, b: V, n: number, sag: number, r: number, m: number) => { let q = a; for (let i = 1; i <= n; i++) { const t = i / n, p: V = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t]; c.cap(q, p, r, r, m); q = p; } };
