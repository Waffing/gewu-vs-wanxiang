import type { ProjSpec } from '../../sim/types.ts';
import { p } from '../kit.ts';
/** What the combination moves send out. */
export const SHOTS2: Record<string, ProjSpec> = {
  // Where a special from the air comes down
  meteor: p(26, [-112, -10, 224, 150], 1, 120, 56, [4.6, 8.6], 16, 'B', { from: 1, to: 8, still: true, sup: true }, { fly: true, hard: true, gd: 24 }), skyS: p(30, [-100, -10, 200, 330], 1, 114, 56, [3.6, 9], 16, 'E', { from: 2, to: 10, still: true, ground: true, sup: true }, { fly: true, hard: true, gd: 24 }),
  crash: p(18, [-86, -4, 172, 78], 1, 35, 36, [3, 8], 9, 'H', { from: 1, to: 6, still: true }, { fly: true, low: true }), crash2: p(20, [-104, -10, 208, 124], 1, 42, 42, [3, 8.8], 12, 'B', { from: 1, to: 7, still: true }, { fly: true }),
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
  hoopU: p(70, [-18, -18, 36, 36], 2, 14, 26, [1, 5.4], 5, 'S', { vx: 4.4, vy: 9.6, g: .34 }, { every: 12, fly: true }), hoopB: p(84, [-22, -22, 44, 44], 3, 14, 24, [1.4, 1.2], 5, 'S', { vx: 17, turn: 30 }, { every: 10 }), hoopS: p(96, [-32, -32, 64, 64], 5, 9.1, 24, [1.4, 1.2], 5, 'H', { vx: 16, turn: 34 }, { every: 9 }), hoopD: p(60, [-20, -20, 40, 40], 2, 32, 28, [1, -5], 6, 'S', { vx: 1, vy: -8 }, { every: 10, fly: true }),
  toadJ: p(70, [-18, -12, 36, 38], 1, 28, 36, [2, 7.4], 8, 'H', { home: 10.5 }, { fly: true }), whirl: p(80, [-46, 0, 92, 160], 6, 9, 30, [.5, 5.6], 4, 'S', { vx: 4, roll: true }, { every: 8, fly: true }), waveG: p(44, [-26, 0, 52, 34], 1, 34, 38, [1.6, 8.4], 9, 'H', { vx: 10.5, roll: true }, { fly: true, low: true }), waveH: p(44, [-26, 0, 52, 34], 1, 34, 38, [1.6, 8.4], 9, 'H', { vx: -10.5, roll: true }, { fly: true, low: true }),
  // Leonardo
  screwB: p(84, [-28, -30, 56, 90], 6, 11, 28, [1, 4], 4, 'S', { vx: 4.6, vy: .4 }, { fly: true, every: 7 }), screwT: p(90, [-50, -40, 100, 140], 8, 15.9, 30, [1.2, 4.4], 4, 'S', { vx: 4.4, vy: .3 }, { fly: true, every: 6 }),
  ...Object.fromEntries([[-2.4, -7], [.6, -8], [3.4, -8], [6, -7], [8.4, -5.6]].map(([vx, vy], i) => ['quillR' + i, p(60, [-10, -10, 20, 20], 1, 11, 22, [1, 2.4], 3, 'S', { vx, vy }, { fly: true })])),
  cartB: p(26, [-88, -24, 176, 140], 1, 50, 44, [3, 8.6], 13, 'B', { from: 1, to: 7, still: true }, { fly: true }), gustA: p(44, [-30, -40, 60, 84], 1, 24, 28, [5, 3.4], 6, 'S', { vx: 9 }, { fly: true }),
  // Archimedes
  slab: p(70, [-24, -22, 48, 44], 1, 34, 32, [4, 5], 9, 'H', { vx: 8.4, vy: 5.4, g: .42 }, { fly: true }), ballF: { life: 90, box: [-30, -30, 60, 60], max: 0, vx: .8, vy: -2, g: .5, burst: 'crash2' }, tide: p(76, [-84, 0, 168, 104], 5, 14, 28, [5, 2.6], 5, 'C', { vx: 7.4, roll: true }, { every: 8 }),
  clawD: p(30, [-60, -10, 120, 90], 1, 46, 40, [2, 8], 12, 'B', { from: 8, to: 14, still: true, onFoe: 380 }, { fly: true }),
  // Franklin
  jar: { life: 90, box: [-13, -13, 26, 26], max: 0, g: .36, lob: 30, burst: 'jarB' }, jarD: { life: 80, box: [-13, -13, 26, 26], max: 0, vx: 5, vy: -1.6, g: .42, burst: 'jarB' },
  jarB: p(28, [-50, -30, 100, 104], 3, 11.9, 28, [.7, 2.8], 4, 'E', { from: 1, to: 22, still: true }, { every: 7, fly: true }),
  kite: { life: 900, box: [-20, -20, 40, 44], max: 0, kite: [6.6, 172, 150], one: true, frail: true },
  skyF: p(28, [-46, -8, 92, 330], 1, 44, 42, [1.4, 8.4], 12, 'E', { from: 3, to: 10, still: true, ground: true }, { fly: true }), boltU: p(24, [-34, -8, 68, 300], 1, 16, 38, [.8, 7.4], 7, 'E', { from: 2, to: 8, still: true }, { fly: true }),
  batA: p(30, [-66, -8, 132, 240], 1, 43, 46, [5.6, 1.4], 9, 'E', { from: 2, to: 8, still: true, sup: true }, { bind: true, gd: 12 }), batB: p(30, [-78, -8, 156, 240], 1, 43, 46, [5.6, 1.4], 9, 'E', { from: 2, to: 8, still: true, sup: true }, { bind: true, gd: 12 }),
  batC: p(34, [-114, -8, 228, 260], 1, 112, 56, [4.6, 8], 15, 'B', { from: 2, to: 9, still: true, sup: true }, { fly: true, hard: true, gd: 20 }),
  storm: p(76, [-150, -80, 300, 330], 6, 23, 44, [0, 1.6], 5, 'E', { from: 4, sup: true, onFoe: 420, drag: 58, last: { fly: true, kb: [5, 9], stun: 60, hs: 20, lv: 'B', hard: true, dmg: 261 } }, { every: 10, bind: true, gd: 8 }),
  emberA: p(70, [-12, -12, 24, 24], 1, 14, 24, [1.2, 2.4], 4, 'E', { vx: 3.4, vy: -4.4 }, { fly: true }), emberB: p(70, [-12, -12, 24, 24], 1, 14, 24, [1.2, 2.4], 4, 'E', { vx: 6, vy: -4.4 }, { fly: true }), emberC: p(70, [-12, -12, 24, 24], 1, 14, 24, [1.2, 2.4], 4, 'E', { vx: 8.6, vy: -4.2 }, { fly: true }),
  // Alhazen
  image: { life: 480, box: [-18, 0, 36, 92], max: 0, still: true, one: true, image: true, frail: true },
  ray: p(42, [-26, -8, 52, 16], 1, 32, 21, [2.2, 0], 4, 'C', { vx: 15 }), rayA: p(40, [-22, -8, 44, 16], 1, 14, 22, [1.8, 1.4], 4, 'C', { vx: 13, vy: 3.6 }), rayB: p(40, [-22, -8, 44, 16], 1, 14, 22, [1.8, 1.4], 4, 'C', { vx: 13.6 }), rayC: p(40, [-22, -8, 44, 16], 1, 14, 22, [1.8, 1.4], 4, 'C', { vx: 13, vy: -1.6 }),
  rayD: p(46, [-20, -14, 40, 28], 1, 32, 25, [1.6, 2.4], 4, 'C', { vx: 10.6, vy: -7 }, { fly: true }),
  imgJ: p(16, [-14, 0, 92, 96], 1, 12, 20, [1.8, 1.4], 4, 'C', { from: 1, to: 6, still: true }), imgH: p(18, [-14, -4, 104, 104], 1, 20, 32, [3.6, 4.6], 7, 'H', { from: 1, to: 6, still: true }, { fly: true }),
  imgU: p(42, [-22, -8, 44, 16], 1, 11, 18, [1.6, 0], 3, 'C', { vx: 15 }), imgW: p(20, [-34, 0, 78, 150], 1, 15, 34, [1, 7.4], 6, 'C', { from: 1, to: 8, still: true }, { fly: true }),
  focus: p(44, [-40, -44, 80, 92], 4, 9.5, 28, [.2, 2], 4, 'C', { from: 12, to: 38, still: true, onFoe: 440 }, { every: 7, bind: true }), shaft: p(34, [-24, 0, 48, 280], 1, 16.2, 28, [.8, 2.6], 5, 'C', { from: 6, to: 14, still: true, onFoe: 420, spread: true }, { fly: true }),
  shadeA: p(46, [-100, -50, 200, 150], 3, 15, 46, [1.4, 2.2], 5, 'C', { vx: 13, sup: true, from: 2 }, { every: 7, bind: true, gd: 7 }), shadeB: p(46, [-100, -50, 200, 150], 3, 15, 46, [1.4, 2.2], 5, 'C', { vx: -13, sup: true, from: 2 }, { every: 7, bind: true, gd: 7 }),
  lumen: p(40, [-150, -30, 300, 300], 1, 240, 60, [5.6, 8.8], 20, 'B', { from: 5, to: 20, sup: true, onFoe: 440 }, { fly: true, hard: true, gd: 32 }),
  // Lovelace
  card: p(56, [-16, -11, 32, 22], 1, 32, 21, [2, 0], 4, 'S', { vx: 10.4 }), cardA: p(50, [-16, -11, 32, 22], 1, 13, 21, [1.6, 1.2], 4, 'S', { vx: 9.6, vy: 2.6 }), cardB: p(50, [-16, -11, 32, 22], 1, 13, 21, [1.6, 1.2], 4, 'S', { vx: 10.6 }), cardC: p(50, [-16, -11, 32, 22], 1, 13, 21, [1.6, 1.2], 4, 'S', { vx: 9.6, vy: -1.4 }),
  cardD: p(50, [-14, -12, 28, 24], 1, 31, 24, [1.6, 2.4], 4, 'S', { vx: 8.8, vy: -6.4 }, { fly: true }), colA: p(40, [-26, 0, 52, 140], 1, 26, 40, [1, 8.4], 8, 'H', { from: 1, to: 9, still: true }, { fly: true, low: true }),
  engine: { life: 260, box: [-26, 0, 52, 66], max: 0, still: true, one: true, engine: [20, 18], frail: true }, engineF: { life: 90, box: [-26, -20, 52, 60], max: 0, vx: 1.2, vy: -2, g: .46, burst: 'engineB' }, engineB: p(22, [-80, -4, 160, 110], 1, 38, 40, [2.6, 8.4], 11, 'B', { from: 1, to: 6, still: true }, { fly: true }),
  datC: p(50, [-17, -11, 34, 22], 1, 15, 22, [2.2, 0], 4, 'S', { vx: 11.5 }), datU: p(36, [-28, 0, 56, 150], 1, 19, 40, [.8, 8.2], 8, 'H', { from: 5, to: 12, still: true, onFoe: 420 }, { fly: true, low: true }), datG: p(70, [-22, 0, 44, 44], 2, 10, 26, [1.6, 3.4], 5, 'S', { vx: 7.6, roll: true }, { every: 9, fly: true, low: true }), datH: p(24, [-66, -20, 132, 120], 1, 25, 40, [3.6, 6.4], 10, 'B', { from: 5, to: 10, still: true, onFoe: 300 }, { fly: true }),
  gearL: p(80, [-26, -26, 52, 52], 3, 12, 26, [1.8, 2.2], 5, 'H', { vx: 6.4, vy: 3, g: .4, roll: true }, { every: 8, fly: true }),
  progA: p(56, [-110, -50, 220, 160], 4, 20, 46, [1.8, 2], 5, 'H', { vx: 12, sup: true, from: 2 }, { every: 7, bind: true, gd: 7 }), progB: p(56, [-110, -50, 220, 160], 4, 20, 46, [1.6, 2.2], 5, 'H', { vx: -12, sup: true, from: 2 }, { every: 7, bind: true, gd: 7 }),
  progC: p(52, [-140, -20, 280, 330], 1, 260, 60, [5, 9.4], 20, 'B', { from: 20, to: 28, sup: true, onFoe: 440 }, { fly: true, hard: true, gd: 34 }),
  // Mendeleev
  sodium: { life: 90, box: [-12, -12, 24, 24], max: 0, g: .36, lob: 28, burst: 'naB' }, naB: p(26, [-54, -30, 108, 108], 1, 27, 34, [2.4, 6], 8, 'H', { from: 1, to: 6, still: true }, { fly: true }), copper: p(46, [-24, 0, 52, 60], 1, 34, 34, [1.6, 6.8], 7, 'H', { vx: 8.8, roll: true }, { fly: true, low: true }), neon: p(38, [-38, -10, 76, 20], 3, 11.7, 21, [1.4, 0], 3, 'C', { vx: 12.5 }, { every: 4 }),
  neonD: p(44, [-26, -16, 52, 32], 2, 16.2, 25, [1.4, 2.2], 4, 'C', { vx: 9.4, vy: -6.6 }, { fly: true, every: 4 }), fount: p(46, [-36, 0, 72, 180], 4, 9.5, 34, [.6, 6.2], 4, 'C', { from: 2, to: 32, still: true }, { every: 7, fly: true }),
  naX: p(28, [-66, -20, 132, 140], 1, 40, 46, [2, 6.4], 10, 'B', { from: 1, to: 7, still: true }, { fly: true }), cuT: p(60, [-100, 0, 210, 180], 1, 84, 48, [1.6, 10], 14, 'B', { from: 3, to: 14, still: true }, { fly: true, low: true }), ringM: p(150, [-14, -14, 28, 28], 1, 13, 26, [3.6, 3.4], 5, 'C', { from: 6, ring: 76 }, { fly: true }),
  ...Object.fromEntries([[4.4, 2.6], [6.4, 1.6], [8.2, .8]].map(([vx, vy], i) => ['bub' + 'ABC'[i], p(80, [-15, -15, 30, 30], 1, 14, 26, [1.2, 3.4], 4, 'C', { vx, vy, g: .03 }, { fly: true })])), flaskF: { life: 90, box: [-18, -18, 36, 36], max: 0, vx: 2.6, vy: -2, g: .46, burst: 'flaskB' }, flaskB: p(30, [-70, -10, 140, 110], 1, 38, 38, [2.4, 8], 10, 'B', { from: 1, to: 7, still: true }, { fly: true }),
  table: p(78, [-160, -80, 320, 280], 7, 22, 44, [0, 1.6], 4, 'C', { from: 6, sup: true, onFoe: 420, drag: 60, last: { fly: true, kb: [6, 8.4], stun: 60, hs: 20, lv: 'B', hard: true, dmg: 280 } }, { every: 9, bind: true, gd: 7 }),
};
