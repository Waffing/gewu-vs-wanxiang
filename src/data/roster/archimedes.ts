import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const archimedes: FighterDef = {
  id: 'archimedes', name: '阿基米德', title: '寻找支点的人', years: '约前287–约前212', camp: 'wanxiang', field: '力学 · 几何', note: '长杠杆够得最远，用杠杆的尖端打中，伤害更高。', color: '#d2b13c', color2: '#fff6cc',
  pow: 1.165, speed: 3.75, jump: 8.5, weight: 1.06, trans: { name: '支点', text: '不管远近，杠杆招式都能打出最重的一击', kind: 'lever', cd: 0 },
  ai: {
    heavy: true, pace: [1.48, 1.6, 0.41, 1.03], lean: { J: [0.63, 1.15, 1.08, 0.69], U: [0.88, 1.48, 0.82, 0.4], SU: [0.71, 1.18, 1.57, 0.82], WJ: [0.84, 1.56, 0.43, 1.34], FSJ: [0.56, 0.4, 0.83, 1.05], FL: [0.54, 1.37, 1.99, 1.71] }, vs: { davinci: { WU: [1, 1, 1.75, 1.23] }, anning: { WJ: [2.72, 1, 1, 1], J: [0.65, 1, 1, 1], WU: [1, 1, 1.9, 1] }, newton: { WJ: [1.72, 1, 1, 1], FK: [1, 2.72, 1, 1], J: [1, 0.33, 1, 1] }, galileo: { WU: [2.54, 1, 1, 1], J: [0.4, 1, 1, 1] }, faraday: { WJ: [1.7, 1, 1, 1] }, mozi: { WJ: [1.59, 1, 1, 1] }, franklin: { WU: [1.18, 1, 1, 1] }, alhazen: { WJ: [2.72, 1, 1, 1] }, zhangheng: { U: [1, 1, 0.33, 1], FK: [1, 1, 0.33, 0.34], SU: [1, 1, 0.33, 1] } },
    near: [[34, 'J'], [16, 'WJ'], [12, 'SJ'], [10, 'U'], [9, 'RL'], [8, 'RK'], [10, 'WU'], [5, 'K']], mid: [[26, 'J'], [14, 'FSJ'], [12, 'WJ'], [16, 'U'], [14, 'SU'], [12, 'FL'], [8, 'FK'], [8, 'R8']], far: [[30, 'SU'], [24, 'U'], [28, 'F8 FL'], [18, 'F16']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[6, 'WJ'], [4, 'J']], j4: [[1, 'SU'], [1, 'FL']], sj: [[1, 'SU'], [1, 'FL']], wj: [[4, 'FK'], [2, 'U'], [1, 'FL']], u: [[2, 'FL'], [8, '']], su: [[1, 'FL']], au: [[1, 'FK']] },
    sup: { j3: 'I', j4: 'WI', sj: 'WI', wj: 'WI', u: 'I', su: 'WI', aj: 'I' },
  },
  intro: '借我一个支点，就够了。', win: '想明白了，就轻松了。', fact: '阿基米德发现，浸在水里的物体会被托起来，托起的力正好等于它排开的水的重量。',
  tips: ['站远一点打：用杠杆尖端打中时伤害更高，画面会提示“撬动”', 'W+J 命中后，按 J 追打，按 U 升起水柱', 'S+J 撬出石块，再按 J 横扫一圈'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 27, cat: 0, hits: [h([8, 11], [8, 28, 104, 36], 23.2, 20, [2, 0], 6, 'S', { tip: 74 })], cancel: 10, chain: 'j2', mot: [[6, 10, 2.6]], se: [[6, 'swingH']] },
    j2: { name: '普攻二段', key: 'J', n: 27, cat: 0, hits: [h([8, 11], [4, 10, 104, 70], 23.2, 21, [2, 0], 6, 'S', { tip: 74 })], cancel: 10, chain: 'j3', mot: [[6, 10, 2.6]], se: [[6, 'swingH']] },
    j3: { name: '普攻三段', key: 'J', n: 32, cat: 0, hits: [h([9, 13], [10, 30, 114, 34], 26, 23, [1.8, 0], 7, 'S', { tip: 82 })], cancel: 13, chain: 'j4', mot: [[8, 12, 2.6]], se: [[8, 'thrust']] },
    j4: { name: '普攻四段', key: 'J', n: 43, cat: 0, hits: [h([13, 17], [0, 0, 112, 116], 42.8, 34, [5.8, 4.8], 11, 'H', { fly: true, tip: 80 })], cancel: 17, mot: [[11, 15, 3.6]], se: [[11, 'swingH'], [14, 'wood']] },
    u: { name: '螺旋水流', key: 'U', n: 42, cat: 2, spawn: [[13, 'jet', 44, 46]], cancel: 25, fx: [[12, 'splash', 44, 46]], se: [[5, 'gear'], [13, 'wave']] },
    wu: { name: '浮力', key: 'W+U', n: 42, cat: 2, hits: [h([7, 16], [-32, -8, 78, 92], 25, 32, [1.2, 7.4], 5, 'C', { fly: true, every: 6 })], cancel: 16, mot: [[7, 9, 1.8, 8.8], [16, 38, 2, 1]], inv: [1, 9], toAir: true, grav: .7, fx: [[7, 'float', 0, 44, 32], [7, 'splash', 0, 4]], se: [[7, 'wave']] },
    su: { name: '铁爪', key: 'S+U', n: 44, cat: 2, spawn: [[12, 'claw', 0, 0]], cancel: 28, se: [[5, 'gear'], [12, 'clang'], [24, 'clang']] },
    i: { name: '聚光镜', key: 'I', n: 76, cat: 3, cost: 100, frz: [2, 14], inv: [1, 20], hits: [h([18, 47], [24, 26, 330, 48], 11, 34, [.4, 0], 4, 'C', { every: 5, bind: true, gd: 5, tip: 130 }), h([51, 55], [24, 20, 340, 60], 102, 60, [6, 6.4], 14, 'B', { fly: true, hard: true, gd: 18, tip: 130 })], fx: [[14, 'mirror', 34, 50, 44], [18, 'beam', 40, 50, 37]], se: [[14, 'charge'], [18, 'prism'], [32, 'prism'], [51, 'blast']] },
    wi: { name: '水涨船高', key: 'W+I', n: 62, cat: 3, cost: 100, frz: [2, 12], inv: [1, 16], hits: [h([14, 18], [-20, 4, 96, 112], 40, 44, [.8, 6.4], 6, 'C', { fly: true })], spawn: [[18, 'geyser', 0, 0]], fx: [[14, 'splash', 20, 4]], se: [[14, 'wave'], [20, 'blast']] },
    si: { name: '撬动大地', key: 'S+I', n: 124, cat: 3, cost: 300, frz: [2, 40], inv: [1, 52], hits: [h([41, 45], [-170, -10, 450, 240], 40, 50, [0, 2], 8, 'H', { bind: true, gd: 20 })], spawn: [[44, 'globe', 0, 0]], fx: [[41, 'crack', 40, 0]], se: [[41, 'quake'], [62, 'roll'], [84, 'gong'], [98, 'quake']] },
    aj: { name: '空中长杠', key: '空中 J', n: 27, cat: 0, air: true, hits: [h([8, 13], [0, -14, 100, 84], 28, 25, [2.2, 3], 7, 'S', { fly: true, tip: 70 })], cancel: 12, se: [[7, 'swingH']] },
    au: { name: '滑轮坠', key: '空中 U', n: 36, cat: 2, air: true, hits: [h([11, 18], [-22, -110, 76, 150], 43, 30, [1.4, -2], 7, 'S', { fly: true })], cancel: 20, grav: .15, fx: [[9, 'pulley', 22, 30, 20]], se: [[8, 'gear'], [12, 'clang']] },
    ai: { name: '球落', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-40, -30, 92, 110], 54, 44, [1.4, -9], 6, 'S', { fly: true })], mot: [[1, 14, 0, .6], [15, 58, 2.6, -9.8]], landLag: 28, crash: 'meteor', fx: [[11, 'ballA', 6, 8, 47]], se: [[10, 'swingH'], [16, 'fall']] },
  },
};
