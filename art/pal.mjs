/** Prints the colours of every model (shade, body, light, line, glint per material) for the portraits. */
import { AIDS, FIGHTERS } from '../src/data/fighters.ts';
import { MODELS } from '../src/render/body/chars.ts';
const hex = (v) => [v & 255, v >> 8 & 255, v >> 16 & 255], tones = (P) => Array.from({ length: P.length / 5 }, (_, i) => [0, 1, 2, 3, 4].map((t) => hex(P[i * 5 + t])));
console.log(JSON.stringify(Object.fromEntries(Object.entries(MODELS).map(([k, m]) => [k, { pal: tones(m.pal), alt: tones(m.alt), color: (FIGHTERS[k] ?? AIDS[k]).color }]))));
