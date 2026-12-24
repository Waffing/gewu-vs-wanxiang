/** Pixel faces in the manner of an action comic: a heavy upper lid, a sharp glance, strong brows. Every kind of eye is its own little drawing, so two people never look out of the same pair. */
import type { Raster } from './raster.ts';
import type { Joints } from './rig.ts';
import { rot2 } from './rig.ts';
import { D, type Eye, type Model } from './model.ts';
const col = (c: number[]) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0, K = col([18, 12, 26]), W = col([255, 255, 255]), LP = col([150, 62, 56]), IN = col([112, 24, 36]), TG = col([226, 104, 94]), RD = col([204, 52, 66]), GD = col([240, 190, 76]), GL = col([206, 236, 255]);
/** Marks: k ink, w white, i iris, s skin in shade, g spectacle rim, l glass. Rows run from top to bottom; the first number is u of the first letter, the second v of the first row. */
const EYES: Record<Eye, { open: [number, number, string[]]; shut: [number, number, string[]] }> = {
  big: { open: [0, 2, ['.kkk..kk', '.kwi..wi', '..wi..wi']], shut: [1, 0, ['kkk..kk']] },
  lady: { open: [0, 2, ['kkkk..kk', '.kwi..wi', '..wi..wi']], shut: [0, 1, ['k.......', '.kkk..kk']] },
  round: { open: [1, 2, ['kkk..kk', 'kwi..wi', '.kk..k.']], shut: [1, 0, ['kkk..kk']] },
  stern: { open: [1, 1, ['kkk..kk', 'swi..wi', '.ss..s.']], shut: [1, 0, ['kkk..kk']] },
  narrow: { open: [0, 2, ['k.......', '.kkk..kk', '..wi..wi']], shut: [0, 1, ['k.......', '.kkk..kk']] },
  old: { open: [1, 1, ['kkk..kk', '.wi..wi', 'sss..s.']], shut: [1, 0, ['kkk..kk', '.ss....']] },
  heavy: { open: [1, 1, ['kkk..kk', 'kwi..wi', '.ss..s.']], shut: [1, 0, ['kkk..kk', 'sss....']] },
  kind: { open: [0, 2, ['.ggg..gg', 'gwllg.wl', 'gllig.li', '.ggg..gg']], shut: [0, 2, ['.ggg..gg', 'gkkkg.kk', 'glllg.ll', '.ggg..gg']] },
  deep: { open: [1, 1, ['kkk..kk', 'kwi..wi', 's.......']], shut: [1, 0, ['kkk..kk']] },
  almond: { open: [0, 1, ['kkkk..kk', '.kwi..wi', '..kk..k.']], shut: [0, 1, ['kkkk..kk']] },
};
/** Draws the face on the finished picture, turned with the head and hidden where something covers it. mood: n calm, a fierce, x hurt, z closed, s smile. */
export function drawFace(c: Raster, J: Joints, M: Model, mood: string, tint: Uint32Array) {
  const L = M.face, a = (J.rot - J.ha) * D, S = c.k, h = M.hk, hx = J.hd[0] * S, hy = J.hd[1] * S, hz = J.hd[2] * S, I = col(L.iris), B = tint[3 * 5 + 3], B2 = tint[3 * 5], SH = tint[2 * 5], Y = L.y ?? 4, m = L.mouth ?? 'skin', pick: Record<string, number> = { k: K, w: W, i: I, s: SH, g: GD, l: GL };
  const put = (u: number, v: number, k: number, any = false) => { const q = rot2(u - .6, v, 0, a), x = Math.floor(hx + q[0] * h + c.ox), y = Math.floor(c.oy - hy - q[1] * h), i = y * c.w + x; if (x > 0 && x < c.w && y > 0 && y < c.h && (any || c.m[i] === 2 || c.m[i] === 3) && c.z[i] > hz - 2) c.px[i] = k; }, art = ([u, v, R]: [number, number, string[]], any = false) => R.forEach((s, r) => { for (let i = 0; i < s.length; i++) if (s[i] !== '.') put(u + i, v - r, pick[s[i]], any); }), brow = (P: [number, number][]) => { for (const [u, v] of P) { put(u, Y + v - 1, B); if (L.thick) put(u, Y + v, B2); } }, E = EYES[L.eye];
  if ((L.age ?? 0) > 0) { put(1, -3, SH); put(2, -4, SH); } if ((L.age ?? 0) > 1) { put(0, -1, SH); put(5, Y + 2, SH); put(4, Y + 2, SH); } if (L.blush) { const F = col([236, 132, 112]); put(0, -2, F); put(1, -2, F); put(7, -2, F); }
  if (mood === 'x') { if (L.glasses) art(E.shut, true); else for (const [u, v] of [[1, 1], [2, 0], [3, 0], [6, 0], [7, 1]]) put(u, v, K); brow([[1, -1], [2, 0], [3, 1], [6, 1], [7, 0]]); put(3, -5, m === 'beard' ? K : LP); put(4, -5, K); put(5, -5, K); put(4, -6, IN); return; }
  art(mood === 'z' ? E.shut : E.open, L.glasses);
  if (mood === 'a') brow([[0, 1], [1, 1], [2, 0], [3, -1], [6, -1], [7, 0], [8, 1]]); else if (mood === 's') brow([[1, 0], [2, 1], [3, 1], [6, 1], [7, 0]]); else brow([[0, 1], [1, 1], [2, 0], [3, 0], [6, 0], [7, 1]]);
  if (mood === 'a') { put(3, -4, K); put(4, -4, W); put(5, -4, W); put(3, -5, K); put(4, -5, IN); put(5, -5, IN); put(4, -6, TG); put(5, -6, K); } else if (m === 'lips') { put(4, -5, RD); put(5, -5, RD); if (mood === 's') put(3, -4, RD); } else if (m === 'skin') { put(4, -5, LP); put(5, -5, LP); if (mood === 's') put(3, -4, LP); }
}
