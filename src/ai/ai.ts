import { CHASE } from '../data/feel.ts';
import { FIGHTERS, PROJ } from '../data/fighters.ts';
import { B, type Pick, type World } from '../sim/types.ts';
import { AID_MAX, CAPS, moveOf } from '../sim/world.ts';

/** Computer opponent. It only produces button presses, so it plays by the same rules as a person. */
export interface Ai { lv: number; seed: number; q: [number, number][]; seen: number; wait: number; guard: number; hold: number; mood: number; last: number; out: number }
export const LEVELS = ['入门', '普通', '困难', '大师'];
const P = [
  { react: 24, guard: .16, combo: .46, wait: 26, super: .5, burst: .0, tech: .12, anti: .15, move: .72 },
  { react: 16, guard: .36, combo: .78, wait: 13, super: .8, burst: .22, tech: .4, anti: .4, move: .9 },
  { react: 10, guard: .6, combo: .92, wait: 8, super: .92, burst: .55, tech: .7, anti: .7, move: .97 },
  { react: 6, guard: .84, combo: .97, wait: 5, super: .95, burst: .9, tech: .92, anti: .9, move: 1 },
];
export const makeAi = (lv: number, seed: number): Ai => ({ lv, seed: seed >>> 0 || 7, q: [], seen: -1, wait: 10, guard: 0, hold: 0, mood: 0, last: 0, out: 0 });
const rnd = (a: Ai) => { a.seed = (Math.imul(a.seed, 1664525) + 1013904223) >>> 0; return a.seed / 4294967296; };
const KEY: Record<string, number> = { W: B.U, S: B.D, J: B.J, K: B.K, L: B.DASH, U: B.SK, I: B.SP, O: B.AS };
/** Queues the written keys and returns what to press right now. far stretches the walking parts. */
function act(a: Ai, keys: string, fwd: number, back: number, far = 1): number {
  if (!keys) return 0; const t = keys.split(' '); t.forEach((s, i) => { let b = 0; for (const c of s) b |= c === 'F' ? fwd : c === 'R' ? back : KEY[c] ?? 0; const n = +s.replace(/\D/g, ''); if (n) a.q.push([b, Math.round(n * far)]); else { a.q.push([b, 2]); a.q.push([0, i < t.length - 1 ? 4 : 1]); } });
  const q = a.q[0]; if (--q[1] <= 0) a.q.shift(); return q[0];
}
/** lean is how a fighter likes to play at each level, vs what it changes against one particular opponent. */
function pick(a: Ai, l: Pick[], lean?: Record<string, number[]>, vs?: Record<string, number[]>): string { const v = (p: Pick) => p[0] * (lean?.[p[1]]?.[a.lv] ?? 1) * (vs?.[p[1]]?.[a.lv] ?? 1); let n = 0; for (const p of l) n += v(p); let r = rnd(a) * n; for (const p of l) if ((r -= v(p)) < 0) return p[1]; return l[l.length - 1][1]; }

/** What follows a blow of the combination set when a fighter has no plan of its own. */
const NEXT: Record<string, Pick[]> = {
  aj: [[6, 'J'], [2, 'U'], [2, 'FK'], [1, 'SJ']], aj2: [[6, 'J'], [2, 'SJ'], [1, 'SU'], [1, 'U']], aj3: [[4, ''], [3, 'FK'], [2, 'U']], awu: [[4, 'J'], [2, 'SJ'], [2, 'U']], asu: [[1, '']], asj: [[2, 'FL'], [1, 'WJ']],
  sj2: [[3, 'FL'], [2, 'U'], [2, 'FK']], sj3: [[3, 'FL'], [2, 'U'], [2, 'WJ']], wj2: [[3, 'U'], [2, 'SJ'], [2, 'FK'], [1, 'SU']], wjU: [[1, 'FL'], [1, 'FK']], u2: [[1, 'FL'], [1, '']], wu2: [[1, 'FL'], [1, '']], su2: [[2, 'FL'], [1, 'U'], [1, 'FK']], gj: [[3, 'FL'], [2, 'U'], [1, 'FK']], gu: [[2, 'FL'], [1, '']],
};
const air0 = (y: number, plat?: boolean) => y > 0 && !plat;
const OWN = new Set(['aj', 'aj2']), plain = (m: string) => (/^T[a-z]/.test(m) ? m.slice(1) : m), SUPER: Record<string, string> = { sj2: 'I', sj3: 'I', u2: 'I', su2: 'I', gj: 'I', wj2: 'I', aj2: 'I', aj3: 'I', awu: 'I' };

/** While a heavy blow stops the world nobody gets time to think: the keys stay as they were. */
export const think = (a: Ai, w: World, i: 0 | 1): number => (w.imp > 0 ? a.out : (a.out = decide(a, w, i)));
function decide(a: Ai, w: World, i: 0 | 1): number {
  if (w.ph !== 'fight') { a.q = []; return 0; }
  if (a.q.length) { const q = a.q[0]; if (--q[1] <= 0) a.q.shift(); return q[0]; }
  const p = P[a.lv], f = w.f[i], o = w.f[1 - i], fwd = o.x >= f.x ? B.R : B.L, back = fwd === B.R ? B.L : B.R, dx = Math.abs(o.x - f.x), dy = o.y - f.y, T = FIGHTERS[f.id].ai, free = f.tr && FIGHTERS[f.id].trans.kind === 'free';
  // Some stretches of a match are spent saving up for the strongest technique or for a transformation.
  const saving = a.lv > 0 && !f.tr && ((w.round * 5 + i * 3 + (f.mid >> 5)) & 3) < 2;
  const ground = f.y <= 0 || f.plat, heavy = !!T.heavy, press = (k: string, far = 1) => act(a, k, fwd, back, far), mine = T.trap && w.pr.find((q) => q.o === i && !q.dead && q.k === T.trap![0]);
  const kite = mine && PROJ[mine.k].kite, over = mine ? Math.abs(o.x + o.vx * (kite ? 12 : 0) - mine.x) : 999;
  if (a.wait > 0) a.wait--; if (a.guard > 0) { a.guard--; return B.D | (rnd(a) < .004 * a.lv && f.qi >= 50 && dx < 300 ? B.DASH : 0); }
  if (f.st === 'held') return f.t > 3 && f.t < 11 && rnd(a) < p.tech * .07 ? B.J : 0;
  // Being hit: escape or tech.
  if (f.st === 'fly' || f.st === 'hurt') {
    if (f.cN >= 3 && f.cN !== a.last && f.qi >= 100 && f.cD > 90 && f.cD <= 225 && !f.cSup) { a.last = f.cN; if (rnd(a) < p.burst * .22) return B.AS; }
    if (f.st === 'fly' && f.vy < 0 && f.y < 60 && !f.hard && f.t % 8 === 0 && rnd(a) < p.tech * .6) return B.DASH | (rnd(a) < .5 ? back : fwd); return 0;
  }
  if (f.st === 'guardhit') { if (f.qi >= 50 && f.sta > 35 && rnd(a) < .012 * a.lv) return B.D | B.DASH; return B.D; }
  // Own move connected: continue the string.
  const m = moveOf(f);
  if (m) {
    // A guard stance nobody struck turns into its attack; a clean hit goes on to the follow-up written for it.
    const L = m.then, plan = ((Math.imul(f.mid, 40503) >>> 4) + a.lv * 13) % 100; if (L) { if (m.ctr && !f.con) return f.t >= 13 && dx < 190 && rnd(a) < .2 * p.move && o.inv <= 0 && !(m.ctr && moveOf(o) && o.t < 14) ? B.J : 0; const n = L[plan % L.length]; if (plan < p.combo * 72 && !(kite && f.mv === 'su' && plan & 3) && (f.con === 1 || (!n[3] && f.con === 0 && m.spawn && dx < 260)) && f.t < n[2] + 10 && FIGHTERS[f.id].moves[n[1]]) { if (f.t < n[2] - 1) return 0; return n[0] === 'J' ? B.J : n[0] === 'U' ? B.SK : B.SP; } }
    // Run in behind a shot that is already on its way.
    if (!f.con && ground && !kite && m.cat === 2 && !m.trade && m.spawn && plan < p.combo * 30 && dx > 120 && dx < 330 && f.sta > 62 && o.inv <= 0 && f.t >= m.spawn[m.spawn.length - 1][0] + CHASE) return B.DASH | fwd;
    if (!f.con || f.t < (m.cancel ?? 99) - 2 || rnd(a) > .7) return 0; const go = rnd(a) < p.combo - (a.lv === 3 && !heavy ? .1 : 0); if (!go) { a.q.push([0, 14]); return 0; }
    const hit = f.con === 1, room = CAPS[o.cSup] - o.cD, more = CAPS[Math.max(1, o.cSup)] - o.cD, id = plain(f.mv), key = T.sup[id] ?? SUPER[id], sup = !!key && f.qi >= 100 && hit && more > 60 && rnd(a) < p.super * (f.qi < 300 && saving ? .08 : 1);
    if (!hit) { if (m.chain && rnd(a) < .55) return B.J; if (m.cat < 2 && rnd(a) < .3) return B.SK; a.q.push([B.D, 14]); return 0; }
    if (kite && hit && over < T.trap![2] && room > 60 && !m.swap && rnd(a) < .35 + .1 * a.lv) return press(T.trap![1]); if (sup && (ground || rnd(a) < .4)) return press(ground && f.qi >= 300 && rnd(a) < .7 ? 'SI' : key); const r = OWN.has(id) ? NEXT[id] : T.route[id] ?? NEXT[id]; if (!r) return 0; const k = pick(a, r); if (k.includes('L') && f.sta < 40 && !free) return 0; if ((id === 'au' || k === 'FK') && !ground && f.jumps <= 0) return 0; return press(k === 'SJ' && ground && FIGHTERS[f.id].moves.sj.ctr ? 'SJ J' : k);
  }
  if (!['idle', 'run', 'air', 'land', 'guard', 'dash'].includes(f.st)) return 0;
  if (f.aq >= AID_MAX && !f.aid && f.st !== 'guard' && o.st !== 'lie' && o.st !== 'getup' && rnd(a) < .05 * p.move && Math.abs(dy) < 60 && (f.help === 'volta' ? dx < 165 && dx > 30 : f.help === 'darwin' ? dx > 110 && dx < 520 : dx < 240)) return B.AS | (f.help === 'copernicus' ? 0 : fwd);
  if (mine && (kite ? (ground || a.lv > 1) && rnd(a) < .3 + Math.min(1, mine.t / kite[2]) : ground && a.lv > 0) && over < T.trap![2] && o.inv <= 0 && o.y < 90 && o.st !== 'lie' && o.st !== 'guard' && rnd(a) < .16 * p.move) return press(T.trap![1]);
  // Buried toads near the opponent: shake the ground.
  if (T.boom && ground && a.lv > 0 && f.qi >= 100 && o.y < 60 && o.inv <= 0 && o.st !== 'guard' && rnd(a) < .035 * p.super && w.pr.some((q) => q.o === i && !q.dead && q.k === T.boom && q.t > 16 && Math.abs(q.x - o.x) < 95)) return press('I');
  // A dash turns into a blow once it is close enough.
  if (f.st === 'dash') { if (f.t >= 5 && f.face * (o.x - f.x) > 0 && dx < 96 && Math.abs(dy) < 70 && o.inv <= 0) { a.wait = p.wait; return rnd(a) < .82 ? B.J : 0; } return f.t < 5 ? 0 : f.face > 0 ? B.R : B.L; }
  // Platforms: go up after the opponent, or drop back down.
  if (o.plat && dy > 50 && dx < 420 && ground && o.st !== 'fly' && rnd(a) < .12 * p.move) { a.q.push([B.K | (dx > 60 ? fwd : 0), 2], [dx > 60 ? fwd : 0, 16]); if (dy > 210) a.q.push([B.K | (dx > 60 ? fwd : 0), 2]); return dx > 60 ? fwd : 0; }
  if (f.plat && dy < -50 && rnd(a) < .1 * p.move) return B.D | B.K;
  // A wall in the way: over it or through it.
  if (ground && w.pr.some((q) => q.o !== i && !q.dead && PROJ[q.k].wall && q.t > 12 && (q.x - f.x) * (o.x - f.x) > 0 && Math.abs(q.x - f.x) < 60 && Math.abs(q.y - f.y) < 40) && rnd(a) < .08 * p.move) return f.sta > 45 && rnd(a) < .5 ? B.DASH | fwd : press('FK F12 FK');
  // Threats: a new enemy move or a shot closing in.
  const om = moveOf(o), shot = w.pr.find((q) => q.o !== i && !q.dead && q.k !== 'well' && PROJ[q.k].hit && !PROJ[q.k].wall && Math.abs(q.x - f.x) < 175 && (q.vx === 0 || (f.x - q.x) * q.vx > 0) && Math.abs(q.y - f.y) < 130);
  const threat = om && o.t >= Math.min(p.react, 40) && !(o.t > 22 && om.cat < 2) && dx < (om.cat === 3 ? 430 : 175) ? o.mid * 2 + 1 : shot ? shot.id * 2 + 1000000 : -1;
  if (threat !== -1 && threat !== a.seen && ground) {
    a.seen = threat; const far = shot && !om;
    const st = FIGHTERS[f.id].moves.sj; if (((st.ctr && om && om.cat < 2 && !om.grab && dx < 120) || (st.refl && far && !PROJ[shot!.k].sup)) && rnd(a) < .13 * a.lv) return press('SJ');
    if (T.ctr && om && om.cat < 2 && f.qi >= 100 && dx < 110 && rnd(a) < .16 * a.lv) return press(T.ctr);
    if (T.wall && far && !PROJ[shot!.k].sup && dx > 90 && rnd(a) < .2 * a.lv && !w.pr.some((q) => q.o === i && PROJ[q.k].wall)) return press(T.wall);
    if (rnd(a) < p.guard + (heavy ? -.08 * a.lv : 0) && !f.tired) { const brk = om?.hits?.some((h) => h.brk); if (brk && rnd(a) < p.anti) return rnd(a) < .6 ? B.K | back : B.DASH | fwd; if (far && rnd(a) < .35 * p.move) return B.K | fwd; a.guard = om?.cat === 3 ? 44 : 16; return B.D; }
  }
  if (o.st === 'lie' || o.st === 'getup' || o.st === 'tech' || o.inv > 14) {
    if (f.qi >= (saving ? 200 : 260) && !f.tr && a.lv > 0 && rnd(a) < .02) return B.J | B.K; if (dx < 70) return rnd(a) < .3 ? back : 0; if (dx > 170) return fwd;
    if (ground && a.wait <= 0 && !mine && rnd(a) < .05 * p.move) { a.wait = 60; return B.D | B.SK; } return 0;
  }
  if (!ground) { if (FIGHTERS[f.id].glide && f.vy < 0 && f.jumps <= 0 && dx > 84 && f.y > 30 && f.mid % 3) return B.K | fwd; { const fly = o.st === 'fly' || o.st === 'hurt'; if (dx < 80 && dy < 70 && dy > (f.vy < 0 ? -118 : -84) && (f.vy < 3 || fly) && (o.inv <= 0) && rnd(a) < (fly ? .5 : .28) * p.move) return B.J; } if (dy < -40 && dy > -190 && dx < 150 && a.wait <= 0 && f.vy < 0 && rnd(a) < .06 * p.move) { a.wait = p.wait + 20; const q = rnd(a); return q < .4 ? B.SK : q < .66 && dx < 70 ? B.D | B.J : B.D | B.SK; } if (dy > 40 && dy < 170 && dx < 80 && f.jumps > 0 && a.wait <= 0 && (o.st === 'fly' || o.st === 'air') && rnd(a) < .06 * p.move) { a.wait = p.wait + 10; return B.U | B.SK; } return dx > 60 ? fwd : 0; }
  // Punish recovery.
  const open = (om && o.t > (om.hits?.at(-1)?.t[1] ?? om.cancel ?? 20) + 2 && !(om.ctr && o.t <= om.ctr[1])) || o.st === 'stun' || (o.st === 'land' && o.hs > 4);
  if (open && a.wait < 14 && rnd(a) < p.anti) { a.wait = p.wait; if (dx < 66) return o.st === 'stun' && f.qi >= 300 && rnd(a) < .3 ? B.D | B.SP : B.J; if (dx < 270) return B.DASH | fwd; }
  if (dy > 40 && dx < 70 && o.st !== 'fly' && a.wait < 10 && rnd(a) < p.anti * .3) { a.wait = p.wait; return rnd(a) < .6 ? B.U | B.J : B.U | B.SK; }
  // The kite goes where its owner leans: walk it over the opponent, and stand still once it is there.
  if (a.wait > 0 && kite && (f.mid + i) % 4 <= a.lv) { const q = o.x - mine!.x; return Math.abs(q) < 24 ? 0 : q > 0 ? B.R : B.L; }
  if (a.wait > 0) { if (a.hold <= 0) { a.hold = 8 + Math.floor(rnd(a) * 16); const r = rnd(a); a.mood = dx > 200 ? fwd : r < .6 ? fwd : r < .74 ? back : 0; } a.hold--; return dx < 44 && a.mood === fwd ? 0 : rnd(a) < p.move ? a.mood : 0; }
  a.wait = Math.floor((p.wait + rnd(a) * p.wait) * T.pace[a.lv]);
  if (om?.ctr && o.t <= om.ctr[1] && dx < 120) return back;                      // do not strike a cage
  if (dx > 230 && dx < 600 && f.qi >= 150 && a.lv > 1 && rnd(a) < .05) return (rnd(a) < .6 ? B.D : B.U) | B.DASH;
  if (dx < 74 && o.st === 'guard') return press(pick(a, [[2, 'SJ'], [2, 'U'], [2, 'J'], [2, 'FK'], ...(dx < 52 ? [[4, 'FJ'], [3, 'FU']] as Pick[] : [])]));
  if (dx < 52 && Math.abs(dy) < 4 && !air0(o.y, o.plat) && o.inv <= 0 && rnd(a) < .12 + .05 * a.lv) return press(rnd(a) < .6 ? 'FJ' : 'FU');
  let k = pick(a, dx < 78 ? T.near : dx < 250 ? T.mid : T.far, T.lean, T.vs?.[o.id]); if (k === 'SU' && T.save && f.deck.length < T.save && rnd(a) < .85) k = dx < 90 ? 'WU' : 'U'; if (k === 'SJ' && FIGHTERS[f.id].moves.sj.ctr) k = 'SJ J';
  if (mine && k === T.trap![1]) return fwd; if (T.wall === k && w.pr.some((q) => q.o === i && PROJ[q.k].wall)) return fwd;
  if (/^[WS]?I$/.test(k) && f.qi < (k === 'SI' ? 300 : 200)) return fwd; if (k.includes('L') && f.sta < 42 && !free) { a.q.push([fwd, 10]); return fwd; } return press(k, dx > 480 ? 2 : 1);
}
