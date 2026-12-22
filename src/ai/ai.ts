import { FIGHTERS, PROJ } from '../data/fighters.ts';
import { B, type Pick, type World } from '../sim/types.ts';
import { AID_MAX, moveOf } from '../sim/world.ts';

/** Computer opponent. It only produces button presses, so it plays by the same rules as a person. */
export interface Ai { lv: number; seed: number; q: [number, number][]; seen: number; wait: number; guard: number; hold: number; mood: number; last: number }
export const LEVELS = ['入门', '普通', '困难', '大师'];
const P = [
  { react: 22, guard: .22, combo: .30, wait: 34, super: .20, burst: .0, tech: .15, anti: .15, move: .55 },
  { react: 15, guard: .45, combo: .62, wait: 20, super: .5, burst: .25, tech: .45, anti: .4, move: .75 },
  { react: 10, guard: .68, combo: .86, wait: 11, super: .8, burst: .6, tech: .75, anti: .7, move: .9 },
  { react: 6, guard: .84, combo: .97, wait: 6, super: .95, burst: .9, tech: .92, anti: .9, move: 1 },
];
export const makeAi = (lv: number, seed: number): Ai => ({ lv, seed: seed >>> 0 || 7, q: [], seen: -1, wait: 30, guard: 0, hold: 0, mood: 0, last: 0 });
const rnd = (a: Ai) => { a.seed = (Math.imul(a.seed, 1664525) + 1013904223) >>> 0; return a.seed / 4294967296; };
const KEY: Record<string, number> = { W: B.U, S: B.D, J: B.J, K: B.K, L: B.DASH, U: B.SK, I: B.SP, O: B.AS };
/** Queues the written keys and returns what to press right now. far stretches the walking parts. */
function act(a: Ai, keys: string, fwd: number, back: number, far = 1): number {
  if (!keys) return 0; const t = keys.split(' '); t.forEach((s, i) => { let b = 0; for (const c of s) b |= c === 'F' ? fwd : c === 'R' ? back : KEY[c] ?? 0; const n = +s.replace(/\D/g, ''); if (n) a.q.push([b, Math.round(n * far)]); else { a.q.push([b, 2]); a.q.push([0, i < t.length - 1 ? 4 : 1]); } });
  const q = a.q[0]; if (--q[1] <= 0) a.q.shift(); return q[0];
}
function pick(a: Ai, l: Pick[], lean?: Record<string, number[]>): string { const v = (p: Pick) => p[0] * (lean?.[p[1]]?.[a.lv] ?? 1); let n = 0; for (const p of l) n += v(p); let r = rnd(a) * n; for (const p of l) if ((r -= v(p)) < 0) return p[1]; return l[l.length - 1][1]; }

export function think(a: Ai, w: World, i: 0 | 1): number {
  if (w.ph !== 'fight') { a.q = []; return 0; }
  if (a.q.length) { const q = a.q[0]; if (--q[1] <= 0) a.q.shift(); return q[0]; }
  const p = P[a.lv], f = w.f[i], o = w.f[1 - i], fwd = o.x >= f.x ? B.R : B.L, back = fwd === B.R ? B.L : B.R, dx = Math.abs(o.x - f.x), dy = o.y - f.y, T = FIGHTERS[f.id].ai, free = f.tr && FIGHTERS[f.id].trans.kind === 'free';
  const ground = f.y <= 0 || f.plat, heavy = !!T.heavy, press = (k: string, far = 1) => act(a, k, fwd, back, far), mine = T.trap && w.pr.find((q) => q.o === i && !q.dead && q.k === T.trap![0]);
  if (a.wait > 0) a.wait--; if (a.guard > 0) { a.guard--; return B.D | (rnd(a) < .004 * a.lv && f.qi >= 50 && dx < 300 ? B.DASH : 0); }
  // Being hit: escape or tech.
  if (f.st === 'fly' || f.st === 'hurt') {
    if (f.cN >= 3 && f.cN !== a.last && f.qi >= 100 && f.cD > 90 && f.cD <= 225 && !f.cSup) { a.last = f.cN; if (rnd(a) < p.burst * .22) return B.AS; }
    if (f.st === 'fly' && f.vy < 0 && f.y < 34 && !f.hard && f.t % 8 === 0 && rnd(a) < p.tech * .6) return B.DASH | (rnd(a) < .5 ? back : fwd); return 0;
  }
  if (f.st === 'guardhit') { if (f.qi >= 50 && f.sta > 35 && rnd(a) < .012 * a.lv) return B.D | B.DASH; return B.D; }
  // Own move connected: continue the string.
  const m = moveOf(f);
  if (m) {
    if (!f.con || f.t < (m.cancel ?? 99) - 2 || rnd(a) > .5) return 0; const go = rnd(a) < p.combo - (a.lv === 3 && !heavy ? .1 : 0); if (!go) { a.q.push([0, 14]); return 0; }
    const hit = f.con === 1, room = (o.cSup ? 500 : 350) - o.cD, key = T.sup[f.mv], sup = !!key && f.qi >= 100 && hit && room > 60 && rnd(a) < p.super * (f.qi < 300 && f.mid % 3 === 0 ? .2 : 1);
    if (!hit) { if (m.chain && rnd(a) < .55) return B.J; if (m.cat < 2 && rnd(a) < .3) return B.SK; a.q.push([B.D, 14]); return 0; }
    if (sup && (ground || rnd(a) < .4)) return press(ground && f.qi >= 300 && rnd(a) < .7 ? 'SI' : key); const r = T.route[f.mv]; if (!r) return 0; const k = pick(a, r); if (k.includes('L') && f.sta < 40 && !free) return 0; if (f.mv === 'au' && f.jumps <= 0) return 0; return press(k);
  }
  if (!['idle', 'run', 'air', 'land', 'guard', 'dash'].includes(f.st)) return 0;
  if (f.aq >= AID_MAX && !f.aid && f.st !== 'guard' && o.st !== 'lie' && o.st !== 'getup' && rnd(a) < .05 * p.move && Math.abs(dy) < 60 && (f.help === 'volta' ? dx < 165 && dx > 30 : f.help === 'darwin' ? dx > 110 && dx < 520 : dx < 240)) return B.AS | (f.help === 'copernicus' ? 0 : fwd);
  if (mine && ground && a.lv > 0 && Math.abs(o.x - mine.x) < T.trap![2] && o.inv <= 0 && o.y < 90 && o.st !== 'lie' && o.st !== 'guard' && rnd(a) < .16 * p.move) return press(T.trap![1]);
  // Buried toads near the opponent: shake the ground.
  if (T.boom && ground && a.lv > 0 && f.qi >= 100 && o.y < 60 && o.inv <= 0 && o.st !== 'guard' && rnd(a) < .035 * p.super && w.pr.some((q) => q.o === i && !q.dead && q.k === T.boom && q.t > 16 && Math.abs(q.x - o.x) < 95)) return press('I');
  // Platforms: go up after the opponent, or drop back down.
  if (o.plat && dy > 50 && dx < 300 && ground && o.st !== 'fly' && rnd(a) < .12 * p.move) { a.q.push([B.K | (dx > 60 ? fwd : 0), 2], [dx > 60 ? fwd : 0, 16]); if (dy > 80) a.q.push([B.K | (dx > 60 ? fwd : 0), 2]); return dx > 60 ? fwd : 0; }
  if (f.plat && dy < -50 && rnd(a) < .1 * p.move) return B.D | B.K;
  // A wall in the way: over it or through it.
  if (ground && w.pr.some((q) => q.o !== i && !q.dead && PROJ[q.k].wall && q.t > 12 && (q.x - f.x) * (o.x - f.x) > 0 && Math.abs(q.x - f.x) < 60 && Math.abs(q.y - f.y) < 40) && rnd(a) < .08 * p.move) return f.sta > 45 && rnd(a) < .5 ? B.DASH | fwd : press('FK F12 FK');
  // Threats: a new enemy move or a shot closing in.
  const om = moveOf(o), shot = w.pr.find((q) => q.o !== i && !q.dead && q.k !== 'well' && PROJ[q.k].hit && !PROJ[q.k].wall && Math.abs(q.x - f.x) < 120 && (q.vx === 0 || (f.x - q.x) * q.vx > 0) && Math.abs(q.y - f.y) < 130);
  const threat = om && o.t >= Math.min(p.react, 40) && !(o.t > 22 && om.cat < 2) && dx < (om.cat === 3 ? 330 : 145) ? o.mid * 2 + 1 : shot ? shot.id * 2 + 1000000 : -1;
  if (threat !== -1 && threat !== a.seen && ground) {
    a.seen = threat; const far = shot && !om;
    if (T.ctr && om && om.cat < 2 && f.qi >= 100 && dx < 110 && rnd(a) < .16 * a.lv) return press(T.ctr);
    if (T.wall && far && !PROJ[shot!.k].sup && dx > 90 && rnd(a) < .2 * a.lv && !w.pr.some((q) => q.o === i && PROJ[q.k].wall)) return press(T.wall);
    if (rnd(a) < p.guard + (heavy ? -.08 * a.lv : 0) && !f.tired) { const brk = om?.hits?.some((h) => h.brk); if (brk && rnd(a) < p.anti) return rnd(a) < .6 ? B.K | back : B.DASH | fwd; if (far && rnd(a) < .35 * p.move) return B.K | fwd; a.guard = om?.cat === 3 ? 44 : 16; return B.D; }
  }
  if (o.st === 'lie' || o.st === 'getup' || o.st === 'tech' || o.inv > 14) {
    if (f.qi >= 300 && !f.tr && a.lv > 0 && rnd(a) < .01) return B.J | B.K; if (dx < 70) return rnd(a) < .3 ? back : 0; if (dx > 130) return fwd;
    if (ground && a.wait <= 0 && !mine && rnd(a) < .05 * p.move) { a.wait = 60; return B.D | B.SK; } return 0;
  }
  if (!ground) { if (FIGHTERS[f.id].glide && f.vy < 0 && f.jumps <= 0 && dx > 84 && f.y > 30 && f.mid % 3) return B.K | fwd; if (dx < 74 && Math.abs(dy) < 70 && rnd(a) < .25 * p.move) return B.J; if (dy < -40 && dx < 110 && rnd(a) < .06 * p.move) return B.SK; return dx > 60 ? fwd : 0; }
  // Punish recovery.
  const open = (om && o.t > (om.hits?.at(-1)?.t[1] ?? om.cancel ?? 20) + 2 && !(om.ctr && o.t <= om.ctr[1])) || o.st === 'stun' || (o.st === 'land' && o.hs > 4);
  if (open && a.wait < 14 && rnd(a) < p.anti) { a.wait = p.wait; if (dx < 66) return o.st === 'stun' && f.qi >= 300 && rnd(a) < .3 ? B.D | B.SP : B.J; if (dx < 170) return B.DASH | fwd; }
  if (dy > 40 && dx < 70 && o.st !== 'fly' && a.wait < 10 && rnd(a) < p.anti * .3) { a.wait = p.wait; return rnd(a) < .6 ? B.U | B.J : B.U | B.SK; }
  if (a.wait > 0) { if (a.hold <= 0) { a.hold = 8 + Math.floor(rnd(a) * 16); const r = rnd(a); a.mood = dx > 210 ? fwd : r < .45 ? fwd : r < .62 ? back : 0; } a.hold--; return dx < 44 && a.mood === fwd ? 0 : rnd(a) < p.move ? a.mood : 0; }
  a.wait = Math.floor((p.wait + rnd(a) * p.wait) * T.pace[a.lv]);
  if (f.st === 'dash') return dx < 80 ? B.J : 0;
  if (om?.ctr && o.t <= om.ctr[1] && dx < 120) return back;                      // do not strike a cage
  if (dx > 160 && dx < 420 && f.qi >= 150 && a.lv > 1 && rnd(a) < .05) return (rnd(a) < .6 ? B.D : B.U) | B.DASH;
  if (dx < 74 && o.st === 'guard') return press(pick(a, [[3, 'SJ'], [2, 'U'], [3, 'J'], [3, 'FK F8 FJ']]));
  const k = pick(a, dx < 74 ? T.near : dx < 170 ? T.mid : T.far, T.lean);
  if (mine && k === T.trap![1]) return fwd; if (T.wall === k && w.pr.some((q) => q.o === i && PROJ[q.k].wall)) return fwd;
  if (/^[WS]?I$/.test(k) && f.qi < (k === 'SI' ? 300 : 200)) return fwd; if (k.includes('L') && f.sta < 42 && !free) { a.q.push([fwd, 10]); return fwd; } return press(k, dx > 400 ? 2 : 1);
}
