import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const franklin: FighterDef = {
  id: 'franklin', name: '富兰克林', title: '把闪电请下来的人', years: '1706–1790', camp: 'gewu', field: '电学 · 发明', note: '放一只风筝上天，想让雷落在哪里，就落在哪里。', color: '#dc4a42', color2: '#cfe6ff',
  pow: 1.054, speed: 4.35, jump: 9, weight: 1, trans: { name: '晴空', text: '引雷以后风筝不落地，电也攒得更快', kind: 'sky', cd: 0 },
  ai: {
    pace: [1.02, 1.55, 0.8, 0.63], lean: { J: [1.91, 0.76, 0.71, 0.4], WJ: [1.02, 0.86, 1.26, 1.2], SU: [0.64, 0.64, 0.64, 0.64], U: [1.56, 2.02, 2.51, 1.17], FL: [2.18, 2.51, 2.49, 1.39], FK: [1.88, 1.15, 2.51, 2.15] }, vs: { zhangheng: { FL: [1, 1, 1, 1.97] }, anning: { FL: [1.43, 1.27, 1, 1], SU: [1, 0.54, 0.48, 1] }, galileo: { FL: [1, 1.27, 1, 1] }, mendeleev: { WJ: [1, 1, 1.56, 1], U: [1.17, 1, 1, 1] }, archimedes: { FL: [1, 1, 1.33, 1] } },
    near: [[36, 'J'], [16, 'WJ'], [14, 'SJ'], [10, 'WU'], [8, 'K'], [8, 'RL']], mid: [[22, 'SU'], [20, 'U'], [22, 'FL'], [12, 'FK'], [10, 'F10'], [8, 'WU']], far: [[34, 'SU'], [28, 'U'], [16, 'F8 FL'], [14, 'F16'], [8, 'FK F18 U']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[5, 'WJ'], [4, 'J']], j4: [[3, 'U'], [2, 'FL']], sj: [[1, 'WU'], [2, 'J']], wj: [[3, 'FK'], [2, 'U'], [1, 'FL']], u: [[5, 'FL'], [3, 'U'], [2, '']], su: [[1, 'FL'], [2, 'U']], wu: [[1, 'U'], [1, 'FL']], au: [[1, 'FL']] },
    sup: { j3: 'I', j4: 'I', sj: 'I', wj: 'I', wu: 'WI', u: 'I', suB: 'I', aj: 'I' }, trap: ['kite', 'SU', 62],
  },
  intro: '天上有云，正好。帮我拿一下线？', win: '收线吧，雨要来了。', fact: '富兰克林证明了闪电就是电，还发明了避雷针。雷雨天放风筝非常危险，千万不要模仿。',
  tips: ['S+U 放风筝，按住 A 或 D 让它飘过去，再按 S+U 引雷', '风筝在天上越久，引下来的雷越重', '自己被打飞时风筝会断线，先站稳再放'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [6, 34, 78, 34], 26, 16, [2.4, 0], 4, 'S')], cancel: 7, chain: 'j2', mot: [[4, 7, 3.2]], se: [[4, 'thrust']] },
    j2: { name: '普攻二段', key: 'J', n: 22, cat: 0, hits: [h([5, 9], [2, 6, 76, 92], 27, 17, [2.4, 0], 4, 'S')], cancel: 7, chain: 'j3', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 28, cat: 0, hits: [h([7, 10], [2, 14, 78, 84], 14.4, 18, [1.4, 0], 4, 'S'), h([14, 17], [8, 26, 88, 44], 16.3, 22, [2.8, 0], 6, 'E')], cancel: 14, chain: 'j4', mot: [[7, 10, 2.6], [13, 16, 4]], big: [[14, 'sparks', 78, 48, 70]], se: [[7, 'swing'], [13, 'thrust'], [14, 'zap']] },
    j4: { name: '普攻四段', key: 'J', n: 36, cat: 0, hits: [h([12, 16], [0, 0, 94, 108], 45, 34, [6.2, 4.4], 10, 'E', { fly: true })], cancel: 16, mot: [[9, 13, 4.6]], big: [[12, 'boltV', 64, 60, 60]], se: [[9, 'swingH'], [12, 'zap']] },
    u: { name: '莱顿瓶', key: 'U', n: 38, cat: 2, spawn: [[13, 'jar', 30, 58]], cancel: 21, se: [[9, 'swing'], [12, 'charge']] },
    wu: { name: '尖端放电', key: 'W+U', n: 46, cat: 2, hits: [h([13, 28], [-54, 40, 116, 140], 12, 34, [.9, 6.2], 4, 'E', { fly: true, every: 5 })], cancel: 24, inv: [4, 14], big: [[13, 'boltV', 10, 120, 70], [13, 'sparks', 8, 120, 110], [20, 'sparks', 8, 124, 90]], se: [[8, 'charge'], [13, 'thunder'], [20, 'zap']] },
    su: { name: '放风筝', key: 'S+U', n: 40, cat: 2, swap: ['kite', 'suB'], hits: [h([12, 16], [-8, 30, 60, 90], 26, 26, [3.2, 3.4], 5, 'S', { fly: true })], spawn: [[13, 'kite', 56, 92]], cancel: 20, se: [[8, 'swing'], [13, 'wing']] },
    i: { name: '电池组', key: 'I', n: 72, cat: 3, cost: 100, frz: [2, 14], inv: [1, 18], spawn: [[19, 'batA', 56, 0], [28, 'batB', 106, 0], [37, 'batC', 154, 0]], big: [[15, 'boltTrail', 0, 60], [19, 'crackB', 40, 0]], se: [[4, 'charge'], [19, 'thunder'], [28, 'thunder'], [37, 'blast']] },
    wi: { name: '玻璃琴', key: 'W+I', n: 60, cat: 3, cost: 100, frz: [2, 11], inv: [1, 20], hits: [h([13, 37], [-116, -16, 236, 176], 15, 34, [.4, 2.6], 4, 'C', { fly: true, every: 6, gd: 6 }), h([41, 46], [-128, -20, 260, 190], 112, 50, [5.4, 7.4], 12, 'B', { fly: true, gd: 16 })], fx: [[12, 'harp', 0, 46, 34]], big: [[13, 'ringS', 0, 60, 170], [21, 'ringS', 0, 60, 210], [29, 'ringS', 0, 60, 250], [41, 'prismRing', 0, 60, 230]], se: [[12, 'gong'], [20, 'prism'], [28, 'gong'], [41, 'blast']] },
    si: { name: '晴空引雷', key: 'S+I', n: 118, cat: 3, cost: 300, frz: [2, 38], inv: [1, 50], hits: [h([39, 43], [-170, -10, 450, 260], 33, 50, [0, 2], 8, 'E', { bind: true, gd: 20 })], spawn: [[42, 'storm', 0, 60]], big: [[39, 'boltV', 0, 150, 130]], se: [[20, 'wing'], [39, 'thunder'], [58, 'thunder'], [78, 'thunder'], [102, 'blast']] },
    aj: { name: '空中一段', key: '空中 J', n: 24, cat: 0, air: true, hits: [h([6, 11], [-12, -14, 90, 96], 30, 26, [2.4, 2.6], 6, 'S', { fly: true })], cancel: 9, se: [[5, 'swing']] },
    au: { name: '抛瓶', key: '空中 U', n: 34, cat: 2, air: true, spawn: [[12, 'jarD', 24, 34]], cancel: 18, grav: .3, se: [[9, 'swing'], [12, 'charge']] },
    ai: { name: '落地雷', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-40, -40, 90, 130], 52, 44, [1.6, -9], 6, 'E', { fly: true })], mot: [[1, 13, 0, .4], [14, 58, 3.6, -11.4]], landLag: 26, crash: 'skyS', big: [[13, 'boltV', 0, 120, 100], [13, 'fallTrail', 0, 60]], se: [[10, 'charge'], [14, 'thunder']] },
  },
};
