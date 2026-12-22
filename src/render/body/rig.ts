import { Raster, type V } from './raster.ts';
/** Pose channels. A pose is a flat array, so blending and springs are one loop. */
export const CH = { ox: 0, oy: 1, hx: 2, hy: 3, lean: 4, yaw: 5, twist: 6, head: 7, nh: 8, fh: 11, nf: 14, ff: 17, np: 20, fp: 21, rot: 22, w: 23, wz: 24, vx: 25, vy: 26, nk: 27, fk: 30, ne: 33, fe: 36, pull: 39, sp: 40, sh: 41 } as const;
export const NC = 42; export type Pose = Float64Array; export type Key = keyof typeof CH; export type Part = Partial<Record<Key, number | number[]>> & { face?: string };
export const BASE: Part = { hy: 45, lean: 6, yaw: 34, nh: [20, -12, 14], fh: [12, -14, -12], nf: [12, 0, 6], ff: [-16, 0, -6], w: 30, nk: [1, .2, .25], fk: [1, .2, -.1], ne: [-.5, -1, .5], fe: [-.6, -1, -.5] };
export function put(p: Pose, q: Part): Pose { for (const k in q) { if (k === 'face') continue; const v = q[k as Key]!, i = CH[k as Key]; if (typeof v === 'number') p[i] = v; else for (let j = 0; j < v.length; j++) p[i + j] = v[j]; } return p; }
const D = Math.PI / 180, { cos, sin, sqrt, hypot, max, min } = Math;
export const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const rot2 = (x: number, y: number, z: number, a: number): V => { const c = cos(a), s = sin(a); return [x * c - y * s, x * s + y * c, z]; };
/** Point from a base plus multiples of three directions. */
export const at = (o: V, u: V, a: number, f?: V, b = 0, s?: V, c = 0): V => [o[0] + u[0] * a + (f ? f[0] * b : 0) + (s ? s[0] * c : 0), o[1] + u[1] * a + (f ? f[1] * b : 0) + (s ? s[1] * c : 0), o[2] + u[2] * a + (f ? f[2] * b : 0) + (s ? s[2] * c : 0)];
export const norm = (v: V): V => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

function ik(a: V, tx: number, ty: number, tz: number, l1: number, l2: number, px: number, py: number, pz: number): [V, V] {
  const dx = tx - a[0], dy = ty - a[1], dz = tz - a[2], L0 = hypot(dx, dy, dz) || 1e-6, ux = dx / L0, uy = dy / L0, uz = dz / L0, L = min(max(L0, Math.abs(l1 - l2) + .5), l1 + l2 - .15), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(0, l1 * l1 - x * x)), k = px * ux + py * uy + pz * uz; let qx = px - ux * k, qy = py - uy * k, qz = pz - uz * k; const n = hypot(qx, qy, qz); if (n > 1e-4) { qx /= n; qy /= n; qz /= n; } else { qx = qy = 0; qz = 1; }
  return [[a[0] + ux * x + qx * h, a[1] + uy * x + qy * h, a[2] + uz * x + qz * h], [a[0] + ux * L, a[1] + uy * L, a[2] + uz * L]];
}
export interface Joints { hip: V; up: V; mid: V; ch: V; cu: V; hd: V; ha: number; f: V; s: V; hf: V; hs: V; ns: V; fs: V; ne: V; nh: V; fe: V; fh: V; nl: V; fl: V; nk: V; na: V; fk: V; fa: V; nt: V; nq: V; ft: V; fq: V; wd: V; rot: number }
export interface Ring { on: 'hip' | 'ch'; r1: number; r2: number; drop: number; ang: number[]; seg: number; len: number; flare: number; m: number; back: number; trim: number; legs?: boolean; closed?: boolean; w?: number }
export type Strand = [V, V, number, number, number, number, number, number];   // offset, direction (deg, bend, z), segments, length, radii, stiffness, material
export interface Dim { thigh: number; shin: number; arm: number; fore: number; spine: number; neck: number; shw: number; hipw: number; blade: number; grip?: boolean }

export function joints(p: Pose, S: Dim): Joints {
  const hip: V = [p[2], p[3], 0], sp = p[40] * D, le = p[4] * D, l0 = le - sp * .5, l1 = le + sp * .5, up: V = [sin(l0), cos(l0), 0], cu: V = [sin(l1), cos(l1), 0], mid = at(hip, up, S.spine * .5), ch = at(mid, cu, S.spine * .5), hl = (p[4] * .45 + p[40] * .3 + p[7]) * D;
  const hd: V = [ch[0] + sin(hl) * S.neck + 2.2, ch[1] + cos(hl) * S.neck, 1.5], ya = (p[5] + p[6]) * D, yh = p[5] * .75 * D; let f: V = [cos(ya), 0, sin(ya)]; const s: V = [-sin(ya), 0, cos(ya)], k = f[0] * cu[0]; f = norm([f[0] - cu[0] * k, -cu[1] * k, f[2]]);
  let hf: V = [cos(yh), 0, sin(yh)]; const hs: V = [-sin(yh), 0, cos(yh)], k2 = hf[0] * up[0]; hf = norm([hf[0] - up[0] * k2, -up[1] * k2, hf[2]]);
  const sy = 4 + p[41], ns = at(ch, cu, sy, s, S.shw), fs = at(ch, cu, sy, s, -S.shw), wa = p[23] * D, wz = p[24] * D, wd: V = [cos(wa) * cos(wz), sin(wa) * cos(wz), sin(wz)];
  const [ne, nh] = ik(ns, ch[0] + p[8], ch[1] + p[9], ch[2] + p[10], S.arm, S.fore, p[33], p[34], p[35]); let fx = ch[0] + p[11], fy = ch[1] + p[12], fz = ch[2] + p[13];
  if (S.grip) { const t = max(-15, min(S.blade - 12, (fx - nh[0]) * wd[0] + (fy - nh[1]) * wd[1] + (fz - nh[2]) * wd[2])), gx = nh[0] + wd[0] * t, gy = nh[1] + wd[1] * t, gz = nh[2] + wd[2] * t, d = hypot(fx - gx, fy - gy, (fz - gz) * .35), g = max(0, min(1, (15 - d) / 6)); fx += (gx - fx) * g; fy += (gy - fy) * g; fz += (gz - fz) * g; }
  const [fe, fh] = ik(fs, fx, fy, fz, S.arm, S.fore, p[36], p[37], p[38]), nl = at(hip, hs, S.hipw), fl = at(hip, hs, -S.hipw);
  const leg = (o: V, i: number, a: number, q: number): V[] => { const r = a * D, sn = sin(r), c = cos(r), [kn, e] = ik(o, p[i] - sn * 3, p[i + 1] + 4.2 + Math.abs(sn) * 3, p[i + 2], S.thigh, S.shin, p[q], p[q + 1], p[q + 2]); return [kn, e, [e[0] + c * 7.5, e[1] - 2.2 * c - sn * 7.5, e[2] + .6], [e[0] - c * 1.2, e[1] - 2, e[2]]]; };
  const [nk, na, nt, nq] = leg(nl, 14, p[20], 27), [fk, fa, ft, fq] = leg(fl, 17, p[21], 30), J: Joints = { hip, up, mid, ch, cu, hd, ha: p[7] + p[4] * .35 + p[40] * .3, f, s, hf, hs, ns, fs, ne, nh, fe, fh, nl, fl, nk, na, fk, fa, nt, nq, ft, fq, wd, rot: p[22] };
  const r = p[22] * D, X = p[2], Y = p[3] + 6, c = cos(r), n = sin(r), dirs = [up, cu, f, s, hf, hs, wd], pts = [hip, mid, ch, hd, ns, fs, ne, nh, fe, fh, nl, fl, nk, na, fk, fa, nt, nq, ft, fq];
  if (r !== 0) { for (const v of dirs) { const x = v[0] * c - v[1] * n; v[1] = v[0] * n + v[1] * c; v[0] = x; } for (const v of pts) { const x = v[0] - X, y = v[1] - Y; v[0] = X + x * c - y * n; v[1] = Y + x * n + y * c; } } for (const v of pts) { v[0] += p[0]; v[1] += p[1]; } return J;
}

/** Cloth ring and hair strands with verlet motion in the fighter's own frame. */
export class Soft {
  rings: { r: Ring; n: number; k: number; P: Float32Array; Q: Float32Array; N: Float32Array; A: Float32Array }[]; hair: { s: Strand; P: Float32Array; Q: Float32Array }[]; fresh = true;
  constructor(rings: Ring[], strands: Strand[]) { this.rings = rings.map((r) => { const n = r.ang.length, k = r.seg + 1; return { r, n, k, P: new Float32Array(n * k * 3), Q: new Float32Array(n * k * 3), N: new Float32Array(n * k * 3), A: new Float32Array(n * 6) }; }); this.hair = strands.map((s) => ({ s, P: new Float32Array((s[2] + 1) * 3), Q: new Float32Array((s[2] + 1) * 3) })); }
  private anchors(J: Joints, o: Soft['rings'][0]) { const { r, A } = o, hip = r.on === 'hip', c = hip ? J.hip : J.ch, f = hip ? J.hf : J.f, s = hip ? J.hs : J.s, u = hip ? J.up : J.cu; r.ang.forEach((g, i) => { const a = g * D, k1 = cos(a) * r.r1, k2 = sin(a) * r.r2, x = f[0] * k1 + s[0] * k2, y = f[1] * k1 + s[1] * k2, z = f[2] * k1 + s[2] * k2, l = hypot(x, y, z) || 1; A[i * 6] = c[0] + x - u[0] * r.drop; A[i * 6 + 1] = c[1] + y - u[1] * r.drop; A[i * 6 + 2] = c[2] + z - u[2] * r.drop; A[i * 6 + 3] = x / l; A[i * 6 + 4] = y / l; A[i * 6 + 5] = z / l; }); return u; }
  private rest(J: Joints, s: Strand, out: Float32Array) { const a = (-J.ha + J.rot) * D, c = cos(a), n = sin(a); let x = s[0][0], y = s[0][1], z = s[0][2]; for (let i = 0; i <= s[2]; i++) { if (i) { const g = (s[1][0] + s[1][1] * (i - 1)) * D; x += cos(g) * s[3]; y += sin(g) * s[3]; z += s[1][2] * s[3]; } out[i * 3] = J.hd[0] + x * c - y * n; out[i * 3 + 1] = J.hd[1] + x * n + y * c; out[i * 3 + 2] = J.hd[2] + z; } }
  reset(J: Joints) { for (const o of this.rings) { const u = this.anchors(J, o); for (let i = 0; i < o.n; i++) for (let q = 0; q < o.k; q++) for (let d = 0; d < 3; d++) o.P[(i * o.k + q) * 3 + d] = o.A[i * 6 + d] + (o.A[i * 6 + 3 + d] * o.r.flare - u[d]) * o.r.len * q; o.Q.set(o.P); } for (const o of this.hair) { this.rest(J, o.s, o.P); o.Q.set(o.P); } this.fresh = false; }
  /** The figure turned round: mirror everything so nothing jumps on screen. */
  mirror() { for (const o of [...this.rings, ...this.hair]) for (let i = 0; i < o.P.length; i += 3) { o.P[i] = -o.P[i]; o.Q[i] = -o.Q[i]; } }
  /** dx, dy: how far the figure itself moved this tick. It is felt as inertia and wind. */
  step(J: Joints, dx: number, dy: number, wx = 0, wy = 0) {
    if (this.fresh) { this.reset(J); for (let i = 0; i < 40; i++) this.step(J, 0, 0, wx, wy); return; } const lim = (v: number) => max(-14, min(14, v)); dx = lim(dx); dy = lim(dy); const ax = -dx * .42, ay = -dy * .42, WX = wx - dx * .58, WY = wy - dy * .58, R = this.tmp;
    const limbs: [V, V, number][] = [[J.nl, J.nk, 8.6], [J.nk, J.na, 6.6], [J.fl, J.fk, 8.6], [J.fk, J.fa, 6.6]];
    for (const o of this.rings) {
      const { r, n, k, P, Q, A } = o, u = this.anchors(J, o), L = r.len, w = .045 * (r.w ?? 1), fl = L / hypot(1, r.flare);
      for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], vx = (x - Q[i] + ax * .12) * .87, vy = (y - Q[i + 1] + ay * .12) * .87, vz = (z - Q[i + 2]) * .87; Q[i] = x; Q[i + 1] = y; Q[i + 2] = z; P[i] = x + vx + (WX - vx) * w; P[i + 1] = y + vy - .42 + (WY - vy) * w; P[i + 2] = z + vz * (1 - w); }
      const nat = this.nat; for (let i = 0; i < n; i++) { const j = (i + 1) % n; let s = 0; for (let d = 0; d < 3; d++) { const v = A[i * 6 + d] + A[i * 6 + 3 + d] * r.flare * L - A[j * 6 + d] - A[j * 6 + 3 + d] * r.flare * L; s += v * v; } nat[i] = sqrt(s); }
      for (let it = 0; it < 6; it++) {
        for (let i = 0; i < n; i++) { const b = i * k * 3; for (let d = 0; d < 3; d++) { P[b + d] = A[i * 6 + d]; P[b + 3 + d] += (A[i * 6 + d] + (A[i * 6 + 3 + d] * r.flare - u[d]) * fl - P[b + 3 + d]) * .22; } }
        for (let q = 1; q < k; q++) {
          for (let i = 0; i < n; i++) { const b = (i * k + q) * 3, a = b - 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], g = 1 - L / (sqrt(x * x + y * y + z * z) + 1e-6), kb = q === 1 ? 1 : .55, ka = q === 1 ? 0 : .45; P[b] -= x * g * kb; P[b + 1] -= y * g * kb; P[b + 2] -= z * g * kb; P[a] += x * g * ka; P[a + 1] += y * g * ka; P[a + 2] += z * g * ka; }
          for (let i = 0; i < (r.closed ? n : n - 1); i++) { const a = (i * k + q) * 3, b = ((i + 1) % n * k + q) * 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], l = sqrt(x * x + y * y + z * z) + 1e-6, want = nat[i] * (1 + .16 * q), g = (1 - want / l) * (l > want ? .25 : .15); P[a] += x * g; P[a + 1] += y * g; P[a + 2] += z * g; P[b] -= x * g; P[b + 1] -= y * g; P[b + 2] -= z * g; }
        }
        if (r.legs) for (const [a, b, rad] of limbs) { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], ib = 1 / max(bx * bx + by * by + bz * bz, 1e-6); for (let i = 0; i < n; i++) for (let q = 1; q < k; q++) { const c = (i * k + q) * 3, x = P[c] - a[0], y = P[c + 1] - a[1], z = P[c + 2] - a[2], h = max(0, min(1, (x * bx + y * by + z * bz) * ib)), ex = x - bx * h, ey = y - by * h, ez = z - bz * h, l2 = ex * ex + ey * ey + ez * ez; if (l2 < rad * rad) { const l = sqrt(l2) + 1e-6, g = (rad - l) / l; P[c] += ex * g; P[c + 1] += ey * g; P[c + 2] += ez * g; } } }
      }
    }
    for (const o of this.hair) {
      const { s, P, Q } = o, k = s[6], n = s[2] + 1; this.rest(J, s, R); for (let i = 0; i < n * 3; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], vx = (x - Q[i] + ax * .1) * .82, vy = (y - Q[i + 1] + ay * .1) * .82, vz = (z - Q[i + 2]) * .82; Q[i] = x; Q[i + 1] = y; Q[i + 2] = z; P[i] = x + vx + (WX - vx) * .05 + (R[i] - x) * k; P[i + 1] = y + vy - .16 + (WY - vy) * .05 + (R[i + 1] - y) * k; P[i + 2] = z + vz * .95 + (R[i + 2] - z) * k; }
      P[0] = R[0]; P[1] = R[1]; P[2] = R[2]; for (let i = 3; i < n * 3; i += 3) { const x = P[i] - P[i - 3], y = P[i + 1] - P[i - 2], z = P[i + 2] - P[i - 1], g = s[3] / (sqrt(x * x + y * y + z * z) + 1e-6); P[i] = P[i - 3] + x * g; P[i + 1] = P[i - 2] + y * g; P[i + 2] = P[i - 1] + z * g; }
    }
  }
  private tmp = new Float32Array(30); private nat = new Float32Array(16);
  /** Keeps cloth out of the ground at height g (in the figure's frame). */
  floor(g: number) { for (const o of this.rings) for (let i = 1; i < o.P.length; i += 3) if (o.P[i] < g + 1.5) o.P[i] = g + 1.5; }
  drawRing(c: Raster, i: number) {
    const { r, n, k, P, N } = this.rings[i]; let mx = 0, my = 0, mz = 0; for (let q = 0; q < P.length; q += 3) { mx += P[q]; my += P[q + 1]; mz += P[q + 2]; } const T = n * k; mx /= T; my /= T; mz /= T; let sg = 0;
    for (let a = 0; a < n; a++) for (let q = 0; q < k; q++) { const b = (a * k + q) * 3, i1 = (r.closed || a < n - 1 ? (a + 1) % n * k + q : a * k + q) * 3, i0 = (r.closed || a > 0 ? (a + n - 1) % n * k + q : a * k + q) * 3, j1 = (a * k + min(q + 1, k - 1)) * 3, j0 = (a * k + max(q - 1, 0)) * 3, ux = P[i1] - P[i0], uy = P[i1 + 1] - P[i0 + 1], uz = P[i1 + 2] - P[i0 + 2], vx = P[j1] - P[j0], vy = P[j1 + 1] - P[j0 + 1], vz = P[j1 + 2] - P[j0 + 2], x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux, l = 1 / (hypot(x, y, z) || 1); N[b] = x * l; N[b + 1] = y * l; N[b + 2] = z * l; sg += (P[b] - mx) * N[b] + (P[b + 1] - my) * N[b + 1] + (P[b + 2] - mz) * N[b + 2]; }
    if (sg < 0) for (let q = 0; q < N.length; q++) N[q] = -N[q]; for (let a = 0; a < (r.closed ? n : n - 1); a++) { const e = (a + 1) % n; for (let q = 0; q < k - 1; q++) { const m = q === k - 2 ? r.trim : r.m, A = a * k + q, B = e * k + q; c.tri(P, N, A, B, B + 1, m, r.back); c.tri(P, N, A, B + 1, A + 1, m, r.back); } }
  }
  drawHair(c: Raster) { for (const { s, P } of this.hair) for (let i = 0; i < s[2]; i++) { const b = i * 3; c.cap([P[b], P[b + 1], P[b + 2]], [P[b + 3], P[b + 4], P[b + 5]], s[4] + (s[5] - s[4]) * i / s[2], s[4] + (s[5] - s[4]) * (i + 1) / s[2], s[7]); } }
}
