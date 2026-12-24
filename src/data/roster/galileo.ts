import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const galileo: FighterDef = {
  id: 'galileo', name: '伽利略', title: '举起望远镜的人', years: '1564–1642', camp: 'gewu', field: '天文学 · 运动学', note: '先用星光和钟摆留下星标，星标越多，打得越重。', color: '#9a62d8', color2: '#f0dcff',
  pow: 0.94, speed: 4.2, jump: 8.8, weight: .98, marks: [4, 560, .06], trans: { name: '木星之眼', text: '普攻也会留下星标，星标不会消失', kind: 'mark', cd: 0 },
  ai: {
    pace: [1.14, 1.49, 1.38, 1.15], lean: { U: [0.71, 0.4, 0.7, 1.92], SU: [0.99, 0.89, 0.48, 1.5], FL: [1.66, 1.42, 0.89, 2.37], SJ: [1.19, 1.03, 0.41, 1.53], WU: [1.23, 0.43, 0.44, 1.08], J: [1.12, 0.96, 0.64, 0.62] }, vs: { davinci: { J: [1, 1, 2.21, 1.81] }, mozi: { U: [1, 1, 1, 0.34], FL: [1, 1, 1.83, 1] }, lovelace: { WJ: [1.35, 1, 1, 1] }, zhangheng: { FL: [1, 1, 1.67, 1], FK: [1, 1, 0.33, 1], J: [1, 1, 2.37, 1], WJ: [1.93, 1, 1, 1] }, newton: { J: [1, 1, 1, 2.72], SU: [1, 1, 1, 0.57] }, archimedes: { WJ: [2.72, 1, 1, 1] } },
    near: [[44, 'J'], [14, 'SJ'], [14, 'WJ'], [8, 'SU'], [6, 'WU'], [5, 'RL'], [5, 'RK'], [6, 'K']], mid: [[24, 'U'], [18, 'SU'], [16, 'FL'], [12, 'FK'], [14, 'WU'], [10, 'WJ'], [8, 'F10']], far: [[34, 'U'], [18, 'WU'], [10, 'SU'], [24, 'F8 FL'], [16, 'F16']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[6, 'WJ'], [4, 'J']], j4: [[1, 'U'], [1, 'FL']], sj: [[1, 'SU'], [1, 'FL']], wj: [[4, 'FK'], [2, 'U'], [1, 'FL']], u: [[4, 'FL'], [6, '']], su: [[1, 'FL']], au: [[1, 'FK']] },
    sup: { j3: 'I', j4: 'I', sj: 'I', wj: 'WI', u: 'I', su: 'I', aj: 'I' },
  },
  intro: '别只听我说，自己看一眼。', win: '看见了，就是看见了。', fact: '伽利略用自己做的望远镜发现，木星身边有四颗卫星在绕着它转。',
  tips: ['U、S+U 会在对手身上留下星标，最多四颗，星标越多伤害越高', 'S+J 贴地滑铲，再按 J 挑空', 'S+I 四星连珠会用掉星标，每颗都让最后一击更重'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [6, 24, 72, 50], 27, 17, [2.4, 0], 5, 'S')], cancel: 7, chain: 'j2', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
    j2: { name: '普攻二段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [4, 16, 70, 74], 27, 18, [2.4, 0], 5, 'S')], cancel: 7, chain: 'j3', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 28, cat: 0, hits: [h([7, 9], [-20, 20, 96, 60], 14.7, 17, [1.4, 0], 4, 'S'), h([13, 15], [4, 20, 80, 60], 16.7, 20, [2.8, 0], 5, 'S')], cancel: 14, chain: 'j4', mot: [[6, 14, 2.8]], se: [[6, 'swing'], [12, 'swing']] },
    j4: { name: '普攻四段', key: 'J', n: 36, cat: 0, hits: [h([10, 14], [8, 12, 86, 80], 46, 34, [6.2, 4.2], 9, 'H', { fly: true })], cancel: 14, mot: [[9, 13, 5]], se: [[9, 'swingH']] },
    u: { name: '星光', key: 'U', n: 36, cat: 2, spawn: [[12, 'glint', 46, 56]], cancel: 20, fx: [[10, 'lens', 40, 56]], se: [[5, 'charge'], [12, 'prism']] },
    wu: { name: '双球落体', key: 'W+U', n: 46, cat: 2, spawn: [[14, 'ballA', 4, 96], [14, 'ballB', 30, 96]], cancel: 27, se: [[7, 'swing'], [14, 'spring']] },
    su: { name: '钟摆', key: 'S+U', n: 40, cat: 2, spawn: [[13, 'bob', 86, 112]], cancel: 23, se: [[7, 'gear'], [13, 'wood']] },
    i: { name: '星空信使', key: 'I', n: 72, cat: 3, cost: 100, frz: [2, 14], inv: [1, 16], hits: [h([15, 19], [-30, 6, 104, 110], 45, 44, [1, 5.6], 7, 'C', { fly: true, float: 24 })], spawn: [-36, -12, 12, 36].map((x, i) => [17 + i * 3, i === 3 ? 'moonB' : 'moon', x, 112 - Math.abs(x) * .3] as [number, string, number, number]), fx: [[15, 'ring', 0, 60]], se: [[15, 'prism'], [26, 'charge']] },
    wi: { name: '金星盈亏', key: 'W+I', n: 60, cat: 3, cost: 100, frz: [2, 11], inv: [1, 18], hits: [h([12, 16], [-24, 0, 100, 120], 72, 50, [.6, 9.2], 8, 'H', { fly: true, float: 12 }), h([20, 34], [-30, 40, 130, 150], 46, 44, [.6, 4.4], 4, 'C', { fly: true, every: 5, gd: 6 })], fx: [[12, 'venus', 32, 92, 26]], se: [[12, 'swingH'], [20, 'prism']] },
    si: { name: '四星连珠', key: 'S+I', n: 118, cat: 3, cost: 300, frz: [2, 38], inv: [1, 48], hits: [h([39, 43], [-160, -10, 440, 250], 36, 52, [0, 1.8], 8, 'C', { bind: true, gd: 20 })], spawn: [[40, 'jove', 0, 70]], fx: [[39, 'burst', 0, 56]], se: [[39, 'well'], [58, 'charge'], [94, 'blast']] },
    aj: { name: '空中横扫', key: '空中 J', n: 24, cat: 0, air: true, hits: [h([6, 11], [-4, -6, 74, 84], 34, 24, [2.2, 3.2], 6, 'S', { fly: true })], cancel: 9, se: [[5, 'swing']] },
    au: { name: '俯瞰', key: '空中 U', n: 34, cat: 2, air: true, spawn: [[12, 'glintD', 28, 34]], cancel: 18, grav: .3, fx: [[10, 'lens', 26, 36, -40]], se: [[12, 'prism']] },
    ai: { name: '流星坠', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-36, -24, 84, 100], 58, 44, [1.6, -9], 6, 'C', { fly: true })], mot: [[1, 13, 0, .4], [14, 58, 4.4, -10.6]], landLag: 26, crash: 'meteor', se: [[10, 'swingH']] },
  },
};
