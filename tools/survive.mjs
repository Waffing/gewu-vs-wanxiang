/** Endless runs played by the computer: node tools/survive.mjs [runs per fighter] [level 0-3] [-i what each thing is worth]; SEED=5000 in front plays other runs */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HELP, IDS } from '../src/data/fighters.ts';
import { ITEMS, begin, foe, most, offer, pack, rules, won } from '../src/data/survival.ts';
import { create, step } from '../src/sim/world.ts';
import { LEVELS, makeAi, think } from '../src/ai/ai.ts';
/** A sensible packer: tea when hurt, otherwise whatever comes first. wild takes anything. */
const choose = (s, l, r, wild) => (!wild && s.hp < most(s) * .5 && l.includes('tea') ? 'tea' : l[Math.floor(r() * l.length)]);
export function trip(id, lv, seed, wild = false, far = 60) {
  const s = begin(id, HELP[seed % 3], seed); let k = seed * 7 + 3; const r = () => (k = (k * 48271) % 2147483647) / 2147483647, took = []; let long = 0;
  while (s.n < far) {
    const it = choose(s, offer(s), r, wild); pack(s, it); took.push(it); const f = foe(s, s.n + 1), w = create(id, f.id, rules(s, f), [s.aid, f.help]), a = makeAi(lv, seed * 31 + s.n * 7 + 1), b = makeAi(f.lv, seed * 17 + s.n * 13 + 5); let t = 0;
    for (; t < 60 * 600 && w.ph !== 'over'; t++) { w.ev = []; step(w, think(a, w, 0), think(b, w, 1)); } long = Math.max(long, t / 60); s.t += t; if (w.ph !== 'over') return { n: s.n, t: s.t, took, long, stuck: true, by: f.id };
    const me = w.f[0]; if (me.hp <= 0) return { n: s.n + (w.f[1].hp <= 0 ? 1 : 0), t: s.t, took, long, by: f.id }; won(s, me);
  } return { n: s.n, t: s.t, took, long, by: '' };
}
if (!isMainThread && workerData?.trips) parentPort.postMessage(workerData.trips.map((j) => trip(...j)));
export async function trips(jobs) { const k = Math.min(8, availableParallelism()), out = []; await Promise.all(Array.from({ length: k }, (_, i) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { trips: jobs.filter((_, j) => j % k === i) }, execArgv: ['--no-warnings'] }); w.on('message', (r) => r.forEach((v, j) => { out[j * k + i] = v; })); w.on('error', no); w.on('exit', ok); }))); return out; }
if (isMainThread && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const N = +(process.argv[2] ?? 40), one = /^\d$/.test(process.argv[3] ?? ''), S = +(process.env.SEED ?? 0), val = process.argv.includes('-i'), mean = (l) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length), mid = (l, p) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * p)];
  for (const lv of one ? [+process.argv[3]] : [0, 1, 2, 3]) {
    const R = await trips(IDS.flatMap((id) => Array.from({ length: N }, (_, i) => [id, lv, S + i + 1, val]))), all = R.map((r) => r.n);
    console.log(`${LEVELS[lv]}  平均 ${mean(all).toFixed(1)}  一成/中位/九成 ${mid(all, .1)}/${mid(all, .5)}/${mid(all, .9)}  最多 ${Math.max(...all)}  一趟 ${(mean(R.map((r) => r.t)) / 3600).toFixed(1)} 分钟  最长一场 ${Math.max(...R.map((r) => r.long)).toFixed(0)} 秒  卡住 ${R.filter((r) => r.stuck).length}`);
    console.log('   ' + IDS.map((id, a) => `${id} ${mean(all.slice(a * N, a * N + N)).toFixed(1)}`).join('  ')); const at = Array(12).fill(0); for (const n of all) if (n < 12) at[n]++; let left = all.length; console.log('   每一位的过关率 ' + at.map((x, i) => { const v = left ? Math.round((left - x) / left * 100) : 0; left -= x; return `${i + 1}:${v}`; }).join(' '));
    // Taking a thing early in a run against not taking it: how many more foes that is worth.
    if (val) for (const it of ITEMS) { const own = R.filter((r) => r.took.length >= 4), y = own.filter((r) => r.took.slice(0, 4).includes(it.id)).map((r) => r.n), n = own.filter((r) => !r.took.slice(0, 4).includes(it.id)).map((r) => r.n); console.log(`   ${it.name} ${(mean(y) - mean(n) >= 0 ? '+' : '') + (mean(y) - mean(n)).toFixed(2)} (${y.length})`); }
  }
}
