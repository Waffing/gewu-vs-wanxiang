import type { Hit } from '../sim/types.ts';
/** How the whole game moves. Everything here acts on every fighter alike, so the pace can be set in one place; the move tables keep their own proportions.
 *  Body heights (about 88 units) are the measure: a jump clears two and a half of them, a run covers four and a half a second, a dash three in a quarter of a second. */
export const FEEL = {
  g: .46, run: 1.6, jump: 1.62, air: .56, fall: 19,
  /** Dash: speed, ticks at that speed, speed while braking, ticks in all. */ dash: [19.5, 12, 8, 16] as const,
  /** Blows: how far they push and how high they throw. */ push: 1.35, lift: 1.42,
  /** Steps, leaps and dives that belong to a move. */ step: 1.3, rise: 1.5, dive: 1.25,
  shot: 1.3, home: 1.2,
};
/** Both sides stand still for this long when a blow lands: a tap is felt, a heavy blow is seen. Rapid series keep their own beat. */
export const hold = (h: Hit): number => (h.every !== undefined && h.every <= 8 ? h.hs + 1 : h.lv === 'B' ? Math.round(h.hs * 1.55) : h.lv === 'H' ? Math.round(h.hs * 1.8) : Math.round(h.hs * 1.55));
/** Time stops when a special begins. The fighter winds up slowly inside that stillness: [ticks of stillness, one tick of movement in so many]. */
export const still = (n: number): [number, number] => { const k = n < 20 ? Math.max(3, Math.round(38 / n)) : 2; return [n * k, k]; };
/** Three weights of blow. A string of plain blows wears thin as it grows. A special is weighed once, when its first blow lands, and keeps that weight to the end, so its last blow is its greatest;
 *  the great one, for three bottles, hardly loses anything. cap: the most one combination can take off a full bar of 1000 with a blow of that weight in it. A second special in the same combination counts for less. */
export const TIER = [{ drop: .055, floor: .3, cap: 350 }, { drop: .035, floor: .62, cap: 500 }, { drop: .02, floor: .82, cap: 650 }] as const;
export const TWICE = .6;
/** Ticks after a shot has left the hand before its owner may run in behind it. */
export const CHASE = 6;
/** How much farther a finishing blow that strikes forward throws. */
export const FAR = 1.45;
/** The last heavy blow of a technique stops the whole world, shots included, while its picture goes on. Keys pressed meanwhile wait.
 *  Blows soon after one another stop it for less, so a long combination keeps its rhythm. */
export const IMPACT = { S: 10, H: 15, B: 23, sup: 30, again: .58, gap: 40, /** what is left of the stop for the two fighters alone */ rest: 2 };
