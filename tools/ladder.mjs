/** How often computers of equal skill clear each stage: node tools/ladder.mjs [games] [level] */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { IDS, HELP } from '../src/data/fighters.ts';
import { ladder, LEGS } from '../src/data/story.ts';
import { create, step } from '../src/sim/world.ts';
import { makeAi, think } from '../src/ai/ai.ts';
export function leg(ids, n, lv, seed, dlv = 0) {
  const L = ladder(ids)[n], w = create(ids[0], L.foes[0], { ...L.rules, map: L.map }, [HELP[seed % 3], L.help]), a = makeAi(lv, seed * 7 + 1), b = makeAi(Math.max(0, Math.min(3, lv + L.lv + dlv)), seed * 13 + 5);
  let t = 0; for (; t < 60 * 900 && w.ph !== 'over'; t++) { w.ev = []; step(w, think(a, w, 0), think(b, w, 1)); } return { win: w.winner, t, w };
}
export const TEAMS = [['newton', 'anning', 'faraday'], ['mozi', 'faraday', 'newton'], ['anning', 'mozi', 'newton'], ['faraday', 'mozi', 'anning'], ['galileo', 'zhangheng', 'davinci'], ['archimedes', 'davinci', 'mozi'], ['zhangheng', 'archimedes', 'newton'], ['davinci', 'galileo', 'faraday'], ['franklin', 'alhazen', 'lovelace'], ['mendeleev', 'franklin', 'newton'], ['alhazen', 'mozi', 'mendeleev'], ['lovelace', 'archimedes', 'anning']];
if (!isMainThread && workerData?.legs) parentPort.postMessage(workerData.legs.map(([ids, n, lv, seed]) => { const q = leg(ids, n, lv, seed); return [q.win, q.t]; }));
if (isMainThread && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const N = +(process.argv[2] ?? 20), lv = +(process.argv[3] ?? 1), all = [...IDS.map((v) => [v]), ...TEAMS], jobs = all.flatMap((ids) => Array.from({ length: LEGS * N }, (_, i) => [ids, i % LEGS, lv, Math.floor(i / LEGS) * 31 + (i % LEGS) + 1])), k = Math.min(8, availableParallelism()), out = [];
  await Promise.all(Array.from({ length: k }, (_, i) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { legs: jobs.filter((_, j) => j % k === i) }, execArgv: ['--no-warnings'] }); w.on('message', (r) => r.forEach((v, j) => { out[j * k + i] = v; })); w.on('error', no); w.on('exit', ok); })));
  const sum = [Array(LEGS).fill(0), Array(LEGS).fill(0)];
  all.forEach((ids, a) => { const r = Array(LEGS).fill(0); let sec = 0; for (let i = 0; i < LEGS * N; i++) { const [win, t] = out[a * LEGS * N + i]; if (win < 0) console.log('卡住', ids.join('+'), i % LEGS + 1); if (win === 0) r[i % LEGS]++; sec += t / 60; } r.forEach((v, n) => { sum[ids.length > 1 ? 1 : 0][n] += v / (ids.length > 1 ? TEAMS.length : IDS.length); }); console.log(ids.join('+').padEnd(24), r.map((v) => String(Math.round(v / N * 100)).padStart(4)).join(' '), ` 每关 ${Math.round(sec / N / LEGS)} 秒`); });
  for (const [i, t] of ['单人平均', '小队平均'].entries()) console.log(t.padEnd(20), sum[i].map((v) => String(Math.round(v / N * 100)).padStart(4)).join(' '));
}
