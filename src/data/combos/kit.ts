import type { Hit, Move } from '../../sim/types.ts';
import { h } from '../kit.ts';
export type Seg = [string, number, number, number, number];
/** A borrowed clip whose blow falls at tick s: its wind-up fills 0..s, the rest runs out to n. */
export const at = (src: string, strike: number, end: number, s: number, n: number, from = 0): Seg[] => [[src, from, strike, 0, s], [src, strike, end, s, n]];
export const mv = (name: string, key: string, n: number, cat: Move['cat'], o: Partial<Move>): Move => ({ name, key, n, cat, ...o });
/** Second and third blow in the air: the second keeps the foe up, the third drives it into the ground. */
export const air2 = (R: number, dmg: number, lv: Hit['lv'], clip: Seg[], o: Partial<Move> = {}): Move => mv('空中二段', '空中 J J', 24, 0, { air: true, hits: [h([6, 10], [-10, -14, R, 104], dmg, 26, [2, 3.8], 5, lv, { fly: true })], cancel: 9, chain: 'aj3', clip, se: [[5, 'swing']], ...o });
export const air3 = (name: string, R: number, dmg: number, clip: Seg[], o: Partial<Move> = {}): Move => mv(name, '空中 J J J', 36, 0, { air: true, hits: [h([11, 15], [-18, -40, R + 14, 132], dmg, 36, [3.6, -11], 9, 'H', { fly: true })], cancel: 16, clip, rot: [[1, 11, -360]], se: [[9, 'swingH']], ...o });
/** Down like a stone, with a shock where it lands. */
export const dive = (name: string, dmg: number, vx: number, vy: number, crash: string, clip: Seg[], o: Partial<Move> = {}): Move => mv(name, '空中 S+J', 60, 1, { air: true, hits: [h([9, 56], [-34, -34, 80, 92], dmg, 34, [2.6, 6.4], 8, 'H', { fly: true })], mot: [[1, 9, 0, .7], [9, 58, vx, vy]], landLag: 13, crash, clip, se: [[8, 'swingH']], ...o });
export { h };
