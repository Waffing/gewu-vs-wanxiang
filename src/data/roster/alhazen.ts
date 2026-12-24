import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const alhazen: FighterDef = {
  id: 'alhazen', name: '海什木', title: '在暗室里看见光的人', years: '约965–约1040', camp: 'gewu', field: '光学', note: '在场上放一个倒立的自己，两边一起出手。', color: '#a3b0cc', color2: '#fff4d2',
  pow: 1.018, speed: 4.4, jump: 9, weight: .98, trans: { name: '双影', text: '倒影自己会出现，也打不散', kind: 'twin', shot: 'image', cd: 36 },
  ai: {
    pace: [1, 0.64, 0.41, 1.98], lean: { J: [1.48, 0.4, 0.68, 1.22], WJ: [1.05, 0.9, 0.49, 0.65], SU: [0.78, 1.1, 0.95, 0.92], U: [1.75, 1.1, 0.63, 2.51], FL: [0.77, 1.07, 1.06, 2.26], FK: [1.38, 0.85, 1.16, 0.53] }, vs: { archimedes: { FL: [1, 1.95, 1, 1], J: [1, 1, 2.3, 1] }, faraday: { J: [1, 1, 2.72, 1], FL: [1, 1, 2.02, 1], SU: [1.96, 1.5, 1, 0.33], WU: [1, 1, 1, 0.41], U: [1, 0.29, 1, 1] }, lovelace: { SJ: [1.62, 1.8, 1, 1], J: [1, 1, 2.72, 2.7], FL: [1, 1, 1.54, 1], SU: [1, 1, 1, 0.33] }, franklin: { SJ: [1.98, 1, 1, 1] }, mendeleev: { SU: [1, 0.33, 1, 1], SJ: [1, 1.27, 1, 1] }, newton: { SU: [1, 1, 1, 0.39] }, galileo: { SJ: [1, 2.56, 1, 1] } },
    near: [[36, 'J'], [16, 'WJ'], [14, 'SJ'], [14, 'SU'], [8, 'K'], [8, 'RL']], mid: [[24, 'SU'], [22, 'U'], [20, 'FL'], [12, 'FK'], [8, 'WU'], [10, 'F10']], far: [[32, 'U'], [28, 'SU'], [16, 'F8 FL'], [12, 'F16'], [10, 'FK F18 U']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[5, 'WJ'], [4, 'J']], j4: [[2, 'U'], [2, 'FL']], sj: [[2, 'J'], [1, 'WU']], wj: [[3, 'FK'], [2, 'U'], [1, 'FL']], u: [[4, 'FL'], [3, 'U'], [2, '']], su: [[1, 'FL'], [1, 'U']], wu: [[1, 'U'], [1, 'FL']], au: [[1, 'FL']] },
    sup: { j3: 'I', j4: 'I', sj: 'I', wj: 'WI', u: 'I', suB: 'I', aj: 'I' }, wall: 'WU',
  },
  intro: '别只听我说。自己看，再想想为什么。', win: '光走直线，结论也该一样直。', fact: '海什木在暗室的墙上开一个小孔，看见外面的灯倒着映在墙上，由此说明光沿直线传播。',
  tips: ['S+U 放出倒影，你出招它也跟着出招', '倒影在场时再按 S+U，和它换位置，打对手身后', '倒影会被打散，W+U 的镜子能把远攻弹回去'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 23, cat: 0, hits: [h([5, 10], [0, 24, 76, 78], 27, 16, [2.2, 0], 4, 'S')], cancel: 8, chain: 'j2', mot: [[4, 7, 3.2]], echo: [9, 'imgJ'], se: [[4, 'swing']] },
    j2: { name: '普攻二段', key: 'J', n: 23, cat: 0, hits: [h([5, 10], [0, 4, 78, 92], 27, 17, [2.2, 0], 4, 'S')], cancel: 8, chain: 'j3', mot: [[4, 8, 3.2]], echo: [9, 'imgJ'], se: [[4, 'swing']] },
    j3: { name: '普攻三段', key: 'J', n: 29, cat: 0, hits: [h([8, 11], [-6, 18, 86, 64], 14.2, 18, [1.4, 0], 4, 'S'), h([14, 17], [4, 18, 86, 54], 16.1, 22, [2.6, 0], 5, 'S')], cancel: 14, chain: 'j4', mot: [[7, 16, 2.6]], echo: [12, 'imgJ'], se: [[6, 'swing'], [13, 'swing']] },
    j4: { name: '普攻四段', key: 'J', n: 38, cat: 0, hits: [h([12, 17], [-4, 0, 96, 112], 45, 34, [6, 4.6], 9, 'H', { fly: true })], cancel: 16, mot: [[10, 14, 4.6]], echo: [16, 'imgH'], se: [[10, 'swingH']] },
    u: { name: '直行的光', key: 'U', n: 36, cat: 2, spawn: [[12, 'ray', 40, 52]], cancel: 20, echo: [18, 'imgU'], big: [[12, 'flash', 34, 52, 80]], se: [[5, 'charge'], [12, 'prism']] },
    wu: { name: '平面镜', key: 'W+U', n: 46, cat: 2, refl: [6, 34], hits: [h([12, 20], [2, -4, 58, 150], 36, 34, [3.6, 7], 7, 'C', { fly: true })], cancel: 24, echo: [16, 'imgW'], fx: [[8, 'mirror', 40, 46, 30]], big: [[12, 'flash', 36, 100, 90]], se: [[8, 'prism'], [12, 'beam']] },
    su: { name: '倒影', key: 'S+U', n: 38, cat: 2, swap: ['image', 'suB'], hits: [h([12, 18], [0, 10, 70, 84], 28, 26, [3.4, 3], 5, 'C', { fly: true })], spawn: [[13, 'image', 128, 0]], cancel: 20, big: [[12, 'ringS', 30, 54, 110]], se: [[5, 'charge'], [13, 'well']] },
    i: { name: '小孔成像', key: 'I', n: 74, cat: 3, cost: 100, frz: [2, 14], inv: [1, 18], hits: [h([17, 43], [14, -8, 400, 128], 12.5, 30, [1.2, 1.4], 4, 'C', { every: 5, bind: true, gd: 5 }), h([48, 52], [14, -14, 420, 144], 123, 56, [8.4, 6.8], 14, 'B', { fly: true, hard: true, gd: 18 })], echo: [22, 'imgH'], fx: [[12, 'camera', 26, 46, 44]], big: [[6, 'implode', 40, 54, 80], [17, 'cone', 40, 54, 200], [48, 'cone', 40, 54, 240]], se: [[4, 'charge'], [16, 'beam'], [48, 'blast']] },
    wi: { name: '七重折光', key: 'W+I', n: 60, cat: 3, cost: 100, frz: [2, 11], inv: [1, 20], hits: [h([13, 35], [-78, -8, 166, 170], 17, 36, [.5, 5], 4, 'C', { fly: true, every: 5, gd: 6 }), h([40, 45], [-90, 0, 190, 180], 100, 50, [4, 7.6], 12, 'B', { fly: true, gd: 14 })], mot: [[13, 34, 1.2]], echo: [20, 'imgW'], big: [[13, 'cresU', 0, 60, 150], [18, 'prismRing', 0, 60, 150], [27, 'prismRing', 0, 64, 190], [40, 'spectrum', 0, 70, 90]], se: [[12, 'prism'], [22, 'swing'], [30, 'swing'], [40, 'blast']] },
    si: { name: '暗室万影', key: 'S+I', n: 120, cat: 3, cost: 300, frz: [2, 38], inv: [1, 52], hits: [h([39, 43], [-170, -10, 450, 240], 33, 50, [0, 2], 8, 'C', { bind: true, gd: 20 })], spawn: [[44, 'shadeA', -220, 52], [58, 'shadeB', 390, 52], [72, 'shadeA', -220, 52], [94, 'lumen', 0, 0]], se: [[22, 'charge'], [39, 'well'], [46, 'swing'], [60, 'swing'], [74, 'swing'], [98, 'blast']] },
    aj: { name: '空中一段', key: '空中 J', n: 24, cat: 0, air: true, hits: [h([6, 12], [-14, -8, 88, 100], 30, 26, [2.2, 2.8], 6, 'S', { fly: true })], cancel: 9, echo: [10, 'imgJ'], se: [[5, 'swing']] },
    au: { name: '斜射的光', key: '空中 U', n: 34, cat: 2, air: true, spawn: [[12, 'rayD', 32, 32]], cancel: 18, grav: .3, echo: [17, 'imgU'], big: [[12, 'flash', 28, 30, 70]], se: [[6, 'charge'], [12, 'prism']] },
    ai: { name: '光隙斩', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-34, -28, 100, 104], 52, 44, [2, -9], 6, 'C', { fly: true })], mot: [[1, 13, 0, .4], [14, 58, 6, -9.8]], landLag: 25, crash: 'meteor', echo: [20, 'imgH'], big: [[14, 'streak', 0, 40, 120]], se: [[10, 'charge'], [14, 'swingH']] },
  },
};
