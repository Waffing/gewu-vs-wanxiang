/** What every technique really takes off a full bar of 1000, played with real key presses against somebody who stands still: node tools/damage.mjs [fighters]; -w writes the numbers shown in the move list */
import { writeFileSync } from 'node:fs';
import { FIGHTERS, IDS } from '../src/data/fighters.ts';
import { B, arena, step } from './lab.mjs';
const { J, U, D, R, K, SK, SP, DASH } = B;
/** Plays presses one after another, each as soon as the one before has struck, and gives [damage, blows, the last blow, who got there]. */
export function play(id, plan, { gap = 50, air = 0, foe = id === 'newton' ? 'anning' : 'newton', tr = false, mk = 0, n = 330, hit = 0 } = {}) {
  const w = arena(id, foe, gap), [f, o] = w.f; for (const q of w.f) q.x -= 330; f.qi = 300; if (tr) f.tr = true; if (mk) { o.mk = mk; o.mkT = 900; } let i = 0, wait = 0, con = !air, blows = [], seen = [], up = air;
  for (let t = 0; t < n; t++) {
    let b = 0; if (up) { b = t < 3 ? K | R : 0; if (t === up) { up = 0; con = true; } } if (!up && i < plan.length && wait <= 0 && con) { b = plan[i++]; wait = 4; con = b === (DASH | R); } if (tr) f.qi = Math.max(f.qi, 100);
    step(w, b, hit && t >= hit && t < hit + 3 ? J : 0); wait--; for (const e of w.ev) if (e.k === 'hit' && e.i === 1) { blows.push([e.v, t, e.u]); con = true; } if (f.mv && f.mv !== seen.at(-1)) seen.push(f.mv); if (blows.length && i >= plan.length && o.st === 'getup') break;
  }
  return { d: blows.reduce((s, b) => s + b[0], 0), n: blows.length, last: blows.at(-1)?.[0] ?? 0, blows, seen: seen.join('>'), cd: 1000 - o.hp };
}
const best = (id, plan, o = {}, need) => [40, 50, 70, 95, 125, 170].map((gap) => play(id, plan, { ...o, gap })).filter((r) => !need || need.test(r.seen)).reduce((a, b) => (b.d > a.d ? b : a), { d: 0, n: 0, last: 0, blows: [], seen: '' });
const fall = (id, plan, need) => { let m = { d: 0, n: 0, last: 0, seen: '' }; for (let at = 30; at <= 58; at += 4) for (const gap of [30, 60, 90, 130]) { const r = play(id, plan, { gap, air: at }); if (need.test(r.seen) && r.d > m.d) m = r; } return m; };
/** The table for one fighter. */
export function table(id) {
  const M = FIGHTERS[id].moves, chain = ['j1', 'j2', 'j3', 'j4', 'j5'].filter((k) => M[k]).length, T = {}, up = M.sj.ctr;
  T.JJJJ = best(id, Array(chain).fill(J)); if (!up) { T.sj = best(id, [D | J]); T.sjsj = best(id, [D | J, D | J]); } T.wj = best(id, [U | J]); T.wjwj = best(id, [U | J, U | J]);
  for (const [k, b] of [['u', SK], ['wu', U | SK], ['su', D | SK]]) { T[k] = best(id, [b]); T[k + k] = best(id, [b, b]); }
  T.air = fall(id, [J, J, J], /aj/); T.asj = fall(id, [D | J], /asj/); T.au = fall(id, [SK], /au/); T.asu = fall(id, [D | SK], /asu/); T.awu = fall(id, [U | SK], /awu/); if (up) T.sjc = [4, 8, 12, 16].map((hit) => play(id, [D | J], { gap: 44, hit })).reduce((a, b) => (b.d > a.d ? b : a)); if (M.wi.ctr) T.wic = [12, 15, 18, 21].map((hit) => play(id, [U | SP], { gap: 80, hit })).filter((r) => r.seen.includes('wi2')).reduce((a, b) => (b.d > a.d ? b : a), { d: 0 });
  for (const [k, b] of [['Tsj', D | J], ['Twj', U | J], ['Tu', SK]]) T[k] = best(id, [b], { tr: true, n: 150 }); // the clock's own ticks go on for as long as the change lasts, so stop early
  for (const [k, b] of [['i', SP], ['wi', U | SP], ['si', D | SP]]) { T[k] = best(id, [b]); T['jjj' + k] = best(id, [J, J, J, b], {}, new RegExp(k + '$')); } T.ai = fall(id, [SP], /ai/);
  for (const [k, b] of [['gj', R | J], ['gu', R | SK]]) T[k] = [28, 34, 40].map((gap) => play(id, [b], { gap })).filter((r) => r.seen.includes(k)).reduce((a, r) => (r.d > a.d ? r : a), { d: 0, n: 0, last: 0 });
  return T;
}
/** The numbers the move list shows, by move. */
export const might = (id, T = table(id)) => Object.fromEntries(Object.entries({ j1: T.JJJJ, sj: T.sj, wj: T.wj, u: T.u, wu: T.wu, su: T.su, aj: T.air, asj: T.asj, au: T.au, asu: T.asu, awu: T.awu, sjc: T.sjc, wic: T.wic, gj: T.gj, gu: T.gu, sj2: T.sjsj, wj2: T.wjwj, u2: T.uu, wu2: T.wuwu, su2: T.susu, i: T.i, wi: T.wi, si: T.si, ai: T.ai, Tsj: T.Tsj, Twj: T.Twj, Tu: T.Tu }).filter(([k, r]) => r?.d >= 15 && !(/^(sj|wj|u|wu|su)2$/.test(k) && r.d <= (T[k.slice(0, -1)]?.d ?? 0))).map(([k, r]) => [k, r.d]));
const main = process.argv[1]?.endsWith('damage.mjs');
if (main && process.argv[2] === '-w') writeFileSync(new URL('../src/data/might.json', import.meta.url), JSON.stringify(Object.fromEntries(IDS.map((id) => [id, might(id)]))) + '\n');
else if (main) {
  const ids = process.argv[2]?.split(',') ?? IDS, A = ids.map(table), keys = [...new Set(A.flatMap((t) => Object.keys(t)))]; console.log('伤害/段数/最后一击'.padEnd(6) + ids.map((i) => i.slice(0, 9).padStart(12)).join(''));
  for (const k of keys) console.log(k.padEnd(9) + A.map((t) => (t[k] ? `${t[k].d}/${t[k].n}/${t[k].last}` : '-').padStart(12)).join(''));
}
