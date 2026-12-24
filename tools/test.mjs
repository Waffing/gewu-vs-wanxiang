/** Behaviour tests for the battle core: node tools/test.mjs */
import { readFileSync } from 'node:fs';
import { FIGHTERS, PROJ, IDS, PLATS, AIDS, HALF, MAPS, HELP } from '../src/data/fighters.ts';
import { ladder, talk, ENDING, LEGS } from '../src/data/story.ts';
import { BREATH, ITEM, ITEMS, REST, begin, foe as rival, kit, most, offer, pack, rules, valid, won } from '../src/data/survival.ts';
import { leg, TEAMS } from './ladder.mjs';
import { trip } from './survive.mjs';
import { hash, CAPS } from '../src/sim/world.ts';
import { B, arena, run, create, step } from './lab.mjs';
import { game } from './balance.mjs';
import { might, play, table } from './damage.mjs';
let n = 0; const bad = []; const ok = (c, m) => { n++; if (!c) bad.push(m); };
const { J, K, U, D, L, R, DASH, SK, SP, AS } = B, load = (f) => JSON.parse(readFileSync(new URL('../src/assets/' + f, import.meta.url))), atlas = load('atlas.json'), clips = load('clips.json');
const BIG = new Set([...readFileSync(new URL('../src/render/moves.ts', import.meta.url), 'utf8').split('BIGFX')[1].matchAll(/([a-zA-Z]+)(?:\(a\) \{|: thing\()/g)].map((m) => m[1]));
const KEY = { j1: [J], sj: [D | J], wj: [U | J], u: [SK], wu: [U | SK], su: [D | SK], i: [SP], wi: [U | SP], si: [D | SP] };

for (const id of IDS) {
  const M = FIGHTERS[id].moves, A = clips[id];
  for (const [k, m] of Object.entries(M)) {
    ok(A[k] && A[k].n === m.n, `${id}.${k}: 动画 ${A[k]?.n} 帧，招式 ${m.n} 帧；先运行 tools/moves.mjs 和 art/clips.py，仍不一致就在 art/anims*.py 里改这一招的长度`);
    for (const b of m.big ?? []) ok(BIG.has(b[1]), `${id}.${k}: 缺少大型特效 ${b[1]}`); for (const q of m.then ?? []) ok(M[q[1]], `${id}.${k}: 追加段 ${q[1]} 不存在`); if (m.ctr) ok(M[m.ctr[2]], `${id}.${k}: 反击招不存在`); if (m.crash) ok(PROJ[m.crash], `${id}.${k}: 缺少 ${m.crash}`); if (m.boom) ok(PROJ[m.boom[2]], `${id}.${k}: 缺少 ${m.boom[2]}`); if (m.boom2) ok(PROJ[m.boom2[2]], `${id}.${k}: 缺少 ${m.boom2[2]}`); for (const q of [...(m.deal ?? []), ...(m.cast ?? []), ...(m.swap ? [m.swap[1]] : [])]) ok(M[q], `${id}.${k}: 变化招 ${q} 不存在`);
    for (const h of m.hits ?? []) ok(h.t[1] < m.n && (m.grab || h.t[0] >= 5), `${id}.${k}: 判定时间不合理`); for (const s of m.spawn ?? []) ok(PROJ[s[1]], `${id}.${k}: 缺少 ${s[1]}`);
    for (const f of m.fx ?? []) ok(atlas.fx.anims[f[1]], `${id}.${k}: 缺少特效 ${f[1]}`);
  }
  for (const s of ['idle', 'run', 'jump', 'fall', 'land', 'dash', 'guard', 'guardhit', 'hurt', 'hurt2', 'fly', 'drop', 'bounce', 'lie', 'getup', 'tech', 'stun', 'burst', 'trans', 'win', 'ko', 'intro']) ok(A[s], `${id}: 缺少动画 ${s}`);
  for (const foe of IDS) for (const [k, [bits]] of Object.entries(KEY)) { if (k === 'su' && (id === 'faraday' || id === 'mozi' || id === 'zhangheng')) continue; // a stake, a wall and a buried toad, tested below          // every ground move starts and connects
    const w = arena(id, foe, k === 'u' || k === 'su' && !['franklin', 'alhazen', 'lovelace', 'mendeleev'].includes(id) ? 110 : 56); w.f[0].qi = 300; const ev = run(w, 130, k === 'sj' && M.sj.ctr ? [[0, bits], [14, J]] : [[0, bits]]); // a stance strikes with a second J
    ok(ev.some((e) => e.k === 'hit' && e.i === 1), `${id}.${k} 打 ${foe}: 没有命中`);
  }
  for (const [k, bits] of [['aj', J], ['au', SK], ['ai', SP]]) { // from the way down of a jump, at some height the move has to connect
    let used = false, hit = false; for (let at = 36; at <= 58 && !hit; at += 2) { const w = arena(id, IDS[1], k === 'au' && id !== 'archimedes' ? 130 : 60); w.f[0].qi = 100; for (const f of w.f) f.x -= 330; hit = run(w, 150, [[0, K | R], [at, bits]], [], (w) => { used ||= w.f[0].mv === k; }).some((e) => e.k === 'hit'); } ok(used, `${id}.${k}: 空中没有出招`); ok(hit, `${id}.${k}: 空中没有命中`); }
  { const w = arena(id, IDS[1], 40), seen = new Set(); run(w, 90, Array.from({ length: 12 }, (_, i) => [i * 6, J]), [], (w) => seen.add(w.f[0].mv)); const c = ['j1', 'j2', 'j3', 'j4', 'j5'].filter((k) => M[k]); ok(c.every((k) => seen.has(k)), `${id}: 普攻没有连完 ${[...seen]}`); ok(w.f[1].hp <= 900 && w.f[1].hp >= 760, `${id}: 普攻连段伤害不合理 ${1000 - w.f[1].hp}`); }
}
{ // guard: normals do no damage, facing matters, guard break stuns
  let w = arena('newton', 'anning', 44); run(w, 30, [[4, J]], [[0, D, 30]]); ok(w.f[1].hp === 1000 && w.f[1].sta < 100, '防御应当不掉血、掉体力');
  w = arena('anning', 'newton', 50); let st = false; run(w, 40, [[4, D | J]], [[0, D, 40]], (w) => { st ||= w.f[1].st === 'stun'; }); ok(st, '震地应当破防');
  w = arena('newton', 'anning', 44); st = false; run(w, 400, Array.from({ length: 30 }, (_, i) => [i * 13, J]), [[0, D, 400]], (w) => { w.f[0].x = w.f[1].x - 44 * w.f[0].face; st ||= w.f[1].st === 'stun'; }); ok(st, '一直防御最终会被破防');
}
{ // dash goes through, phase ends behind, platform, tech, burst, transform
  let w = arena('newton', 'anning', 60); run(w, 20, [[0, DASH | R]]); ok(w.f[0].x > w.f[1].x, '冲刺应当穿过对手');
  w = arena('newton', 'anning', 60); w.f[1].qi = 100; run(w, 24, [], [[0, D, 24], [6, DASH]]); ok(w.f[1].x < w.f[0].x && w.f[1].qi === 50, '防御中按冲刺应当绕到身后');
  w = arena(); w.f[0].x = 0; w.f[1].x = 300; run(w, 80, [[0, K]]); ok(w.f[0].plat && w.f[0].y === PLATS[1].y, `一跳应能站上高平台 ${w.f[0].y}`); run(w, 60, [[0, D | K]]); ok(w.f[0].y === 0, '下+跳应当落下平台');
  for (const v of IDS) for (const map in MAPS) for (const P of MAPS[map].plats.filter((q) => q.y < 100)) { w = arena(v, 'newton', 50, { map }); w.f[0].x = (P.x0 + P.x1) / 2; w.f[1].x = 0; w.f[1].x = 300; run(w, 60, [[0, K]]); ok(w.f[0].plat && w.f[0].y === P.y, `${v}: 一段跳应能站上${MAPS[map].name}的低平台 ${w.f[0].y}`); }
  for (const map in MAPS) for (const P of MAPS[map].plats.filter((q) => q.y >= 100)) { w = arena('anning', 'newton', 50, { map }); w.f[0].x = (P.x0 + P.x1) / 2; w.f[1].x = w.f[0].x + 200; run(w, 80, [[0, K]]); ok(w.f[0].plat && w.f[0].y === P.y, `${MAPS[map].name}: 一跳应能站上高平台 ${w.f[0].y}`); }
  w = arena('newton', 'anning', 200); w.f[0].qi = 100; run(w, 16, [[0, U | DASH]]); ok(w.f[0].y > 40 && w.f[0].qi === 50, 'W+L 应当瞬步到对手上方'); w = arena('newton', 'anning', 200); w.f[0].qi = 100; run(w, 16, [[0, D | DASH]]); ok(w.f[0].x > w.f[1].x && w.f[0].qi === 50, 'S+L 应当瞬步到对手身后');
  w = arena('newton', 'anning', 1200); ok(Math.abs(w.f[0].x) <= HALF, '场地边界');
  w = arena('galileo', 'anning', 50); let t = false; run(w, 110, [[0, D | J]], Array.from({ length: 12 }, (_, i) => [14 + i * 7, DASH, 2]), (w) => { t ||= w.f[1].st === 'tech'; }); ok(t, '落地前按冲刺应当受身');
  for (const v of IDS) { w = arena(v === 'newton' ? 'anning' : 'newton', v, 44); w.f[1].qi = 120; run(w, 60, [[0, J], [12, J]], [[13, AS]]); ok(w.f[1].qi < 60 && !['hurt', 'fly'].includes(w.f[1].st), `${v}: 反制没有生效`); if (v === 'newton') ok(w.f[0].hp < 1000, '爆发应当震开对手'); }
  for (const v of IDS) { w = arena(v, 'newton', 200); w.f[0].qi = 200; run(w, 60, [[0, J], [1, K]]); ok(w.f[0].tr, `${v}: 变身失败`); const q = w.f[0].qi; run(w, 900); ok(!w.f[0].tr && w.f[0].qi < 20 && q > 150, `${v}: 变身应当随气耗尽结束`); }
  w = arena('newton', 'anning', 44); w.f[0].qi = 200; const ev = run(w, 110, [[0, J], [1, K]]); void ev; let orb = false; run(w, 60, [[0, J]], [], (w) => { orb ||= w.pr.some((p) => p.k === 'orb'); }); ok(orb, '牛顿变身后普攻应当放出光球');
}
{ // the combination moves: stances, reflections, throws, follow-ups, the air set and the transformed set
  const used = (id, foe, gap, n, keys, o = {}) => { const w = arena(id, foe, gap), seen = new Set(); w.f[0].qi = 300; if (o.tr) w.f[0].tr = true; const ev = run(w, n, keys, o.foe ?? [], (w) => { w.f[0].mv && seen.add(w.f[0].mv); o.each?.(w); }); return { w, ev, seen, hit: ev.some((e) => e.k === 'hit' && e.i === 1) }; };
  for (const id of IDS) {
    const M = FIGHTERS[id].moves, foe = id === 'newton' ? 'galileo' : 'newton';
    if (M.sj.ctr) { const q = used(id, foe, 50, 70, [[1, D | J]], { foe: [[2, J]] }); ok(q.seen.has(M.sj.ctr[2]) && q.hit && q.w.f[0].hp === 1000, `${id}: S+J 架住攻击后应当反击 ${[...q.seen]} ${q.w.f[0].hp}`); const z = used(id, foe, 50, 60, [[0, D | J]]); ok(!z.hit, `${id}: 架势本身不应当打到人`); }
    if (M.sj.refl) { let back = false; for (let at = 4; at < 60 && !back; at += 3) { const q = used(id, 'faraday', 230, 90, [[at, D | J]], { foe: [[0, SK]] }); back = q.ev.some((e) => e.k === 'refl'); if (!back) { const z = used(id, 'davinci', 230, 90, [[at, D | J]], { foe: [[0, SK]] }); back = z.ev.some((e) => e.k === 'refl'); } } ok(back, `${id}: S+J 应当弹回飞行道具`); }
    for (const [k, b] of [['gj', J], ['gu', SK]]) for (const g of [0, 1]) { const q = used(id, foe, 40, 110, [[6, R | b]], { foe: g ? [[0, D, 110]] : [] }); ok(q.seen.has(k) && q.hit && q.w.f[1].hp < 960 && q.w.f[1].st !== 'held', `${id}.${k}: 贴身${g ? '抓防御中的对手' : '投'}没有成功 ${[...q.seen]} ${q.w.f[1].hp} ${q.w.f[1].st}`); }
    { let free = 0; for (let at = 2; at < 14; at++) { const q = used(id, foe, 40, 80, [[6, R | J]], { foe: [[6 + at, J]] }); if (q.w.f[1].hp === 1000) free++; } ok(free > 0 && free < 12, `${id}: 被抓时及时按 J 应当能挣脱，按晚了不能 ${free}`); }
    { const q = used(id, foe, 60, 60, [[0, K], [14, J, 2], [18, D | J, 2]]); ok(q.seen.has('asj'), `${id}: 空中先按 J 再往下滑，应当改成俯冲 ${[...q.seen]}`); const z = used(id, foe, 40, 60, [[6, R | J, 2], [9, U | J, 2]]); ok(z.seen.has('wj') && z.w.f[1].st !== 'held', `${id}: 贴身按 J 再往上滑，应当改成挑空 ${[...z.seen]} ${z.w.f[1].st}`); }
    { const q = used(id, foe, 130, 60, [[6, R | J]]); ok(!q.seen.has('gj'), `${id}: 离得远不应当抓到`); }
    for (const [k, m] of Object.entries(M)) for (const [key, next, from, need] of m.then ?? []) { if (!KEY[k] || k === 'sj' && M.sj.ctr) continue; const b = key === 'J' ? J : key === 'U' ? SK : SP; let ok1 = false; for (const gap of [56, 110, 180]) for (const at of [from + 1, from + 9, from + 16]) if (!ok1) ok1 = used(id, foe, gap, 80, [[0, KEY[k][0]], [at, b, 2], [at + 4, b, 2]]).seen.has(next); ok(ok1, `${id}.${k} 接 ${next}${need ? '（命中后）' : ''}: 按键后没有出招`); }
    for (const [k, b] of [['asj', D | J], ['asu', D | SK], ['awu', U | SK]]) { const q = used(id, foe, 60, 190, [[0, K], [14, b]]); ok(q.seen.has(k), `${id}.${k}: 空中没有出招`); ok(q.w.f[0].y === 0 || q.w.f[0].plat, `${id}.${k}: 出招后没有落地`); if (k === 'asj') { let hit = q.hit; for (const g of [30, 90, 130, 180]) hit ||= used(id, foe, g, 190, [[0, K], [16, b]]).hit; ok(hit, `${id}.asj: 没有命中`); } }
    for (const [k, b, g] of [['Tu', SK, 130], ['Twj', U | J, 56], ['Tsj', D | J, 80]]) { const q = used(id, foe, g, 130, [[0, b]], { tr: true }); if (!M[k]) { ok(false, `${id}: 缺少 ${k}`); continue; } ok(q.seen.has(k) && q.hit, `${id}.${k}: 变身后没有出招或没有命中 ${[...q.seen]}`); const z = used(id, foe, g, 30, [[0, b]]); ok(!z.seen.has(k), `${id}.${k}: 没有变身不应当能用`); }
    { const w = arena(id, foe, 44), seen = new Set(); run(w, 130, [[0, U | J], ...(id === 'archimedes' ? [16, 18] : [14, 16]).map((t) => [t, K]), ...Array.from({ length: 16 }, (_, i) => [24 + i * 5, J])], [], (w) => seen.add(w.f[0].mv)); ok(seen.has('aj') && seen.has('aj2'), `${id}: 空中普攻应当能连起来 ${[...seen]}`); }
  }
}
for (const h of Object.keys(AIDS)) { // assistants: O calls one, it hits, leaves, then has to recharge; while being hit O breaks free instead
  for (const s of AIDS[h].spawn) ok(PROJ[s[1]], `${h}: 缺少 ${s[1]}`); ok(clips[h]?.call?.n === AIDS[h].n, `${h}: 援助动画长度不对`);
  let w = arena('newton', 'anning', h === 'darwin' ? 200 : 90, { }); w.f[0].help = h; w.f[0].aq = 100; const ev = run(w, 190, [[0, AS]], [[0, 0]]); ok(ev.some((e) => e.k === 'aid') && ev.some((e) => e.k === 'aidEnd'), `${h}: 没有出场或离场`); ok(ev.some((e) => e.k === 'hit' && e.i === 1), `${h}: 没有命中`); ok(w.f[0].aq < 30, `${h}: 用完应当重新积攒`);
  w = arena('newton', 'anning', 90); w.f[0].help = h; w.f[0].aq = 99; ok(!run(w, 5, [[0, AS]]).some((e) => e.k === 'aid'), `${h}: 没攒满不应出场`);
}
{ // pace: how far and how high, in body heights
  for (const v of IDS) { let w = arena(v, 'newton', 900), top = 0; w.f[0].x = -300; w.f[1].x = 600; run(w, 90, [[0, K]], [], (w) => { top = Math.max(top, w.f[0].y); }); ok(top > 190 && top < 250, `${v}: 跳跃高度 ${top}`); w = arena(v, 'newton', 900); w.f[0].x = -1000; w.f[1].x = -200; let x = w.f[0].x; run(w, 26, [[0, DASH | R, 2]]); ok(w.f[0].x - x > 220 && w.f[0].x - x < 340, `${v}: 冲刺距离 ${w.f[0].x - x}`); }
  const w = arena('newton', 'anning', 44); let still = 0, most = 0; run(w, 60, [[0, U | J]], [], (w) => { if (w.f[0].hs > 0 && w.f[1].hs > 0) most = Math.max(most, ++still); else still = 0; }); ok(most >= 11, `重击时双方应当同时停顿 ${most}`);
  const q = arena('newton', 'anning', 60); q.f[0].qi = 100; let frz = 0; run(q, 80, [[0, SP]], [], (w) => { if (w.frz > 0) frz++; }); ok(frz >= 34, `必杀开场应当定格 ${frz}`);
}
{ // rounds
  const w = create('newton', 'anning', { rounds: 2, time: 60 }); let k = 0; while (w.ph !== 'over' && k++ < 9000) { step(w, 0, 0); if (w.ph === 'fight' && w.time > 5) w.time = 5, w.f[1].hp = 500; } ok(w.winner === 0 && w.round === 2, `时间到应当按血量判胜 ${w.winner}`);
}
{ // determinism and symmetry
  let s = 5; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296, inp = Array.from({ length: 3000 }, () => [r() < .35 ? 1 << Math.floor(r() * 10) : 0, r() < .35 ? 1 << Math.floor(r() * 10) : 0]);
  const go = () => { const w = create('newton', 'anning', { rounds: 2, time: 60 }); for (const [a, b] of inp) step(w, a, b); return hash(w); }; ok(go() === go(), '同样输入应当得到同样结果');
}
{ // Faraday: stakes, cage, free transformation
  let w = arena('faraday', 'newton', 110), ev = run(w, 90, [[0, D | SK], [44, D | SK]]); ok(ev.some((e) => e.k === 'boom' && e.s === 'stakeB') && ev.some((e) => e.k === 'hit' && e.i === 1), '再按 S+U 应当引爆磁桩并命中'); ok(!w.pr.some((p) => p.k === 'stake'), '引爆后磁桩应当消失');
  w = arena('faraday', 'newton', 260); run(w, 60, [[0, D | SK]]); ok(w.pr.filter((p) => p.k === 'stake').length === 1, '磁桩应当留在场上'); run(w, 640); ok(!w.pr.some((p) => p.k === 'stake'), '磁桩到时间应当消失');
  w = arena('faraday', 'newton', 80); w.f[0].qi = 100; ev = run(w, 90, [[0, U | SP]], [[18, J]]); ok(ev.some((e) => e.k === 'counter'), '打中法拉第笼应当触发反击'); ok(w.f[0].hp === 1000 && w.f[1].hp < 900, `反击应当只伤到对手 ${w.f[0].hp}/${w.f[1].hp}`);
  const sta = (tr) => { const w = arena('faraday', 'newton', 300); if (tr) { w.f[0].tr = true; w.f[0].qi = 300; } let lo = 100; run(w, 30, [[0, DASH | R], [16, DASH | L]], [], (w) => { lo = Math.min(lo, w.f[0].sta); }); return lo; }; ok(sta(false) < 80 && sta(true) === 100, `变身后冲刺不应消耗体力 ${sta(false)}/${sta(true)}`);
}
{ // Mozi: the wall stops shots and people, the stone goes over it, armour, the beast
  let w = arena('mozi', 'mozi', 300); let ev = run(w, 90, [[0, D | SK]], [[30, SK]]); const hits = ev.filter((e) => e.k === 'block').length; ok(hits > 0 && w.f[0].hp === 1000, `木墙应当挡住飞行道具 ${hits}`);
  const walk = (wall) => { const w = arena('mozi', 'newton', 260); run(w, 110, wall ? [[0, D | SK]] : [], [[20, L, 90]]); return w.f[1].x; }; { const a = walk(true), b = walk(false); ok(a > b + 20, `木墙应当挡住走路 ${a.toFixed(0)}/${b.toFixed(0)}`); }
  w = arena('mozi', 'newton', 260); run(w, 60, [[0, D | SK]], [[34, DASH | L]]); { const q = w.pr.find((p) => p.k === 'wall'); run(w, 30, [], [[0, DASH | L], [16, DASH | L]]); ok(q && w.f[1].x < q.x, '冲刺应当能穿过木墙'); }
  w = arena('mozi', 'anning', 300); ev = run(w, 120, [[0, D | SK]], [[24, SK]]); ok(!w.pr.some((p) => p.k === 'wall'), '菊石滚击应当撞碎木墙');
  for (const g of [120, 260, 380]) { w = arena('mozi', 'newton', g); w.f[0].qi = 100; ev = run(w, 110, [[0, U | SP]]); ok(ev.some((e) => e.k === 'boom' && e.s === 'stoneB') && w.f[1].hp < 960, `投石应当落在对手身上，距离 ${g}`); }
  w = arena('mozi', 'newton', 50); w.f[0].tr = true; w.f[0].qi = 300; let beast = false; run(w, 40, [[0, J]], [], (w) => { beast ||= w.pr.some((p) => p.k === 'beast'); }); ok(beast, '变身后普攻命中应当放出机关兽');
}
{ // Galileo: marks add up, raise damage, are lost when hit, and the finisher burns them
  let w = arena('galileo', 'newton', 230), ev = run(w, 260, [0, 50, 100, 150, 200].map((t) => [t, SK])); ok(w.f[1].mk === 4, `星标最多四颗 ${w.f[1].mk}`); ok(ev.filter((e) => e.k === 'mark').length >= 4, '每颗星标都应当有提示');
  const poke = (mk) => { const w = arena('galileo', 'newton', 50); w.f[1].mk = mk; w.f[1].mkT = 500; run(w, 30, [[0, J]]); return 1000 - w.f[1].hp; }; { const a = poke(0), b = poke(4); ok(b > a * 1.15 && b < a * 1.4, `四颗星标应当让伤害更高 ${a}/${b}`); }
  w = arena('galileo', 'newton', 50); w.f[1].mk = 3; w.f[1].mkT = 500; run(w, 30, [], [[0, J]]); ok(w.f[1].mk === 2, `伽利略被打中应当丢一颗星标 ${w.f[1].mk}`);
  w = arena('galileo', 'newton', 300); w.f[1].mk = 2; w.f[1].mkT = 60; run(w, 80); ok(w.f[1].mk === 0, '星标到时间应当消失');
  const fin = (mk) => { const w = arena('galileo', 'newton', 90); w.f[0].qi = 300; w.f[1].mk = mk; w.f[1].mkT = 500; run(w, 170, [[0, D | SP]]); return [1000 - w.f[1].hp, w.f[1].mk]; }; { const [a] = fin(0), [b, m] = fin(4); ok(b > a + 30 && m === 0, `四星连珠应当用掉星标换伤害 ${a}/${b} 剩 ${m}`); }
  w = arena('galileo', 'newton', 50); w.f[0].tr = true; w.f[0].qi = 300; run(w, 30, [[0, J]]); ok(w.f[1].mk === 1, '变身后普攻也应当留下星标');
  w = arena('galileo', 'newton', 100); ev = run(w, 170, [[0, D | SK]]); ok(ev.filter((e) => e.k === 'hit' && e.i === 1).length >= 1 && w.f[1].mk >= 1, '钟摆应当打中并留下星标');
}
{ // Zhang Heng: buried toads wait, spring up, stay at three, and all answer the quake; the ring comes back
  let w = arena('zhangheng', 'newton', 300), ev = run(w, 90, [[0, D | SK]]); ok(w.pr.filter((p) => p.k === 'toad' && !p.dead).length === 1 && w.f[1].hp === 1000, '铜蟾应当埋在地上等着');
  ev = run(w, 120, [], [[0, L, 120]]); ok(ev.some((e) => e.k === 'boom' && e.s === 'toadB') && w.f[1].hp < 1000, '走近铜蟾应当触发');
  w = arena('zhangheng', 'newton', 700); w.f[0].x = -300; w.f[1].x = 500; for (let i = 0; i < 4; i++) { run(w, 44, [[0, D | SK]]); w.f[0].x += 70; } ok(w.pr.filter((p) => p.k === 'toad' && !p.dead).length === 3, `铜蟾最多三只 ${w.pr.filter((p) => p.k === 'toad' && !p.dead).length}`);
  w.f[0].qi = 100; ev = run(w, 80, [[0, SP]]); ok(ev.filter((e) => e.k === 'boom' && e.s === 'toadB').length === 3 && !w.pr.some((p) => p.k === 'toad'), '地动应当让所有铜蟾一起发动');
  w = arena('zhangheng', 'newton', 120); ok(run(w, 80, [[0, SK]]).filter((e) => e.k === 'hit').length === 2, '飞环去和回应当各打中一次'); w = arena('zhangheng', 'newton', 500); let far = 0, back = false; run(w, 110, [[0, SK]], [], (w) => { const q = w.pr.find((p) => p.k === 'hoop' && !p.dead); if (q) { far = Math.max(far, q.x); back ||= q.vx < 0; } }); ok(back && far > w.f[0].x + 150, `飞环应当飞出去再回来 ${far.toFixed(0)}`);
  w = arena('zhangheng', 'newton', 200); w.f[0].tr = true; w.f[0].qi = 300; let drip = false; run(w, 160, [], [], (w) => { drip ||= w.pr.some((p) => p.k === 'drip'); }); ok(drip, '变身后应当落下铜球');
}
{ // Da Vinci: three jumps, five with wings, gliding, the aerial string and the aerial directions
  const hops = (id, tr) => { const w = arena(id, 'newton', 400); if (tr) { w.f[0].tr = true; w.f[0].qi = 300; } let n = 0; for (let i = 0; i < 6; i++) n += run(w, 8, [[0, K, 2]]).filter((e) => e.k === 'jump' || e.k === 'jump2').length; return n; }; { const a = hops('newton'), b = hops('davinci'), c = hops('davinci', true); ok(a === 2 && b === 3 && c === 5, `跳跃次数 ${a}/${b}/${c}`); }
  const fall = (hold) => { const w = arena('davinci', 'newton', 400); let t = 0; run(w, 200, hold ? [[0, K, 200]] : [[0, K]], [], (w) => { if (w.f[0].y > 0) t++; }); return t; }; { const a = fall(false), b = fall(true); ok(b > a + 20, `按住跳应当滑翔 ${a}/${b}`); }
  let w = arena('davinci', 'newton', 44); const seen = new Set(); run(w, 120, [[0, U | J], [14, K], ...[24, 30, 36, 42, 48, 54, 60].map((t) => [t, J])], [], (w) => seen.add(w.f[0].mv)); ok(['aj', 'aj2', 'aj3'].every((k) => seen.has(k)), `空中普攻应当能连三段 ${[...seen]}`);
  for (const [k, b] of [['asj', D | J], ['asu', D | SK], ['awu', U | SK]]) { w = arena('davinci', 'newton', 60); let used = false; const ev = run(w, 190, [[0, K], [14, b]], [], (w) => { used ||= w.f[0].mv === k; }); ok(used, `davinci.${k}: 空中没有出招`); if (k !== 'awu') ok(ev.some((e) => e.k === 'hit' && e.i === 1), `davinci.${k}: 没有命中`); }
}
{ // Archimedes: the tip of the lever hits harder, everywhere once transformed
  const hit = (gap, tr) => { const w = arena('archimedes', 'newton', gap); if (tr) { w.f[0].tr = true; w.f[0].qi = 300; } const ev = run(w, 26, [[0, J]]); return [1000 - w.f[1].hp, ev.some((e) => e.k === 'tip')]; };
  const a = hit(50), b = hit(100), c = hit(50, true); ok(!a[1] && b[1] && b[0] > a[0] * 1.2, `杠杆尖端应当更重 ${a}/${b}`); ok(c[1] && c[0] >= b[0], `变身后近处也应当撬动 ${c}`);
  const w = arena('archimedes', 'newton', 230); run(w, 60, [[0, D | SK]]); ok(w.f[1].hp < 1000, '铁爪应当抓住远处的对手');
}
{ // Franklin: the kite waits in the sky, charges, steers with the hand, falls when he is thrown, and with the clear sky it stays up
  const kite = (w) => w.pr.find((p) => p.k === 'kite' && !p.dead), pull = (wait) => { const w = arena('franklin', 'newton', 600); run(w, 40, [[0, D | SK]]); let k = kite(w); run(w, wait); k = kite(w); w.f[1].x = k.x; w.f[1].y = 0; w.f[1].hp = 1000; w.f[1].st = 'idle'; const ev = run(w, 50, [[0, D | SK]]); return [1000 - w.f[1].hp, ev, w]; };
  const [a, ev] = pull(4), [b, , w2] = pull(170); ok(ev.some((e) => e.k === 'boom' && e.s === 'skyF') && a > 0 && b > a * 1.35, `风筝挂得越久，雷应当越重 ${a}/${b}`); ok(!kite(w2), '引雷后风筝应当落下');
  const drift = (key) => { const w = arena('franklin', 'newton', 500); run(w, 40, [[0, D | SK]]); const x = kite(w).x; run(w, 60, key ? [[0, key, 60]] : []); return kite(w).x - x; }; { const l = drift(L), r = drift(R); ok(r > l + 60, `按住方向应当能带动风筝 ${l.toFixed(0)}/${r.toFixed(0)}`); }
  let w = arena('franklin', 'newton', 200); run(w, 50, [[0, D | SK]]); w.f[1].x = w.f[0].x + 50; run(w, 60, [], [[0, D | J], [16, J]]); ok(!kite(w), '被打飞时风筝应当断线');
  w = arena('franklin', 'newton', 300); w.f[0].tr = true; w.f[0].qi = 300; run(w, 60, [[0, D | SK]]); run(w, 40, [[0, D | SK]]); ok(kite(w), '变身后引雷，风筝应当还在天上');
}
{ // Alhazen: the image strikes along, can be traded places with, breaks when hit, comes by itself once transformed
  const im = (w) => w.pr.find((p) => p.k === 'image' && !p.dead), set = (gap = 300) => { const w = arena('alhazen', 'newton', gap); run(w, 56, [[0, D | SK]]); return w; };
  let w = set(); ok(im(w), '倒影应当留在场上'); w.f[1].x = im(w).x + 40; const ev = run(w, 40, [[0, J]]); ok(ev.some((e) => e.k === 'echo') && w.f[1].hp < 1000, '本人出招时倒影应当跟着打'); ok(Math.abs(w.f[0].x - im(w).x) > 60, '倒影和本人应当隔着距离');
  w = set(); const a = w.f[0].x, b = im(w).x; run(w, 30, [[0, D | SK]]); ok(Math.abs(w.f[0].x - b) < 40 && im(w) && Math.abs(im(w).x - a) < 40, `再按 S+U 应当换位 ${a.toFixed(0)}→${w.f[0].x.toFixed(0)}`);
  w = set(); w.f[1].x = im(w).x + 40; w.f[1].face = -1; run(w, 60, [], [[0, J], [10, J], [20, J]]); ok(!im(w), '倒影挨打应当散掉'); w = set(); run(w, 700); ok(!im(w), '倒影到时间应当消失');
  w = arena('alhazen', 'newton', 300); w.f[0].tr = true; w.f[0].qi = 300; run(w, 90); ok(im(w), '变身后倒影应当自己出现');
  let back = false; for (let at = 2; at < 50 && !back; at += 3) for (const foe of ['faraday', 'davinci', 'alhazen']) { const w = arena('alhazen', foe, 260); back ||= run(w, 90, [[at, U | SK]], [[0, SK]]).some((e) => e.k === 'refl'); } ok(back, '平面镜应当弹回飞行道具');
}
{ // Lovelace: moves punch holes, four at most, the engine plays them in order, and the loop keeps the card
  const w = arena('lovelace', 'newton', 700); run(w, 60, [[0, SK]]); run(w, 60, [[0, U | J]]); run(w, 60, [[0, D | J]]); ok(w.f[0].deck.length === 3 && new Set(w.f[0].deck).size === 3, `三种招式应当打出三种孔 ${w.f[0].deck}`); run(w, 60, [[0, SK]]); run(w, 60, [[0, SK]]); ok(w.f[0].deck.length === 4, `孔卡最多四个孔 ${w.f[0].deck}`);
  const want = [...w.f[0].deck], ev = run(w, 260, [[0, D | SK]]), got = ev.filter((e) => e.k === 'run').map((e) => e.v); ok(got.join() === want.join(), `机器应当照顺序执行 ${want} / ${got}`); ok(w.f[0].deck.length === 0, '用过的孔卡应当清空');
  const q = arena('lovelace', 'newton', 700); q.f[0].tr = true; q.f[0].qi = 300; run(q, 60, [[0, SK]]); run(q, 60, [[0, D | SK]]); ok(q.f[0].deck.length >= 1, '变身后孔卡用过不应清空');
}
{ // Mendeleev: the element turns, three make a set, a set spends the hand, and the law keeps the hand of one kind
  const w = arena('mendeleev', 'newton', 700), seen = new Set(); for (let i = 0; i < 6; i++) { const q = arena('mendeleev', 'newton', 700); run(q, i * 42 + 4); run(q, 30, [[0, SK]], [], (w) => { w.f[0].mv && seen.add(w.f[0].mv); }); } ok(['uNa', 'uCu', 'uNe'].every((k) => seen.has(k)), `三种元素应当轮流出现 ${[...seen]}`);
  for (let i = 0; i < 4; i++) run(w, 52, [[0, SK]]); ok(w.f[0].deck.length === 3, `手里最多三张 ${w.f[0].deck}`);
  for (const [deck, mv] of [[[0, 0, 0], 'cNa'], [[1, 1, 1], 'cCu'], [[2, 2, 2], 'cNe'], [[0, 1, 2], 'cMix'], [[0, 0, 1], 'cMix']]) { const q = arena('mendeleev', 'newton', mv === 'cMix' ? 70 : 110); q.f[0].deck = [...deck]; const used = new Set(); run(q, 120, [[0, D | SK]], [], (w) => { w.f[0].mv && used.add(w.f[0].mv); }); ok(used.has(mv), `${deck} 应当放出 ${mv} ${[...used]}`); ok(q.f[0].deck.length === 0, `${mv}: 用完应当清空手牌 ${q.f[0].deck}`); ok(q.f[1].hp < 1000, `${mv}: 没有命中`); }
  const l = arena('mendeleev', 'newton', 700); l.f[0].tr = true; l.f[0].qi = 300; for (let i = 0; i < 3; i++) run(l, 110, [[0, SK]]); ok(l.f[0].deck.length === 3 && new Set(l.f[0].deck).size === 1, `变身后应当抽到同一种元素 ${l.f[0].deck}`);
}
{ // teams: the next one steps in, the winner keeps what is left, handicaps apply
  const team = [['newton', 'anning', 'faraday'], ['mozi', 'faraday', 'newton']], w = create('newton', 'mozi', { rounds: 1, time: 60, team, heal: 120 }); while (w.ph !== 'fight') step(w, 0, 0);
  w.f[0].hp = 400; const seen = [w.f[1].id]; let k = 0, back = 0; while (w.ph !== 'over' && k++ < 9000) { if (w.ph === 'fight' && w.f[1].hp > 1) { if (w.f[1].id !== seen.at(-1)) { seen.push(w.f[1].id); back ||= w.f[0].hp; } w.f[1].hp = 1; w.f[0].x = w.f[1].x - 44; w.f[0].y = 0; } step(w, k % 20 < 3 ? J : 0, 0); }
  ok(w.winner === 0 && seen.join() === team[1].join(), `小队应当依次上场 ${seen}`); ok(back === 520, `胜者应当留场并回一些血 ${back}`); ok(w.f[0].id === 'newton' && w.team[0].at === 0, '胜者不应换人');
  const s = create('newton', 'mozi', { rounds: 1, time: 99, side: [{}, { hp: 1.5, atk: 1.2, ever: true }] }); ok(s.f[1].max === 1500 && s.f[1].hp === 1500 && s.f[1].tr, '强敌应当血量更多并一直变身'); run(s, 1500); ok(s.f[1].tr, '强敌的变身不应结束');
}
{ // the eight stages: data, lines, and every one of them can be played to the end
  for (const ids of [...IDS.map((v) => [v]), ...TEAMS]) {
    const l = ladder(ids), at = ids.join('+'); ok(l.length === LEGS && l[3].boss && l[7].boss && l.filter((q) => q.boss).length === 2, `${at}: 强敌应当在第 4 和第 8 关`); ok(l[7].rules.side[1].ever && l[3].dark, `${at}: 强敌设定缺失`);
    for (const [n, q] of l.entries()) { ok(MAPS[q.map] && HELP.includes(q.help) && q.foes.every((v) => FIGHTERS[v]) && q.name && q.note, `${at} 第 ${n + 1} 关数据不完整`); ok(new Set(q.foes).size === q.foes.length, `${at} 第 ${n + 1} 关对手重复`); if (q.rules.team) ok(q.rules.team[1].join() === q.foes.join(), `${at} 第 ${n + 1} 关名单不一致`); const r = leg(ids, n, 2, n + 5); ok(r.win === 0 || r.win === 1 || r.win === 2, `${at} 第 ${n + 1} 关没有打完`); }
    for (let i = 1; i < LEGS; i++) ok(l[i].map !== l[i - 1].map || l[i].foes.join() !== l[i - 1].foes.join(), `${at}: 第 ${i} 和 ${i + 1} 关一样`);
  }
  for (const a of IDS) { ok(ENDING[a]?.length > 20, `${a}: 缺少通关文字`); for (const b of IDS) { const t = talk(a, b); ok(t.length === 2 && t.every((q) => q.s && FIGHTERS[q.id]), `${a} 对 ${b}: 缺少对话`); } }
}
let maxC = 0, maxS = 0, maxG = 0;
{ // random play and strong AI never break the damage caps or freeze
  let s = 11; const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296, B9 = [J, J, J, K, DASH, SK, SP, U | J, D | J, U | SK, D | SK, U | SP, D | SP, DASH | R, DASH | L];
  for (let g = 0; g < 60; g++) { const w = create(IDS[g % IDS.length], IDS[(g >> 1) % IDS.length], { rounds: 2, time: 60, inf: true }); let h = [0, 0], long = 0; for (let t = 0; t < 4000; t++) { if (t % 3 === 0) h = [r() < .5 ? B9[Math.floor(r() * B9.length)] : r() < .5 ? R : 0, 0]; step(w, h[0], 0); const f = w.f[1]; if (f.cSup > 1) maxG = Math.max(maxG, f.cD); else if (f.cSup) maxS = Math.max(maxS, f.cD); else maxC = Math.max(maxC, f.cD); long = Math.max(long, f.cT); if (f.hp < 400) f.hp = 1000; } ok(long < 900, `连段超过 15 秒 ${long}`); }
  for (let i = 0; i < 40; i++) { const g = game(IDS[i % IDS.length], IDS[(i + 1 + (i >> 3)) % IDS.length], i % 4, i + 900); ok(g.win >= 0, `第 ${i} 局没有结束`); maxC = Math.max(maxC, g.maxC); maxS = Math.max(maxS, g.maxS); maxG = Math.max(maxG, g.maxG); }
  ok(maxC <= CAPS[0] + 40 && maxS <= CAPS[1] + 40 && maxG <= CAPS[2] + 40, `伤害上限被突破 ${maxC}/${maxS}/${maxG}`);
}
// What the computer prefers, in general and against one opponent, has to name choices it really has.
for (const id of IDS) {
  const T = FIGHTERS[id].ai, own = new Set([...T.near, ...T.mid, ...T.far].map((p) => p[1])), four = (v, lo, hi) => v.length === 4 && v.every((x) => x >= lo && x <= hi);
  ok(four(T.pace, .4, 2), `${id} 出手节奏越界`); for (const k in T.lean) ok(own.has(k) && four(T.lean[k], .2, 3.5), `${id} 倾向 ${k}`);
  for (const o in T.vs) { ok(IDS.includes(o) && o !== id, `${id} 针对的对手 ${o} 不存在`); for (const k in T.vs[o]) ok(own.has(k) && four(T.vs[o][k], .2, 6) && four(T.vs[o][k].map((x, l) => x * (T.lean?.[k]?.[l] ?? 1)), .2, 3.5), `${id} 对 ${o} 的 ${k}`); }
}
// The endless run: who comes, what is offered, what the packed things do, and that every run ends.
for (const id of IDS) for (const seed of [1, 77, 123456789, 2147483646]) {
  const s = begin(id, HELP[seed % 3], seed), F = Array.from({ length: 60 }, (_, i) => rival(s, i + 1)), G = Array.from({ length: 60 }, (_, i) => rival(begin(id, HELP[seed % 3], seed), i + 1));
  ok(JSON.stringify(F) === JSON.stringify(G), `生存 ${id}/${seed}: 同一个种子对手不同`); ok(F.every((f) => FIGHTERS[f.id] && MAPS[f.map] && AIDS[f.help] && f.lv >= 0 && f.lv <= 3), `生存 ${id}/${seed}: 对手数据不全`);
  ok(F.every((f, i) => f.boss === ((i + 1) % 5 === 0) && !!f.side.dark === (i === 4) && !!f.side.ever === (f.boss && i !== 4) && (f.id === id) === (i === 4)), `生存 ${id}/${seed}: 强敌的位置不对`); ok(F.every((f, i) => !i || f.id !== F[i - 1].id), `生存 ${id}/${seed}: 连着两位是同一个人`);
  const P = F.filter((f) => !f.boss); ok(P.every((f, i) => !i || (f.side.hp > P[i - 1].side.hp && f.side.atk > P[i - 1].side.atk && f.lv >= P[i - 1].lv)), `生存 ${id}/${seed}: 对手没有越来越强`); ok(new Set(P.slice(0, 11).map((f) => f.id)).size === 11, `生存 ${id}/${seed}: 前十一位应当各不相同`);
  let calm = true, full = true, tea = true; for (let n = 0; n < 60; n++) { s.n = n; s.hp = n % 3 ? most(s) : 300; const l = offer(s); calm &&= l.join() === offer(s).join(); full &&= l.length === Math.min(3, l.length) && l.length > 0 && new Set(l).size === l.length && l.every((k) => ITEM[k] && (!ITEM[k].max || (s.bag[k] ?? 0) < ITEM[k].max)); tea &&= n % 3 ? !l.includes('tea') : l.includes('tea'); if (l.length < 3 && s.hp < 400) full = false; if (n < 25) { pack(s, l.find((k) => k !== 'tea')); full &&= valid(JSON.parse(JSON.stringify(s))); } }
  ok(calm, `生存 ${id}/${seed}: 选项会变`); ok(full, `生存 ${id}/${seed}: 选项不全、重复或超过上限`); ok(tea, `生存 ${id}/${seed}: 血少时应当有热茶，满血时不应当有`);
}
{
  const S = (bag, o = {}) => ({ ...begin('newton', 'volta', 5), bag, ...o }), W = (s, foe = 'anning') => { const w = create('newton', foe, { rounds: 1, time: 0, nth: 1, side: [kit(s), {}] }, ['volta', 'darwin']); while (w.ph !== 'fight') { w.ev = []; step(w, 0, 0); } w.f[0].x = -28; w.f[1].x = 28; return w; };
  { const w = create('newton', 'anning', { rounds: 1, time: 0, nth: 1, side: [kit(S({ book: 2, flask: 1 }, { hp: 640, qi: 130, aq: 88 })), {}] }), f = w.f[0]; ok(f.hp === 640 && f.max === 1220 && f.qi === 230 && Math.round(f.aq) === 88, `生存: 带进场的状态不对 ${f.hp}/${f.max} ${f.qi} ${f.aq}`); }
  { const s = S({}, { hp: 500 }); pack(s, 'tea'); ok(s.hp === 500 + REST && !s.bag.tea && s.got === 1, '生存: 热茶'); pack(s, 'tea'); ok(s.hp === 1000, '生存: 回血不能超过上限'); pack(s, 'book'); ok(s.hp === 1110 && most(s) === 1110, '生存: 笔记本'); won(s, { hp: 200, qi: 77.4, aq: 12.6 }); ok(s.n === 1 && s.hp === 200 + BREATH && s.qi === 77 && s.aq === 13, '生存: 赢一场之后'); won(s, { hp: 1100, qi: 300, aq: 0 }); ok(s.hp === 1110, '生存: 喘口气不能超过上限'); }
  const blow = (s, side = 0, prep) => { const w = W(s); prep?.(w); const h0 = w.f.map((f) => f.hp), q0 = w.f[0].qi; for (let t = 0; t < 40; t++) { w.ev = []; step(w, side === 0 && t < 3 ? J : 0, side === 1 && t < 3 ? J : 0); } return { d: h0[1 - side] - w.f[1 - side].hp, q: w.f[0].qi - q0, up: w.f[0].hp - h0[0] }; };
  const low = (w) => { w.f[0].hp = w.f[0].red = 200; }, a = blow(S({})), b = blow(S({ lens: 5 })), c = blow(S({}), 1), d = blow(S({ coat: 5 }), 1); ok(a.d > 0 && Math.abs(b.d / a.d - 1.5) < .06, `生存: 放大镜 ${a.d}→${b.d}`); ok(c.d > 0 && Math.abs(d.d / c.d - .93 ** 5) < .06, `生存: 厚外套 ${c.d}→${d.d}`); ok(Math.abs(blow(S({ ink: 4 })).q / a.q - 2.4) < .05, '生存: 墨水瓶'); ok(Math.abs(blow(S({ candle: 3 }), 0, low).d / a.d - 1.9) < .08 && blow(S({ candle: 3 })).d === a.d, '生存: 蜡烛头只在血少时有用');
  { const w = W(S({ candy: 4 }, { hp: 500 })); let got = 0, dealt = 0; for (let t = 0; t < 200; t++) { w.ev = []; step(w, t % 12 < 2 ? J : 0, 0); for (const e of w.ev) if (e.k === 'hit' && e.i === 1) dealt += e.v; } got = w.f[0].hp - 500; ok(dealt > 100 && Math.abs(got - dealt * .24) <= 1, `生存: 糖果盒 打 ${dealt} 回 ${got}`); const x = W(S({ candy: 4 })); for (let t = 0; t < 200; t++) step(x, t % 12 < 2 ? J : 0, 0); ok(x.f[0].hp === 1000, '生存: 满血时不再回血'); }
  { const sta = (s) => { const w = W(s); w.f[0].x = -300; step(w, DASH | R, 0); step(w, 0, 0); return 100 - w.f[0].sta; }; ok(Math.abs(sta(S({ boots: 2 })) / sta(S({})) - .3) < .02, `生存: 好鞋子 ${sta(S({}))}→${sta(S({ boots: 2 }))}`); const tr = (s) => { const w = W(s); w.f[0].x = -400; w.f[1].x = 400; w.f[0].qi = 300; step(w, J | K, 0); for (let t = 0; t < 120; t++) step(w, 0, 0); const q = w.f[0].qi; for (let t = 0; t < 100; t++) step(w, 0, 0); return w.f[0].tr ? q - w.f[0].qi : -1; }; ok(Math.abs(tr(S({ watch: 2 })) / tr(S({})) - .2) < .02, '生存: 怀表'); const aq = (s) => { const w = W(s); w.f[0].x = -400; w.f[1].x = 400; w.f[0].aq = 0; for (let t = 0; t < 100; t++) step(w, 0, 0); return w.f[0].aq; }; ok(Math.abs(aq(S({ dove: 3 })) / aq(S({})) - 2.8) < .05, '生存: 信鸽'); }
  { const w = W(S({})); w.f[0].x = -400; w.f[1].x = 400; for (let t = 0; t < 60 * 130; t++) { w.ev = []; step(w, 0, 0); } ok(w.ph === 'fight', '生存: 不应当有时间限制'); w.f[1].hp = 1; w.f[0].x = 0; w.f[1].x = 50; let t = 0; for (; t < 900 && w.ph !== 'over'; t++) { w.ev = []; step(w, t % 12 < 2 ? J : 0, 0); } ok(w.ph === 'over' && w.winner === 0, '生存: 打倒对手应当马上结束这一场'); }
  { const s = S({ lens: 2, tea: 1 }); ok(!valid(s) && !valid(null) && !valid({}) && !valid({ ...S({}), hp: 0 }) && !valid({ ...S({}), id: 'x' }) && !valid({ ...S({}), n: NaN }) && !valid(S({ lens: 9 })) && !valid(S({ x: 1 })) && valid(S({ lens: 5 })), '生存: 坏掉的存档应当丢掉'); }
  ok(ITEMS.every((i) => atlas.ui.names['it_' + i.id] !== undefined), '生存: 缺少物件图标');
  for (const [k, id] of IDS.entries()) { const a = trip(id, k % 4, 40 + k), b = k < 3 ? trip(id, k % 4, 40 + k) : a; ok(!a.stuck && a.n < 60 && a.by, `生存 ${id}: 一趟没有结束`); ok(JSON.stringify(a) === JSON.stringify(b), `生存 ${id}: 同样的一趟结果不同`); }
}
// Impact: a finishing blow stops the whole world, in three weights; rapid series do not; keys pressed meanwhile are kept.
{
  const stop = (id, k, dir = 0, tr = false) => { const w = arena(id, id === 'newton' ? 'anning' : 'newton', 46); if (tr) { w.f[0].tr = true; w.f[0].qi = 300; } let most = 0, moved = 0, px = 0; run(w, 60, [[0, k | dir]], [], (w) => { most = Math.max(most, w.imp); if (w.imp > 0) { if (px !== null && Math.abs(w.f[1].x - px) > .01) moved++; px = w.f[1].x; } else px = w.f[1].x; }); return [most, moved]; };
  for (const id of IDS) { const [a, m] = stop(id, J, U); ok(a >= 9 && a <= 30, `${id}: W+J 命中应当让画面停住 ${a}`); ok(m <= 1, `${id}: 停住时对手不应当移动 ${m}`); const [b] = stop(id, J); ok(b === 0, `${id}: 第一下普攻不应当停住整个画面 ${b}`); }
  let w = arena('newton', 'anning', 46), fell = 0; run(w, 90, [[0, J], [9, J]], [], (w) => { if (w.f[0].mv === 'j2') fell = 1; }); ok(fell, '停顿中按下的键应当留住');
}
// Chains named in every guide to this kind of game, for all twelve: each next key is pressed when the last blow lands.
{
  const CH = 6, chain = (id, plan, gap = 46) => { const w = arena(id, id === 'newton' ? 'anning' : 'newton', gap); w.f[0].qi = 300; let i = 0, wait = 0, con = true, seen = []; for (let t = 0; t < 420; t++) { const f = w.f[0]; let b = 0; if (i < plan.length && wait <= 0 && (plan[i][1] === 'dash' ? f.st === 'dash' && f.t >= 4 : plan[i][1] === 'shot' ? f.st === 'move' && f.t >= CH + (FIGHTERS[id].moves[f.mv]?.spawn?.at(-1)[0] ?? 99) : con)) { b = plan[i++][0]; wait = 4; con = false; } step(w, b, 0); wait--; if (w.ev.some((e) => e.k === 'hit' && e.i === 1)) con = true; const now = f.st === 'dash' ? '冲' : f.st === 'move' ? f.mv : ''; if (now && now !== seen.at(-1)) seen.push(now); } return { s: seen.join('>'), w }; };
  for (const id of IDS) {
    const want = (n, plan, re, gap) => { const { s, w } = chain(id, plan, gap); ok(re.test(s), `${id}: ${n} 没有连上 ${s}`); ok(w.f[1].hp < 1000 && w.f[1].hp >= 1000 - CAPS[w.f[1].cSup || (/S\+I/.test(n) ? 2 : 1)], `${id}: ${n} 伤害 ${1000 - w.f[1].hp}`); };
    want('J J W+J', [[J], [J], [U | J]], /^j1>j2>wj/); want('J J J S+U', [[J], [J], [J], [D | SK]], /^j1>j2>j3>su/); want('J J W+J W+U', [[J], [J], [U | J], [U | SK]], /^j1>j2>wj>wu/); want('W+J W+J', [[U | J], [U | J]], /^wj>wj2/);
    want('J J J 冲 S+I', [[J], [J], [J], [DASH | R], [D | SP, 'dash']], /^j1>j2>j3>冲>si/); want('J J 冲 J J', [[J], [J], [DASH | R], [J, 'dash'], [J]], /^j1>j2>冲>j1>j2/);
    const u = chain(id, [[SK], [DASH | R, 'shot']], 300).s; ok(FIGHTERS[id].moves.u.spawn ? /^u\w*>冲/.test(u) : true, `${id}: 远攻出手后应当能冲上去 ${u}`);
    if (!FIGHTERS[id].moves.sj.ctr) want('S+J S+J', [[D | J], [D | J]], /^sj>sj2/);
  }
}
// A blow that ends a technique and strikes forward carries its target a long way.
{ let far = 0, all = 0; for (const id of IDS) for (const k of ['sj2', 'u2', 'su2']) { const m = FIGHTERS[id].moves[k], h = m?.hits?.at(-1); if (!h || m.air || !(h.lv === 'H' || h.lv === 'B') || h.kb[0] < 3 || h.kb[1] <= 0 || h.kb[1] >= 8) continue; const w = arena(id, id === 'newton' ? 'anning' : 'newton', 60), f = w.f[0]; Object.assign(f, { st: 'move', mv: k, an: k, t: 0, at: 0, con: 0, hits: m.hits.map(() => -9999) }); w.f[1].x = f.x + 60; const x0 = w.f[1].x; run(w, 110); if (w.f[1].hp < 1000) { all++; if (Math.abs(w.f[1].x - x0) > 130) far++; } } ok(all >= 5 && far >= all * .8, `收尾重击应当打得远 ${far}/${all}`); }
// Damage goes up in clear steps for all twelve: a whole string, a technique, a special for one bottle, the great special for three; and a special ends on its heaviest blow.
{ const all = []; for (const id of IDS) { const T = table(id), one = [T.i.d, T.wi.d, T.ai.d], plain = Math.max(T.JJJJ.d, T.air.d), skill = Math.max(...['sj', 'wj', 'u', 'wu', 'su', 'au', 'asj'].map((k) => T[k]?.d ?? 0)); all.push(T); { const S = JSON.parse(readFileSync(new URL('../src/data/might.json', import.meta.url)))[id]; ok(JSON.stringify(S) === JSON.stringify(might(id, T)), `${id}: 出招表里的伤害过期，先运行 tools/damage.mjs -w`); }
    ok(T.JJJJ.d >= 95 && T.JJJJ.d <= 165, `${id}: 一套普攻伤害 ${T.JJJJ.d}`); ok(skill <= 95, `${id}: 单个技能伤害过高 ${skill}`); for (const k of ['Tu', 'Twj', 'Tsj']) ok(T[k].d >= 60 && T[k].d <= 160, `${id}.${k}: 变身招伤害 ${T[k].d}`);
    for (const [n, d] of [['I', one[0]], ['W+I', one[1]], ['空中 I', one[2]]]) ok(d >= 150 && d <= 270 && d >= plain * 1.1 && d >= skill * 1.8, `${id}: ${n} 伤害 ${d}，普攻一套 ${plain}，技能 ${skill}`);
    ok(T.si.d >= 350 && T.si.d <= 480 && T.si.d >= Math.max(...one) * 1.55, `${id}: S+I 伤害 ${T.si.d}，一格气 ${one}`); ok(T.jjjsi.d >= T.jjji.d * 1.5 && T.jjjsi.d >= T.jjjwi.d * 1.5, `${id}: 连招接 S+I ${T.jjjsi.d}，接 I ${T.jjji.d}`); ok(Math.min(T.jjji.d, T.jjjwi.d) >= T.JJJJ.d * 1.5, `${id}: 连招接必杀 ${T.jjji.d}/${T.jjjwi.d}，普攻打完 ${T.JJJJ.d}`);
    const top = Math.max(...T.si.blows.map((b) => b[0])); ok(top >= T.si.d * .5, `${id}: S+I 收尾一击太轻 ${top}/${T.si.d}`); for (const gap of [50, 110, 170, 260]) { const r = play(id, [D | SP], { gap }); ok(r.d >= T.si.d * .85, `${id}: 相隔 ${gap} 时 S+I 只有 ${r.d}`); } }
  for (const k of ['i', 'wi', 'ai', 'si']) { const v = all.map((t) => t[k].d); ok(Math.max(...v) <= Math.min(...v) * 1.35, `十二人的 ${k} 伤害差距过大 ${v}`); } }
// Every technique brings its own large thing, and nobody borrows a pose from another move.
{ const SETS = (await import('../src/data/combos/sets.ts')).SETS; for (const id of IDS) { ok(Object.keys(SETS[id]).length >= 7, `${id}: 大道具太少 ${Object.keys(SETS[id]).length}`); for (const k in SETS[id]) for (const b of SETS[id][k]) { ok(FIGHTERS[id].moves[k] && b[0] >= 2 && b[0] < FIGHTERS[id].moves[k].n, `${id}.${k}: 道具时间不合理`); ok(b[4] <= 190, `${id}.${k}: 道具过大 ${b[4]}`); } }
  const T = load('../../art/moves.json'); for (const id of IDS) for (const [k, m] of Object.entries(FIGHTERS[id].moves)) ok(T[id]?.[k]?.n === m.n && JSON.stringify(T[id][k].hits) === JSON.stringify((m.hits ?? []).map((h) => [h.t[0], h.t[1], h.every ?? 0])), `${id}.${k}: 动作时间表过期，先运行 tools/moves.mjs 再运行 art/clips.py`); }
// Nobody stands like anybody else: the resting poses differ clearly in the hands, the weapon or the legs, and every attack starts and ends in its owner's stance.
{ const P = Object.fromEntries(IDS.map((id) => [id, clips[id].idle.k[0][1]])), gap = (a, b) => Math.hypot(...['nh', 'fh', 'nf', 'ff'].flatMap((k) => a[k].map((v, i) => (v ?? 0) - (b[k][i] ?? 0))), (a.hy - b.hy) * 1.5, Math.sin((a.w - b.w) * Math.PI / 360) * 40);
  IDS.forEach((a, i) => IDS.slice(i + 1).forEach((b) => { const d = gap(P[a], P[b]); ok(d > 16, `${a} 和 ${b} 的站姿太像 ${d.toFixed(1)}`); }));
  for (const id of IDS) for (const k of ['j1', 'u', 'i']) { const c = clips[id][k].k, last = c.reduce((o, x) => ({ ...o, ...x[1] }), {}); ok(c[0][1].hy === P[id].hy && last.hy === P[id].hy, `${id}.${k}: 没有从自己的架势起手并收回`); } }
// Everybody can be drawn: each fighter in every move and state, each aid at rest, in both sets of colours, and never blank.
{ const { Actor } = await import('../src/render/body/actor.ts'), { MODELS } = await import('../src/render/body/chars.ts');
  for (const id of Object.keys(MODELS)) for (const alt of [false, true]) { const F = FIGHTERS[id], a = new Actor(id, alt);
    for (const an of ['idle', ...(F ? ['run', 'hurt', 'guard', ...Object.keys(F.moves)] : [])]) { const m = F?.moves[an], b = { id, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: m ? 'move' : an, an, at: 0, hs: 0 }; let px = -1, err = '';
      try { for (let i = 0; i < (m ? Math.min(m.n, 24) : 8); i++) { b.at++; a.tick(b); } a.draw(); px = 0; for (let i = 3; i < a.r.bytes.length; i += 4) if (a.r.bytes[i]) px++; } catch (e) { err = e.message; } ok(px > 900, `${id}.${an}${alt ? '（第二配色）' : ''}: 画不出来 ${err || px}`); } } }
if (bad.length) { console.error(`✗ ${bad.length}/${n} 项失败`); bad.forEach((m) => console.error('  - ' + m)); process.exit(1); }
console.log(`✓ 战斗测试 ${n} 项通过；随机与 AI 对局最大连段 ${maxC}，一格气必杀 ${maxS}，S+I ${maxG}`);
