/** AI against AI without a screen: node tools/balance.mjs [games] [level 0-3] */
import { create, step } from '../src/sim/world.ts';
import { HELP } from '../src/data/fighters.ts';
import { makeAi, think, LEVELS } from '../src/ai/ai.ts';
export function game(a, b, lv, seed, help = [HELP[seed % 3], HELP[seed % 3]], max = 60 * 400) {
  const w = create(a, b, { rounds: 2, time: 60 }, help), A = makeAi(lv, seed * 7919 + 1), C = makeAi(lv, seed * 104729 + 3); let n = 0, maxC = 0, maxS = 0, dmg = 0, hits = 0; const by = {};
  while (w.ph !== 'over' && n++ < max) {
    step(w, think(A, w, 0), think(C, w, 1)); if (w.winner === 99) throw 0;
    for (const f of w.f) { if (f.cSup) maxS = Math.max(maxS, f.cD); else maxC = Math.max(maxC, f.cD); if (!(f.hp >= 0 && f.hp <= 1000) || Number.isNaN(f.x + f.y + f.qi)) throw new Error('bad state ' + JSON.stringify(f)); }
    for (const e of w.ev) if (e.k === 'hit') { hits++; dmg += e.v; const k = w.f[1 - e.i].id + ':' + (w.f[e.i].cLast); by[k] = (by[k] ?? 0) + e.v; }
  }
  return { win: w.winner, n, maxC, maxS, dmg, hits, by, w };
}
if (process.argv[1]?.endsWith('balance.mjs')) {
  const N = +(process.argv[2] ?? 200), lvs = process.argv[3] ? [+process.argv[3]] : [0, 1, 2, 3];
  for (const lv of lvs) {
    let nw = 0, dr = 0, hang = 0, t = 0, c = 0, s = 0; const by = {}, t0 = Date.now();
    for (let i = 0; i < N; i++) { const sw = i % 2, r = game(sw ? 'anning' : 'newton', sw ? 'newton' : 'anning', lv, i + 1); if (r.win === -1) hang++; else if (r.win === 2) dr++; else if ((r.win === 0) !== !!sw) nw++; t += r.n; c = Math.max(c, r.maxC); s = Math.max(s, r.maxS); for (const k in r.by) by[k] = (by[k] ?? 0) + r.by[k]; }
    console.log(`${LEVELS[lv]}: 牛顿胜率 ${(nw / (N - dr) * 100).toFixed(1)}%  平局 ${dr}  卡死 ${hang}  平均 ${(t / N / 60).toFixed(0)} 秒  最大连段 ${c} / 含必杀 ${s}  (${Date.now() - t0} ms)`);
    if (process.argv.includes('-v')) for (const id of ['newton', 'anning']) { const l = Object.entries(by).filter(([k]) => k.startsWith(id)), T = l.reduce((x, y) => x + y[1], 0); console.log('  ' + id, l.sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k.split(':')[1]} ${(v / T * 100).toFixed(0)}%`).join('  ')); }
  }
}

if (process.argv.includes('-a')) for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) { let n = 0, d = 0; const N = +(process.argv[2] ?? 200), lv = +(process.argv[3] ?? 3); for (let i = 0; i < N; i++) { const sw = i & 1, id = i & 2 ? 'newton' : 'anning', r = game(id, id, lv, i + 1, sw ? [HELP[b], HELP[a]] : [HELP[a], HELP[b]]); if (r.win === 2) d++; else if ((r.win === 0) !== !!sw) n++; } console.log(`援助 ${HELP[a]} 对 ${HELP[b]}: ${(n / (N - d) * 100).toFixed(1)}%`); }
