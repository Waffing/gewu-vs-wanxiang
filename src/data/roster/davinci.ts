import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const davinci: FighterDef = {
  id: 'davinci', name: '达芬奇', title: '画出翅膀的人', years: '1452–1519', camp: 'wanxiang', field: '工程 · 解剖 · 绘画', note: '人在天上才厉害：能跳三次，会滑翔，空中招最多。', color: '#e0567a', color2: '#ffe0d6',
  pow: 0.978, speed: 4.45, jump: 9, weight: .94, jumps: 3, glide: 1.25, airMax: 6, trans: { name: '鸟翼', text: '能连跳五次，空中招更重', kind: 'wing', cd: 0 },
  ai: {
    pace: [0.71, 1.07, 1.98, 0.87], lean: { FK: [0.49, 0.6, 0.54, 0.79], U: [1.09, 0.41, 0.7, 1.19], SU: [2.51, 1.14, 1.03, 2.51], FL: [0.54, 1.2, 1.51, 1.68], WJ: [0.86, 1.15, 2.51, 0.82], J: [0.4, 2.51, 1.67, 0.93] }, vs: { franklin: { FL: [1, 2.67, 2.19, 1], SU: [1, 1.95, 1, 1], WU: [2.26, 1, 1, 1], FK: [1, 1, 0.47, 1], WJ: [2.72, 1, 1, 1] }, zhangheng: { WJ: [2.72, 1, 1, 1], WU: [1.62, 1, 1, 1], FL: [1, 2.67, 1.73, 1.58], FK: [1, 0.55, 1, 0.38] }, mozi: { WJ: [1.67, 1, 1, 1] }, alhazen: { FL: [1, 1.71, 2.12, 1], WJ: [2.3, 1, 1, 1.92] }, mendeleev: { U: [1, 1, 2.72, 1], FL: [1, 1, 2.12, 1], FK: [1, 0.42, 1, 1], WJ: [1.63, 1.94, 1, 1] }, faraday: { FL: [1, 2.67, 1, 1], WU: [1, 1.92, 1, 1] }, archimedes: { FL: [1, 1, 1.92, 1] }, galileo: { FL: [1, 1.42, 2.17, 1], WJ: [1, 1, 1, 1.37] }, newton: { WU: [2.6, 1, 1, 1] } },
    near: [[38, 'J'], [16, 'WJ'], [13, 'SJ'], [10, 'K'], [10, 'WU'], [7, 'RK'], [6, 'RL']], mid: [[24, 'FK'], [18, 'U'], [14, 'SU'], [18, 'FL'], [10, 'FK F6 K'], [10, 'WU'], [8, 'F10']], far: [[24, 'SU'], [22, 'U'], [22, 'F8 FL'], [16, 'FK F18 U'], [16, 'F16']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[7, 'WJ'], [3, 'J']], j4: [[1, 'U'], [1, 'FL']], sj: [[1, 'WU'], [1, 'FL']], wj: [[4, 'FK'], [2, 'U'], [1, 'FL']], u: [[4, 'FL'], [6, '']], su: [[1, 'FL']], wu: [[1, 'FJ']], au: [[1, 'FK']] },
    sup: { j3: 'I', j4: 'I', sj: 'I', wj: 'WI', u: 'I', su: 'I', aj2: 'I', aj3: 'I' },
  },
  intro: '画了那么多翅膀，今天试试这一对。', win: '这一页，画完了。', fact: '达芬奇的手稿里画着扑翼机、降落伞和像螺丝一样的飞行器，那时离飞机出现还有四百年。',
  tips: ['空中可以连按三次 J，再接 U，最后按 K 继续追', 'S+J 画圆能弹回远攻，再按 J 变成方中圆', '下落时按住 K 展翅滑翔，空中 W+U 再飞高一次'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 20, cat: 0, hits: [h([5, 7], [6, 26, 66, 44], 24, 16, [2.2, 0], 4, 'S')], cancel: 7, chain: 'j2', mot: [[3, 6, 3.4]], se: [[3, 'swing']] },
    j2: { name: '普攻二段', key: 'J', n: 20, cat: 0, hits: [h([5, 8], [2, 16, 68, 70], 24, 17, [2.2, 0], 4, 'S')], cancel: 7, chain: 'j3', mot: [[3, 6, 3.4]], se: [[3, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 26, cat: 0, hits: [h([6, 8], [8, 30, 74, 36], 15, 16, [1.4, 0], 4, 'S'), h([11, 13], [8, 24, 78, 48], 18, 20, [2.6, 0], 5, 'S')], cancel: 12, chain: 'j4', mot: [[5, 12, 2.8]], se: [[5, 'thrust'], [10, 'thrust']] },
    j4: { name: '普攻四段', key: 'J', n: 36, cat: 0, hits: [h([10, 14], [-10, 10, 100, 86], 47, 34, [5.8, 4.6], 9, 'H', { fly: true })], cancel: 14, mot: [[8, 12, 4.8]], se: [[8, 'swingH'], [10, 'wing']] },
    u: { name: '空气螺旋', key: 'U', n: 38, cat: 2, spawn: [[12, 'screw', 40, 34]], cancel: 21, se: [[6, 'gear'], [12, 'spring']] },
    wu: { name: '扑翼起飞', key: 'W+U', n: 34, cat: 2, hits: [h([6, 15], [-30, -6, 76, 92], 24, 32, [1.4, 7.8], 5, 'S', { fly: true, every: 5 })], cancel: 14, mot: [[6, 8, 2.8, 9.8]], inv: [1, 8], toAir: true, fx: [[6, 'feather', 0, 40], [6, 'dustB', 0, 0]], se: [[5, 'wing']] },
    su: { name: '自走车', key: 'S+U', n: 38, cat: 2, spawn: [[14, 'cart', 48, 0]], cancel: 24, se: [[5, 'gear'], [14, 'roll']] },
    i: { name: '人体比例图', key: 'I', n: 74, cat: 3, cost: 100, frz: [2, 14], inv: [1, 18], hits: [h([16, 43], [-84, -4, 174, 128], 14, 32, [.4, 2.2], 4, 'S', { every: 5, bind: true, gd: 5 }), h([49, 54], [-96, -8, 204, 144], 129, 60, [5.8, 7.4], 14, 'B', { fly: true, hard: true, gd: 18 })], mot: [[15, 42, 1.4]], fx: [[14, 'vitru', 8, 56, 38], [49, 'burst', 8, 52]], se: [[15, 'swing'], [22, 'thrust'], [30, 'thrust'], [38, 'thrust'], [49, 'blast']] },
    wi: { name: '螺旋升空', key: 'W+I', n: 58, cat: 3, cost: 100, frz: [2, 11], inv: [1, 20], hits: [h([12, 38], [-44, 0, 102, 130], 16, 40, [.5, 6.2], 4, 'S', { fly: true, every: 5, gd: 6 }), h([40, 46], [-50, 10, 116, 130], 99, 50, [3.4, 6.4], 11, 'B', { fly: true, gd: 14 })], mot: [[12, 14, 1.4, 7], [14, 38, 1.2, 3.4]], toAir: true, grav: .6, fx: [[11, 'helix', 0, 0, 34], [12, 'dustB', 0, 0]], se: [[11, 'gear'], [18, 'wing'], [28, 'wing'], [40, 'blast']] },
    si: { name: '飞行手稿', key: 'S+I', n: 122, cat: 3, cost: 300, frz: [2, 38], inv: [1, 52], hits: [h([39, 43], [-170, -10, 450, 240], 35, 50, [0, 2], 8, 'S', { bind: true, gd: 20 })], spawn: [[42, 'orniA', -210, 58], [60, 'orniB', 380, 62], [80, 'orniC', -230, 60]], fx: [[39, 'burst', 0, 56]], se: [[39, 'wing'], [46, 'wing'], [62, 'wing'], [82, 'wing'], [92, 'blast']] },
    aj: { name: '空中一段', key: '空中 J', n: 20, cat: 0, air: true, hits: [h([5, 9], [-14, -10, 82, 80], 25, 24, [1.6, 3.4], 5, 'S', { fly: true })], cancel: 7, chain: 'aj2', grav: .75, se: [[4, 'swing']] },
    aj2: { name: '空中二段', key: '空中 J', n: 20, cat: 0, air: true, hidden: true, hits: [h([5, 9], [-14, -14, 84, 88], 25, 26, [1.6, 3.8], 5, 'S', { fly: true })], cancel: 7, chain: 'aj3', mot: [[1, 4, 2.6, 2.6]], grav: .75, se: [[4, 'swing']] },
    aj3: { name: '空中三段', key: '空中 J', n: 28, cat: 0, air: true, hidden: true, hits: [h([7, 12], [-14, -20, 88, 100], 39, 32, [3.6, 4.6], 8, 'H', { fly: true })], cancel: 12, mot: [[1, 5, 2.4, 3]], grav: .8, se: [[6, 'swingH'], [6, 'wing']] },
    asj: { name: '斜俯冲', key: '空中 S+J', n: 44, cat: 1, air: true, hits: [h([8, 40], [-6, -10, 62, 62], 51, 28, [3, 4.6], 7, 'S', { fly: true })], cancel: 9, jc: true, mot: [[1, 7, 0, .6], [7, 40, 7.4, -8.4]], landLag: 14, se: [[7, 'wing']] },
    au: { name: '羽镖', key: '空中 U', n: 30, cat: 2, air: true, spawn: [[9, 'quillA', 26, 40], [12, 'quillB', 26, 38], [15, 'quillC', 26, 36]], cancel: 17, grav: .3, se: [[9, 'thrust'], [12, 'thrust'], [15, 'thrust']] },
    asu: { name: '降落伞', key: '空中 S+U', n: 32, cat: 2, air: true, spawn: [[10, 'chute', 14, 20]], cancel: 18, mot: [[8, 12, -1.6, 2.6]], grav: .5, se: [[9, 'wing']] },
    awu: { name: '再振翅', key: '空中 W+U', n: 30, cat: 2, air: true, hits: [h([5, 11], [-32, -14, 80, 84], 31, 30, [1.2, 6.6], 5, 'S', { fly: true, every: 6 })], cancel: 12, mot: [[5, 7, 2.6, 8.2]], fx: [[5, 'feather', 0, 34]], se: [[4, 'wing']] },
    ai: { name: '鹰落', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-40, -26, 92, 100], 55, 44, [1.8, -9], 6, 'S', { fly: true })], mot: [[1, 13, 0, .5], [14, 58, 5, -10.4]], landLag: 25, crash: 'meteor', se: [[10, 'wing'], [14, 'fall']] },
  },
};
