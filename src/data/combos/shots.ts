import type { ProjSpec } from '../../sim/types.ts';
import { p } from '../kit.ts';
/** What the combination moves send out. */
export const SHOTS2: Record<string, ProjSpec> = {
  crash: p(18, [-86, -4, 172, 78], 1, 26, 36, [3, 8], 9, 'H', { from: 1, to: 6, still: true }, { fly: true, low: true }), crash2: p(20, [-104, -10, 208, 124], 1, 42, 42, [3, 8.8], 12, 'B', { from: 1, to: 7, still: true }, { fly: true }),
  // Newton
  arc: p(38, [-20, -38, 42, 78], 1, 20, 24, [2.4, 1.6], 5, 'C', { vx: 10 }), arcU: p(38, [-20, -34, 42, 70], 1, 20, 26, [1.6, 4.6], 5, 'C', { vx: 8.6, vy: 5 }, { fly: true }), arcV: p(38, [-20, -34, 42, 70], 1, 20, 26, [1, 6], 5, 'C', { vx: 4.6, vy: 8.4 }, { fly: true }),
  wellB: p(28, [-112, -80, 224, 190], 1, 48, 50, [1, 9.6], 12, 'B', { from: 3, to: 9, still: true }, { fly: true }),
  appleA: p(80, [-9, -9, 18, 18], 1, 16, 26, [1.2, -3], 5, 'S', { vx: 1.4, vy: 2.4, g: .4 }, { fly: true }), appleB: p(80, [-9, -9, 18, 18], 1, 16, 26, [1.2, -3], 5, 'S', { vx: 3.6, vy: 2.8, g: .4 }, { fly: true }), appleC: p(80, [-9, -9, 18, 18], 1, 16, 26, [1.2, -3], 5, 'S', { vx: 6, vy: 3.2, g: .4 }, { fly: true }),
  globeN: { life: 90, box: [-30, -30, 60, 60], max: 0, vx: 1.6, vy: -2, g: .5, burst: 'crash2' },
  // Anning
  rift: p(36, [-26, 0, 56, 62], 1, 28, 36, [1.6, 7.2], 8, 'H', { vx: 8.6, roll: true }, { fly: true, low: true }),
  rockA: p(80, [-15, -15, 30, 30], 1, 19, 26, [3, 3.6], 7, 'S', { vx: 9.4, vy: 3.6, g: .42 }, { fly: true }), rockB: p(80, [-15, -15, 30, 30], 1, 19, 26, [3, 3.6], 7, 'S', { vx: 7.8, vy: 6.2, g: .42 }, { fly: true }), rockC: p(80, [-15, -15, 30, 30], 1, 19, 26, [3, 3.6], 7, 'S', { vx: 5.6, vy: 8.4, g: .42 }, { fly: true }),
  ammoB: p(110, [-26, -26, 52, 52], 4, 19, 24, [3.4, 1.4], 6, 'H', { vx: 6, vy: 3, g: .36, roll: true, solid: true }, { every: 9 }), ammoR: { life: 90, box: [-22, -22, 44, 44], max: 0, vy: -4, g: .42, onFoe: 460, spread: true, burst: 'ammoX' }, ammoX: p(18, [-50, -30, 100, 90], 1, 24, 34, [1.6, 6.4], 8, 'H', { from: 1, to: 6, still: true }, { fly: true }),
  ridge: p(58, [-96, 0, 224, 124], 1, 60, 44, [1.6, 9.8], 12, 'B', { from: 5, to: 20, still: true }, { fly: true, low: true }), ridgeL: p(58, [-96, 0, 224, 124], 1, 60, 44, [1.6, 9.8], 12, 'B', { from: 5, to: 20, still: true }, { fly: true, low: true }),
  volcano: p(62, [-44, 0, 88, 250], 6, 13, 40, [.4, 6.4], 5, 'H', { from: 8, to: 48, still: true, last: { fly: true, kb: [3.4, 10], stun: 50, lv: 'B', hs: 12, dmg: 40 } }, { every: 7, fly: true }),
  // Faraday
  ballE: p(120, [-22, -22, 44, 44], 5, 11, 24, [.5, 1.6], 4, 'E', { vx: 2.6, vy: -1.5 }, { every: 9, bind: true }), ballS: p(90, [-30, -30, 60, 60], 6, 11, 26, [.8, 2], 4, 'E', { vx: 5 }, { every: 7, bind: true }),
  skyB: p(26, [-34, -10, 68, 300], 1, 38, 42, [1.4, 8.2], 11, 'E', { from: 3, to: 9, still: true, onFoe: 460 }, { fly: true }), skyC: p(26, [-34, -10, 68, 300], 1, 34, 42, [1.2, 8.6], 11, 'E', { from: 3, to: 9, still: true }, { fly: true }),
  // Mozi
  arrowU: p(60, [-13, -9, 26, 18], 1, 14, 26, [1.2, 5.2], 4, 'S', { vx: 5.2, vy: 9.4 }, { fly: true }), arrowV: p(60, [-13, -9, 26, 18], 1, 14, 26, [1.2, 5.2], 4, 'S', { vx: 7.6, vy: 7 }, { fly: true }), arrowW: p(60, [-13, -9, 26, 18], 1, 14, 26, [1.2, 4.6], 4, 'S', { vx: 9.4, vy: 4.2 }, { fly: true }),
  spear: p(64, [-40, -11, 80, 22], 3, 21, 26, [4.6, 1.2], 7, 'H', { vx: 13 }, { every: 5 }), arrowT: p(60, [-14, -7, 28, 14], 1, 13, 20, [2.2, 0], 4, 'S', { vx: 10.5 }),
  stoneL: p(80, [-13, -13, 26, 26], 1, 19, 30, [1.4, -4], 7, 'S', { vx: .8, vy: 1.4, g: .4 }, { fly: true }), stoneM: p(80, [-13, -13, 26, 26], 1, 19, 30, [1.4, -4], 7, 'S', { vx: 3, vy: 1.8, g: .4 }, { fly: true }), stoneR: p(80, [-13, -13, 26, 26], 1, 19, 30, [1.4, -4], 7, 'S', { vx: 5.4, vy: 2.2, g: .4 }, { fly: true }),
  wallM: p(44, [-22, 0, 48, 96], 1, 46, 36, [8, 5], 11, 'H', { vx: 8.6, roll: true }, { fly: true }), wallT: p(40, [-22, 0, 46, 104], 1, 30, 36, [2, 8], 9, 'H', { from: 2, to: 10, still: true }, { fly: true, low: true }),
  birdM: p(90, [-15, -12, 30, 24], 1, 24, 26, [2, 3.2], 5, 'S', { home: 7.6 }, { fly: true }), gearB: p(80, [-34, -34, 68, 68], 5, 13, 26, [2.4, 1.6], 5, 'H', { vx: 5.4, roll: true }, { every: 8 }),
  // Galileo
  glintB: p(58, [-18, -12, 36, 24], 1, 19, 22, [2, 0], 5, 'C', { vx: 12.5 }, { mark: 1 }), glintC: p(58, [-18, -12, 36, 24], 1, 19, 24, [2, 4], 5, 'C', { vx: 11, vy: 4 }, { mark: 1, fly: true }),
  ballC: { life: 90, box: [-34, -34, 68, 68], max: 0, vy: -3, g: .5, onFoe: 420, spread: true, burst: 'crash2' }, bobB: p(56, [-22, -22, 44, 44], 1, 40, 34, [6, 5.4], 10, 'H', { vx: 11, vy: 3, g: .18 }, { fly: true, mark: 1 }),
  comet: p(50, [-28, -24, 56, 48], 1, 30, 34, [3.6, 6], 9, 'H', { vx: 8.6, vy: -7 }, { fly: true, mark: 1 }), moonF: { life: 90, box: [-22, -22, 44, 44], max: 0, vx: 1.2, vy: -2, g: .46, burst: 'crash' },
  worlds: p(84, [-15, -15, 30, 30], 1, 22, 28, [4, 3.6], 6, 'C', { from: 6, ring: 88 }, { fly: true, mark: 1 }),
  // Zhang Heng
  hoopU: p(70, [-18, -18, 36, 36], 2, 14, 26, [1, 5.4], 5, 'S', { vx: 4.4, vy: 9.6, g: .34 }, { every: 12, fly: true }), hoopB: p(84, [-22, -22, 44, 44], 3, 14, 24, [1.4, 1.2], 5, 'S', { vx: 17, turn: 30 }, { every: 10 }), hoopS: p(96, [-32, -32, 64, 64], 5, 14, 24, [1.4, 1.2], 5, 'H', { vx: 16, turn: 34 }, { every: 9 }), hoopD: p(60, [-20, -20, 40, 40], 2, 18, 28, [1, -5], 6, 'S', { vx: 1, vy: -8 }, { every: 10, fly: true }),
  toadJ: p(70, [-18, -12, 36, 38], 1, 28, 36, [2, 7.4], 8, 'H', { home: 10.5 }, { fly: true }), whirl: p(80, [-46, 0, 92, 160], 6, 9, 30, [.5, 5.6], 4, 'S', { vx: 4, roll: true }, { every: 8, fly: true }), waveG: p(44, [-26, 0, 52, 34], 1, 34, 38, [1.6, 8.4], 9, 'H', { vx: 10.5, roll: true }, { fly: true, low: true }), waveH: p(44, [-26, 0, 52, 34], 1, 34, 38, [1.6, 8.4], 9, 'H', { vx: -10.5, roll: true }, { fly: true, low: true }),
  // Leonardo
  screwB: p(84, [-28, -30, 56, 90], 6, 11, 28, [1, 4], 4, 'S', { vx: 4.6, vy: .4 }, { fly: true, every: 7 }), screwT: p(90, [-50, -40, 100, 140], 8, 11, 30, [1.2, 4.4], 4, 'S', { vx: 4.4, vy: .3 }, { fly: true, every: 6 }),
  ...Object.fromEntries([[-2.4, -7], [.6, -8], [3.4, -8], [6, -7], [8.4, -5.6]].map(([vx, vy], i) => ['quillR' + i, p(60, [-10, -10, 20, 20], 1, 11, 22, [1, 2.4], 3, 'S', { vx, vy }, { fly: true })])),
  cartB: p(26, [-88, -24, 176, 140], 1, 50, 44, [3, 8.6], 13, 'B', { from: 1, to: 7, still: true }, { fly: true }), gustA: p(44, [-30, -40, 60, 84], 1, 24, 28, [5, 3.4], 6, 'S', { vx: 9 }, { fly: true }),
  // Archimedes
  slab: p(70, [-24, -22, 48, 44], 1, 34, 32, [4, 5], 9, 'H', { vx: 8.4, vy: 5.4, g: .42 }, { fly: true }), ballF: { life: 90, box: [-30, -30, 60, 60], max: 0, vx: .8, vy: -2, g: .5, burst: 'crash2' }, tide: p(76, [-84, 0, 168, 104], 5, 14, 28, [5, 2.6], 5, 'C', { vx: 7.4, roll: true }, { every: 8 }),
  clawD: p(30, [-60, -10, 120, 90], 1, 46, 40, [2, 8], 12, 'B', { from: 8, to: 14, still: true, onFoe: 380 }, { fly: true }),
};
