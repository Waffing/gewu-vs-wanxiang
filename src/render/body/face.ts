/** Pixel faces in the manner of an action comic, turned three quarters: both eyes, a heavy upper lid, a sharp glance, strong brows. Every kind of eye is its own little drawing, so two people never look out of the same pair. */
import { TONES, type Raster } from './raster.ts';
import type { Joints } from './rig.ts';
import { rot2 } from './rig.ts';
import { D, type Eye, type Model } from './model.ts';
const col = (c: number[]) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0, K = col([18, 12, 26]), W = col([255, 255, 255]), LP = col([150, 62, 56]), IN = col([112, 24, 36]), RD = col([204, 52, 66]), GD = col([240, 190, 76]), GL = col([206, 236, 255]), RO = col([244, 140, 128]);
/** Marks: k ink, w white, i iris, b pupil, s skin in shade, d in deep shade, g spectacle rim, l glass. Rows run from top to bottom; the first letter stands one pixel behind the middle of the face. */
const EYES: Record<Eye, string[]> = {
  big: ['kkkkk.kkk', '.wib..wib', '.wii..wii', '..ii...i.'], lady: ['kkkkk.kkk', 'kkwib.wib', '..wib.wib', '..ii..ii.'], round: ['kkkk..kkk', '.wib..wib', '.wii..wii'], stern: ['kkkk..kkk', '.kwib.wib', '.ss....s.'],
  narrow: ['k........', '.kkkk.kkk', '..wib.wib'], old: ['kkkk..kkk', '.kwib.wib', '.sss..ss.'], heavy: ['kkkkk.kkk', '.dwib.wib', '.sds..sd.'], kind: ['.ggg..gg.', 'gwibgglbg', 'glllgglwg', '.ggg..gg.'], deep: ['kkkkk.kkk', 'kkwib.wib', '.ss......'], almond: ['kkkk..kkk', 'kkwib.wib', '..kkk.kk.'],
};
const SHUT = ['.........', '.kkk..kk.'], SPEC = ['.ggg..gg.', 'gkkkggkkg', 'glllgglwg', '.ggg..gg.'], SQUEEZE = ['kk.....kk', '..kk.kk..', 'kk.....kk'];
/** Brows as (u, v) dots: angry ones fall towards the nose. */
const BROW: Record<string, number[][]> = { a: [[-1, 4], [0, 3], [1, 3], [2, 2], [3, 2], [5, 2], [6, 3], [7, 3], [8, 4]], stern: [[-1, 3], [0, 3], [1, 2], [2, 2], [3, 2], [5, 2], [6, 2], [7, 3], [8, 3]], soft: [[0, 4], [1, 4], [2, 4], [5, 4], [6, 4]], n: [[-1, 3], [0, 4], [1, 4], [2, 3], [3, 3], [5, 3], [6, 4], [7, 4]], x: [[-1, 2], [0, 3], [1, 3], [2, 4], [5, 4], [6, 3], [7, 3]] };
const SOFT = 'big lady round kind', HARD = 'stern narrow deep heavy';
/** Draws the face on the finished picture, turned with the head and hidden where something covers it. mood: n calm, a fierce, x hurt, z closed, s smile. */
export function drawFace(c: Raster, J: Joints, M: Model, mood: string, tint: Uint32Array) {
  const L = M.face, a = (J.rot - J.ha) * D, S = c.k, h = M.hk * S, t = (m: number, i: number) => tint[m * TONES + i], SH = t(2, 0), MI = t(2, 1), LT = t(2, 2), LN = t(2, 3), white = L.eye === 'old', B = t(3, white ? 2 : 3), B2 = t(3, white ? 1 : 5), pick: Record<string, number> = { k: K, w: W, i: col(L.iris), b: col(L.iris.map((v) => v * .32)), s: SH, d: t(2, 5), g: GD, l: GL };
  const flat = Math.abs(a) < .4, o = rot2(.2, (L.y ?? 4) - 3, 0, a), X = Math.round(J.hd[0] * S + o[0] * h + c.ox) - 1, Y = Math.round(c.oy - J.hd[1] * S - o[1] * h), hz = J.hd[2] * S, at = (u: number, v: number) => { if (!flat) { const q = rot2(u, v, 0, a); u = Math.round(q[0]); v = Math.round(q[1]); } const x = X + u, y = Y - v; return x > 1 && x < c.w - 1 && y > 1 && y < c.h - 1 ? y * c.w + x : 0; }, skin = (i: number) => c.m[i] === 2 && c.z[i] > hz - 3;
  // flat, clean skin: shade only under the hair, below the jaw and at the front edge
  const N: number[] = []; for (let v = 13; v > -13; v--) for (let u = -8; u < 12; u++) { const i = at(u, v); if (!i || !skin(i) || c.px[i] === LN) continue; N.push(i, c.m[i - c.w] === 3 || c.m[i - 2 * c.w] === 3 || v < (L.eye === 'lady' ? -9 : -9.4) ? SH : u < 3 && v < -2 && v > -6 && c.m[i - 1] === 2 && c.z[i - c.w] > -9000 ? LT : MI); } for (let i = 0; i < N.length; i += 2) c.px[N[i]] = N[i + 1];
  const put = (u: number, v: number, k: number, any = false) => { const i = at(u, v); if (i && (any ? c.z[i] > hz - 3 : skin(i) || c.m[i] === 3 && c.z[i] > hz - 3 && c.z[i] < hz + 6 * S)) c.px[i] = k; }, art = (u: number, v: number, R: string[], any = false) => R.forEach((s, r) => { for (let i = 0; i < s.length; i++) if (s[i] !== '.') put(u + i, v - r, pick[s[i]], any); });
  if ((L.age ?? 0) > 0) { put(1, -3, SH); put(2, -4, SH); } if ((L.age ?? 0) > 1) { put(-1, 0, SH); put(5, 6, SH); put(4, 6, SH); put(3, 6, SH); } if (L.blush) { put(0, -3, RO); put(1, -3, RO); }
  art(-1, L.glasses ? 2 : 1, mood === 'x' ? (L.glasses ? SPEC : SQUEEZE) : mood === 'z' ? (L.glasses ? SPEC : SHUT) : EYES[L.eye], L.glasses);
  const up = L.glasses || L.eye === 'big' ? 1 : 0; for (const [u, v] of BROW[mood === 'a' || mood === 'x' ? mood : HARD.includes(L.eye) ? 'stern' : SOFT.includes(L.eye) ? 'soft' : 'n']) { put(u, v + up, B); if (L.thick) put(u, v + up + 1, B2); }
  put(6, -2, SH); put(6, -3, SH); put(5, -3, t(2, 5));
  const m = L.mouth ?? 'skin'; if (mood === 'a') art(3, m === 'beard' ? -6 : -5, ['kwwk', '.kk.']); else if (mood === 'x') { put(3, -6, K); put(4, -5, K); put(5, -5, K); put(6, -6, K); put(4, -6, W); put(5, -6, IN); }
  else if (m === 'lips') { put(4, -6, RD); put(5, -6, RD); if (mood === 's') put(3, -5, RD); } else if (m === 'skin') { put(3, -6, LP); put(4, -6, K); put(5, -6, K); if (mood === 's') { put(6, -5, K); put(3, -6, K); put(2, -5, LP); } }
}
