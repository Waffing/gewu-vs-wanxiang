import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const faraday: FighterDef = {
  id: 'faraday', name: '法拉第', title: '磁与电的牵线人', years: '1791–1867', camp: 'gewu', field: '电磁学', note: '最快的一位，先放磁桩，再用高速拳脚把对手赶过去。', color: '#e0962c', color2: '#fff0b4',
  speed: 4.7, jump: 9, weight: .96, trans: { name: '超导', text: '冲刺和瞬步不耗体力，空中可以冲两次', kind: 'free', cd: 0 },
  ai: {
    pace: [1.13, 1.4, 0.62, 0.5], lean: { SU: [1.02, 1.09, 0.35, 0.76], 'FL FJ': [0.72, 2.02, 0.78, 0.16], U: [1.05, 0.65, 0.5, 0.66], SJ: [0.14, 0.26, 3.53, 2.14], WJ: [3.95, 1.26, 0.02, 0.35], 'F8 FL': [1.01, 0.95, 1.79, 1.89], RL: [0.94, 0.8, 0.69, 1.14] },
    near: [[60, 'J'], [14, 'SJ'], [8, 'WJ'], [8, 'U'], [5, 'RL'], [5, 'K']], mid: [[30, 'FL FJ'], [10, 'FK F9 FJ'], [16, 'U'], [18, 'SU'], [10, 'FL FSJ'], [16, 'F10']], far: [[26, 'SU'], [6, 'WU'], [44, 'F8 FL'], [24, 'F16']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[1, 'J']], j4: [[5, 'WJ'], [3, 'J'], [2, 'U']], j5: [[1, 'FL'], [1, 'U']], sj: [[1, 'U'], [1, 'FL']], wj: [[1, 'FK FJ']], u: [[5, 'FL J'], [5, 'SU']], su2: [[1, 'FL J']], aj: [[6, 'U'], [4, 'FK FJ']], au: [[1, 'FK']] },
    sup: { j4: 'I', j5: 'I', sj: 'I', wj: 'I', u: 'I', su2: 'I', wu: 'I', aj: 'I' }, trap: ['stake', 'SU', 62], ctr: 'WI',
  },
  intro: '别眨眼，电比你想的快。', win: '线圈一动，电就来了。', fact: '法拉第发现磁铁在线圈里移动就会产生电流，今天的发电机用的还是这个道理。',
  tips: ['S+U 放下磁桩，再按一次 S+U 引爆，会把对手吸过来', '普攻打到第四段接 W+J 挑空，再按 K 追打', 'W+I 法拉第笼：对手打中笼子就会被雷劈'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 18, cat: 0, hits: [h([5, 7], [6, 34, 58, 34], 26, 15, [2, 0], 4, 'E')], cancel: 6, chain: 'j2', mot: [[3, 6, 3.4]], se: [[3, 'swing']] },
    j2: { name: '普攻二段', key: 'J', n: 18, cat: 0, hits: [h([5, 7], [6, 32, 62, 36], 26, 16, [2, 0], 4, 'E')], cancel: 6, chain: 'j3', mot: [[3, 6, 3.4]], se: [[3, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 20, cat: 0, hits: [h([6, 8], [4, 22, 58, 54], 27, 17, [2, 0], 5, 'E')], cancel: 7, chain: 'j4', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
    j4: { name: '普攻四段', key: 'J', n: 24, cat: 0, hits: [h([7, 10], [4, 24, 70, 62], 32, 20, [2.6, 0], 6, 'E')], cancel: 9, chain: 'j5', mot: [[5, 8, 3.4]], se: [[5, 'swingH']] },
    j5: { name: '普攻五段', key: 'J', n: 38, cat: 0, hits: [h([11, 15], [8, 14, 84, 66], 53, 34, [6.4, 4], 9, 'H', { fly: true })], cancel: 14, mot: [[9, 13, 5]], fx: [[11, 'zap', 56, 48]], se: [[9, 'swingH'], [11, 'spark']] },
    sj: { name: '磁极扫腿', key: 'S+J', n: 32, cat: 1, hits: [h([8, 12], [0, 0, 80, 34], 64, 26, [2.4, 4], 6, 'E', { fly: true, low: true })], cancel: 10, mot: [[7, 11, 4]], hurt: [52, 1], se: [[7, 'swing']] },
    wj: { name: '感应升拳', key: 'W+J', n: 38, cat: 1, hits: [h([7, 12], [0, 16, 56, 116], 64, 40, [1.4, 8.8], 8, 'H', { fly: true })], cancel: 10, jc: true, mot: [[7, 10, 2.4]], fx: [[9, 'zap', 18, 92]], se: [[7, 'swingH'], [9, 'spark']] },
    u: { name: '电弧', key: 'U', n: 38, cat: 2, hits: [h([11, 22], [22, 24, 112, 56], 21, 20, [1.4, 0], 4, 'E', { every: 4 })], cancel: 19, fx: [[10, 'arc', 26, 52, 14]], se: [[5, 'charge'], [11, 'zap']] },
    wu: { name: '磁浮', key: 'W+U', n: 38, cat: 2, hits: [h([8, 24], [-22, 8, 72, 60], 23, 28, [2.6, 5.4], 4, 'E', { fly: true, every: 6 })], cancel: 24, mot: [[6, 8, 3, 6.2], [8, 24, 8.2, .8]], inv: [1, 8], toAir: true, grav: .5, fx: [[7, 'railF', 30, 6]], se: [[6, 'coil']] },
    su: { name: '磁极', key: 'S+U', n: 32, cat: 2, spawn: [[12, 'stake', 58, 0]], cancel: 18, swap: ['stake', 'su2'], se: [[6, 'swing'], [12, 'clang']] },
    su2: { name: '磁极引爆', key: 'S+U', n: 30, cat: 2, hidden: true, boom: [9, 'stake', 'stakeB'], cancel: 13, se: [[4, 'charge'], [9, 'blast']] },
    i: { name: '电磁感应', key: 'I', n: 78, cat: 3, cost: 100, frz: [2, 14], inv: [1, 20], hits: [h([16, 47], [-104, -4, 208, 120], 20, 30, [.4, 2.2], 4, 'E', { every: 5, bind: true, gd: 5 }), h([52, 57], [-120, -8, 240, 140], 96, 60, [5.6, 7.4], 14, 'B', { fly: true, hard: true, gd: 18 })], mot: [[15, 46, 1.6]], fx: [[15, 'coil', 0, 50, 36], [52, 'burst', 0, 50]], se: [[15, 'coil'], [30, 'coil'], [52, 'thunder']] },
    wi: { name: '法拉第笼', key: 'W+I', n: 62, cat: 3, cost: 100, frz: [2, 8], inv: [1, 9], ctr: [8, 46, 'wi2'], hits: [h([12, 44], [-50, 0, 100, 116], 26, 26, [2.6, 3.4], 5, 'E', { fly: true, every: 14 })], fx: [[7, 'cage', 0, 0, 42]], se: [[7, 'coil'], [8, 'clang']] },
    wi2: { name: '笼中雷', key: 'W+I', n: 46, cat: 3, hidden: true, frz: [1, 8], inv: [0, 40], spawn: [[12, 'strike', 0, 0]], se: [[12, 'thunder']] },
    si: { name: '力线全开', key: 'S+I', n: 118, cat: 3, cost: 300, frz: [2, 38], inv: [1, 48], hits: [h([39, 43], [-170, -10, 450, 240], 32, 50, [0, 1.8], 8, 'E', { bind: true, gd: 20 })], spawn: [[40, 'field', 0, 62]], fx: [[39, 'burst', 0, 50]], se: [[39, 'coil'], [60, 'coil'], [98, 'thunder']] },
    aj: { name: '空中踢', key: '空中 J', n: 22, cat: 0, air: true, hits: [h([6, 11], [0, -4, 66, 62], 38, 24, [2, 3.2], 5, 'E', { fly: true })], cancel: 8, se: [[5, 'swing']] },
    au: { name: '落电', key: '空中 U', n: 32, cat: 2, air: true, hits: [h([10, 19], [8, -74, 92, 104], 27, 24, [1.8, 1.6], 4, 'E', { fly: true, every: 4 })], cancel: 16, grav: .15, fx: [[9, 'arc', 20, 30, 12]], se: [[9, 'zap']] },
    ai: { name: '磁暴坠', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-38, -24, 84, 100], 37, 40, [1.6, -4], 6, 'E', { fly: true, every: 7 })], mot: [[1, 13, 0, .4], [14, 58, 4, -11]], landLag: 26, se: [[10, 'coil']] },
  },
};
