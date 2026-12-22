import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const anning: FighterDef = {
  id: 'anning', name: '安宁', title: '海崖的化石猎人', years: '1799–1847', camp: 'wanxiang', field: '古生物学', note: '重击破防，出手慢但伤害高，能唤醒远古巨兽。', color: '#3f9c74', color2: '#ffd9a0',
  speed: 4, jump: 8.5, weight: 1.06, trans: { name: '化石铠', text: '出招时能硬扛一次攻击，伤害减半', kind: 'armor', cd: 46 },
ai: {
  heavy: true, pace: [1.29, 1.41, 1.17, 0.7], lean: { SU: [1.29, 1.19, 1.31, 1.07], SJ: [1.1, 0.92, 0.8, 0.9], U: [0.98, 0.87, 0.79, 0.86] },
  near: [[34, 'SJ'], [28, 'J'], [14, 'RL'], [12, 'WU'], [12, 'RK']], mid: [[42, 'SU'], [24, 'U'], [14, 'R12'], [12, 'FL FJ'], [8, 'F10']], far: [[14, 'SU'], [20, 'U'], [14, 'WI'], [34, 'F8 FL'], [18, 'F16']],
  route: { j1: [[1, 'J']], j2: [[50, 'WJ'], [22, 'SU'], [14, 'SJ'], [14, 'J']], j3: [[1, 'U']], sj: [[1, 'U'], [1, 'FL']], wj: [[1, 'FK FJ']], u: [[4, 'FL'], [6, '']], su: [[1, 'FL WJ']], aj: [[6, 'U'], [4, 'FK']], au: [[1, 'FK']] },
  sup: { j2: 'I', j3: 'WI', sj: 'WI', wj: 'WI', u: 'I', su: 'WI', wu: 'I', aj: 'I' },
},
  intro: '小心脚下，这里埋着大家伙。', win: '挖到宝了！', fact: '安宁十来岁时就和哥哥一起挖出了一具完整的鱼龙骨架，后来又发现了蛇颈龙。',
  tips: ['S+J 震地能直接打破防御', 'U 菊石滚出去后，跟着它一起冲上去', 'S+U 岩层挑空后按 K 跳起，接空中 J'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 28, cat: 0, hits: [h([7, 12], [4, 10, 80, 78], 37, 22, [2.6, 0], 7, 'S')], cancel: 11, chain: 'j2', mot: [[7, 11, 3.2]], se: [[7, 'swingH']] },
    j2: { name: '普攻二段', key: 'J', n: 30, cat: 0, hits: [h([7, 12], [4, 8, 80, 92], 39, 23, [2.6, 0], 7, 'S')], cancel: 11, chain: 'j3', mot: [[7, 11, 3.4]], se: [[7, 'swingH']] },
    j3: { name: '普攻三段', key: 'J', n: 42, cat: 0, hits: [h([13, 18], [-20, 16, 118, 60], 65, 36, [7, 4.4], 12, 'B', { fly: true })], cancel: 18, mot: [[11, 17, 4.6]], se: [[11, 'swingH']] },
    sj: { name: '震地', key: 'S+J', n: 48, cat: 1, hits: [h([15, 19], [6, -4, 92, 70], 57, 34, [2.6, 5.2], 12, 'B', { fly: true, brk: true, low: true })], cancel: 19, arm: [4, 15], mot: [[13, 16, 4]], fx: [[16, 'crack', 72, 0], [16, 'dustB', 72, 0]], se: [[12, 'swingH'], [16, 'quake']] },
    wj: { name: '挥锤上击', key: 'W+J', n: 40, cat: 1, hits: [h([9, 15], [-6, 8, 80, 122], 52, 42, [1.4, 9.1], 10, 'H', { fly: true })], cancel: 14, jc: true, mot: [[9, 13, 2.6]], se: [[9, 'swingH']] },
    u: { name: '菊石', key: 'U', n: 44, cat: 2, spawn: [[14, 'ammo', 46, 22]], hits: [h([12, 16], [6, 0, 62, 66], 25, 20, [2.6, 0], 6, 'S')], cancel: 20, se: [[11, 'swingH'], [14, 'roll']] },
    wu: { name: '翼龙', key: 'W+U', n: 44, cat: 2, hits: [h([8, 28], [-26, 20, 74, 96], 18, 30, [1.6, 7.4], 4, 'S', { fly: true, every: 6 })], cancel: 28, mot: [[8, 9, 3.2, 9.2], [10, 26, 3.0]], inv: [1, 8], toAir: true, grav: .8, fx: [[8, 'ptero', 0, 104, 26], [8, 'dustB', 0, 0]], se: [[8, 'wing']] },
    su: { name: '岩层', key: 'S+U', n: 50, cat: 2, spawn: [[15, 'pillar', 62, 0], [20, 'pillar', 108, 0], [25, 'pillar', 154, 0]], cancel: 30, fx: [[15, 'dustB', 24, 0]], se: [[15, 'quake']] },
    i: { name: '鱼龙冲浪', key: 'I', n: 74, cat: 3, cost: 100, frz: [2, 18], inv: [1, 24], spawn: [[20, 'ichthyo', -150, 52]], hits: [h([19, 23], [-20, 0, 96, 100], 24, 34, [3, 2], 6, 'S', { bind: true })], se: [[20, 'wave']] },
    wi: { name: '断崖', key: 'W+I', n: 66, cat: 3, cost: 100, frz: [2, 9], inv: [1, 16], hits: [h([10, 16], [-20, 0, 96, 126], 36, 60, [1.8, 9.6], 9, 'H', { fly: true, float: 20 }), h([33, 43], [-30, -20, 140, 170], 114, 60, [3, -13], 14, 'B', { fly: true, hard: true, gd: 30 })], mot: [[10, 11, 2.2, 8.4], [12, 28, 2.2], [32, 44, 2.4, -14]], grav: .8, slam: 60, se: [[10, 'swingH'], [31, 'swingH']] },
    si: { name: '远古海洋', key: 'S+I', n: 124, cat: 3, cost: 300, frz: [2, 41], inv: [1, 52], hits: [h([42, 46], [-190, -10, 480, 200], 29, 46, [0, 2], 8, 'B', { bind: true, gd: 20 })], spawn: [[44, 'seaA', -230, 54], [60, 'seaB', -290, 74], [82, 'seaC', -250, 46]], fx: [[42, 'crack', 40, 0], [42, 'ringF', 20, 0]], se: [[42, 'quake'], [44, 'wave'], [70, 'wave']] },
    aj: { name: '空中锤', key: '空中 J', n: 28, cat: 0, air: true, hits: [h([8, 14], [-4, -12, 76, 98], 42, 26, [2.4, 3], 8, 'S', { fly: true })], cancel: 12, se: [[7, 'swingH']] },
    au: { name: '箭石', key: '空中 U', n: 32, cat: 2, air: true, spawn: [[11, 'dartA', 22, 56], [13, 'dartB', 22, 52], [15, 'dartC', 22, 48]], cancel: 20, grav: .3, se: [[11, 'thrust']] },
    ai: { name: '旋锤坠击', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-44, -28, 92, 118], 31, 40, [1.4, -3], 6, 'S', { fly: true, every: 6 })], mot: [[1, 14, 0, .6], [15, 58, 2.6, -8.5]], landLag: 28, se: [[10, 'swingH'], [20, 'swingH']] },
  },
};
