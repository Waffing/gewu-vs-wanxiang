import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const anning: FighterDef = {
  id: 'anning', name: '安宁', title: '海崖的化石猎人', years: '1799–1847', camp: 'wanxiang', field: '古生物学', note: '重击破防，出手慢但伤害高，能唤醒远古巨兽。', color: '#3f9c74', color2: '#ffd9a0',
  pow: 0.959, speed: 4, jump: 8.5, weight: 1.06, trans: { name: '化石铠', text: '出招时能硬扛一次攻击，伤害减半', kind: 'armor', cd: 46 },
ai: {
  heavy: true, pace: [1.46, 0.41, 1.21, 1.98], lean: { SU: [0.52, 2.51, 0.42, 0.56], SJ: [1.02, 1.47, 1.98, 2.16], U: [0.68, 0.64, 0.64, 0.64], FL: [1.26, 0.4, 0.94, 1.15], WJ: [1.59, 1.89, 1.2, 1.49], J: [1.79, 1.24, 0.47, 1.08] }, vs: { lovelace: { WJ: [1, 1, 1, 2.15], FK: [1, 1, 1, 2.72], WU: [1, 2.72, 1, 1], U: [2.11, 1, 1, 1] }, davinci: { SU: [1, 1, 1, 0.45], FK: [1, 1, 1, 2.72], WU: [1, 1, 2.72, 1] }, mozi: { FL: [1, 1, 2.23, 1] }, alhazen: { WU: [1, 1, 2.36, 2.17], FL: [1, 1, 1, 2.72], WJ: [1.74, 1, 1, 1], U: [1, 1.97, 1, 1] }, galileo: { SU: [1, 0.65, 1, 1] }, mendeleev: { SU: [1, 0.62, 1, 1] } },
  near: [[24, 'SJ'], [26, 'J'], [16, 'WJ'], [12, 'WU'], [10, 'RL'], [8, 'RK'], [5, 'K']], mid: [[26, 'SU'], [22, 'U'], [12, 'WJ'], [10, 'R12'], [14, 'FL'], [9, 'FK'], [7, 'F10']], far: [[16, 'SU'], [24, 'U'], [12, 'WI'], [32, 'F8 FL'], [16, 'F16']],
  route: { j1: [[1, 'J']], j2: [[50, 'WJ'], [22, 'SU'], [14, 'SJ'], [14, 'J']], j3: [[1, 'U']], sj: [[1, 'U'], [1, 'FL']], wj: [[4, 'FK'], [2, 'U'], [1, 'FL']], u: [[4, 'FL'], [6, '']], su: [[1, 'FL WJ']], au: [[1, 'FK']] },
  sup: { j2: 'I', j3: 'WI', sj: 'WI', wj: 'WI', u: 'I', su: 'WI', wu: 'I', aj: 'I' },
},
  intro: '小心脚下，这里埋着大家伙。', win: '挖到宝了！', fact: '安宁十来岁时就和哥哥一起挖出了一具完整的鱼龙骨架，后来又发现了蛇颈龙。',
  tips: ['S+J 震地能直接打破防御，命中后按 J 再掀一层岩', 'W+J 会带出三块飞石，命中后按 J 追上去砸下来', 'U 再按 U 滚出一块巨菊石，跟着它一起冲上去'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 28, cat: 0, hits: [h([7, 12], [4, 10, 80, 78], 33, 22, [2.6, 0], 7, 'S')], cancel: 11, chain: 'j2', mot: [[7, 11, 3.2]], se: [[7, 'swingH']] },
    j2: { name: '普攻二段', key: 'J', n: 30, cat: 0, hits: [h([7, 12], [4, 8, 80, 92], 35, 23, [2.6, 0], 7, 'S')], cancel: 11, chain: 'j3', mot: [[7, 11, 3.4]], se: [[7, 'swingH']] },
    j3: { name: '普攻三段', key: 'J', n: 42, cat: 0, hits: [h([13, 18], [-20, 16, 118, 60], 58, 36, [7, 4.4], 12, 'B', { fly: true })], cancel: 18, mot: [[11, 17, 4.6]], se: [[11, 'swingH']] },
    u: { name: '菊石', key: 'U', n: 44, cat: 2, spawn: [[14, 'ammo', 46, 22]], hits: [h([12, 16], [6, 0, 62, 66], 25, 20, [2.6, 0], 6, 'S')], cancel: 20, se: [[11, 'swingH'], [14, 'roll']] },
    wu: { name: '翼龙', key: 'W+U', n: 44, cat: 2, hits: [h([8, 28], [-26, 20, 74, 96], 19.8, 30, [1.6, 7.4], 4, 'S', { fly: true, every: 6 })], cancel: 28, mot: [[8, 9, 3.2, 9.2], [10, 26, 3.0]], inv: [1, 8], toAir: true, grav: .8, fx: [[8, 'ptero', 0, 104, 26], [8, 'dustB', 0, 0]], se: [[8, 'wing']] },
    su: { name: '岩层', key: 'S+U', n: 50, cat: 2, spawn: [[15, 'pillar', 62, 0], [20, 'pillar', 108, 0], [25, 'pillar', 154, 0]], cancel: 30, fx: [[15, 'dustB', 24, 0]], se: [[15, 'quake']] },
    i: { name: '鱼龙冲浪', key: 'I', n: 74, cat: 3, cost: 100, frz: [2, 18], inv: [1, 24], spawn: [[20, 'ichthyo', -150, 52]], hits: [h([19, 23], [-20, 0, 96, 100], 29, 34, [3, 2], 6, 'S', { bind: true })], se: [[20, 'wave']] },
    wi: { name: '断崖', key: 'W+I', n: 66, cat: 3, cost: 100, frz: [2, 9], inv: [1, 16], hits: [h([10, 16], [-20, 0, 96, 126], 69, 60, [1.8, 9.6], 9, 'H', { fly: true, float: 20 }), h([33, 43], [-30, -20, 140, 170], 191, 60, [3, -13], 14, 'B', { fly: true, hard: true, gd: 30 })], mot: [[10, 11, 2.2, 8.4], [12, 28, 2.2], [32, 44, 2.4, -14]], grav: .8, slam: 60, se: [[10, 'swingH'], [31, 'swingH']] },
    si: { name: '远古海洋', key: 'S+I', n: 124, cat: 3, cost: 300, frz: [2, 41], inv: [1, 52], hits: [h([42, 46], [-190, -10, 480, 200], 36, 46, [0, 2], 8, 'B', { bind: true, gd: 20 })], spawn: [[44, 'seaA', -230, 54], [60, 'seaB', -290, 74], [82, 'seaC', -250, 46]], fx: [[42, 'crack', 40, 0], [42, 'ringF', 20, 0]], se: [[42, 'quake'], [44, 'wave'], [70, 'wave']] },
    aj: { name: '空中锤', key: '空中 J', n: 28, cat: 0, air: true, hits: [h([8, 14], [-4, -12, 76, 98], 35, 26, [2.4, 3], 8, 'S', { fly: true })], cancel: 12, se: [[7, 'swingH']] },
    au: { name: '箭石', key: '空中 U', n: 32, cat: 2, air: true, spawn: [[11, 'dartA', 22, 56], [13, 'dartB', 22, 52], [15, 'dartC', 22, 48]], cancel: 20, grav: .3, se: [[11, 'thrust']] },
    ai: { name: '旋锤坠击', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-44, -28, 92, 118], 64, 44, [1.4, -9], 6, 'S', { fly: true })], mot: [[1, 14, 0, .6], [15, 58, 2.6, -8.5]], landLag: 28, crash: 'meteor', se: [[10, 'swingH'], [20, 'swingH']] },
  },
};
