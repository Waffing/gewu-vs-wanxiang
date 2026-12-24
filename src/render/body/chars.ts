/** Everybody who can be drawn: twelve fighters and three helpers. Each has a build, a head, a face and clothes of their own. */
import type { Model } from './model.ts';
import { anning, faraday, mozi, newton } from './chars1.ts';
import { archimedes, davinci, galileo, zhangheng } from './chars2.ts';
import { alhazen, franklin, lovelace, mendeleev } from './chars3.ts';
import { copernicus, darwin, volta } from './helpers.ts';
const ALL: Record<string, Model> = { newton, anning, faraday, mozi, galileo, zhangheng, davinci, archimedes, franklin, alhazen, lovelace, mendeleev, volta, darwin, copernicus };
for (const m of Object.values(ALL)) m.dim = { ...m.dim, neck: m.dim.neck - (1 - m.hk) * 8 };
export const MODELS = ALL;
