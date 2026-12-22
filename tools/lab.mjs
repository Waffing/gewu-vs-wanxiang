/** Small scripted-battle helpers for tests and tuning. */
import { create, step } from '../src/sim/world.ts';
import { B } from '../src/sim/types.ts';
export { B, create, step };
export function arena(a = 'newton', b = 'anning', gap = 50, o = {}) {
  const w = create(a, b, { rounds: 2, time: 60, ...o }); while (w.ph !== 'fight') step(w, 0, 0); w.f[0].x = -gap / 2; w.f[1].x = gap / 2; step(w, 0, 0); return w;
}
/** script: [[tick, bits, length]] for player 1; p2 is the same for player 2. */
export function run(w, n, script = [], p2 = [], see) {
  const at = (s, t) => s.reduce((v, [q, b, l = 3]) => (t >= q && t < q + l ? v | b : v), 0); const ev = [];
  for (let t = 0; t < n; t++) { step(w, at(script, t), at(p2, t)); ev.push(...w.ev.map((e) => ({ ...e, t }))); see?.(w, t); } return ev;
}
