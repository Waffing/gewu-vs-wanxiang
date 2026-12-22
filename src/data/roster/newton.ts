import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const newton: FighterDef = {
  id: 'newton', name: '牛顿', title: '光与引力的剑士', years: '1643–1727', camp: 'gewu', field: '力学 · 光学', note: '中距离全能，靠引力井把对手拉进连段。', color: '#4c86dc', color2: '#dfe9ff',
  speed: 4.1, jump: 8.7, weight: 1, trans: { name: '轨道', text: '两颗光球环绕，攻击命中时自动追击', kind: 'shot', shot: 'orb', cd: 12, dx: -18, dy: 70 },
ai: {
  pace: [0.77, 0.91, 1.04, 1.09], lean: { U: [0.91, 0.84, 0.86, 0.85], SU: [1.04, 1.14, 0.89, 1.05], 'FL FJ': [0.83, 0.78, 1.11, 0.89] },
  near: [[62, 'J'], [12, 'SJ'], [8, 'WJ'], [8, 'U'], [5, 'RK'], [5, 'K']], mid: [[24, 'FL FJ'], [12, 'FK F9 FJ'], [26, 'U'], [16, 'SU'], [6, 'SJ'], [3, 'WI'], [13, 'F10']], far: [[28, 'SU'], [14, 'WI'], [36, 'F8 FL'], [22, 'F16']],
  route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[6, 'WJ'], [4, 'J']], j4: [[1, 'U'], [1, 'FL']], sj: [[1, 'U'], [1, 'FL']], wj: [[1, 'FK FJ']], u: [[4, 'FL'], [6, '']], su: [[1, 'FL J']], aj: [[6, 'U'], [4, 'FK']], au: [[1, 'FK']] },
  sup: { j4: 'I', sj: 'I', wj: 'WI', u: 'I', su: 'I', wu: 'I', aj: 'I' },
},
  intro: '让我看看，你会往哪边落下。', win: '结论成立。', fact: '牛顿让阳光穿过三棱镜，发现白光其实由多种颜色的光混合而成。',
  tips: ['J J J 后接 W+J 挑空，再按 K 跟上去追打', 'S+U 引力井拉近对手，正好接 J 连段', 'S+L 瞬步绕到对手身后，W+L 瞬步到对手头顶'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [6, 22, 66, 58], 27, 17, [2.4, 0], 5, 'C')], cancel: 7, chain: 'j2', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
    j2: { name: '普攻二段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [4, 14, 66, 82], 27, 18, [2.4, 0], 5, 'C')], cancel: 7, chain: 'j3', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 28, cat: 0, hits: [h([6, 8], [14, 40, 78, 24], 14, 16, [1.6, 0], 4, 'C'), h([12, 14], [14, 40, 84, 26], 16, 19, [3, 0], 5, 'C')], cancel: 13, chain: 'j4', mot: [[5, 8, 5], [11, 14, 4]], fx: [[6, 'lance', 36, 55], [12, 'lance', 38, 58]], se: [[5, 'thrust'], [11, 'thrust']] },
    j4: { name: '普攻四段', key: 'J', n: 36, cat: 0, hits: [h([9, 13], [6, 8, 84, 92], 48, 34, [6.2, 4.2], 9, 'H', { fly: true })], cancel: 13, mot: [[8, 12, 5]], se: [[8, 'swingH']] },
    sj: { name: '惯性滑步刺', key: 'S+J', n: 34, cat: 1, hits: [h([8, 16], [0, 4, 92, 46], 41, 26, [3.4, 3.6], 7, 'C', { fly: true, low: true })], cancel: 10, mot: [[7, 16, 6.4]], hurt: [58, 1], fx: [[8, 'lance', 34, 37], [8, 'dust', -30, 0]], se: [[7, 'thrust']] },
    wj: { name: '上挑剑', key: 'W+J', n: 36, cat: 1, hits: [h([6, 11], [0, 10, 66, 118], 37, 40, [1.5, 8.8], 8, 'H', { fly: true })], cancel: 10, jc: true, mot: [[6, 9, 2.4]], se: [[6, 'swingH']] },
    u: { name: '分光', key: 'U', n: 40, cat: 2, hits: [h([12, 23], [34, 14, 138, 86], 15, 20, [2.2, 0], 4, 'C', { every: 4 })], cancel: 21, fx: [[9, 'prism', 74, 56], [12, 'rays', 78, 56]], se: [[6, 'charge'], [12, 'prism']] },
    wu: { name: '反作用', key: 'W+U', n: 34, cat: 2, hits: [h([5, 12], [-28, -8, 66, 70], 40, 34, [1.2, 8.2], 7, 'H', { fly: true })], cancel: 12, mot: [[6, 7, 1.8, 9.6]], inv: [1, 9], toAir: true, fx: [[6, 'ringF', 0, 4], [6, 'dustB', 0, 0]], se: [[6, 'blast']] },
    su: { name: '引力井', key: 'S+U', n: 42, cat: 2, spawn: [[15, 'well', 128, 52]], cancel: 24, se: [[6, 'charge'], [15, 'well']] },
    i: { name: '万有引力', key: 'I', n: 70, cat: 3, cost: 100, frz: [2, 10], inv: [1, 14], hits: [h([11, 16], [-4, 4, 104, 120], 41, 60, [.8, 9.4], 10, 'H', { fly: true, float: 26, gd: 16 }), h([36, 42], [-70, -10, 230, 230], 98, 60, [1.8, -13], 14, 'B', { fly: true, hard: true, gd: 26 })], mot: [[11, 14, 5], [36, 40, 2]], fx: [[39, 'ringF', 30, 0], [39, 'dustB', 46, 0], [40, 'crack', 40, 0]], se: [[11, 'swingH'], [34, 'fall'], [39, 'quake']] },
    wi: { name: '色散剑', key: 'W+I', n: 56, cat: 3, cost: 100, frz: [2, 14], inv: [1, 16], hits: [h([15, 19], [-24, 20, 84, 116], 22, 40, [.8, 7.6], 6, 'C', { fly: true, float: 20 })], spawn: [0, 1, 2, 3, 4, 5, 6].map((i) => [17 + i * 2, 'sword', (i - 3) * 20, 128 - Math.abs(i - 3) * 9] as [number, string, number, number]), fx: [[15, 'ring', 0, 110]], se: [[15, 'prism']] },
    si: { name: '第三定律', key: 'S+I', n: 116, cat: 3, cost: 300, frz: [2, 38], inv: [1, 48], hits: [h([39, 43], [-150, -10, 430, 260], 27, 52, [0, 1.6], 8, 'C', { bind: true, gd: 20, float: 44 })], spawn: [[39, 'orbit', 0, 60]], se: [[39, 'well'], [74, 'swingH']] },
    aj: { name: '空中斩', key: '空中 J', n: 24, cat: 0, air: true, hits: [h([6, 11], [0, -6, 66, 92], 33, 24, [2.2, 3.2], 6, 'C', { fly: true })], cancel: 9, se: [[5, 'swing']] },
    au: { name: '斜光', key: '空中 U', n: 32, cat: 2, air: true, hits: [h([11, 20], [18, -78, 104, 104], 16, 24, [2, 1.6], 4, 'C', { fly: true, every: 4 })], cancel: 17, grav: .15, fx: [[10, 'raysA', 46, 34, -40]], se: [[10, 'prism']] },
    ai: { name: '坠星', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-34, -24, 84, 100], 31, 40, [1.6, -4], 6, 'C', { fly: true, every: 7 })], mot: [[1, 13, 0, .4], [14, 58, 3.6, -11]], landLag: 26, se: [[10, 'swingH']] },
  },
};
