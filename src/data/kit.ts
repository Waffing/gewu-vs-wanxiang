import type { Hit, ProjSpec } from '../sim/types.ts';
/** Short forms for the move tables. */
export const h = (t: [number, number], box: Hit['box'], dmg: number, stun: number, kb: [number, number], hs: number, lv: Hit['lv'], o: Partial<Hit> = {}): Hit => ({ t, box, dmg, stun, kb, hs, lv, ...o });
export const p = (life: number, box: ProjSpec['box'], max: number, dmg: number, stun: number, kb: [number, number], hs: number, lv: Hit['lv'], o: Partial<ProjSpec> = {}, x: Partial<Hit> = {}): ProjSpec => ({ life, box, max, hit: { dmg, stun, kb, hs, lv, ...x }, ...o });
