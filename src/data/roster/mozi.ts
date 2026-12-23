import type { FighterDef } from '../../sim/types.ts';
import { h } from '../kit.ts';
export const mozi: FighterDef = {
  id: 'mozi', name: '墨子', title: '守城的机关师', years: '约前468–约前376', camp: 'wanxiang', field: '力学 · 机关', note: '守得稳，木墙挡住飞来的招式，再用连弩和投石反击。', color: '#b4582c', color2: '#ffdca8',
  speed: 3.9, jump: 8.6, weight: 1.05, trans: { name: '机关兽', text: '木兽跟在身边，攻击命中时一起扑上去', kind: 'shot', shot: 'beast', cd: 34, dx: -64, dy: 2 },
  ai: {
    heavy: true, pace: [1.45, 1.4, 0.5, 0.88], lean: { U: [1.57, 1.04, 0.36, 0.19], SU: [0.21, 0.42, 0.42, 0.33], J: [0.66, 5.38, 0.56, 2.56], SJ: [0.24, 0.06, 0.73, 0.41], 'FL FJ': [1.63, 0.66, 4.85, 1.73], 'F8 FL': [0.75, 0.96, 0.89, 0.09], RL: [1.15, 2.2, 1.11, 10.24] },
    near: [[40, 'J'], [22, 'SJ'], [10, 'WJ'], [10, 'RL'], [10, 'RK'], [8, 'SU']], mid: [[34, 'U'], [16, 'SU'], [12, 'FSJ'], [14, 'R12'], [14, 'FL FJ'], [10, 'F10']], far: [[34, 'U'], [16, 'SU'], [18, 'WI'], [20, 'F8 FL'], [12, 'F16']],
    route: { j1: [[1, 'J']], j2: [[1, 'J']], j3: [[5, 'WJ'], [4, 'J'], [2, 'SJ']], j4: [[1, 'U'], [1, 'FL']], sj: [[1, 'U'], [1, 'FL']], wj: [[1, 'FK FJ']], u: [[4, 'FL'], [6, '']], su: [[1, 'U']], aj: [[6, 'U'], [4, 'FK']], au: [[1, 'FK']] },
    sup: { j3: 'I', j4: 'WI', sj: 'WI', wj: 'WI', u: 'WI', su: 'WI', aj: 'I' }, wall: 'SU',
  },
  intro: '城在，道理就在。', win: '守住了。', fact: '墨子和弟子们发现光沿直线传播，还记下了小孔能让影子倒过来，是世界上最早的小孔成像记录之一。',
  tips: ['S+U 立起木墙，能挡三次远攻，对手也走不过来', 'U 连弩命中后，按 L 冲上去接 J', 'S+J 匣盾撞能硬扛一次攻击'],
  moves: {
    j1: { name: '普攻一段', key: 'J', n: 26, cat: 0, hits: [h([7, 11], [4, 16, 74, 62], 42, 20, [2.4, 0], 6, 'S')], cancel: 10, chain: 'j2', mot: [[6, 10, 3.2]], se: [[6, 'swingH']] },
    j2: { name: '普攻二段', key: 'J', n: 26, cat: 0, hits: [h([7, 11], [4, 10, 74, 84], 42, 21, [2.4, 0], 6, 'S')], cancel: 10, chain: 'j3', mot: [[6, 10, 3.2]], se: [[6, 'swingH']] },
    j3: { name: '普攻三段', key: 'J', n: 30, cat: 0, hits: [h([8, 12], [10, 26, 104, 40], 44, 23, [2, 0], 7, 'S')], cancel: 12, chain: 'j4', mot: [[7, 10, 2.4]], se: [[7, 'spring'], [8, 'thrust']] },
    j4: { name: '普攻四段', key: 'J', n: 42, cat: 0, hits: [h([13, 17], [0, 0, 92, 112], 74, 34, [6, 4.6], 11, 'H', { fly: true })], cancel: 17, mot: [[11, 15, 4.4]], se: [[11, 'swingH'], [15, 'wood']] },
    sj: { name: '匣盾撞', key: 'S+J', n: 42, cat: 1, hits: [h([12, 19], [4, 2, 72, 84], 64, 30, [5.4, 3.8], 10, 'H', { fly: true, gd: 34 })], cancel: 18, arm: [3, 14], mot: [[10, 18, 6.2]], se: [[4, 'wood'], [11, 'swingH']] },
    wj: { name: '弹射臂', key: 'W+J', n: 40, cat: 1, hits: [h([8, 14], [-4, 12, 78, 124], 55, 42, [1.4, 9], 9, 'H', { fly: true })], cancel: 13, jc: true, mot: [[8, 11, 2]], se: [[7, 'spring'], [8, 'swingH']] },
    u: { name: '连弩', key: 'U', n: 44, cat: 2, spawn: [[13, 'arrow', 44, 52], [18, 'arrow', 44, 44], [23, 'arrow', 44, 58]], cancel: 25, se: [[6, 'wood'], [13, 'bow'], [18, 'bow'], [23, 'bow']] },
    wu: { name: '木鸢', key: 'W+U', n: 48, cat: 2, hits: [h([7, 18], [-30, 0, 78, 104], 28, 30, [1.4, 7], 5, 'S', { fly: true, every: 6 })], cancel: 22, mot: [[7, 9, 2.4, 9], [16, 44, 3.8, -.5]], inv: [1, 9], toAir: true, grav: .7, fx: [[7, 'kite', 0, 92, 40], [7, 'dustB', 0, 0]], se: [[7, 'wing'], [20, 'wing']] },
    su: { name: '守城', key: 'S+U', n: 40, cat: 2, spawn: [[13, 'wall', 58, 0]], cancel: 24, fx: [[13, 'dustB', 58, 0]], se: [[8, 'gear'], [13, 'wood']] },
    i: { name: '九变机关', key: 'I', n: 92, cat: 3, cost: 100, frz: [2, 16], inv: [1, 22], hits: [h([18, 57], [-6, 0, 118, 116], 13, 34, [.7, .4], 4, 'S', { every: 5, bind: true, gd: 5 }), h([64, 69], [-6, 0, 136, 126], 73, 60, [7, 6.6], 15, 'B', { fly: true, hard: true, gd: 20 })], mot: [[18, 56, 1.5], [62, 66, 5]], fx: Array.from({ length: 8 }, (_, i) => [18 + i * 5, 'form', 64, 46, i] as [number, string, number, number, number]).concat([[63, 'form', 78, 50, 8]]), se: [[17, 'gear'], [28, 'wood'], [38, 'gear'], [48, 'wood'], [63, 'gong']] },
    wi: { name: '投石', key: 'W+I', n: 64, cat: 3, cost: 100, frz: [2, 12], inv: [1, 16], hits: [h([14, 18], [-16, 10, 84, 110], 28, 40, [1, 6], 6, 'S', { fly: true })], spawn: [[20, 'stone', 16, 112]], se: [[13, 'gear'], [19, 'spring']] },
    si: { name: '兼守', key: 'S+I', n: 122, cat: 3, cost: 300, frz: [2, 41], inv: [1, 52], hits: [h([42, 46], [-190, -10, 480, 200], 35, 46, [0, 2], 8, 'B', { bind: true, gd: 20 })], spawn: [[46, 'rainA', -200, 60], [62, 'rainB', -220, 60], [78, 'rainC', -220, 56]], fx: [[41, 'gate', -40, 0, 74], [42, 'dustB', 40, 0]], se: [[41, 'quake'], [44, 'gong'], [48, 'bow'], [56, 'bow'], [64, 'bow'], [72, 'bow'], [80, 'bow']] },
    aj: { name: '空中匣击', key: '空中 J', n: 26, cat: 0, air: true, hits: [h([7, 13], [-2, -10, 72, 94], 50, 25, [2.2, 3], 7, 'S', { fly: true })], cancel: 11, se: [[6, 'swingH']] },
    au: { name: '空中连弩', key: '空中 U', n: 34, cat: 2, air: true, spawn: [[11, 'arrowD', 26, 40], [15, 'arrowD', 26, 44], [19, 'arrowD', 26, 36]], cancel: 22, grav: .3, se: [[11, 'bow'], [15, 'bow'], [19, 'bow']] },
    ai: { name: '坠匣', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-42, -28, 88, 112], 38, 40, [1.4, -3], 6, 'S', { fly: true, every: 6 })], mot: [[1, 14, 0, .6], [15, 58, 2.8, -9.5]], landLag: 28, se: [[10, 'swingH'], [16, 'wood']] },
  },
};
