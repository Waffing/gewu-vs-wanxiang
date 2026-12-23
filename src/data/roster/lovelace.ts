import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const lovelace: FighterDef = {
  id: 'lovelace', name: '洛芙莱斯', title: '给机器写步骤的人', years: '1815–1852', camp: 'wanxiang', field: '数学 · 计算', note: '先把招式打在孔卡上，再让机器替你打一遍。', color: '#8cc444', color2: '#fff2c8',
  pow: 1.033, speed: 4.3, jump: 9, weight: .96, trans: { name: '循环', text: '孔卡用过不清空，机器跑得更快', kind: 'loop', cd: 0 },
  ai: {
    pace: [0.78, 0.47, 1.02, 1.19], lean: { J: [0.88, 2.07, 1.46, 2.11], WJ: [1.72, 0.57, 1.23, 2.03], SU: [0.65, 0.68, 1.11, 0.69], U: [0.49, 0.71, 0.83, 2.07], FL: [0.94, 1.83, 1.34, 0.6], WU: [0.94, 1.9, 1.26, 1.69] }, vs: { faraday: { WU: [1, 0.33, 1, 1], FK: [1, 1.68, 1, 1] }, zhangheng: { WU: [1, 0.49, 1, 1] }, newton: { WU: [1, 0.33, 1, 1], WJ: [1, 1.17, 1, 1] }, franklin: { WJ: [1.42, 1, 1, 1] }, alhazen: { FL: [1, 1, 1.44, 1] } },
    near: [[36, 'J'], [16, 'WJ'], [16, 'SJ'], [12, 'WU'], [8, 'SU'], [8, 'K'], [8, 'RL']], mid: [[22, 'U'], [16, 'WU'], [20, 'SU'], [20, 'FL'], [12, 'FK'], [8, 'F10']], far: [[34, 'U'], [26, 'SU'], [16, 'F8 FL'], [12, 'F16'], [10, 'FK F18 U']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[5, 'WJ'], [4, 'J']], j4: [[3, 'SU'], [2, 'U'], [2, 'FL']], sj: [[2, 'J'], [1, 'WU']], wj: [[3, 'FK'], [2, 'SU'], [1, 'U']], u: [[4, 'FL'], [3, 'U'], [2, 'SU']], su: [[1, 'FL']], wu: [[2, 'U'], [1, 'SU']], au: [[1, 'FL']] },
    sup: { j3: 'I', j4: 'I', sj: 'I', wj: 'WI', u: 'I', su: 'I', aj: 'I' }, save: 3,
  },
  intro: '每一步，我都先想好了。', win: '机器只会照做。想出步骤的，是人。', fact: '洛芙莱斯为分析机写过一套计算步骤，常被看作第一个计算机程序，而那台机器当时还没有造出来。',
  tips: ['U、W+U、W+J、S+J 和第四下 J 都会在孔卡上打孔', '打满四个孔再按 S+U，机器会照顺序替你出招', '机器运行时你能自由行动，趁机冲上去夹击'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 20, cat: 0, hits: [h([5, 8], [8, 36, 82, 30], 26, 16, [2.3, 0], 4, 'S')], cancel: 7, chain: 'j2', mot: [[3, 6, 3.6]], se: [[3, 'thrust']] },
    j2: { name: '普攻二段', key: 'J', n: 20, cat: 0, hits: [h([5, 8], [8, 38, 86, 36], 26, 17, [2.3, 0], 4, 'S')], cancel: 7, chain: 'j3', mot: [[3, 6, 3.6]], se: [[3, 'thrust']] },
    j3: { name: '普攻三段', key: 'J', n: 27, cat: 0, hits: [h([7, 10], [2, 14, 80, 70], 15, 18, [1.4, 0], 4, 'S'), h([14, 17], [8, 28, 92, 40], 18, 22, [2.6, 0], 5, 'S')], cancel: 15, chain: 'j4', mot: [[6, 9, 2.6], [13, 16, 4]], se: [[6, 'swing'], [13, 'thrust']] },
    j4: { name: '普攻四段', key: 'J', n: 36, cat: 0, punch: 4, hits: [h([12, 16], [0, 0, 96, 104], 45, 34, [6, 4.4], 9, 'H', { fly: true })], cancel: 16, mot: [[9, 13, 4.6]], se: [[9, 'swingH'], [12, 'clang']] },
    u: { name: '打孔卡', key: 'U', n: 34, cat: 2, punch: 1, spawn: [[11, 'card', 36, 54]], cancel: 18, se: [[4, 'gear'], [11, 'thrust']] },
    wu: { name: '进位柱', key: 'W+U', n: 42, cat: 2, punch: 2, spawn: [[13, 'colA', 78, 0]], hits: [h([12, 17], [0, 0, 60, 60], 14, 24, [1.6, 5], 5, 'H', { fly: true })], cancel: 22, big: [[13, 'dirt', 76, 0, 60]], se: [[8, 'gear'], [13, 'quake']] },
    su: { name: '启动', key: 'S+U', n: 38, cat: 2, spawn: [[13, 'engine', 40, 0]], hits: [h([12, 17], [0, 10, 66, 84], 16, 26, [3.6, 2.6], 5, 'H', { fly: true })], cancel: 20, big: [[13, 'gearS', 40, 40, 110]], se: [[4, 'gear'], [13, 'clang']] },
    i: { name: '循环体', key: 'I', n: 74, cat: 3, cost: 100, frz: [2, 13], inv: [1, 18], hits: [h([17, 45], [0, 8, 116, 84], 12.5, 28, [1, 0], 4, 'S', { every: 4, bind: true, gd: 5 }), h([51, 55], [-4, -4, 132, 112], 74, 56, [8.4, 6.6], 14, 'B', { fly: true, hard: true, gd: 18 })], mot: [[13, 45, 1.6], [48, 53, 5]], big: [[14, 'loop', 0, 52, 120], [51, 'gear', 70, 50, 90]], se: [[4, 'gear'], [17, 'thrust'], [24, 'thrust'], [31, 'thrust'], [38, 'thrust'], [51, 'blast']] },
    wi: { name: '差分塔', key: 'W+I', n: 60, cat: 3, cost: 100, frz: [2, 11], inv: [1, 20], hits: [h([13, 36], [-64, -4, 134, 210], 15, 38, [.4, 6.2], 4, 'H', { fly: true, every: 5, gd: 6 }), h([40, 45], [-78, 0, 162, 220], 56, 50, [3.8, 7.4], 12, 'B', { fly: true, gd: 14 })], fx: [[12, 'tower', 0, 0, 40]], big: [[13, 'gear', 0, 60, 90], [13, 'dirt', 0, 0, 100], [40, 'gear', 0, 110, 130]], se: [[12, 'gear'], [20, 'clang'], [30, 'clang'], [40, 'blast']] },
    si: { name: '第一程序', key: 'S+I', n: 120, cat: 3, cost: 300, frz: [2, 38], inv: [1, 52], hits: [h([39, 43], [-170, -10, 450, 240], 30, 50, [0, 2], 8, 'H', { bind: true, gd: 20 })], spawn: [[44, 'progA', -230, 50], [62, 'progB', 400, 50], [80, 'progC', 0, 0]], se: [[16, 'gear'], [26, 'gear'], [39, 'clang'], [46, 'gear'], [64, 'gear'], [100, 'blast']] },
    aj: { name: '空中一段', key: '空中 J', n: 23, cat: 0, air: true, hits: [h([5, 10], [-8, -8, 92, 84], 33, 26, [2.2, 2.8], 6, 'S', { fly: true })], cancel: 8, se: [[4, 'thrust']] },
    au: { name: '下发指令', key: '空中 U', n: 32, cat: 2, air: true, punch: 1, spawn: [[11, 'cardD', 28, 32]], cancel: 17, grav: .3, se: [[5, 'gear'], [11, 'thrust']] },
    ai: { name: '冲压', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-40, -36, 92, 116], 32, 40, [1.6, -4], 6, 'H', { fly: true, every: 7 })], mot: [[1, 13, 0, .4], [14, 58, 3.8, -11]], landLag: 26, crash: 'crash2', big: [[13, 'fallTrail', 0, 60], [13, 'gearS', 0, 40, 120]], se: [[10, 'gear'], [14, 'fall']] },
  },
};
