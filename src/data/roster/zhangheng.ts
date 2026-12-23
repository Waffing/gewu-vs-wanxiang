import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const zhangheng: FighterDef = {
  id: 'zhangheng', name: '张衡', title: '听得见大地的人', years: '78–139', camp: 'gewu', field: '天文 · 地震学', note: '在地上埋伏铜蟾，对手一踩就中；铜环飞出去还会飞回来。', color: '#1f9e8c', color2: '#d2fff0',
  pow: 0.915, speed: 3.95, jump: 8.7, weight: 1.02, trans: { name: '漏刻', text: '铜壶滴漏，每隔一会儿有一颗铜球落在对手头上', kind: 'tick', shot: 'drip', cd: 78, dx: 0, dy: 176 },
  ai: {
    pace: [1, 0.8, 1.57, 1.98], lean: { U: [0.94, 0.44, 1.15, 0.4], SU: [0.71, 1.17, 0.57, 1.35], J: [2.51, 0.67, 0.79, 2.18], FL: [2.31, 1.39, 1.83, 1.56], SJ: [0.71, 0.96, 0.75, 0.58], WJ: [1.69, 0.82, 0.69, 1.94] }, vs: { mozi: { WU: [1, 1, 2.19, 1] }, anning: { FL: [1, 1.31, 1, 1] }, mendeleev: { U: [2.27, 1, 2.45, 1] }, archimedes: { FL: [1, 1.21, 1, 1] }, newton: { U: [2.72, 1, 1, 1], WU: [1, 2.23, 1, 1] }, galileo: { SU: [1, 1, 0.44, 1], WJ: [1, 1, 0.58, 1] } },
    near: [[42, 'J'], [14, 'SJ'], [14, 'WJ'], [9, 'SU'], [8, 'WU'], [6, 'RL'], [5, 'RK'], [6, 'K']], mid: [[24, 'U'], [18, 'SU'], [18, 'FL'], [12, 'FK'], [12, 'WU'], [9, 'WJ'], [8, 'R10']], far: [[26, 'SU'], [26, 'U'], [8, 'WU'], [24, 'F8 FL'], [16, 'F16']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[6, 'WJ'], [4, 'J']], j4: [[1, 'SU'], [1, 'FL']], sj: [[1, 'U'], [1, 'FL']], wj: [[4, 'FK'], [2, 'U'], [1, 'FL']], u: [[5, 'FL'], [5, '']], au: [[1, 'FK']] },
    sup: { j3: 'I', j4: 'I', sj: 'I', wj: 'WI', u: 'I', aj: 'I' }, boom: 'toad',
  },
  intro: '大地动没动，铜球会告诉我。', win: '落在哪一方，听得很清楚。', fact: '张衡造出候风地动仪，用来感知远处的地震，史书说有一次铜球落下几天后，地震的消息才送到。',
  tips: ['S+J 铜环护体能弹回远攻，再按 J 放出贴地一击', 'S+U 放下铜蟾，再按 U 唤它们扑向对手', 'U 飞环会飞回来，再按 U 放出更大的一环'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 23, cat: 0, hits: [h([6, 9], [4, 22, 68, 54], 28, 18, [2.4, 0], 5, 'S')], cancel: 8, chain: 'j2', mot: [[5, 8, 3.2]], se: [[5, 'swing']] },
    j2: { name: '普攻二段', key: 'J', n: 23, cat: 0, hits: [h([6, 9], [2, 12, 70, 76], 28, 19, [2.4, 0], 5, 'S')], cancel: 8, chain: 'j3', mot: [[5, 8, 3.2]], se: [[5, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 28, cat: 0, hits: [h([7, 11], [-30, 14, 112, 66], 31, 21, [2.4, 0], 6, 'S')], cancel: 11, chain: 'j4', mot: [[6, 10, 3]], se: [[6, 'swing'], [7, 'clang']] },
    j4: { name: '普攻四段', key: 'J', n: 38, cat: 0, hits: [h([11, 15], [6, 6, 84, 96], 49, 34, [6, 4.4], 10, 'H', { fly: true })], cancel: 15, mot: [[9, 13, 4.8]], se: [[9, 'swingH'], [11, 'clang']] },
    u: { name: '飞环', key: 'U', n: 42, cat: 2, spawn: [[13, 'hoop', 36, 48]], cancel: 24, se: [[6, 'swing'], [13, 'clang']] },
    wu: { name: '候风', key: 'W+U', n: 42, cat: 2, hits: [h([7, 20], [-34, -4, 82, 104], 17, 30, [1.2, 6.6], 4, 'C', { fly: true, every: 5 })], cancel: 20, mot: [[6, 8, 2, 9.4]], inv: [1, 9], toAir: true, grav: .8, fx: [[6, 'gust', 0, 0, 26], [6, 'dustB', 0, 0]], se: [[6, 'wing'], [14, 'wing']] },
    su: { name: '铜蟾埋伏', key: 'S+U', n: 34, cat: 2, spawn: [[13, 'toad', 62, 0]], cancel: 20, se: [[7, 'swing'], [13, 'clang']] },
    i: { name: '地动', key: 'I', n: 68, cat: 3, cost: 100, frz: [2, 12], inv: [1, 18], hits: [h([15, 20], [-70, -6, 150, 96], 66, 50, [.6, 6.4], 9, 'H', { fly: true, low: true, float: 14, gd: 14 }), h([33, 38], [-124, -8, 250, 190], 143, 56, [3.4, 9], 14, 'B', { fly: true, hard: true, low: true, gd: 22 })], spawn: [[18, 'waveF', 34, 0], [18, 'waveB', -34, 0]], boom: [22, 'toad', 'toadB'], fx: [[15, 'crack', 14, 0], [15, 'ringF', 0, 2]], se: [[13, 'swingH'], [15, 'quake'], [22, 'gong'], [33, 'quake'], [33, 'blast']] },
    wi: { name: '八方龙珠', key: 'W+I', n: 58, cat: 3, cost: 100, frz: [2, 12], inv: [1, 18], hits: [h([13, 17], [-34, 0, 90, 124], 66, 46, [.6, 8], 7, 'H', { fly: true, float: 16 })], spawn: Array.from({ length: 7 }, (_, i) => [17 + i % 2 * 2, 'bead' + i, 0, 84] as [number, string, number, number]), fx: [[13, 'ring', 0, 78]], se: [[13, 'gong'], [17, 'spring']] },
    si: { name: '浑天运转', key: 'S+I', n: 120, cat: 3, cost: 300, frz: [2, 38], inv: [1, 48], hits: [h([39, 43], [-160, -10, 440, 250], 36, 50, [0, 1.8], 8, 'C', { bind: true, gd: 20 })], spawn: [[40, 'dome', 0, 66]], fx: [[39, 'burst', 0, 56]], se: [[39, 'gong'], [60, 'gear'], [76, 'gear'], [98, 'quake']] },
    aj: { name: '空中旋环', key: '空中 J', n: 25, cat: 0, air: true, hits: [h([6, 12], [-26, -10, 92, 86], 36, 24, [2, 3.2], 6, 'S', { fly: true })], cancel: 10, se: [[5, 'swing']] },
    au: { name: '落珠', key: '空中 U', n: 34, cat: 2, air: true, spawn: [[10, 'pearlA', 20, 28], [14, 'pearlB', 22, 30], [18, 'pearlC', 24, 32]], cancel: 20, grav: .3, se: [[10, 'clang'], [18, 'clang']] },
    ai: { name: '压地', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-42, -28, 90, 108], 56, 44, [1.4, -9], 6, 'S', { fly: true })], mot: [[1, 13, 0, .5], [14, 58, 2.6, -10.6]], landLag: 27, crash: 'meteor', se: [[10, 'swingH'], [14, 'clang']] },
  },
};
