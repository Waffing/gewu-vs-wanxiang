/** What the combination moves look like: each name used in a move's `big` list is a small arrangement of large effects. */
import { FIGHTERS } from '../data/fighters.ts';
import type { Fighter } from '../sim/types.ts';
import { BLUE, type Big, DUST, GOLD, PALE, tones } from './big.ts';
import type { Scene } from './scene.ts';

export type Pair = [number[], number[]];
export const SAND: Pair = [[.44, .25, .13], [.93, .7, .4]], WATER: Pair = [[.07, .36, .64], [.36, .8, .97]], BRASS: Pair = [[.56, .31, .08], [1, .8, .32]], WOOD: Pair = [[.42, .2, .1], [.9, .6, .3]], SEPIA: Pair = [[.36, .17, .08], [.9, .62, .32]], STAR: Pair = [[.36, .22, .76], [.86, .8, 1]], LAVA: Pair = [[.86, .24, .06], [1, .72, .2]], ROSE: Pair = [[.72, .16, .5], [1, .55, .8]], LEAF: Pair = [[.2, .5, .2], [.7, .95, .5]];
const col = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
/** The matter each fighter works with. */
export const MATTER: Record<string, Pair> = { newton: tones(col(FIGHTERS.newton.color)), anning: SAND, faraday: BLUE, mozi: WOOD, galileo: STAR, zhangheng: BRASS, davinci: SEPIA, archimedes: WATER };
export interface At { s: Scene; f: Fighter; x: number; y: number; d: 1 | -1; k: number; c: Pair }
type Draw = (a: At) => void;
const H = Math.PI / 2, up = (n: number) => Math.sqrt(n), rnd = (n: number) => (Math.random() - .5) * n;
const on = (a: At): Partial<Big> => ({ follow: a.f, ox: a.x - a.f.x, oy: a.y - a.f.y }), quake = (s: Scene, v: number) => { s.shake = Math.max(s.shake, v); };
const ray = (a: At, kind: 'beam' | 'spectrum' | 'bolt', len: number, h: number, d: number, c = a.c, o: Partial<Big> = {}) => a.s.big.add(kind, a.x + a.d * len / 2, a.y, a.d * len / 2, h, d, c, { hold: a.f, ...o });
const span = (k: number, a: number, b: number, c: number) => (k < .6 ? a : k < 1.6 ? b : c);

export const BIGFX: Record<string, Draw> = {
  shield(a) { a.s.big.add('sigil', a.x + a.d * 8, a.y, 62 * a.k, 62 * a.k, 30, a.c, { ...on(a), hold: a.f }); a.s.big.add('ring', a.x, a.y, 74 * a.k, 74 * a.k, 18, a.c, on(a)); },
  force(a) { a.s.big.add('power', a.x, a.y, 118 * a.k, 100 * a.k, 28, a.c); a.s.big.add('ring', a.x, a.y, 150 * a.k, 122 * a.k, 24, a.c); quake(a.s, 9); },
  boom(a) { a.s.big.add('boom', a.x, a.y, 92 * a.k, 86 * a.k, 36, a.c); a.s.big.add('ring', a.x, a.y, 124 * a.k, 98 * a.k, 22, a.c); quake(a.s, 6 + 6 * a.k); },
  spectrum(a) { ray(a, 'spectrum', span(a.k, 170, 500, 720), a.k < .6 ? 24 : 34 * a.k, a.k < .6 ? 16 : a.k < 1.2 ? 32 : a.k < 2 ? 24 : 40); quake(a.s, a.k > 2 ? 12 : 6); },
  beamB(a) { ray(a, 'beam', 760, 27 * a.k, 32, [[.07, .28, .86], [.36, .82, 1]]); quake(a.s, 13); }, beamW(a) { ray(a, 'beam', 440, 34 * a.k, 30, WATER); ray(a, 'spectrum', 440, 8 * a.k, 30, WATER, { a: .55 }); quake(a.s, 7); },
  beamG(a) { ray(a, 'beam', 580, 34 * a.k, 40, GOLD); a.s.big.add('fan', a.x + a.d * 90, a.y, a.d * 90, 60 * a.k, 36, GOLD, { a: .35, back: true }); quake(a.s, 9); },
  galaxy(a) { ray(a, 'beam', 700, 36 * a.k, 40, STAR); for (let i = 0; i < 6; i++) a.s.big.add('ink', a.x + a.d * (70 + i * 112), a.y + rnd(26), 40 * up(a.k), 34 * up(a.k), 24, i % 2 ? STAR : ROSE, { t: -i * 4 }); quake(a.s, 11); },
  streak(a) { a.s.big.add('beam', a.x - a.d * 66, a.y, a.d * -78, 15 * a.k, 18, a.c, { follow: a.f, ox: -a.d * 66, oy: a.y - a.f.y, back: true, hold: a.f }); for (let i = 0; i < 4; i++) a.s.add('speed', a.x - a.d * i * 26, a.y + rnd(56), 5, a.d, { al: .9, s: 1.5 }); },
  cres(a) { a.s.big.add('slash', a.x, a.y, a.d * 92 * a.k, 58 * a.k, 17, a.c, { hold: a.f }); }, cresU(a) { a.s.big.add('slash', a.x + a.d * 4, a.y + 8, a.d * 96 * a.k, -96 * a.k, 19, a.c, { r: a.d * .5, hold: a.f }); }, cresD(a) { a.s.big.add('slash', a.x, a.y, a.d * 92 * a.k, 92 * a.k, 18, a.c, { r: -a.d * .3, hold: a.f }); },
  prismRing(a) { [ROSE, GOLD, LEAF, PALE].forEach((c, i) => a.s.big.add('slash', a.x, a.y, a.d * (74 + i * 14) * a.k, (74 + i * 14) * a.k, 17, c, { ...on(a), r: i * 1.57, t: -i * 2, hold: a.f })); },
  implode(a) { a.s.big.add('implode', a.x, a.y, 92 * a.k, 92 * a.k, 17, a.c, on(a)); a.s.big.add('flare', a.x, a.y, 60 * a.k, 60 * a.k, 18, a.c, on(a)); },
  boltH(a) { ray(a, 'bolt', span(a.k, 170, 440, 760), 48 * a.k, 16, BLUE); if (a.k > .6) ray(a, 'bolt', span(a.k, 170, 440, 760), 70 * a.k, 12, BLUE, { t: -3 }); quake(a.s, 5 + 3 * a.k); },
  boltV(a) { a.s.big.add('bolt', a.x, a.y + 190, 200, 58 * a.k, 18, BLUE, { r: H }); a.s.big.add('burst', a.x, a.y + 14, 70 * a.k, 70 * a.k, 16, BLUE); quake(a.s, 8); },
  boltTrail(a) { for (let i = 0; i < 3; i++) a.s.big.add('bolt', a.x - a.d * 46, a.y + (i - 1) * 16, 62, 30, 14, BLUE, { follow: a.f, ox: -a.d * 46, oy: a.y - a.f.y + (i - 1) * 16, r: rnd(.5), t: -i * 3, back: i === 1 }); },
  sparks(a) { for (let i = 0; i < 4; i++) a.s.big.add('bolt', a.x, a.y, 58, 34, 12, BLUE, { r: i * .8 + rnd(.4), t: -i * 2 }); for (let i = 0; i < 3; i++) a.s.add('zap', a.x + rnd(50), a.y + rnd(60), 2.4, a.d, { s: 1.2, r: rnd(6) }); },
  ringS(a) { a.s.big.add('ring', a.x, a.y, 52 * a.k, 46 * a.k, 18, a.c); }, ringB(a) { a.s.big.add('ring', a.x, a.y, 130 * a.k, 112 * a.k, 22, a.c); a.s.big.add('burst', a.x, a.y, 86 * a.k, 86 * a.k, 18, a.c); },
  hole(a) { a.s.big.add('hole', a.x, a.y, 110 * a.k, 110 * a.k, 36, a.c, { back: true, hold: a.f }); },
  wave(a) { const h = 30 * up(a.k); a.s.big.add('wave', a.x, a.y + h * .8, 165 * a.k, h, 32, DUST); a.s.add('dustB', a.x, a.y, 3, 1, { s: 1.3 }); quake(a.s, 9); },
  fan(a) { a.s.big.add('fan', a.x + a.d * 100 * a.k, a.y, a.d * 100 * a.k, 80 * a.k, 34, a.c, { hold: a.f }); },
  fallTrail(a) { a.s.big.add('beam', a.x, a.y + 62, 96, 20, 24, a.c, { follow: a.f, ox: 0, oy: a.y - a.f.y + 62, r: H, back: true }); a.s.big.add('ring', a.x, a.y, 58, 20, 16, a.c); },
  sigil(a) { a.s.big.add('sigil', a.x, a.y + 4, 118 * a.k, 118 * a.k * .3, 48, a.c, { back: true, hold: a.f }); }, sigilV(a) { a.s.big.add('sigil', a.x, a.y, 88 * a.k, 88 * a.k, 40, a.c, { hold: a.f, back: a.k > 1.4, seed: .3 }); }, square(a) { a.s.big.add('sigil', a.x, a.y, 74 * a.k, 74 * a.k, 40, [a.c[0], [1, .9, .7]], { hold: a.f, seed: .1, r: .78, back: a.k > 1.4 }); },
  rain(a) { a.s.big.add('rain', a.x, a.y + 130, 105 * a.k, 132, 42, a.c, { back: true }); }, orb(a) { a.s.big.add('orb', a.x, a.y, 92 * a.k, 92 * a.k, 44, GOLD, { back: true }); a.s.big.add('flare', a.x, a.y, 150 * a.k, 150 * a.k, 40, GOLD, { back: true }); },
  ball(a) { a.s.big.add('orb', a.x, a.y, 96 * a.k, 82 * a.k, 28, BLUE, { a: .42, back: true }); a.s.big.add('sigil', a.x, a.y, 78 * a.k, 68 * a.k, 28, BLUE); for (let i = 0; i < 8; i++) a.s.big.add('bolt', a.x, a.y, 92 * a.k, 40 * up(a.k), 13, BLUE, { r: i * .82, t: -i * 2.6 }); quake(a.s, 10); },
  pillarX(a) { a.s.big.add('pillar', a.x, a.y + 150, 52 * a.k, 152, 32, STAR); a.s.big.add('rain', a.x, a.y + 150, 46 * a.k, 150, 34, STAR); a.s.big.add('flare', a.x, a.y + 30, 80 * a.k, 80 * a.k, 26, STAR); }, pillarW(a) { const h = 110 * up(a.k) * 1.2; a.s.big.add('pillar', a.x, a.y + h, 52 * a.k, h, 34, WATER); a.s.big.add('crown', a.x, a.y + 34, 66 * a.k, 36, 30, WATER); },
  comet(a) { a.s.big.add('beam', a.x - a.d * 44, a.y + 52, 104, 22, 22, STAR, { follow: a.f, ox: a.x - a.f.x - a.d * 44, oy: a.y - a.f.y + 52, r: a.d > 0 ? 2.27 : .87, back: true }); a.s.big.add('burst', a.x, a.y, 60, 60, 18, STAR, on(a)); },
  flareS(a) { a.s.big.add('flare', a.x, a.y, 90 * a.k, 90 * a.k, 22, a.c); },
  brass(a) { for (const r of [.45, -.5]) a.s.big.add('sigil', a.x, a.y, 92 * a.k, 30 * a.k, 28, BRASS, { ...on(a), r, hold: a.f }); a.s.big.add('ring', a.x, a.y, 104 * a.k, 84 * a.k, 22, BRASS); },
  windF(a) { a.s.big.add('twist', a.x, a.y + 62 * a.k, 62 * a.k, 82 * a.k, 32, PALE, { ...on(a), oy: a.y - a.f.y + 62 * a.k, hold: a.f }); },
  rocks(a) { a.s.big.add('rocks', a.x, a.y + 74 * a.k, 112 * a.k, 76 * a.k, 46, SAND); a.s.bits('shard', 8, a.x, a.y + 10, 6); quake(a.s, 10); },
  dirt(a) { a.s.big.add('crown', a.x, a.y + 36 * a.k, 62 * a.k, 38 * a.k, 26, SAND); a.s.bits('shard', 5, a.x, a.y + 8, 4); quake(a.s, 5); }, crackB(a) { for (let i = 0; i < 4; i++) a.s.big.add('crown', a.x + a.d * i * 42, a.y + 22, 36, 24, 20, SAND, { t: -i * 3 }); quake(a.s, 7); },
  sea(a) { a.s.big.add('sea', a.x, a.y + 78 * a.k, a.d * 128 * a.k, 82 * a.k, 54, WATER, { back: true }); quake(a.s, 7); }, crown(a) { a.s.big.add('crown', a.x, a.y + 66 * a.k, 88 * a.k, 70 * a.k, 32, WATER); quake(a.s, 5); },
  gearS(a) { a.s.big.add('gear', a.x, a.y, 58 * a.k, 58 * a.k, 32, WOOD, { ...on(a), back: true, hold: a.f }); }, gear(a) { a.s.big.add('gear', a.x, a.y, 74 * a.k, 74 * a.k, 42, BRASS, { back: true, hold: a.f }); quake(a.s, 4); },
  feathers(a) { a.s.bits('feather', 12 * a.k, a.x, a.y, 5 * a.k, { g: .1, life: 40 }); a.s.big.add('ring', a.x, a.y, 90 * a.k, 74 * a.k, 20, PALE, on(a)); }, ink(a) { a.s.big.add('ink', a.x, a.y, 84 * a.k, 84 * a.k, 36, SEPIA, { hold: a.f }); },
};
