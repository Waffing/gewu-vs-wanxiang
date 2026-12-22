import type { AidDef, FighterDef, Hit, Plat, ProjSpec } from '../sim/types.ts';

const h = (t: [number, number], box: Hit['box'], dmg: number, stun: number, kb: [number, number], hs: number, lv: Hit['lv'], o: Partial<Hit> = {}): Hit => ({ t, box, dmg, stun, kb, hs, lv, ...o });

export const FIGHTERS: Record<string, FighterDef> = {
  newton: {
    id: 'newton', name: '牛顿', title: '光与引力的剑士', years: '1643–1727', camp: 'gewu', field: '力学 · 光学', note: '中距离全能，靠引力井把对手拉进连段。', color: '#4c86dc', color2: '#dfe9ff',
    speed: 4.1, jump: 8.7, weight: 1, trans: { name: '轨道', text: '两颗光球环绕，攻击命中时自动追击' },
    intro: '让我看看，你会往哪边落下。', win: '结论成立。', fact: '牛顿让阳光穿过三棱镜，发现白光其实由多种颜色的光混合而成。',
    tips: ['J J J 后接 W+J 挑空，再按 K 跟上去追打', 'S+U 引力井拉近对手，正好接 J 连段', 'S+L 瞬步绕到对手身后，W+L 瞬步到对手头顶'],
    moves: {
      j1: { name: '普攻一段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [6, 22, 66, 58], 30, 17, [2.4, 0], 5, 'C')], cancel: 7, chain: 'j2', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
      j2: { name: '普攻二段', key: 'J', n: 22, cat: 0, hits: [h([5, 8], [4, 14, 66, 82], 30, 18, [2.4, 0], 5, 'C')], cancel: 7, chain: 'j3', mot: [[4, 7, 3.2]], se: [[4, 'swing']] },
      j3: { name: '普攻三段', key: 'J', n: 28, cat: 0, hits: [h([6, 8], [14, 40, 78, 24], 16, 16, [1.6, 0], 4, 'C'), h([12, 14], [14, 40, 84, 26], 18, 19, [3, 0], 5, 'C')], cancel: 13, chain: 'j4', mot: [[5, 8, 5], [11, 14, 4]], fx: [[6, 'lance', 36, 55], [12, 'lance', 38, 58]], se: [[5, 'thrust'], [11, 'thrust']] },
      j4: { name: '普攻四段', key: 'J', n: 36, cat: 0, hits: [h([9, 13], [6, 8, 84, 92], 52, 34, [6.2, 4.2], 9, 'H', { fly: true })], cancel: 13, mot: [[8, 12, 5]], se: [[8, 'swingH']] },
      sj: { name: '惯性滑步刺', key: 'S+J', n: 34, cat: 1, hits: [h([8, 16], [0, 4, 92, 46], 50, 26, [3.4, 3.6], 7, 'C', { fly: true, low: true })], cancel: 10, mot: [[7, 16, 6.4]], hurt: [58, 1], fx: [[8, 'lance', 34, 37], [8, 'dust', -30, 0]], se: [[7, 'thrust']] },
      wj: { name: '上挑剑', key: 'W+J', n: 36, cat: 1, hits: [h([6, 11], [0, 10, 66, 118], 46, 40, [1.5, 8.8], 8, 'H', { fly: true })], cancel: 10, jc: true, mot: [[6, 9, 2.4]], se: [[6, 'swingH']] },
      u: { name: '分光', key: 'U', n: 40, cat: 2, hits: [h([12, 23], [34, 14, 138, 86], 18, 20, [2.2, 0], 4, 'C', { every: 4 })], cancel: 21, fx: [[9, 'prism', 74, 56], [12, 'rays', 78, 56]], se: [[6, 'charge'], [12, 'prism']] },
      wu: { name: '反作用', key: 'W+U', n: 34, cat: 2, hits: [h([5, 12], [-28, -8, 66, 70], 44, 34, [1.2, 8.2], 7, 'H', { fly: true })], cancel: 12, mot: [[6, 7, 1.8, 9.6]], inv: [1, 9], toAir: true, fx: [[6, 'ringF', 0, 4], [6, 'dustB', 0, 0]], se: [[6, 'blast']] },
      su: { name: '引力井', key: 'S+U', n: 42, cat: 2, spawn: [[15, 'well', 128, 52]], cancel: 24, se: [[6, 'charge'], [15, 'well']] },
      i: { name: '万有引力', key: 'I', n: 70, cat: 3, cost: 100, frz: [2, 10], inv: [1, 14], hits: [h([11, 16], [-4, 4, 104, 120], 50, 60, [.8, 9.4], 10, 'H', { fly: true, float: 26, gd: 16 }), h([36, 42], [-70, -10, 230, 230], 120, 60, [1.8, -13], 14, 'B', { fly: true, hard: true, gd: 26 })], mot: [[11, 14, 5], [36, 40, 2]], fx: [[39, 'ringF', 30, 0], [39, 'dustB', 46, 0], [40, 'crack', 40, 0]], se: [[11, 'swingH'], [34, 'fall'], [39, 'quake']] },
      wi: { name: '色散剑', key: 'W+I', n: 56, cat: 3, cost: 100, frz: [2, 14], inv: [1, 16], hits: [h([15, 19], [-24, 20, 84, 116], 24, 40, [.8, 7.6], 6, 'C', { fly: true, float: 20 })], spawn: [0, 1, 2, 3, 4, 5, 6].map((i) => [17 + i * 2, 'sword', (i - 3) * 20, 128 - Math.abs(i - 3) * 9] as [number, string, number, number]), fx: [[15, 'ring', 0, 110]], se: [[15, 'prism']] },
      si: { name: '第三定律', key: 'S+I', n: 116, cat: 3, cost: 300, frz: [2, 38], inv: [1, 48], hits: [h([39, 43], [-150, -10, 430, 260], 30, 52, [0, 1.6], 8, 'C', { bind: true, gd: 20, float: 44 })], spawn: [[39, 'orbit', 0, 60]], se: [[39, 'well'], [74, 'swingH']] },
      aj: { name: '空中斩', key: '空中 J', n: 24, cat: 0, air: true, hits: [h([6, 11], [0, -6, 66, 92], 36, 24, [2.2, 3.2], 6, 'C', { fly: true })], cancel: 9, se: [[5, 'swing']] },
      au: { name: '斜光', key: '空中 U', n: 32, cat: 2, air: true, hits: [h([11, 20], [18, -78, 104, 104], 20, 24, [2, 1.6], 4, 'C', { fly: true, every: 4 })], cancel: 17, grav: .15, fx: [[10, 'raysA', 46, 34, -40]], se: [[10, 'prism']] },
      ai: { name: '坠星', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-34, -24, 84, 100], 34, 40, [1.6, -4], 6, 'C', { fly: true, every: 7 })], mot: [[1, 13, 0, .4], [14, 58, 3.6, -11]], landLag: 26, se: [[10, 'swingH']] },
    },
  },
  anning: {
    id: 'anning', name: '安宁', title: '海崖的化石猎人', years: '1799–1847', camp: 'wanxiang', field: '古生物学', note: '重击破防，出手慢但伤害高，能唤醒远古巨兽。', color: '#3f9c74', color2: '#ffd9a0',
    speed: 4, jump: 8.5, weight: 1.06, trans: { name: '化石铠', text: '出招时能硬扛一次攻击，伤害减半' },
    intro: '小心脚下，这里埋着大家伙。', win: '挖到宝了！', fact: '安宁十来岁时就和哥哥一起挖出了一具完整的鱼龙骨架，后来又发现了蛇颈龙。',
    tips: ['S+J 震地能直接打破防御', 'U 菊石滚出去后，跟着它一起冲上去', 'S+U 岩层挑空后按 K 跳起，接空中 J'],
    moves: {
      j1: { name: '普攻一段', key: 'J', n: 28, cat: 0, hits: [h([7, 12], [4, 10, 80, 78], 40, 22, [2.6, 0], 7, 'S')], cancel: 11, chain: 'j2', mot: [[7, 11, 3.2]], se: [[7, 'swingH']] },
      j2: { name: '普攻二段', key: 'J', n: 30, cat: 0, hits: [h([7, 12], [4, 8, 80, 92], 42, 23, [2.6, 0], 7, 'S')], cancel: 11, chain: 'j3', mot: [[7, 11, 3.4]], se: [[7, 'swingH']] },
      j3: { name: '普攻三段', key: 'J', n: 42, cat: 0, hits: [h([13, 18], [-20, 16, 118, 60], 70, 36, [7, 4.4], 12, 'B', { fly: true })], cancel: 18, mot: [[11, 17, 4.6]], se: [[11, 'swingH']] },
      sj: { name: '震地', key: 'S+J', n: 48, cat: 1, hits: [h([15, 19], [6, -4, 92, 70], 70, 34, [2.6, 5.2], 12, 'B', { fly: true, brk: true, low: true })], cancel: 19, arm: [4, 15], mot: [[13, 16, 4]], fx: [[16, 'crack', 72, 0], [16, 'dustB', 72, 0]], se: [[12, 'swingH'], [16, 'quake']] },
      wj: { name: '挥锤上击', key: 'W+J', n: 40, cat: 1, hits: [h([9, 15], [-6, 8, 80, 122], 56, 42, [1.4, 9.1], 10, 'H', { fly: true })], cancel: 14, jc: true, mot: [[9, 13, 2.6]], se: [[9, 'swingH']] },
      u: { name: '菊石', key: 'U', n: 44, cat: 2, spawn: [[14, 'ammo', 46, 22]], hits: [h([12, 16], [6, 0, 62, 66], 26, 20, [2.6, 0], 6, 'S')], cancel: 20, se: [[11, 'swingH'], [14, 'roll']] },
      wu: { name: '翼龙', key: 'W+U', n: 44, cat: 2, hits: [h([8, 28], [-26, 20, 74, 96], 22, 30, [1.6, 7.4], 4, 'S', { fly: true, every: 6 })], cancel: 28, mot: [[8, 9, 3.2, 9.2], [10, 26, 3.0]], inv: [1, 8], toAir: true, grav: .8, fx: [[8, 'ptero', 0, 104, 26], [8, 'dustB', 0, 0]], se: [[8, 'wing']] },
      su: { name: '岩层', key: 'S+U', n: 50, cat: 2, spawn: [[15, 'pillar', 62, 0], [20, 'pillar', 108, 0], [25, 'pillar', 154, 0]], cancel: 30, fx: [[15, 'dustB', 24, 0]], se: [[15, 'quake']] },
      i: { name: '鱼龙冲浪', key: 'I', n: 74, cat: 3, cost: 100, frz: [2, 18], inv: [1, 24], spawn: [[20, 'ichthyo', -150, 52]], hits: [h([19, 23], [-20, 0, 96, 100], 24, 34, [3, 2], 6, 'S', { bind: true })], se: [[20, 'wave']] },
      wi: { name: '断崖', key: 'W+I', n: 66, cat: 3, cost: 100, frz: [2, 9], inv: [1, 16], hits: [h([10, 16], [-20, 0, 96, 126], 44, 60, [1.8, 9.6], 9, 'H', { fly: true, float: 20 }), h([33, 43], [-30, -20, 140, 170], 140, 60, [3, -13], 14, 'B', { fly: true, hard: true, gd: 30 })], mot: [[10, 11, 2.2, 8.4], [12, 28, 2.2], [32, 44, 2.4, -14]], grav: .8, slam: 60, se: [[10, 'swingH'], [31, 'swingH']] },
      si: { name: '远古海洋', key: 'S+I', n: 124, cat: 3, cost: 300, frz: [2, 41], inv: [1, 52], hits: [h([42, 46], [-190, -10, 480, 200], 30, 46, [0, 2], 8, 'B', { bind: true, gd: 20 })], spawn: [[44, 'seaA', -230, 54], [60, 'seaB', -290, 74], [82, 'seaC', -250, 46]], fx: [[42, 'crack', 40, 0], [42, 'ringF', 20, 0]], se: [[42, 'quake'], [44, 'wave'], [70, 'wave']] },
      aj: { name: '空中锤', key: '空中 J', n: 28, cat: 0, air: true, hits: [h([8, 14], [-4, -12, 76, 98], 46, 26, [2.4, 3], 8, 'S', { fly: true })], cancel: 12, se: [[7, 'swingH']] },
      au: { name: '箭石', key: '空中 U', n: 32, cat: 2, air: true, spawn: [[11, 'dartA', 22, 56], [13, 'dartB', 22, 52], [15, 'dartC', 22, 48]], cancel: 20, grav: .3, se: [[11, 'thrust']] },
      ai: { name: '旋锤坠击', key: '空中 I', n: 60, cat: 3, air: true, cost: 100, frz: [2, 9], inv: [1, 14], hits: [h([11, 58], [-44, -28, 92, 118], 32, 40, [1.4, -3], 6, 'S', { fly: true, every: 6 })], mot: [[1, 14, 0, .6], [15, 58, 2.6, -8.5]], landLag: 28, se: [[10, 'swingH'], [20, 'swingH']] },
    },
  },
};

const p = (life: number, box: ProjSpec['box'], max: number, dmg: number, stun: number, kb: [number, number], hs: number, lv: Hit['lv'], o: Partial<ProjSpec> = {}, x: Partial<Hit> = {}): ProjSpec => ({ life, box, max, hit: { dmg, stun, kb, hs, lv, ...x }, ...o });
export const PROJ: Record<string, ProjSpec> = {
  well: p(92, [-30, -30, 60, 60], 3, 13, 20, [0, 1.2], 3, 'C', { from: 14, to: 86, pull: [150, 1.75], one: true }, { every: 22 }),
  orb: p(56, [-9, -9, 18, 18], 1, 15, 16, [1.2, 1.4], 3, 'C', { home: 7.5 }),
  sword: p(84, [-13, -9, 26, 18], 1, 25, 34, [1, 3.2], 4, 'C', { from: 14, home: 13, sup: true }, { fly: true, gd: 5 }),
  orbit: p(40, [-74, -80, 148, 190], 1, 235, 60, [6.5, 8], 18, 'B', { from: 37, sup: true }, { fly: true, hard: true, gd: 45 }),
  ammo: p(96, [-17, -17, 34, 34], 3, 24, 22, [3.4, 0], 5, 'S', { vx: 4.7, vy: 2, g: .34, roll: true, solid: true, one: true }, { every: 9 }),
  dartA: p(60, [-10, -6, 20, 12], 1, 22, 24, [2, 2.4], 4, 'S', { vx: 8.2, vy: -3.4 }, { fly: true }),
  dartB: p(60, [-10, -6, 20, 12], 1, 22, 24, [2, 2.4], 4, 'S', { vx: 7.2, vy: -5.2 }, { fly: true }),
  dartC: p(60, [-10, -6, 20, 12], 1, 22, 24, [2, 2.4], 4, 'S', { vx: 5.8, vy: -6.8 }, { fly: true }),
  pillar: p(46, [-17, 0, 34, 96], 1, 44, 42, [1.4, 8.8], 8, 'H', { from: 3, to: 16 }, { fly: true, low: true }),
  ichthyo: p(84, [-92, -34, 200, 72], 6, 23, 30, [6.6, 1.2], 4, 'S', { vx: 7.4, sup: true, from: 4, last: { fly: true, kb: [6, 6.4], stun: 50, hs: 12, lv: 'B', hard: true } }, { every: 8, bind: true, gd: 7 }),
  seaA: p(70, [-92, -40, 200, 100], 4, 24, 44, [2.2, 2], 5, 'S', { vx: 10.5, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  seaB: p(74, [-90, -56, 230, 140], 4, 26, 46, [1.8, 2.2], 5, 'S', { vx: 10.5, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  seaC: p(64, [-92, -40, 200, 120], 3, 32, 60, [4, 3], 6, 'B', { vx: 13, sup: true, from: 2, last: { fly: true, kb: [7, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 90 } }, { every: 7, bind: true, gd: 9 }),
  volt: p(34, [-10, -30, 150, 78], 3, 16, 46, [0, 0], 6, 'C', { from: 1, to: 26, aid: true }, { every: 8, bind: true, gd: 6 }),
  finch: p(100, [-13, -11, 26, 22], 1, 19, 22, [2.2, 2.6], 3, 'S', { vx: 7, aid: true }, { fly: true, gd: 5 }),
  planet: p(150, [-13, -13, 26, 26], 1, 14, 26, [4.2, 2.6], 5, 'C', { from: 12, ring: 62, aid: true }, { fly: true, gd: 7 }),
};
export const IDS = Object.keys(FIGHTERS);
/** Assistants, called with O. They come from the same pool of people who died more than a hundred years ago. */
export const AIDS: Record<string, AidDef> = {
  volta: { id: 'volta', name: '伏特', title: '电堆的发明者', years: '1745–1827', field: '电学', color: '#8a4ab4', act: '电堆定身', text: '在身前放电，把对手定住，适合接连招', fact: '伏特把铜片、锌片和浸了盐水的布叠起来，做出了第一个能持续供电的电池。', n: 78, dx: 26, spawn: [[19, 'volt', 26, 48]], fx: [[17, 'spark', 26, 52]], se: [[7, 'land'], [14, 'charge'], [19, 'zap']] },
  darwin: { id: 'darwin', name: '达尔文', title: '雀鸟的观察者', years: '1809–1882', field: '生物学', color: '#8a9650', act: '雀群齐飞', text: '五只雀鸟接连飞出，远远地压制对手', fact: '达尔文在加拉帕戈斯群岛采集雀鸟，后来发现它们的喙各不相同，适合吃不同的食物。', n: 78, dx: -24, spawn: [[19, 'finch', 30, 58], [24, 'finch', 26, 76], [29, 'finch', 30, 44], [34, 'finch', 26, 66], [39, 'finch', 30, 52]], se: [[7, 'land'], [19, 'wing'], [29, 'wing'], [39, 'wing']] },
  copernicus: { id: 'copernicus', name: '哥白尼', title: '日心说的提出者', years: '1473–1543', field: '天文学', color: '#c83c48', act: '行星环绕', text: '三颗行星绕着你转，靠近的对手会被撞开', fact: '哥白尼提出地球和其他行星都绕着太阳转，改变了人们对宇宙的看法。', n: 78, dx: -30, spawn: [[22, 'planet', 0, 0], [22, 'planet', 1, 0], [22, 'planet', 2, 0]], fx: [[22, 'ring', 14, 84]], se: [[7, 'land'], [14, 'charge'], [22, 'well']] },
};
export const HELP = Object.keys(AIDS);
/** Standing places above the ground: two that one jump reaches, one high up for a double jump. */
export const PLATS: Plat[] = [{ x0: -560, x1: -330, y: 78 }, { x0: -120, x1: 120, y: 142 }, { x0: 330, x1: 560, y: 78 }];
export const HALF = 820;
/** The furthest apart two fighters can be. */
export const SPAN = 660;
