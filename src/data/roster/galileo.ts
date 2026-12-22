import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const galileo: FighterDef = {
  id: 'galileo', name: '伽利略', title: '举起望远镜的人', years: '1564–1642', camp: 'gewu', field: '天文学 · 运动学', note: '先用星光和钟摆留下星标，星标越多，打得越重。', color: '#9a62d8', color2: '#f0dcff',
  speed: 4.2, jump: 8.8, weight: .98, marks: [4, 560, .06], trans: { name: '木星之眼', text: '普攻也会留下星标，星标不会消失', kind: 'mark', cd: 0 },
  ai: {
    pace: [0.97, 1.07, 1.21, 0.56], lean: { U: [0.55, 2.25, 1.03, 2.16], SU: [0.38, 1.78, 1.15, 1.85], 'FL FJ': [0.31, 1.29, 3.12, 1.4], SJ: [1.19, 0.87, 0.51, 0.45], WU: [0.94, 0.87, 2.64, 0.72], 'F8 FL': [0.89, 1.08, 1.15, 0.64], RL: [0.9, 1.21, 0.91, 1.76] },
    near: [[58, 'J'], [14, 'SJ'], [8, 'WJ'], [8, 'SU'], [6, 'RL'], [6, 'RK']], mid: [[28, 'U'], [22, 'SU'], [16, 'FL FJ'], [10, 'FK F9 FJ'], [12, 'WU'], [12, 'F10']], far: [[42, 'U'], [16, 'WU'], [24, 'F8 FL'], [18, 'F16']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[6, 'WJ'], [4, 'J']], j4: [[1, 'U'], [1, 'FL']], sj: [[1, 'SU'], [1, 'FL']], wj: [[1, 'FK FJ']], u: [[4, 'FL'], [6, '']], su: [[1, 'FL J']], aj: [[6, 'U'], [4, 'FK']], au: [[1, 'FK']] },
    sup: { j3: 'I', j4: 'I', sj: 'I', wj: 'WI', u: 'I', su: 'I', aj: 'I' },
  },
  intro: '别只听我说，自己看一眼。', win: '看见了，就是看见了。', fact: '伽利略用自己做的望远镜发现，木星身边有四颗卫星在绕着它转。',
  tips: ['U、S+U 会在对手身上留下星标，最多四颗，星标越多伤害越高', 'S+I 四星连珠会用掉星标，每颗都让最后一击更重', '被对手打中会丢掉星标，所以要先拉开距离再打'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [6, 24, 72, 50], 28, 17, [2.4, 0], 5, 'S')], cancel: 7, chain: 'j2', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
    j2: { name: '普攻二段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [4, 16, 70, 74], 28, 18, [2.4, 0], 5, 'S')], cancel: 7, chain: 'j3', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 28, cat: 0, hits: [h([7, 9], [-20, 20, 96, 60], 15, 17, [1.4, 0], 4, 'S'), h([13, 15], [4, 20, 80, 60], 17, 20, [2.8, 0], 5, 'S')], cancel: 14, chain: 'j4', mot: [[6, 14, 2.8]], se: [[6, 'swing'], [12, 'swing']] },
    j4: { name: '普攻四段', key: 'J', n: 36, cat: 0, hits: [h([10, 14], [8, 12, 86, 80], 47, 34, [6.2, 4.2], 9, 'H', { fly: true })], cancel: 14, mot: [[9, 13, 5]], se: [[9, 'swingH']] },
    sj: { name: '斜面滑铲', key: 'S+J', n: 36, cat: 1, hits: [h([8, 17], [0, 0, 80, 38], 45, 26, [3.2, 3.8], 7, 'S', { fly: true, low: true })], cancel: 11, mot: [[7, 17, 6.2]], hurt: [46, 1], fx: [[8, 'slope', 8, 0]], se: [[7, 'roll'], [8, 'swing']] },
    wj: { name: '仰望', key: 'W+J', n: 38, cat: 1, hits: [h([7, 12], [0, 14, 62, 118], 43, 40, [1.4, 8.8], 8, 'H', { fly: true })], cancel: 11, jc: true, mot: [[7, 10, 2.4]], se: [[7, 'swingH']] },
    u: { name: '星光', key: 'U', n: 36, cat: 2, spawn: [[12, 'glint', 46, 56]], cancel: 20, fx: [[10, 'lens', 40, 56]], se: [[5, 'charge'], [12, 'prism']] },
    wu: { name: '双球落体', key: 'W+U', n: 46, cat: 2, spawn: [[14, 'ballA', 4, 96], [14, 'ballB', 30, 96]], cancel: 27, se: [[7, 'swing'], [14, 'spring']] },
    su: { name: '钟摆', key: 'S+U', n: 40, cat: 2, spawn: [[13, 'bob', 86, 112]], cancel: 23, se: [[7, 'gear'], [13, 'wood']] },
    i: { name: '星空信使', key: 'I', n: 72, cat: 3, cost: 100, frz: [2, 14], inv: [1, 16], hits: [h([15, 19], [-30, 6, 104, 110], 30, 44, [1, 5.6], 7, 'C', { fly: true, float: 24 })], spawn: [-36, -12, 12, 36].map((x, i) => [17 + i * 3, 'moon', x, 112 - Math.abs(x) * .3] as [number, string, number, number]), fx: [[15, 'ring', 0, 60]], se: [[15, 'prism'], [26, 'charge']] },
    wi: { name: '金星盈亏', key: 'W+I', n: 60, cat: 3, cost: 100, frz: [2, 11], inv: [1, 18], hits: [h([12, 16], [-24, 0, 100, 120], 44, 50, [.6, 9.2], 8, 'H', { fly: true, float: 12 }), h([20, 34], [-30, 40, 130, 150], 30, 44, [.6, 4.4], 4, 'C', { fly: true, every: 5, gd: 6 })], fx: [[12, 'venus', 32, 92, 26]], se: [[12, 'swingH'], [20, 'prism']] },
    si: { name: '四星连珠', key: 'S+I', n: 118, cat: 3, cost: 300, frz: [2, 38], inv: [1, 48], hits: [h([39, 43], [-160, -10, 440, 250], 26, 52, [0, 1.8], 8, 'C', { bind: true, gd: 20 })], spawn: [[40, 'jove', 0, 70]], fx: [[39, 'burst', 0, 56]], se: [[39, 'well'], [58, 'charge'], [94, 'blast']] },
    aj: { name: '空中横扫', key: '空中 J', n: 24, cat: 0, air: true, hits: [h([6, 11], [-4, -6, 74, 84], 34, 24, [2.2, 3.2], 6, 'S', { fly: true })], cancel: 9, se: [[5, 'swing']] },
    au: { name: '俯瞰', key: '空中 U', n: 34, cat: 2, air: true, spawn: [[12, 'glintD', 28, 34]], cancel: 18, grav: .3, fx: [[10, 'lens', 26, 36, -40]], se: [[12, 'prism']] },
    ai: { name: '流星坠', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-36, -24, 84, 100], 33, 40, [1.6, -4], 6, 'C', { fly: true, every: 7 })], mot: [[1, 13, 0, .4], [14, 58, 4.4, -10.6]], landLag: 26, se: [[10, 'swingH']] },
  },
};
