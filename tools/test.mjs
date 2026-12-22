/** Behaviour tests for the battle core: node tools/test.mjs */
import { readFileSync } from 'node:fs';
import { FIGHTERS, PROJ, IDS, PLATS, AIDS, HALF } from '../src/data/fighters.ts';
import { hash, CAP, CAP_SUP } from '../src/sim/world.ts';
import { B, arena, run, create, step } from './lab.mjs';
import { game } from './balance.mjs';
let n = 0; const bad = []; const ok = (c, m) => { n++; if (!c) bad.push(m); };
const { J, K, U, D, L, R, DASH, SK, SP, AS } = B, load = (f) => JSON.parse(readFileSync(new URL('../src/assets/' + f, import.meta.url))), atlas = load('atlas.json'), clips = load('clips.json');
const KEY = { j1: [J], sj: [D | J], wj: [U | J], u: [SK], wu: [U | SK], su: [D | SK], i: [SP], wi: [U | SP], si: [D | SP] };

for (const id of IDS) {
  const M = FIGHTERS[id].moves, A = clips[id];
  for (const [k, m] of Object.entries(M)) {
    ok(A[k] && A[k].n === m.n, `${id}.${k}: 动画 ${A[k]?.n} 帧，招式 ${m.n} 帧`);
    for (const h of m.hits ?? []) ok(h.t[1] < m.n && h.t[0] >= 5, `${id}.${k}: 判定时间不合理`); for (const s of m.spawn ?? []) ok(PROJ[s[1]], `${id}.${k}: 缺少 ${s[1]}`);
    for (const f of m.fx ?? []) ok(atlas.fx.anims[f[1]], `${id}.${k}: 缺少特效 ${f[1]}`);
  }
  for (const s of ['idle', 'run', 'jump', 'fall', 'land', 'dash', 'guard', 'guardhit', 'hurt', 'hurt2', 'fly', 'drop', 'bounce', 'lie', 'getup', 'tech', 'stun', 'burst', 'trans', 'win', 'ko', 'intro']) ok(A[s], `${id}: 缺少动画 ${s}`);
  for (const foe of IDS) for (const [k, [bits]] of Object.entries(KEY)) {          // every ground move starts and connects
    const w = arena(id, foe, k === 'u' || k === 'su' ? 110 : 56); w.f[0].qi = 300; const ev = run(w, 130, [[0, bits]]);
    ok(ev.some((e) => e.k === 'hit' && e.i === 1), `${id}.${k} 打 ${foe}: 没有命中`);
  }
  for (const [k, bits] of [['aj', J], ['au', SK], ['ai', SP]]) { const w = arena(id, IDS[1], k === 'au' ? 130 : 60); w.f[0].qi = 100; let used = false; const ev = run(w, 110, [[0, K | R], [16, bits]], [], (w) => { used ||= w.f[0].mv === k; }); ok(used, `${id}.${k}: 空中没有出招`); ok(ev.some((e) => e.k === 'hit'), `${id}.${k}: 空中没有命中`); }
  { const w = arena(id, IDS[1], 40), seen = new Set(); run(w, 90, [[0, J], [12, J], [24, J], [36, J], [48, J]], [], (w) => seen.add(w.f[0].mv)); const c = ['j1', 'j2', 'j3', 'j4'].filter((k) => M[k]); ok(c.every((k) => seen.has(k)), `${id}: 普攻没有连完 ${[...seen]}`); ok(w.f[1].hp <= 880, `${id}: 普攻连段伤害过低 ${w.f[1].hp}`); }
}
{ // guard: normals do no damage, facing matters, guard break stuns
  let w = arena('newton', 'anning', 44); run(w, 30, [[4, J]], [[0, D, 30]]); ok(w.f[1].hp === 1000 && w.f[1].sta < 100, '防御应当不掉血、掉体力');
  w = arena('anning', 'newton', 50); let st = false; run(w, 40, [[4, D | J]], [[0, D, 40]], (w) => { st ||= w.f[1].st === 'stun'; }); ok(st, '震地应当破防');
  w = arena('newton', 'anning', 44); st = false; run(w, 400, Array.from({ length: 30 }, (_, i) => [i * 13, J]), [[0, D, 400]], (w) => { w.f[0].x = w.f[1].x - 44 * w.f[0].face; st ||= w.f[1].st === 'stun'; }); ok(st, '一直防御最终会被破防');
}
{ // dash goes through, phase ends behind, platform, tech, burst, transform
  let w = arena('newton', 'anning', 60); run(w, 20, [[0, DASH | R]]); ok(w.f[0].x > w.f[1].x, '冲刺应当穿过对手');
  w = arena('newton', 'anning', 60); w.f[1].qi = 100; run(w, 24, [], [[0, D, 24], [6, DASH]]); ok(w.f[1].x < w.f[0].x && w.f[1].qi === 50, '防御中按冲刺应当绕到身后');
  w = arena(); w.f[0].x = 0; w.f[1].x = 300; run(w, 70, [[0, K], [20, K]]); ok(w.f[0].plat && w.f[0].y === PLATS[1].y, `二段跳应能站上平台 ${w.f[0].y}`); run(w, 50, [[0, D | K]]); ok(w.f[0].y === 0, '下+跳应当落下平台');
  for (const v of IDS) { w = arena(v, 'newton'); w.f[0].x = PLATS[0].x0 + 60; w.f[1].x = 300; run(w, 60, [[0, K]]); ok(w.f[0].plat && w.f[0].y === PLATS[0].y, `${v}: 一段跳应能站上低平台 ${w.f[0].y}`); }
  w = arena('newton', 'anning', 200); w.f[0].qi = 100; run(w, 16, [[0, U | DASH]]); ok(w.f[0].y > 40 && w.f[0].qi === 50, 'W+L 应当瞬步到对手上方'); w = arena('newton', 'anning', 200); w.f[0].qi = 100; run(w, 16, [[0, D | DASH]]); ok(w.f[0].x > w.f[1].x && w.f[0].qi === 50, 'S+L 应当瞬步到对手身后');
  w = arena('newton', 'anning', 1200); ok(Math.abs(w.f[0].x) <= HALF, '场地边界');
  w = arena('newton', 'anning', 50); let t = false; run(w, 110, [[0, D | J]], Array.from({ length: 12 }, (_, i) => [14 + i * 7, DASH, 2]), (w) => { t ||= w.f[1].st === 'tech'; }); ok(t, '落地前按冲刺应当受身');
  for (const v of ['newton', 'anning']) { w = arena(v === 'newton' ? 'anning' : 'newton', v, 44); w.f[1].qi = 120; run(w, 60, [[0, J], [12, J]], [[13, AS]]); ok(w.f[1].qi < 60 && !['hurt', 'fly'].includes(w.f[1].st), `${v}: 反制没有生效`); if (v === 'newton') ok(w.f[0].hp < 1000, '爆发应当震开对手'); }
  for (const v of IDS) { w = arena(v, 'newton', 200); w.f[0].qi = 200; run(w, 60, [[0, J], [1, K]]); ok(w.f[0].tr, `${v}: 变身失败`); const q = w.f[0].qi; run(w, 900); ok(!w.f[0].tr && w.f[0].qi === 0 && q > 150, `${v}: 变身应当随气耗尽结束`); }
  w = arena('newton', 'anning', 44); w.f[0].qi = 200; const ev = run(w, 60, [[0, J], [1, K], [50, J, 2]]); void ev; let orb = false; run(w, 40, [[0, J]], [], (w) => { orb ||= w.pr.some((p) => p.k === 'orb'); }); ok(orb, '牛顿变身后普攻应当放出光球');
}
for (const h of Object.keys(AIDS)) { // assistants: O calls one, it hits, leaves, then has to recharge; while being hit O breaks free instead
  for (const s of AIDS[h].spawn) ok(PROJ[s[1]], `${h}: 缺少 ${s[1]}`); ok(clips[h]?.call?.n === AIDS[h].n, `${h}: 援助动画长度不对`);
  let w = arena('newton', 'anning', h === 'darwin' ? 200 : 90, { }); w.f[0].help = h; w.f[0].aq = 100; const ev = run(w, 190, [[0, AS]], [[0, 0]]); ok(ev.some((e) => e.k === 'aid') && ev.some((e) => e.k === 'aidEnd'), `${h}: 没有出场或离场`); ok(ev.some((e) => e.k === 'hit' && e.i === 1), `${h}: 没有命中`); ok(w.f[0].aq < 30, `${h}: 用完应当重新积攒`);
  w = arena('newton', 'anning', 90); w.f[0].help = h; w.f[0].aq = 99; ok(!run(w, 5, [[0, AS]]).some((e) => e.k === 'aid'), `${h}: 没攒满不应出场`);
}
{ // rounds
  const w = create('newton', 'anning', { rounds: 2, time: 60 }); let k = 0; while (w.ph !== 'over' && k++ < 9000) { step(w, 0, 0); if (w.ph === 'fight' && w.time > 5) w.time = 5, w.f[1].hp = 500; } ok(w.winner === 0 && w.round === 2, `时间到应当按血量判胜 ${w.winner}`);
}
{ // determinism and symmetry
  let s = 5; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296, inp = Array.from({ length: 3000 }, () => [r() < .35 ? 1 << Math.floor(r() * 10) : 0, r() < .35 ? 1 << Math.floor(r() * 10) : 0]);
  const go = () => { const w = create('newton', 'anning', { rounds: 2, time: 60 }); for (const [a, b] of inp) step(w, a, b); return hash(w); }; ok(go() === go(), '同样输入应当得到同样结果');
}
let maxC = 0, maxS = 0;
{ // random play and strong AI never break the damage caps or freeze
  let s = 11; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296, B9 = [J, J, J, K, DASH, SK, SP, U | J, D | J, U | SK, D | SK, U | SP, D | SP, DASH | R, DASH | L];
  for (let g = 0; g < 60; g++) { const w = create(IDS[g % 2], IDS[(g >> 1) % 2], { rounds: 2, time: 60, inf: true }); let h = [0, 0], long = 0; for (let t = 0; t < 4000; t++) { if (t % 3 === 0) h = [r() < .5 ? B9[Math.floor(r() * B9.length)] : r() < .5 ? R : 0, 0]; step(w, h[0], 0); const f = w.f[1]; if (f.cSup) maxS = Math.max(maxS, f.cD); else maxC = Math.max(maxC, f.cD); long = Math.max(long, f.cT); if (f.hp < 400) f.hp = 1000; } ok(long < 900, `连段超过 15 秒 ${long}`); }
  for (let i = 0; i < 40; i++) { const g = game(IDS[i % 2], IDS[(i + 1) % 2], i % 4, i + 900); ok(g.win >= 0, `第 ${i} 局没有结束`); maxC = Math.max(maxC, g.maxC); maxS = Math.max(maxS, g.maxS); }
  ok(maxC <= CAP + 40 && maxS <= CAP_SUP + 40, `伤害上限被突破 ${maxC}/${maxS}`);
}
if (bad.length) { console.error(`✗ ${bad.length}/${n} 项失败`); bad.forEach((m) => console.error('  - ' + m)); process.exit(1); }
console.log(`✓ 战斗测试 ${n} 项通过；随机与 AI 对局最大连段 ${maxC}，含必杀 ${maxS}`);
