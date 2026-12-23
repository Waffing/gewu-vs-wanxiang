import type { Move } from '../../sim/types.ts';
import { faraday, galileo, newton, zhangheng } from './gewu.ts';
import { alhazen, franklin, lovelace, mendeleev } from './last.ts';
import { SETS } from './sets.ts';
import { anning, archimedes, davinci, mozi } from './wanxiang.ts';
/** Combination moves: throws, follow-ups, air strings and the stronger set used while transformed. */
export const COMBOS: Record<string, Record<string, Move>> = { newton, anning, faraday, mozi, galileo, zhangheng, davinci, archimedes, franklin, alhazen, lovelace, mendeleev };
/** Presses that carry an older move into a new one. */
export const LINKS: Record<string, Record<string, NonNullable<Move['then']>>> = Object.fromEntries([['newton', 21, 12, 20], ['anning', 20, 14, 28], ['faraday', 17, 12, 0], ['mozi', 24, 12, 18], ['galileo', 18, 22, 18], ['zhangheng', 20, 12, 16], ['davinci', 18, 12, 20], ['archimedes', 22, 10, 26], ['franklin', 18, 20, 17], ['alhazen', 17, 20, 17], ['lovelace', 15, 19, 0], ['mendeleev', 20, 20, 18]].map(([id, u, wu, su]) => [id, { u: [['U', 'u2', u]], wu: [['U', 'wu2', wu]], ...(su ? { su: [['U', 'su2', su]] } : {}) }] as [string, Record<string, NonNullable<Move['then']>>]));
/** Larger pictures for the moves that were there before, so that nothing looks small beside the new ones. */
const EXTRA: Record<string, Record<string, NonNullable<Move['big']>>> = {
  newton: { u: [[11, 'flareS', 40, 48, 70]], wu: [[5, 'cresU', 8, 56, 100]], su: [[15, 'ringB', 60, 50, 60]], au: [[10, 'ringS', 26, 20]] }, anning: { u: [[13, 'dirt', 40, 0, 110]], wu: [[8, 'ringS', 0, 50]], su: [[13, 'crackB', 40, 0]], au: [[10, 'ringS', 10, 20]] },
  faraday: { u: [[11, 'boltH', 22, 52, 50]], wu: [[8, 'boltTrail', 0, 40], [16, 'sparks', 0, 40]], su: [[12, 'ringS', 58, 24]], su2: [[9, 'sparks', 20, 56]], au: [[10, 'sparks', 50, -20]] }, mozi: { u: [[10, 'gearS', 0, 52, 90]], wu: [[7, 'cresU', 0, 56, 105]], su: [[13, 'wave', 70, 0, 60]], au: [[9, 'gearS', 0, 40, 70]] },
  galileo: { u: [[12, 'flareS', 42, 56, 80]], wu: [[13, 'ringS', 0, 50, 120]], su: [[13, 'ringS', 20, 70]], au: [[12, 'flareS', 30, 20, 60]] }, zhangheng: { u: [[12, 'ringS', 32, 40, 110]], wu: [[7, 'windF', 0, -30, 60]], su: [[13, 'dirt', 40, 0, 70]], wi: [[13, 'brass', 0, 60, 150]], au: [[10, 'ringS', 16, 20]] },
  davinci: { u: [[11, 'ringS', 42, 50, 110]], wu: [[6, 'windF', 0, -30, 58]], su: [[13, 'ringS', 40, 20]], wi: [[12, 'windF', 0, -10, 110], [12, 'feathers', 0, 60, 110]], aj3: [[6, 'cresD', 8, 40, 105]], asj: [[7, 'streak', 0, 40], [7, 'feathers', 0, 40, 50]], awu: [[5, 'windF', 0, -30, 55]], asu: [[10, 'ringS', 0, 60]] }, archimedes: { u: [[12, 'crown', 40, 26, 50]], wu: [[7, 'crown', 0, -30, 80]], su: [[11, 'gearS', 20, 70, 80]], wi: [[13, 'crown', 40, 0, 130]], au: [[11, 'cresD', 10, 20, 130]] },
};
/** Joins everything onto a fighter's own list. */
export function equip(id: string, M: Record<string, Move>) {
  for (const k in LINKS[id]) M[k].then = LINKS[id][k]; Object.assign(M, COMBOS[id]); if (!M.aj.chain) M.aj.chain = 'aj2'; for (const T of [EXTRA, SETS]) for (const k in T[id]) M[k].big = [...(M[k].big ?? []), ...T[id][k]];
  for (const k of ['i', 'wi', 'si', 'wi2']) { const m = M[k], L = m?.hits?.at(-1); if (!m || m.big?.some((b) => b[1] === 'sigil')) continue; const t0 = m.frz?.[0] ?? 6; m.big = [...(m.big ?? []), [Math.max(2, t0), 'sigil', 0, 0, k === 'si' ? 210 : 150]]; if (L) { const x = L.box[0] + L.box[2] / 2; m.big.push([L.t[0], 'wave', Math.min(90, x), 0, k === 'si' ? 210 : 120], [L.t[0], 'boom', Math.min(110, Math.max(30, x)), 56, k === 'si' ? 190 : 120]); } }
}
