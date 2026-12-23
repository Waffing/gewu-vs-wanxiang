/** AI against AI without a screen: node tools/balance.mjs [games per pair] [level 0-3] [-v damage shares] [-a assistants] [-t teams]; SEED=5000 in front plays other games */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { create, step } from '../src/sim/world.ts';
import { HELP, IDS, MAPS } from '../src/data/fighters.ts';
import { makeAi, think, LEVELS } from '../src/ai/ai.ts';
const maps = Object.keys(MAPS), SEED = +(process.env.SEED ?? 0);
export function game(a, b, lv, seed, help = [HELP[seed % 3], HELP[seed % 3]], rules = {}, max = 60 * 600) {
  const w = create(a, b, { rounds: 2, time: 60, map: maps[(seed >> 2) % maps.length], ...rules }, help), A = makeAi(lv, seed * 7919 + 1), C = makeAi(lv, seed * 104729 + 3); let n = 0, maxC = 0, maxS = 0, maxG = 0, dmg = 0, hits = 0; const by = {};
  while (w.ph !== 'over' && n++ < max) {
    step(w, think(A, w, 0), think(C, w, 1));
    for (const f of w.f) { if (f.cSup > 1) maxG = Math.max(maxG, f.cD); else if (f.cSup) maxS = Math.max(maxS, f.cD); else maxC = Math.max(maxC, f.cD); if (!(f.hp >= 0 && f.hp <= f.max) || Number.isNaN(f.x + f.y + f.qi)) throw new Error('bad state ' + JSON.stringify(f)); }
    for (const e of w.ev) if (e.k === 'hit') { hits++; dmg += e.v; const k = w.f[1 - e.i].id + ':' + (w.f[e.i].cLast); by[k] = (by[k] ?? 0) + e.v; }
  }
  return { win: w.winner, n, maxC, maxS, maxG, dmg, hits, by, round: w.round };
}
/** Plays [a, b, level, seed, help, rules] in parallel. */
export async function many(jobs) {
  const k = Math.min(availableParallelism(), Math.ceil(jobs.length / 20)) || 1, out = new Array(jobs.length);
  await Promise.all(Array.from({ length: k }, (_, i) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { jobs: jobs.filter((_, j) => j % k === i) }, execArgv: ['--no-warnings'] }); w.on('message', (r) => r.forEach((v, j) => { out[j * k + i] = v; })); w.on('error', no); w.on('exit', ok); }))); return out;
}
if (!isMainThread && workerData?.jobs) parentPort.postMessage(workerData.jobs.map((j) => game(...j)));
/** Win rate of the first of a pair, sides swapped every other game. */
export async function rates(pairs, N, lv, mk = (a, b, i) => (i % 2 ? [b, a, lv, i + 1 + SEED] : [a, b, lv, i + 1 + SEED])) {
  const jobs = pairs.flatMap(([a, b]) => Array.from({ length: N }, (_, i) => mk(a, b, i))), R = await many(jobs);
  return pairs.map(([a, b], k) => { let n = 0, dr = 0, hang = 0, t = 0, c = 0, s = 0, g = 0; const by = {}; for (let i = 0; i < N; i++) { const r = R[k * N + i]; if (r.win === -1) hang++; else if (r.win === 2) dr++; else if ((r.win === 0) !== !!(i % 2)) n++; t += r.n; c = Math.max(c, r.maxC); s = Math.max(s, r.maxS); g = Math.max(g, r.maxG); for (const q in r.by) by[q] = (by[q] ?? 0) + r.by[q]; } return { a, b, rate: n / Math.max(1, N - dr - hang) * 100, dr, hang, sec: t / N / 60, c, s, g, by }; });
}
export const PAIRS = IDS.flatMap((a, i) => IDS.slice(i + 1).map((b) => [a, b]));
if (isMainThread && process.argv[1]?.endsWith('balance.mjs')) {
  const N = +(process.argv[2] ?? 200), lvs = /^\d$/.test(process.argv[3] ?? '') ? [+process.argv[3]] : [0, 1, 2, 3], has = (f) => process.argv.includes(f);
  for (const lv of lvs) {
    const t0 = Date.now();
    if (has('-a')) { const R = await rates([[0, 1], [0, 2], [1, 2]], N, lv, (a, b, i) => { const id = IDS[(i >> 1) % IDS.length]; return [id, id, lv, i + 1, i % 2 ? [HELP[b], HELP[a]] : [HELP[a], HELP[b]]]; }); for (const r of R) console.log(`${LEVELS[lv]} 援助 ${HELP[r.a]} 对 ${HELP[r.b]}: ${r.rate.toFixed(1)}%`); continue; }
    if (has('-t')) { const R = await many(Array.from({ length: N }, (_, i) => { const q = (k) => [0, 1, 2].map((j) => IDS[(i * k + j * (1 + (i >> 4) % 2 * 2) + (i >> 3)) % IDS.length]); const a = q(1), b = q(3); return [a[0], b[0], lv, i + 1, undefined, { team: [a, b] }]; })); console.log(`${LEVELS[lv]} 小队: 先手方胜 ${(R.filter((r) => r.win === 0).length / N * 100).toFixed(1)}%  平 ${R.filter((r) => r.win === 2).length}  卡死 ${R.filter((r) => r.win < 0).length}  平均 ${(R.reduce((x, r) => x + r.n, 0) / N / 60).toFixed(0)} 秒 ${(R.reduce((x, r) => x + r.round, 0) / N).toFixed(1)} 场`); continue; }
    const R = await rates(PAIRS, N, lv), av = Object.fromEntries(IDS.map((i) => [i, 0])); for (const r of R) { av[r.a] += r.rate / (IDS.length - 1); av[r.b] += (100 - r.rate) / (IDS.length - 1); }
    console.log(`${LEVELS[lv]}  ` + R.map((r) => `${r.a}-${r.b} ${r.rate.toFixed(1)}${Math.abs(r.rate - 50) > 5 ? '!' : ''}`).join('  ')); console.log(`   平均 ${IDS.map((i) => `${i} ${av[i].toFixed(1)}`).join('  ')}  | 平局 ${R.reduce((x, r) => x + r.dr, 0)} 卡死 ${R.reduce((x, r) => x + r.hang, 0)}  ${(R.reduce((x, r) => x + r.sec, 0) / R.length).toFixed(0)} 秒/局  连段 ${Math.max(...R.map((r) => r.c))}/${Math.max(...R.map((r) => r.s))}/${Math.max(...R.map((r) => r.g))}  (${Date.now() - t0} ms)`);
    if (has('-v')) for (const id of IDS) { const by = {}; for (const r of R) for (const k in r.by) if (k.startsWith(id + ':')) by[k] = (by[k] ?? 0) + r.by[k]; const l = Object.entries(by), T = l.reduce((x, y) => x + y[1], 0); console.log('   ' + id, l.sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k.split(':')[1]} ${(v / T * 100).toFixed(0)}%`).join('  ')); }
  }
}
