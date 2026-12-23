// Writes the timing of every technique to art/moves.json, so that the clips are drawn to the ticks at which the blows really fall.
import fs from 'node:fs'; import { FIGHTERS } from '../src/data/fighters.ts';
const out = {}; for (const [id, f] of Object.entries(FIGHTERS)) { out[id] = {}; for (const [k, m] of Object.entries(f.moves)) out[id][k] = { n: m.n, name: m.name, air: +!!m.air, hits: (m.hits ?? []).map((h) => [h.t[0], h.t[1], h.every ?? 0]), spawn: (m.spawn ?? []).map((s) => s[0]), boom: m.boom?.[0] ?? 0, trade: m.trade?.[0] ?? 0, grab: m.grab ?? null, warp: m.warp?.[0] ?? 0, mot: m.mot ?? [], cat: m.cat }; }
fs.writeFileSync(new URL('../art/moves.json', import.meta.url), JSON.stringify(out));
