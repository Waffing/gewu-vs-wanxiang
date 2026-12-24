/** Takes the pictures in docs/images from the built game: npm run build, then node tools/shots.mjs [names]
 *  Needs Playwright with Chromium, which is not a dependency of the game: npm i -g playwright && npx playwright install chromium, then NODE_PATH=$(npm root -g) in front.
 *  One technique only, to look at a change: node tools/shots.mjs move newton 264 [ticks after the last heavy blow] (264 is S+I, see B in src/sim/types.ts); it goes to shots/, which git ignores. */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { FIGHTERS, IDS } from '../src/data/fighters.ts';
import { Actor } from '../src/render/body/actor.ts';
import { B } from '../src/sim/types.ts';
const pw = createRequire(import.meta.url)('playwright'), at = (s) => fileURLToPath(new URL(s, import.meta.url)), want = process.argv.slice(2), one = want[0] === 'move', OUT = at(one ? '../shots/' : '../docs/images/');
mkdirSync(OUT, { recursive: true }); const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), bad = [];
/** A few frames a second are enough here, and leave the processor to the other pages. */
const open = async (o) => { const p = await (await b.newContext(o)).newPage(); await p.addInitScript(() => { const r = requestAnimationFrame; requestAnimationFrame = (f) => setTimeout(() => r(f), 120); }); p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => m.type() === 'error' && bad.push(m.text())); await p.goto(new URL('../dist/index.html', import.meta.url).href); await p.waitForSelector('.ribs'); await p.waitForTimeout(900); return p; };
const PC = { viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 }, save = async (p, n) => { await p.screenshot({ path: OUT + n + '.jpg', type: 'jpeg', quality: 86 }); console.log(n + '.jpg', Math.round(performance.now() / 1000) + ' s'); };
/** Several pages at once, never more than there are processors. */
const pool = async (list, fn) => { const q = list.map((v, i) => [v, i]); await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => { while (q.length) await fn(...q.shift()); })); };
/** Stops the game's own drawing, puts two fighters on stage, presses the keys, and stops a while after the heaviest moment. keys: [[tick, bits, length]]; end: stop when the last blow took this much. */
const act = (p, a, foe, keys, { gap = 56, map, end = 30, after = 16, tr = false, most = 330 } = {}) => p.evaluate(([a, foe, keys, gap, map, end, after, tr, most]) => {
  requestAnimationFrame = () => 0; const A = __app; A.mode = 'duo'; A.pick = [a, foe]; A.cfg.map = map ?? ''; A.start(); A.paused = true; let t = -1; A.p1 = () => keys.reduce((v, [q, x, l = 3]) => (t >= q && t < q + l ? v | x : v), 0); A.keys.read = () => 0;
  while (A.w.ph !== 'fight') A.tick(); const [f, g] = A.w.f; f.x = -gap / 2; g.x = gap / 2; f.qi = g.qi = 300; f.tr = tr; A.sc.reset(A.w); A.tick(); let hit = 0;
  for (t = 0; t < most && hit < end; t++) { A.tick(); for (const e of A.w.ev) if (e.k === 'hit' && e.i === 1) hit = e.v; } for (let i = 0; i < after; i++) { A.tick(); t++; } A.gl.begin(A.gl.w, A.gl.h); A.sc.render(A.w); return hit;
}, [a, foe, keys, gap, map, end, after, tr, most]);
const foe = (id) => (id === 'newton' ? 'anning' : 'newton'), { J, U, D, SK, SP, K } = B, SI = [[0, D | SP]];
if (one) { const p = await open(PC), [, id, bits, after] = want; console.log('last blow', await act(p, id, foe(id), [[0, +bits]], { end: 40, after: +(after ?? 16) })); await save(p, `move-${id}-${bits}`); }
else {
  const all = {
    async '01-title'(p) { await p.waitForTimeout(1800); }, async '02-select'(p) { await p.evaluate(() => { const A = __app; A.mode = 'cpu'; A.pick = ['newton', 'lovelace']; A.select(); }); await p.waitForTimeout(1500); },
    async '03-fight'(p) { await act(p, 'mozi', 'davinci', [[0, SK]], { map: 'city', gap: 250, end: 999, most: 26, after: 0 }); }, async '04-technique'(p) { await act(p, 'faraday', 'archimedes', [[0, U | J]], { map: 'hall', end: 22, after: 9 }); },
    async '05-air-special'(p) { await act(p, 'galileo', 'zhangheng', [[0, K], [36, SP]], { map: 'sky', end: 80, after: 14 }); }, async '06-great-special'(p) { await act(p, 'newton', 'anning', SI, { map: 'orchard', end: 300, after: 18 }); },
    async '08-stage-run'(p) { await p.evaluate(() => { const A = __app; A.mode = 'run'; A.cfg.run = { ids: ['anning'], aid: 'darwin', lv: 1, at: 4, tries: 0, t: 0, best: 0 }; A.stage(); }); await p.waitForTimeout(2600); },
    async '09-survival'(p) { await p.evaluate(() => { const A = __app; A.cfg.surv = { id: 'archimedes', aid: 'volta', seed: 7, n: 6, got: 6, hp: 640, qi: 180, aq: 60, bag: { lens: 2, coat: 1, dove: 1, candy: 1 }, t: 0, best: 0, str: 0, all: 0, aids: 0 }; A.prep(); }); await p.waitForTimeout(2600); },
    async '10-move-list'(p) { await p.evaluate(() => { const A = __app; A.mode = 'cpu'; A.moves(() => {}, 'zhangheng', 2); }); await p.waitForTimeout(700); },
    async '11-hit-boxes'(p) { await p.evaluate(() => { requestAnimationFrame = () => 0; const A = __app; A.mode = 'train'; A.pick = ['davinci', 'mozi']; A.start(); A.paused = true; let t = -1; A.p1 = () => (t >= 0 && t < 3 ? 16 : 0); while (A.w.ph !== 'fight') A.tick(); const [f, g] = A.w.f; f.x = -30; g.x = 30; A.sc.reset(A.w); document.querySelector('.train [data-a=b]').click(); for (t = 0; t < 60; t++) { A.tick(); if (A.w.ev.some((e) => e.k === 'hit')) break; } A.gl.begin(A.gl.w, A.gl.h); A.sc.render(A.w); }); },
  };
  const go = Object.keys(all).filter((k) => !want.length || want.some((w) => k.includes(w))); await pool(go, async (k) => { const p = await open(PC); await all[k](p); await save(p, k); await p.context().close(); });
  if (!want.length || want.some((w) => '07-all-twelve'.includes(w))) { // the great special of all twelve on one sheet
    const pic = []; await pool(IDS, async (id, i) => { const p = await open({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 }); await act(p, id, foe(id), SI, { end: 200, after: 12 }); pic[i] = (await p.screenshot({ type: 'jpeg', quality: 90 })).toString('base64'); await p.context().close(); });
    const q = await (await b.newContext({ viewport: { width: 1920, height: 1440 } })).newPage(); await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,640px)">${pic.map((s) => `<img width=640 height=360 src="data:image/jpeg;base64,${s}">`).join('')}`); await q.waitForTimeout(300); await save(q, '07-all-twelve');
  }
  if (!want.length || want.some((w) => '12-phone'.includes(w))) { const p = await open({ ...pw.devices['iPhone SE landscape'], deviceScaleFactor: 3 }); await act(p, 'lovelace', 'franklin', [[0, D | J]], { map: 'studio', end: 20, after: 8 }); await save(p, '12-phone'); }
  if (!want.length || want.some((w) => '13-roster'.includes(w))) { // everybody's portrait next to the figure, at one scale
    const p = await open(PC), face = await p.evaluate((ids) => ids.map((id) => __app.as.face(id + '_sel')), IDS), fig = IDS.map((id) => { const a = new Actor(id), o = { id, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', an: 'idle', at: 0, hs: 0 }; for (let i = 0; i < 30; i++) { o.at++; a.tick(o); } a.draw(); return Buffer.from(a.r.bytes).toString('base64'); });
    const q = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(); await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,640px);background:#14101f">${IDS.map((id, i) => `<div style="position:relative;width:636px;height:266px;margin:2px;overflow:hidden;background:linear-gradient(115deg,${FIGHTERS[id].color},#17112a 78%)"><img src="${face[i]}" style="position:absolute;left:-10px;top:-6px;width:290px;-webkit-mask-image:linear-gradient(90deg,#000 74%,transparent 98%)"><canvas width=300 height=230 style="position:absolute;left:128px;top:-186px;width:675px;image-rendering:pixelated"></canvas><b style="position:absolute;left:14px;top:8px;font:900 30px sans-serif;color:#fff8e6;text-shadow:0 0 6px #17112a,0 2px 0 #17112a">${FIGHTERS[id].name}</b></div>`).join('')}`);
    await q.evaluate((L) => document.querySelectorAll('canvas').forEach((c, i) => { const d = Uint8ClampedArray.from(atob(L[i]), (x) => x.charCodeAt(0)); c.getContext('2d').putImageData(new ImageData(d, 300, 230), 0, 0); }), fig); await save(q, '13-roster');
  }
}
await b.close(); if (bad.length) { console.log('page errors', bad); process.exit(1); }
