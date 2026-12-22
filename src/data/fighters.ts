import type { AidDef, FighterDef, MapDef, Plat, ProjSpec } from '../sim/types.ts';
import { p } from './kit.ts';
import { newton } from './roster/newton.ts';
import { anning } from './roster/anning.ts';
import { faraday } from './roster/faraday.ts';
import { mozi } from './roster/mozi.ts';

export const FIGHTERS: Record<string, FighterDef> = { newton, anning, faraday, mozi };
export const PROJ: Record<string, ProjSpec> = {
  well: p(92, [-30, -30, 60, 60], 3, 12, 20, [0, 1.2], 3, 'C', { from: 14, to: 86, pull: [150, 1.75], one: true }, { every: 22 }),
  orb: p(56, [-9, -9, 18, 18], 1, 15, 16, [1.2, 1.4], 3, 'C', { home: 7.5 }),
  sword: p(84, [-13, -9, 26, 18], 1, 24, 34, [1, 3.2], 4, 'C', { from: 14, home: 13, sup: true }, { fly: true, gd: 5 }),
  orbit: p(40, [-74, -80, 148, 190], 1, 235, 60, [6.5, 8], 18, 'B', { from: 37, sup: true, drag: 36 }, { fly: true, hard: true, gd: 45 }),
  ammo: p(96, [-17, -17, 34, 34], 3, 28, 22, [3.4, 0], 5, 'S', { vx: 4.7, vy: 2, g: .34, roll: true, solid: true, one: true }, { every: 9 }),
  dartA: p(60, [-10, -6, 20, 12], 1, 22, 24, [2, 2.4], 4, 'S', { vx: 8.2, vy: -3.4 }, { fly: true }),
  dartB: p(60, [-10, -6, 20, 12], 1, 22, 24, [2, 2.4], 4, 'S', { vx: 7.2, vy: -5.2 }, { fly: true }),
  dartC: p(60, [-10, -6, 20, 12], 1, 22, 24, [2, 2.4], 4, 'S', { vx: 5.8, vy: -6.8 }, { fly: true }),
  pillar: p(46, [-17, 0, 34, 96], 1, 51, 42, [1.4, 8.8], 8, 'H', { from: 3, to: 16 }, { fly: true, low: true }),
  ichthyo: p(84, [-92, -34, 200, 72], 6, 27, 30, [6.6, 1.2], 4, 'S', { vx: 7.4, sup: true, from: 4, last: { fly: true, kb: [6, 6.4], stun: 50, hs: 12, lv: 'B', hard: true } }, { every: 8, bind: true, gd: 7 }),
  seaA: p(70, [-92, -40, 200, 100], 4, 24, 44, [2.2, 2], 5, 'S', { vx: 10.5, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  seaB: p(74, [-90, -56, 230, 140], 4, 26, 46, [1.8, 2.2], 5, 'S', { vx: 10.5, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  seaC: p(64, [-92, -40, 200, 120], 3, 32, 60, [4, 3], 6, 'B', { vx: 13, sup: true, from: 2, last: { fly: true, kb: [7, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 90 } }, { every: 7, bind: true, gd: 9 }),
  stake: { life: 600, box: [-10, 0, 20, 44], max: 0, one: true, still: true },
  stakeB: p(24, [-74, -8, 148, 124], 1, 62, 40, [-2.6, 7.8], 9, 'H', { from: 1, to: 7, still: true }, { fly: true }),
  strike: p(26, [-34, -10, 68, 240], 1, 170, 60, [2.4, 8], 16, 'B', { from: 2, to: 9, sup: true, onFoe: 420 }, { fly: true, hard: true, gd: 30 }),
  field: p(76, [-150, -80, 300, 200], 8, 21, 40, [0, 1.6], 4, 'E', { from: 4, sup: true, onFoe: 260, drag: 58, last: { fly: true, kb: [6, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 112 } }, { every: 7, bind: true, gd: 7 }),
  arrow: p(66, [-14, -5, 28, 10], 1, 20, 20, [2.2, 0], 4, 'S', { vx: 9.6 }),
  arrowD: p(60, [-12, -8, 24, 16], 1, 19, 24, [1.6, 2.2], 4, 'S', { vx: 7.4, vy: -4.6 }, { fly: true }),
  wall: p(260, [-14, 0, 28, 92], 1, 34, 30, [3.4, 4.4], 7, 'S', { from: 2, to: 9, one: true, wall: 3 }, { fly: true }),
  stone: { life: 120, box: [-14, -14, 28, 28], max: 0, sup: true, g: .36, lob: 34, burst: 'stoneB' },
  stoneB: p(20, [-52, -24, 104, 110], 1, 128, 60, [2.6, 7.6], 15, 'B', { from: 1, to: 6, sup: true }, { fly: true, hard: true, gd: 30 }),
  beast: p(36, [-32, 0, 66, 48], 1, 24, 20, [1.8, 0], 5, 'S', { vx: 8.4, roll: true }),
  rainA: p(66, [-100, -56, 220, 150], 4, 24, 44, [1.8, 2], 5, 'S', { vx: 11, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  rainB: p(66, [-100, -56, 220, 150], 4, 25, 46, [1.8, 2.2], 5, 'S', { vx: 11, sup: true, from: 2 }, { every: 8, bind: true, gd: 7 }),
  rainC: p(60, [-100, -56, 220, 150], 3, 30, 60, [3.4, 3], 6, 'B', { vx: 13, sup: true, from: 2, last: { fly: true, kb: [7, 8], stun: 60, hs: 18, lv: 'B', hard: true, dmg: 92 } }, { every: 7, bind: true, gd: 9 }),
  volt: p(34, [-10, -30, 150, 78], 3, 16, 46, [0, 0], 6, 'C', { from: 1, to: 26, aid: true }, { every: 8, bind: true, gd: 6 }),
  finch: p(100, [-13, -11, 26, 22], 1, 19, 22, [2.2, 2.6], 3, 'S', { vx: 7, aid: true }, { fly: true, gd: 5 }),
  planet: p(150, [-13, -13, 26, 26], 1, 12, 26, [4.2, 2.6], 5, 'C', { from: 12, ring: 62, aid: true }, { fly: true, gd: 7 }),
};
export const IDS = Object.keys(FIGHTERS);
/** Assistants, called with O. They come from the same pool of people who died more than a hundred years ago. */
export const AIDS: Record<string, AidDef> = {
  volta: { id: 'volta', name: '伏特', title: '电堆的发明者', years: '1745–1827', field: '电学', color: '#8a4ab4', act: '电堆定身', text: '在身前放电，把对手定住，适合接连招', fact: '伏特把铜片、锌片和浸了盐水的布叠起来，做出了第一个能持续供电的电池。', n: 78, dx: 26, spawn: [[19, 'volt', 26, 48]], fx: [[17, 'spark', 26, 52]], se: [[7, 'land'], [14, 'charge'], [19, 'zap']] },
  darwin: { id: 'darwin', name: '达尔文', title: '雀鸟的观察者', years: '1809–1882', field: '生物学', color: '#8a9650', act: '雀群齐飞', text: '五只雀鸟接连飞出，远远地压制对手', fact: '达尔文在加拉帕戈斯群岛采集雀鸟，后来发现它们的喙各不相同，适合吃不同的食物。', n: 78, dx: -24, spawn: [[19, 'finch', 30, 58], [24, 'finch', 26, 76], [29, 'finch', 30, 44], [34, 'finch', 26, 66], [39, 'finch', 30, 52]], se: [[7, 'land'], [19, 'wing'], [29, 'wing'], [39, 'wing']] },
  copernicus: { id: 'copernicus', name: '哥白尼', title: '日心说的提出者', years: '1473–1543', field: '天文学', color: '#c83c48', act: '行星环绕', text: '三颗行星绕着你转，靠近的对手会被撞开', fact: '哥白尼提出地球和其他行星都绕着太阳转，改变了人们对宇宙的看法。', n: 78, dx: -30, spawn: [[22, 'planet', 0, 0], [22, 'planet', 1, 0], [22, 'planet', 2, 0]], fx: [[22, 'ring', 14, 84]], se: [[7, 'land'], [14, 'charge'], [22, 'well']] },
};
export const HELP = Object.keys(AIDS);
export const PLATS: Plat[] = [{ x0: -560, x1: -330, y: 78 }, { x0: -120, x1: 120, y: 142 }, { x0: 330, x1: 560, y: 78 }];
/** Stages differ in where one can stand above the ground: low places take one jump, high ones two. */
export const MAPS: Record<string, MapDef> = {
  orchard: { id: 'orchard', name: '苹果园天文台', plats: PLATS },
  hall: { id: 'hall', name: '雷雨电学馆', plats: [{ x0: -470, x1: -250, y: 142 }, { x0: -115, x1: 115, y: 78 }, { x0: 250, x1: 470, y: 142 }] },
  city: { id: 'city', name: '墨家机关城', plats: [{ x0: -640, x1: -420, y: 78 }, { x0: -330, x1: -130, y: 142 }, { x0: 130, x1: 330, y: 142 }, { x0: 420, x1: 640, y: 78 }] },
};
export const HALF = 820;
/** The furthest apart two fighters can be. */
export const SPAN = 660;
