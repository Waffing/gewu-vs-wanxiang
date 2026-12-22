import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const zhangheng: FighterDef = {
  id: 'zhangheng', name: '张衡', title: '听得见大地的人', years: '78–139', camp: 'gewu', field: '天文 · 地震学', note: '在地上埋伏铜蟾，对手一踩就中；铜环飞出去还会飞回来。', color: '#1f9e8c', color2: '#d2fff0',
  speed: 3.95, jump: 8.7, weight: 1.02, trans: { name: '漏刻', text: '铜壶滴漏，每隔一会儿有一颗铜球落在对手头上', kind: 'tick', shot: 'drip', cd: 78, dx: 0, dy: 176 },
  ai: {
    pace: [1.28, 1.4, 1.34, 0.5], lean: { U: [0.8, 1.23, 0.34, 1.48], SU: [0.41, 0.96, 0.54, 0.55], J: [0.6, 1.94, 8.79, 1.25], 'FL FJ': [2.17, 2.38, 0.28, 0.61], SJ: [0.9, 2.2, 0.25, 0.7], 'F8 FL': [1.09, 0.88, 0.98, 1.12], RL: [0.95, 0.86, 0.88, 0.79] },
    near: [[52, 'J'], [14, 'SJ'], [10, 'WJ'], [10, 'SU'], [8, 'RL'], [6, 'RK']], mid: [[30, 'U'], [24, 'SU'], [16, 'FL FJ'], [10, 'FK F9 FJ'], [10, 'WU'], [10, 'R10']], far: [[34, 'SU'], [24, 'U'], [22, 'F8 FL'], [20, 'F16']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[6, 'WJ'], [4, 'J']], j4: [[1, 'SU'], [1, 'FL']], sj: [[1, 'U'], [1, 'FL']], wj: [[1, 'FK FJ']], u: [[5, 'FL'], [5, '']], aj: [[6, 'U'], [4, 'FK']], au: [[1, 'FK']] },
    sup: { j3: 'I', j4: 'I', sj: 'I', wj: 'WI', u: 'I', aj: 'I' }, boom: 'toad',
  },
  intro: '大地动没动，铜球会告诉我。', win: '落在哪一方，听得很清楚。', fact: '张衡造出候风地动仪，用来感知远处的地震，史书说有一次铜球落下几天后，地震的消息才送到。',
  tips: ['S+U 放下铜蟾，最多三只，对手靠近就会自己弹起来', 'I 地动会让场上所有铜蟾一起发动', 'U 飞环会飞回来，出去和回来都能打中'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 23, cat: 0, hits: [h([6, 9], [4, 22, 68, 54], 31, 18, [2.4, 0], 5, 'S')], cancel: 8, chain: 'j2', mot: [[5, 8, 3.2]], se: [[5, 'swing']] },
    j2: { name: '普攻二段', key: 'J', n: 23, cat: 0, hits: [h([6, 9], [2, 12, 70, 76], 31, 19, [2.4, 0], 5, 'S')], cancel: 8, chain: 'j3', mot: [[5, 8, 3.2]], se: [[5, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 28, cat: 0, hits: [h([7, 11], [-30, 14, 112, 66], 34, 21, [2.4, 0], 6, 'S')], cancel: 11, chain: 'j4', mot: [[6, 10, 3]], se: [[6, 'swing'], [7, 'clang']] },
    j4: { name: '普攻四段', key: 'J', n: 38, cat: 0, hits: [h([11, 15], [6, 6, 84, 96], 54, 34, [6, 4.4], 10, 'H', { fly: true })], cancel: 15, mot: [[9, 13, 4.8]], se: [[9, 'swingH'], [11, 'clang']] },
    sj: { name: '贴地环', key: 'S+J', n: 38, cat: 1, hits: [h([9, 14], [0, 0, 92, 34], 51, 26, [2.4, 4.2], 7, 'S', { fly: true, low: true })], cancel: 13, mot: [[8, 12, 3.8]], hurt: [54, 1], se: [[8, 'swingH']] },
    wj: { name: '托天', key: 'W+J', n: 38, cat: 1, hits: [h([7, 12], [-14, 14, 78, 118], 47, 40, [1.4, 8.8], 8, 'H', { fly: true })], cancel: 11, jc: true, mot: [[7, 10, 2]], se: [[7, 'swingH']] },
    u: { name: '飞环', key: 'U', n: 42, cat: 2, spawn: [[13, 'hoop', 36, 48]], cancel: 24, se: [[6, 'swing'], [13, 'clang']] },
    wu: { name: '候风', key: 'W+U', n: 42, cat: 2, hits: [h([7, 20], [-34, -4, 82, 104], 17, 30, [1.2, 6.6], 4, 'C', { fly: true, every: 5 })], cancel: 20, mot: [[6, 8, 2, 9.4]], inv: [1, 9], toAir: true, grav: .8, fx: [[6, 'gust', 0, 0, 26], [6, 'dustB', 0, 0]], se: [[6, 'wing'], [14, 'wing']] },
    su: { name: '铜蟾埋伏', key: 'S+U', n: 34, cat: 2, spawn: [[13, 'toad', 62, 0]], cancel: 20, se: [[7, 'swing'], [13, 'clang']] },
    i: { name: '地动', key: 'I', n: 68, cat: 3, cost: 100, frz: [2, 12], inv: [1, 18], hits: [h([15, 20], [-70, -6, 150, 96], 62, 50, [2.4, 8.4], 10, 'H', { fly: true, low: true, gd: 18 })], spawn: [[18, 'waveF', 34, 0], [18, 'waveB', -34, 0]], boom: [22, 'toad', 'toadB'], fx: [[15, 'crack', 14, 0], [15, 'ringF', 0, 2]], se: [[13, 'swingH'], [15, 'quake'], [22, 'gong']] },
    wi: { name: '八方龙珠', key: 'W+I', n: 58, cat: 3, cost: 100, frz: [2, 12], inv: [1, 18], hits: [h([13, 17], [-34, 0, 90, 124], 42, 46, [.6, 8], 7, 'H', { fly: true, float: 16 })], spawn: Array.from({ length: 7 }, (_, i) => [17 + i % 2 * 2, 'bead' + i, 0, 84] as [number, string, number, number]), fx: [[13, 'ring', 0, 78]], se: [[13, 'gong'], [17, 'spring']] },
    si: { name: '浑天运转', key: 'S+I', n: 120, cat: 3, cost: 300, frz: [2, 38], inv: [1, 48], hits: [h([39, 43], [-160, -10, 440, 250], 30, 50, [0, 1.8], 8, 'C', { bind: true, gd: 20 })], spawn: [[40, 'dome', 0, 66]], fx: [[39, 'burst', 0, 56]], se: [[39, 'gong'], [60, 'gear'], [76, 'gear'], [98, 'quake']] },
    aj: { name: '空中旋环', key: '空中 J', n: 25, cat: 0, air: true, hits: [h([6, 12], [-26, -10, 92, 86], 39, 24, [2, 3.2], 6, 'S', { fly: true })], cancel: 10, se: [[5, 'swing']] },
    au: { name: '落珠', key: '空中 U', n: 34, cat: 2, air: true, spawn: [[10, 'pearlA', 20, 28], [14, 'pearlB', 22, 30], [18, 'pearlC', 24, 32]], cancel: 20, grav: .3, se: [[10, 'clang'], [18, 'clang']] },
    ai: { name: '压地', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-42, -28, 90, 108], 36, 40, [1.4, -3.6], 6, 'S', { fly: true, every: 7 })], mot: [[1, 13, 0, .5], [14, 58, 2.6, -10.6]], landLag: 27, se: [[10, 'swingH'], [14, 'clang']] },
  },
};
