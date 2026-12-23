import clips from '../../assets/clips.json' with { type: 'json' };
import { FIGHTERS } from '../../data/fighters.ts';
import type { Move } from '../../sim/types.ts';
import { MODELS, drawFace } from './chars.ts';
import type { Model } from './model.ts';
import { Raster, trail } from './raster.ts';
import { BASE, CH, NC, Soft, joints, put, type Part, type Pose } from './rig.ts';

const { sin, cos, min, max, abs, PI, floor } = Math, cl = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), ANG = [CH.w, CH.twist, CH.rot], wrap = (d: number) => d - 360 * Math.round(d / 360);
const EASE: Record<string, (t: number) => number> = { l: (t) => t, o: (t) => 1 - (1 - t) ** 3, i: (t) => t * t * t, o2: (t) => 1 - (1 - t) ** 2, s: (t) => (t < 1 ? 0 : 1), b: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 }, V0: Record<string, number> = { l: 1, o: 3, i: 0, o2: 2, s: 0, b: 4 }, V1: Record<string, number> = { l: 1, o: 0, i: 3, o2: 0, s: 0, b: 0 };
/** Key poses joined by curves that carry their speed through a key instead of stopping at it. */
class Clip {
  n: number; loop: boolean; tr: number[][]; t: number[] = []; p: Pose[] = []; e: string[] = []; f: string[] = []; m: Pose[] = [];
  constructor(d: { n: number; loop?: number; tr?: number[][]; k: unknown[] }) {
    this.n = d.n; this.loop = !!d.loop; this.tr = d.tr ?? []; const cur = put(new Float64Array(NC), BASE); let face = 'n';
    for (const [t, c, e] of d.k as [number, Part, string][]) { put(cur, c); face = c.face ?? face; this.t.push(t); this.p.push(cur.slice()); this.e.push(e); this.f.push(face); }
    const K = this.t.length, slope = (i: number, c: number) => (this.p[i + 1][c] - this.p[i][c]) / max(1e-6, this.t[i + 1] - this.t[i]);
    for (let i = 0; i < K; i++) { const m = new Float64Array(NC); for (let c = 0; c < NC; c++) { const a = i > 0 ? i - 1 : this.loop ? K - 2 : -1, b = i < K - 1 ? i : this.loop ? 0 : -1; if (a < 0 || b < 0) continue; let sa = slope(a, c), sb = slope(b, c); const ea = this.e[a + 1], eb = this.e[b + 1]; if (ea !== 'io') sa *= V1[ea]; if (eb !== 'io') sb *= V0[eb]; if (this.loop) { m[c] = (sa + sb) / 2; continue; } if (sa * sb > 0) m[c] = 2 * sa * sb / (sa + sb); } this.m.push(m); }
  }
  at(t: number, o: Pose): string {
    const T = this.t, K = T.length; if (this.loop) t = ((t % this.n) + this.n) % this.n; if (t <= T[0]) { o.set(this.p[0]); return this.f[0]; } if (t >= T[K - 1]) { o.set(this.p[K - 1]); return this.f[K - 1]; } let i = 0; while (T[i + 1] < t) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, a = this.p[i], b = this.p[i + 1], e = this.e[i + 1]; if (e === 'io') { const u2 = u * u, u3 = u2 * u, ma = this.m[i], mb = this.m[i + 1], A = 2 * u3 - 3 * u2 + 1, B = (u3 - 2 * u2 + u) * h, C = 1 - A, D = (u3 - u2) * h; for (let c = 0; c < NC; c++) o[c] = A * a[c] + B * ma[c] + C * b[c] + D * mb[c]; } else { const k = EASE[e](u); for (let c = 0; c < NC; c++) o[c] = a[c] + (b[c] - a[c]) * k; } return u >= .5 ? this.f[i + 1] : this.f[i];
  }
}
const SETS: Record<string, Record<string, Clip>> = {}; for (const [c, t] of Object.entries(clips as unknown as Record<string, Record<string, never>>)) { SETS[c] = {}; for (const n in t) SETS[c][n] = new Clip(t[n]); }

/** A damped spring that is pushed by events and always comes back to rest. */
class Spring { x = 0; v = 0; k: number; d: number; constructor(k: number, d: number) { this.k = k; this.d = d; } step(to = 0) { this.v = (this.v + (to - this.x) * this.k) * this.d; this.x += this.v; return this.x; } }

/** One running foot over a cycle: it stays put on the ground, then swings through. */
const FT = [0, .06, .24, .34, .47, .62, .78, .9, 1], FX = [18, 11.6, -7.9, -18.7, -27, -11, 13, 23, 18], FY = [0, 0, 0, 0, 12, 19, 15, 6, 0], FP = [-14, 0, 6, 44, 78, 56, 10, -14, -14];
const curve = (T: number[], V: number[], u: number) => { let i = 0; while (i < T.length - 2 && T[i + 1] < u) i++; const s = (j: number) => { const a = j > 0 ? j - 1 : T.length - 2, b = j < T.length - 1 ? j + 1 : 1; return (V[b] - V[a]) / (b > a ? T[b] - T[a] : T[b] + 1 - T[a]); }, h = T[i + 1] - T[i], k = (u - T[i]) / h, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * V[i] + (k3 - 2 * k2 + k) * h * s(i) + (3 * k2 - 2 * k3) * V[i + 1] + (k3 - k2) * h * s(i + 1); };
const STRIDE = 108;

export interface Body { id: string; x: number; y: number; vx: number; vy: number; face: 1 | -1; st: string; an: string; at: number; hs: number; plat?: boolean }
const BLEND: Record<string, number> = { idle: 13, run: 9, air: 7, land: 6, dash: 4, guard: 5, guardhit: 2, hurt: 3, fly: 4, bounce: 4, lie: 5, getup: 5, tech: 4, stun: 8, burst: 4, held: 3, phase: 4, trans: 6, win: 14, ko: 12, intro: 1, aid: 5 };

export class Actor {
  id: string; M: Model; set: Record<string, Clip>; r = new Raster(); soft: Soft; mood = 'n'; alt = false; sx = 1; sy = 1;
  private goal: Pose = new Float64Array(NC); private cur: Pose = new Float64Array(NC); private old: Pose = new Float64Array(NC); private x0: Pose = new Float64Array(NC); private v0: Pose = new Float64Array(NC); private out: Pose = new Float64Array(NC); private pre: Pose = new Float64Array(NC); private t = 99; private T = 1; private step2 = 0;
  private an = ''; private at = -1; private face: 1 | -1 = 1; private px = 0; private py = 0; private first = true; private phase = 0; private flip = 0; private vs = 0; private clock = Math.floor(Math.random() * 200); private stuck = 0; private ground = true; private blink = 90;
  private sq = new Spring(.16, .72); private hd = new Spring(.12, .78); private tor = new Spring(.2, .7); private leanS = 0; private leanV = 0; private look = 0; private str = new Spring(.2, .7); private kick = new Spring(.22, .7);
  blade: { a: number[]; on: boolean; t: number }[] = []; private J!: ReturnType<typeof joints>; private tick0 = 0; private carry = 0;
  constructor(id: string, alt = false) { this.id = id; this.alt = alt; this.M = MODELS[id]; this.set = SETS[id]; this.soft = new Soft(this.M.rings, this.M.strands); }
  /** Pushes on the body: squash (landing), stretch (jump), kick (being struck, + is forward). */
  push(k: 'squash' | 'stretch' | 'kick' | 'flip', v = 1) { if (k === 'squash') { this.sq.v -= v; this.str.v -= v * .006; } else if (k === 'stretch') this.str.v += v * .03; else if (k === 'flip') this.flip = 1; else { this.kick.v += v; this.hd.v -= v * .8; } }
  teleport() { this.first = true; }

  private aux: Pose = new Float64Array(NC); private leg: Pose = new Float64Array(NC);
  /** A combination move strings together stretches of other clips, faded over their seams. In the air the legs hang free whatever clip is borrowed. */
  private medley(m: Move, t: number, o: Pose): string {
    const S = this.set, L = m.clip!; let i = 0; while (i < L.length - 1 && t >= L[i][4]) i++;
    const at = (j: number, q: Pose, u: number) => { const [n, a, b, t0, t1] = L[j], c = S[n] ?? S.idle; return c.at(a + (b - a) * cl((u - t0) / max(1, t1 - t0), 0, 1.0001), q); }; const f = at(i, o, t), W = min(5, (L[i][4] - L[i][3]) * .5);
    if (i > 0 && t < L[i][3] + W && (L[i - 1][0] !== L[i][0] || abs(L[i - 1][2] - L[i][1]) > 1)) { at(i - 1, this.aux, t); const u = (t - L[i][3]) / W, k = u * u * (3 - 2 * u); for (let c = 0; c < NC; c++) o[c] = this.aux[c] + (o[c] - this.aux[c]) * k; for (const c of ANG) o[c] = this.aux[c] + wrap(o[c] - this.aux[c]) * k; }
    if (m.air && !FIGHTERS[this.id].moves[L[i][0]]?.air && S.fall) { S.fall.at(9, this.leg); const k = min(1, t / 5); for (const c of [CH.hy, CH.nf, CH.nf + 1, CH.ff, CH.ff + 1, CH.np, CH.fp]) o[c] += (this.leg[c] - o[c]) * k; }
    for (const [a, b, d] of m.rot ?? []) if (t > a && t < b) { const u = (t - a) / (b - a), g = sin(PI * u); o[CH.rot] += d * u * u * (3 - 2 * u); for (const [c, v] of [[CH.nf, 11], [CH.nf + 1, 20], [CH.ff, 1], [CH.ff + 1, 18]]) if (m.air) o[c] += (v - o[c]) * g * .7; }
    o[CH.vx] *= .6; o[CH.vy] *= .6; return f;
  }
  private combo(b: Body): Move | null { if (b.st !== 'move') return null; const m = FIGHTERS[this.id]?.moves[b.an]; return m?.clip ? m : null; }
  /** Is the weapon cutting now? */
  private cutting(b: Body) { const m = this.combo(b), hit = (n: string, t: number) => !!this.set[n]?.tr.some(([p, q]) => t > p && t <= q + 1); if (!m) return hit(b.an, b.at); for (const [n, x, y, t0, t1] of m.clip!) if (b.at >= t0 && b.at < t1) return hit(n, x + (y - x) * (b.at - t0) / max(1, t1 - t0)) || !!m.rot && !!m.hits?.some((h) => b.at >= h.t[0] - 2 && b.at <= h.t[1] + 2); return false; }

  private target(b: Body, o: Pose): string {
    const mm = this.combo(b); if (mm) return this.medley(mm, b.at + (this.stuck > 0 ? 1 - 1 / (1 + this.stuck * .16) : 0), o); const S = this.set, t = b.at + (this.stuck > 0 ? 1 - 1 / (1 + this.stuck * .16) : 0);
    if (b.st === 'run' && S.run) {
      const f = S.run.at(this.phase * S.run.n, o), c = 2 * PI * this.phase, u = this.phase, v = (u + .5) % 1, base = S.idle.p[0][CH.hy]; for (const [k, q, i] of [[CH.nf, u, CH.np], [CH.ff, v, CH.fp]]) { o[k] = curve(FT, FX, q); o[k + 1] = max(0, curve(FT, FY, q)); o[i] = curve(FT, FP, q); }
      o[CH.hy] = base - 1.5 + 2.8 * cos(2 * c - .84 * 2 * PI); o[CH.twist] = 15 * cos(c); o[CH.lean] += 2 * sin(2 * c); o[CH.w] += 5 * sin(2 * c + 1); o[CH.nh + 1] += 1.4 * cos(2 * c - 1); o[CH.vx] = o[CH.vy] = 0; return f;
    }
    if (b.st === 'air' && S.jump) { const f = b.vy > .6 ? S.jump.at(4 + cl((8.5 - b.vy) / 7.9, 0, 1) * 20, o) : S.fall.at(cl((.6 - b.vy) / 8.6, 0, 1) * 24, o); if (this.flip > 0) { const u = 1 - this.flip, e = u * u * (3 - 2 * u), k = sin(PI * u); o[CH.rot] = -360 * e; for (const [i, v] of [[CH.nf, 13], [CH.nf + 1, 24], [CH.ff, 3], [CH.ff + 1, 22], [CH.lean, 30], [CH.head, 16]]) o[i] += (v - o[i]) * k * .85; } o[CH.vx] = o[CH.vy] = 0; return f; }
    const c = S[b.an] ?? S.idle, f = c.at(t, o); if (b.an === 'idle') { const q = this.pre; c.at(t - 6, q); for (const i of [CH.nh, CH.nh + 1, CH.w]) o[i] = q[i]; c.at(t - 10, q); for (const i of [CH.fh, CH.fh + 1]) o[i] = q[i]; o[CH.hx] += 1.1 * sin(this.clock * .021); } return f;
  }

  /** One game tick. foeY: height of the opponent, which the head follows. */
  tick(b: Body, foeY = 0) {
    this.clock++; const frozen = b.at === this.at && !this.first && (b.hs > 0 || this.stuck > 0); this.stuck = frozen ? this.stuck + 1 : 0; if (this.first) { this.face = b.face; this.px = b.x; this.py = b.y; this.vs = b.vx; }
    const dx0 = b.x - this.px, dy = b.y - this.py, far = abs(dx0) > 60 || abs(dy) > 60;
    if (b.face !== this.face) { this.face = b.face; this.mirror(this.cur); this.mirror(this.old); this.soft.mirror(); this.leanS = -this.leanS; this.leanV = -this.leanV; this.kick.x = -this.kick.x; this.kick.v = -this.kick.v; this.an = '~'; }
    if (b.st === 'run' && !frozen) this.phase = (this.phase + max(abs(b.vx), 1.4) / STRIDE) % 1; if (this.flip > 0 && !frozen) this.flip = max(0, this.flip - 1 / 21); if (b.st !== 'air') this.flip = 0;
    const key = b.st === 'air' ? 'air' : b.st === 'run' ? 'run' : b.an, cut = key !== this.an || (b.at < this.at && b.an !== 'idle' && b.an !== 'stun'), was = this.an; this.mood = this.target(b, this.goal); if (cut) { if (b.st === 'run' && was !== 'run') { this.phase = this.cur[CH.nf] > this.cur[CH.ff] ? .06 : .56; this.mood = this.target(b, this.goal); } this.join(b, key); } this.an = key; this.at = b.at;
    const G = this.goal, C = this.cur, O = this.old; O.set(C); this.t++; const T = this.T, t = this.t; if (t < T && !this.first) { for (let c = 0; c < NC; c++) { const x0 = this.x0[c], v0 = this.v0[c]; if (x0 === 0 && v0 === 0) { C[c] = G[c]; continue; } let D = T; if (x0 * v0 < 0) D = min(T, max(2, -5 * x0 / v0)); if (t >= D) { C[c] = G[c]; continue; } const a0 = x0 > 0 ? max(0, (-8 * v0 * D - 20 * x0) / (D * D)) : min(0, (-8 * v0 * D - 20 * x0) / (D * D)), D2 = D * D, A = -(a0 * D2 + 6 * v0 * D + 12 * x0) / (D2 * D2 * D), B = (3 * a0 * D2 + 16 * v0 * D + 30 * x0) / (D2 * D2), E = -(3 * a0 * D2 + 12 * v0 * D + 20 * x0) / (D2 * D); C[c] = G[c] + ((A * t + B) * t + E) * t * t * t / 2 + a0 * t * t / 2 + v0 * t + x0; } if (this.step2 > 0) { const u = t / T, l = sin(PI * u); if (G[CH.nf + 1] < 1) C[CH.nf + 1] = max(C[CH.nf + 1], l * min(7, abs(this.x0[CH.nf]) * .24)); if (G[CH.ff + 1] < 1) C[CH.ff + 1] = max(C[CH.ff + 1], l * min(7, abs(this.x0[CH.ff]) * .24)); } } else C.set(G);
    const grounded = b.y <= 0 || !!b.plat, acc = (b.vx - this.vs) * b.face; this.vs += (b.vx - this.vs) * .16; const lead = b.st === 'run' || b.st === 'idle' || b.st === 'land' || b.st === 'air' ? cl(acc * 4.4, -15, 13) : 0;
    if (!frozen) { this.sq.step(); this.hd.step(); this.tor.step(lead); this.str.step(); this.kick.step(); const l = C[CH.lean] + this.tor.x; this.leanV = (this.leanV + (l - this.leanS) * .2) * .66; this.leanS += this.leanV; if (abs(l - this.leanS) > 40) { this.leanS = l; this.leanV = 0; } }
    const calm = b.st === 'idle' || b.st === 'run' || b.st === 'air' || b.st === 'guard'; this.look += ((calm ? cl((b.y - foeY) * .13, -17, 15) : 0) - this.look) * .14;
    const Q = this.out; this.pre.set(Q); Q.set(C); const lag = cl(this.leanS - C[CH.lean] - this.tor.x, -30, 30); Q[CH.lean] += this.tor.x - this.kick.x; Q[CH.sp] += cl(lag * .7 - this.kick.x * .9, -34, 34); Q[CH.head] += this.look + this.hd.x + lag * .35; Q[CH.hy] += this.sq.x + .35 * sin(this.clock * .083); Q[CH.sh] += .7 * sin(this.clock * .083 - .6); this.sy = cl(1 + this.str.x, .86, 1.14); this.sx = 1 / this.sy;
    const J = (this.J = joints(Q, this.M.dim)), g = frozen ? .12 : 1, br = .5 + .5 * sin(this.clock * .017) + .3 * sin(this.clock * .061); if (this.first || far) { this.soft.fresh = this.first ? true : this.soft.fresh; this.blade = []; }
    this.soft.step(J, far ? 0 : dx0 * b.face * g, far ? 0 : dy * g, (-Q[CH.vx] * .5 - br * .5 * b.face) * g, -Q[CH.vy] * .5 * g); if (Q[CH.rot] % 360 === 0) this.soft.floor(grounded ? 0 : -b.y); else if (grounded) this.soft.floor(-1);
    if (this.M.weapon) { const go = frozen ? .14 : 1, win = b.st === 'move' && this.cutting(b); if (win) this.carry = 3; else if (this.carry > 0 && !frozen) this.carry--; const on = win || this.carry > 0, q = new Float64Array(NC); for (let i = 1; i <= 3; i++) { const u = i / 3; if (this.first) q.set(Q); else { for (let c = 0; c < NC; c++) q[c] = this.pre[c] + (Q[c] - this.pre[c]) * u; for (const c of ANG) q[c] = this.pre[c] + wrap(Q[c] - this.pre[c]) * u; } const [m, n] = this.M.blade(joints(q, this.M.dim), q), X = this.px + dx0 * u, Y = this.py + dy * u; this.blade.push({ a: [X + m[0] * b.face, Y + m[1], X + n[0] * b.face, Y + n[1]], on, t: this.tick0 + u * go }); } this.tick0 += go; while (this.blade.length > 60 || (this.blade[0] && this.tick0 - this.blade[0].t > 6)) this.blade.shift(); }
    if (--this.blink < -4) this.blink = 110 + floor(Math.random() * 190); this.px = b.x; this.py = b.y; if (grounded && !this.ground && b.st !== 'fly' && b.st !== 'bounce') this.push('squash', cl(2.2 - dy * .28, 2.4, 5)); this.ground = grounded; this.first = false;
  }
  private join(b: Body, key: string) {
    const G = this.goal, C = this.cur, O = this.old; let T = BLEND[b.st] ?? 6; if (b.st === 'move') T = min(8, max(3, (this.combo(b)?.hits?.[0]?.t[0] ?? this.set[b.an]?.tr[0]?.[0] ?? 7) - 1)); if (this.first) { this.t = 99; C.set(G); return; }
    for (let c = 0; c < NC; c++) { this.x0[c] = C[c] - G[c]; this.v0[c] = cl(C[c] - O[c], -14, 14) * (b.st === 'hurt' || b.st === 'fly' ? .2 : .7); } for (const c of ANG) { this.x0[c] = wrap(this.x0[c]); this.v0[c] = cl(wrap(C[c] - O[c]), -40, 40) * .5; } this.t = 0; this.T = T; this.step2 = (b.y <= 0 || b.plat) && key !== 'run' ? 1 : 0;
  }
  private mirror(p: Pose) { for (const i of [CH.ox, CH.hx, CH.lean, CH.head, CH.rot, CH.nh, CH.fh, CH.nf, CH.ff, CH.vx, CH.sp]) p[i] = -p[i]; p[CH.w] = 180 - p[CH.w]; p[CH.yaw] = 96; p[CH.twist] = -p[CH.twist]; for (const i of [CH.nk, CH.fk]) p[i] = -p[i] * .2; }

  /** Turns the current pose into pixels. */
  draw() {
    const r = this.r, J = this.J; if (!J) return; r.clear(); this.M.draw(r, J, this.out, this.soft); r.shade(this.alt ? this.M.alt : this.M.pal, this.M.flat, this.face); drawFace(r, J, this.M, this.blink < 0 && this.mood !== 'x' ? 'z' : this.mood, this.face);
    const L = this.blade, now = this.tick0, seg: number[][] = []; for (const p of L) if (p.on && now - p.t < 5.4) seg.push([(p.a[0] - this.px) * this.face, p.a[1] - this.py, (p.a[2] - this.px) * this.face, p.a[3] - this.py, 1 - (now - p.t) / 5.4]); if (seg.length > 2) trail(r, seg, this.M.tcol);
  }
  /** Where the head is, for close-ups. */
  head(): [number, number] { return this.J ? [this.J.hd[0], this.J.hd[1]] : [0, 80]; }
}
