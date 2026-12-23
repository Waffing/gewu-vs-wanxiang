import type { AidDef, FighterDef, MapDef, Plat, ProjSpec } from '../sim/types.ts';
import { p } from './kit.ts';
import { newton } from './roster/newton.ts';
import { anning } from './roster/anning.ts';
import { faraday } from './roster/faraday.ts';
import { mozi } from './roster/mozi.ts';
import { galileo } from './roster/galileo.ts';
import { zhangheng } from './roster/zhangheng.ts';
import { davinci } from './roster/davinci.ts';
import { archimedes } from './roster/archimedes.ts';
import { franklin } from './roster/franklin.ts';
import { alhazen } from './roster/alhazen.ts';
import { lovelace } from './roster/lovelace.ts';
import { mendeleev } from './roster/mendeleev.ts';
import { equip } from './combos/index.ts';
import { SHOTS2 } from './combos/shots.ts';

export const FIGHTERS: Record<string, FighterDef> = { newton, anning, faraday, mozi, galileo, zhangheng, davinci, archimedes, franklin, alhazen, lovelace, mendeleev };
for (const id in FIGHTERS) equip(id, FIGHTERS[id].moves);
export const PROJ: Record<string, ProjSpec> = {
  ...SHOTS2,
  well: p(92, [-30, -30, 60, 60], 3, 10, 20, [0, 1.2], 3, 'C', { from: 14, to: 86, pull: [150, 1.75], one: true }, { every: 22 }),
  orb: p(56, [-9, -9, 18, 18], 1, 15, 16, [1.2, 1.4], 3, 'C', { home: 7.5 }),
  sword: p(84, [-13, -9, 26, 18], 1, 21, 34, [1, 3.2], 4, 'C', { from: 14, wait: 14, home: 13, sup: true }, { fly: true, gd: 5 }),
  swordB: p(90, [-18, -12, 36, 24], 1, 54, 46, [4.4, 6.6], 12, 'B', { from: 14, wait: 32, home: 14, sup: true }, { fly: true, gd: 12 }),
  orbit: p(40, [-74, -80, 148, 190], 1, 383, 60, [6.5, 8], 18, 'B', { from: 37, sup: true, drag: 36 }, { fly: true, hard: true, gd: 45 }),
  ammo: p(96, [-17, -17, 34, 34], 3, 30, 22, [3.4, 0], 5, 'S', { vx: 4.7, vy: 2, g: .34, roll: true, solid: true, one: true }, { every: 9 }),
  dartA: p(60, [-10, -6, 20, 12], 1, 19.8, 24, [2, 2.4], 4, 'S', { vx: 8.2, vy: -3.4 }, { fly: true }),
  dartB: p(60, [-10, -6, 20, 12], 1, 19.8, 24, [2, 2.4], 4, 'S', { vx: 7.2, vy: -5.2 }, { fly: true }),
  dartC: p(60, [-10, -6, 20, 12], 1, 19.8, 24, [2, 2.4], 4, 'S', { vx: 5.8, vy: -6.8 }, { fly: true }),
  pillar: p(46, [-17, 0, 34, 96], 1, 43, 42, [1.4, 8.8], 8, 'H', { from: 3, to: 16 }, { fly: true, low: true }),
  ichthyo: p(84, [-92, -34, 200, 72], 6, 23, 30, [6.6, 1.2], 4, 'S', { vx: 7.4, sup: true, from: 4, last: { fly: true, kb: [6, 6.4], stun: 50, hs: 12, lv: 'B', hard: true , dmg: 100} }, { every: 8, bind: true, gd: 7 }),
  seaA: p(70, [-92, -40, 200, 100], 4, 22, 44, [2.2, 2], 5, 'S', { vx: 10.5, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  seaB: p(74, [-90, -56, 230, 140], 4, 22, 46, [1.8, 2.2], 5, 'S', { vx: 10.5, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  seaC: p(64, [-92, -40, 200, 120], 3, 24, 60, [4, 3], 6, 'H', { vx: 13, sup: true, from: 2, last: { fly: true, kb: [7, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 268 } }, { every: 7, bind: true, gd: 9 }),
  stake: { life: 600, box: [-10, 0, 20, 44], max: 0, one: true, still: true },
  stakeB: p(24, [-74, -8, 148, 124], 1, 62, 40, [-2.6, 7.8], 9, 'H', { from: 1, to: 7, still: true }, { fly: true }),
  strike: p(26, [-34, -10, 68, 240], 1, 225, 60, [2.4, 8], 16, 'B', { from: 2, to: 9, sup: true, onFoe: 420 }, { fly: true, hard: true, gd: 30 }),
  field: p(76, [-150, -80, 300, 200], 8, 20, 40, [0, 1.6], 4, 'E', { from: 4, sup: true, onFoe: 260, drag: 58, last: { fly: true, kb: [6, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 252 } }, { every: 7, bind: true, gd: 7 }),
  arrow: p(66, [-14, -5, 28, 10], 1, 19, 20, [2.2, 0], 4, 'S', { vx: 9.6 }),
  arrowD: p(60, [-12, -8, 24, 16], 1, 18, 24, [1.6, 2.2], 4, 'S', { vx: 7.4, vy: -4.6 }, { fly: true }),
  wall: p(260, [-14, 0, 28, 92], 1, 34, 30, [3.4, 4.4], 7, 'S', { from: 2, to: 9, one: true, wall: 3 }, { fly: true }),
  stone: { life: 120, box: [-14, -14, 28, 28], max: 0, sup: true, g: .36, lob: 34, burst: 'stoneB' },
  stoneB: p(20, [-52, -24, 104, 110], 1, 162, 60, [2.6, 7.6], 15, 'B', { from: 1, to: 6, sup: true }, { fly: true, hard: true, gd: 30 }),
  beast: p(36, [-32, 0, 66, 48], 1, 24, 20, [1.8, 0], 5, 'S', { vx: 8.4, roll: true }),
  rainA: p(66, [-100, -56, 220, 150], 4, 19, 44, [1.8, 2], 5, 'S', { vx: 11, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  rainB: p(66, [-100, -56, 220, 150], 4, 19, 46, [1.8, 2.2], 5, 'S', { vx: 11, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  rainC: p(60, [-100, -56, 220, 150], 3, 20, 60, [3.4, 3], 6, 'H', { vx: 13, sup: true, from: 2, last: { fly: true, kb: [7, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 238 } }, { every: 7, bind: true, gd: 9 }),
  glint: p(58, [-14, -8, 28, 16], 1, 33, 21, [2, 0], 4, 'C', { vx: 11 }, { mark: 1 }),
  glintD: p(50, [-12, -10, 24, 20], 1, 32, 24, [1.6, 2.4], 4, 'C', { vx: 8.6, vy: -6.2 }, { fly: true, mark: 1 }),
  ballA: p(80, [-15, -15, 30, 30], 1, 26, 34, [1.6, 5.6], 6, 'S', { g: .36, lob: 40 }, { fly: true }),
  ballB: p(80, [-9, -9, 18, 18], 1, 19, 34, [1.6, 5.6], 5, 'S', { g: .36, lob: 40 }, { fly: true }),
  bob: p(150, [-17, -17, 34, 34], 3, 21, 26, [3, 3.4], 6, 'S', { from: 8, still: true, one: true, swing: [62, 60, 78] }, { fly: true, every: 26, mark: 1 }),
  moon: p(96, [-11, -11, 22, 22], 1, 29, 36, [1, 3.4], 4, 'C', { from: 16, wait: 16, home: 12.4, sup: true }, { fly: true, gd: 6, mark: 1 }),
  moonB: p(100, [-16, -16, 32, 32], 1, 62, 46, [4.2, 6.6], 12, 'B', { from: 16, wait: 30, home: 13.4, sup: true }, { fly: true, gd: 12, mark: 1 }),
  jove: p(72, [-130, -70, 260, 180], 6, 19, 44, [0, 1.6], 4, 'C', { from: 6, sup: true, onFoe: 400, drag: 54, last: { fly: true, kb: [6.4, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 252, burn: 22 } }, { every: 9, bind: true, gd: 8 }),
  hoop: p(74, [-16, -16, 32, 32], 2, 20, 24, [1.6, 0], 5, 'S', { vx: 15, turn: 28 }, { every: 14 }),
  toad: { life: 900, box: [-14, 0, 28, 26], max: 0, still: true, many: 3, mine: [27, 'toadB'] },
  toadB: p(24, [-42, -4, 84, 124], 1, 42, 40, [1, 8.4], 8, 'H', { from: 1, to: 8, still: true }, { fly: true, low: true }),
  waveF: p(40, [-22, 0, 44, 26], 1, 96, 36, [1.6, 7.4], 7, 'H', { vx: 9, sup: true }, { fly: true, low: true, gd: 14 }),
  waveB: p(40, [-22, 0, 44, 26], 1, 96, 36, [1.6, 7.4], 7, 'H', { vx: -9, sup: true }, { fly: true, low: true, gd: 14 }),
  ...Object.fromEntries([[9, 0], [8.2, 3.6], [5.6, 7], [0, 8.6], [-5.6, 7], [-8.2, 3.6], [-9, 0]].map(([vx, vy], i) => ['bead' + i, p(60, [-11, -11, 22, 22], 1, 49, 34, [1.6, 4], 5, 'S', { vx, vy, g: .16, sup: true }, { fly: true, gd: 8 })])),
  dome: p(74, [-120, -70, 240, 190], 7, 20, 44, [0, 1.6], 4, 'C', { from: 6, sup: true, onFoe: 400, drag: 56, last: { fly: true, kb: [6, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 276 } }, { every: 8, bind: true, gd: 7 }),
  pearlA: p(60, [-9, -9, 18, 18], 1, 16, 24, [1.4, 2.4], 4, 'S', { vx: 2.6, vy: -7 }, { fly: true }),
  pearlB: p(60, [-9, -9, 18, 18], 1, 16, 24, [1.4, 2.4], 4, 'S', { vx: 5, vy: -6.6 }, { fly: true }),
  pearlC: p(60, [-9, -9, 18, 18], 1, 16, 24, [1.4, 2.4], 4, 'S', { vx: 7.6, vy: -6 }, { fly: true }),
  drip: p(90, [-9, -9, 18, 18], 1, 22, 22, [.6, 0], 5, 'S', { from: 14, vy: -5.6, onFoe: 420 }),
  screw: p(76, [-18, -14, 36, 44], 4, 13, 26, [.9, 3.2], 3, 'S', { vx: 3.6, vy: .9 }, { fly: true, every: 8 }),
  cart: p(100, [-24, 0, 48, 34], 1, 47, 30, [2.6, 5], 7, 'S', { vx: 5.8, roll: true, one: true }, { fly: true, low: true }),
  orniA: p(56, [-90, -40, 180, 110], 4, 19, 44, [2, 2], 5, 'S', { vx: 12, sup: true, from: 2 }, { every: 7, bind: true, gd: 7 }),
  orniB: p(56, [-90, -40, 180, 110], 4, 19, 46, [1.6, 2.2], 5, 'S', { vx: -12, sup: true, from: 2 }, { every: 7, bind: true, gd: 7 }),
  orniC: p(56, [-100, -56, 200, 140], 3, 20, 60, [3.4, 3], 6, 'H', { vx: 13, sup: true, from: 2, last: { fly: true, kb: [7, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 240 } }, { every: 6, bind: true, gd: 9 }),
  quillA: p(50, [-10, -7, 20, 14], 1, 15, 24, [1.4, 2.6], 3, 'S', { vx: 9.4, vy: -2.4 }, { fly: true }),
  quillB: p(50, [-10, -7, 20, 14], 1, 15, 24, [1.4, 2.6], 3, 'S', { vx: 8.4, vy: -4.6 }, { fly: true }),
  quillC: p(50, [-10, -7, 20, 14], 1, 15, 24, [1.4, 2.6], 3, 'S', { vx: 6.8, vy: -6.4 }, { fly: true }),
  chute: p(170, [-20, -8, 40, 40], 1, 32, 30, [1.4, 4.4], 6, 'S', { vx: .5, vy: -1.15, one: true, from: 8 }, { fly: true }),
  jet: p(38, [-30, -18, 60, 36], 3, 15, 22, [5, 0], 4, 'C', { vx: 7.6 }, { every: 6 }),
  claw: p(48, [-26, 0, 52, 112], 1, 39, 44, [-1.6, 8.2], 8, 'S', { from: 13, to: 19, still: true, onFoe: 250 }, { fly: true }),
  geyser: p(50, [-34, 0, 68, 220], 5, 20, 44, [.5, 7], 4, 'C', { from: 6, to: 40, sup: true, still: true, onFoe: 330, last: { fly: true, kb: [3.6, 8.6], stun: 56, hs: 14, lv: 'B', dmg: 84 } }, { fly: true, every: 6, gd: 7 }),
  globe: p(70, [-130, -20, 260, 250], 5, 26, 44, [0, 2.2], 5, 'H', { from: 6, sup: true, onFoe: 380, drag: 50, last: { fly: true, kb: [5.4, 9.6], stun: 60, hs: 20, lv: 'B', hard: true, dmg: 264 } }, { every: 10, bind: true, gd: 9 }),
  volt: p(34, [-10, -30, 150, 78], 3, 18, 46, [0, 0], 6, 'C', { from: 1, to: 26, aid: true }, { every: 8, bind: true, gd: 6 }),
  finch: p(100, [-13, -11, 26, 22], 1, 19, 22, [2.2, 2.6], 3, 'S', { vx: 7, aid: true }, { fly: true, gd: 5 }),
  planet: p(150, [-13, -13, 26, 26], 1, 11.5, 26, [4.2, 2.6], 5, 'C', { from: 12, ring: 62, aid: true }, { fly: true, gd: 7 }),
};
export const IDS = Object.keys(FIGHTERS);
/** Shots that belong to the great special of three bottles. */
export const GREAT = new Set(IDS.flatMap((id) => (FIGHTERS[id].moves.si.spawn ?? []).map((s) => s[1])));
/** Assistants, called with O. They come from the same pool of people who died more than a hundred years ago. */
export const AIDS: Record<string, AidDef> = {
  volta: { id: 'volta', name: '伏特', title: '电堆的发明者', years: '1745–1827', field: '电学', color: '#8a4ab4', act: '电堆定身', text: '在身前放电，把对手定住，适合接连招', fact: '伏特把铜片、锌片和浸了盐水的布叠起来，做出了第一个能持续供电的电池。', n: 78, dx: 26, spawn: [[19, 'volt', 26, 48]], fx: [[17, 'spark', 26, 52]], se: [[7, 'land'], [14, 'charge'], [19, 'zap']] },
  darwin: { id: 'darwin', name: '达尔文', title: '雀鸟的观察者', years: '1809–1882', field: '生物学', color: '#8a9650', act: '雀群齐飞', text: '五只雀鸟接连飞出，远远地压制对手', fact: '达尔文在加拉帕戈斯群岛采集雀鸟，后来发现它们的喙各不相同，适合吃不同的食物。', n: 78, dx: -24, spawn: [[19, 'finch', 30, 58], [24, 'finch', 26, 76], [29, 'finch', 30, 44], [34, 'finch', 26, 66], [39, 'finch', 30, 52]], se: [[7, 'land'], [19, 'wing'], [29, 'wing'], [39, 'wing']] },
  copernicus: { id: 'copernicus', name: '哥白尼', title: '日心说的提出者', years: '1473–1543', field: '天文学', color: '#c83c48', act: '行星环绕', text: '三颗行星绕着你转，靠近的对手会被撞开', fact: '哥白尼提出地球和其他行星都绕着太阳转，改变了人们对宇宙的看法。', n: 78, dx: -30, spawn: [[22, 'planet', 0, 0], [22, 'planet', 1, 0], [22, 'planet', 2, 0]], fx: [[22, 'ring', 14, 84]], se: [[7, 'land'], [14, 'charge'], [22, 'well']] },
};
export const HELP = Object.keys(AIDS);
export const PLATS: Plat[] = [{ x0: -800, x1: -520, y: 78 }, { x0: -150, x1: 150, y: 190 }, { x0: 520, x1: 800, y: 78 }];
/** Stages differ in where one can stand above the ground: low places are a hop away, high ones take a full jump. */
export const MAPS: Record<string, MapDef> = {
  orchard: { id: 'orchard', name: '苹果园天文台', plats: PLATS },
  hall: { id: 'hall', name: '雷雨电学馆', plats: [{ x0: -690, x1: -430, y: 190 }, { x0: -140, x1: 140, y: 78 }, { x0: 430, x1: 690, y: 190 }] },
  city: { id: 'city', name: '墨家机关城', plats: [{ x0: -900, x1: -640, y: 78 }, { x0: -470, x1: -220, y: 190 }, { x0: 220, x1: 470, y: 190 }, { x0: 640, x1: 900, y: 78 }] },
  sky: { id: 'sky', name: '星空浑天台', plats: [{ x0: -860, x1: -600, y: 190 }, { x0: -430, x1: -180, y: 78 }, { x0: 180, x1: 430, y: 78 }, { x0: 600, x1: 860, y: 190 }] },
  studio: { id: 'studio', name: '文艺复兴工坊', plats: [{ x0: -700, x1: -440, y: 78 }, { x0: -130, x1: 130, y: 190 }, { x0: 440, x1: 700, y: 78 }] },
};
export const HALF = 1160;
/** The furthest apart two fighters can be. */
export const SPAN = 900;
