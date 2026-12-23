import { Actor, type Body } from './body/actor.ts';
import type { Raster } from './body/raster.ts';
import type { Gl, Tex } from './gl.ts';

const W = 300, H = 230, OX = 130, OY = 196, SLOTS = 5;
interface Slot { x0: number; y0: number; x1: number; y1: number }
export interface Shade { s: number; x: number; y: number; face: number; t: number; n: number; c: number[]; sx: number; sy: number }
/** One live character on screen: the actor, its picture in video memory and a few fading copies behind it. */
export class Figure {
  a: Actor; tex: Tex; gl: Gl; trail: Shade[] = []; private box: Slot[] = Array.from({ length: SLOTS + 1 }, () => ({ x0: 0, y0: 0, x1: 0, y1: 0 })); private next = 1; dirty = true;
  constructor(gl: Gl, id: string, alt = false) { this.gl = gl; this.a = new Actor(id, alt); this.tex = gl.canvas(W * 3, H * 2); }
  free() { this.gl.drop(this.tex); }
  private at(i: number): [number, number] { return [i % 3 * W, Math.floor(i / 3) * H]; }
  private copy(i: number, r: Raster) { const [dx, dy] = this.at(i), o = this.box[i], x0 = Math.min(o.x1 > o.x0 ? o.x0 : W, r.x0), y0 = Math.min(o.x1 > o.x0 ? o.y0 : H, r.y0), x1 = Math.max(o.x1, r.x1), y1 = Math.max(o.y1, r.y1); this.gl.put(this.tex, r.bytes, W, x0, y0, x1, y1, dx, dy); o.x0 = r.x0; o.y0 = r.y0; o.x1 = r.x1; o.y1 = r.y1; }
  tick(b: Body, foeY = 0) { this.a.tick(b, foeY); this.dirty = true; for (const g of this.trail) g.t++; this.trail = this.trail.filter((g) => g.t < g.n); }
  /** Leaves a fading copy of the last picture where the figure stood. */
  ghost(b: Body, c: number[], n = 14) { this.copy(this.next, this.a.r); this.trail = this.trail.filter((g) => g.s !== this.next); this.trail.push({ s: this.next, x: b.x, y: b.y, face: b.face, t: 0, n, c, sx: this.a.sx, sy: this.a.sy }); this.next = this.next % SLOTS + 1; }
  refresh() { if (!this.dirty) return; this.dirty = false; this.a.draw(); this.copy(0, this.a.r); }
  private quad(i: number, x: number, y: number, face: number, sx: number, sy: number, o: { a?: number; mix?: number[]; tint?: number[]; r?: number }) { const [dx, dy] = this.at(i), b = this.box[i]; if (b.x1 <= b.x0) return; this.gl.quad(this.tex, dx + b.x0, dy + b.y0, b.x1 - b.x0, b.y1 - b.y0, x, y, OX - b.x0, OY - b.y0, { sx: face * sx, sy, ...o }); }
  draw(x: number, y: number, face: number, o: { a?: number; mix?: number[]; tint?: number[] } = {}, k = 1) { this.quad(0, x, y, face, this.a.sx * k, this.a.sy * k, o); }
  /** Turned upside down, feet in the air. */
  image(x: number, y: number, face: number, k: number, o: { a?: number; mix?: number[] }) { this.quad(0, x, y + 98 * k, face, this.a.sx * k, -this.a.sy * k, o); }
  ghosts() { for (const g of this.trail) this.quad(g.s, g.x, g.y, g.face, g.sx, g.sy, { a: .62 * (1 - g.t / g.n), mix: [g.c[0] * .5 + .1, g.c[1] * .5 + .1, g.c[2] * .5 + .16, .62] }); }
}
/** Head and shoulders of a character as a small picture, for icons. */
const pics: Record<string, HTMLCanvasElement> = {};
export function bust(id: string, alt = false): HTMLCanvasElement {
  const k = id + alt; if (pics[k]) return pics[k]; const a = new Actor(id, alt), b: Body = { id, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', an: 'idle', at: 0, hs: 0 }; for (let i = 0; i < 40; i++) { b.at++; a.tick(b); } a.mood = 's'; a.draw(); const [hx, hy] = a.head(), S = 40, c = document.createElement('canvas'); c.width = c.height = S;
  const x0 = Math.round(OX + hx - 19), y0 = Math.round(OY - hy - 21), im = new ImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const s = ((y + y0) * W + x + x0) * 4, d = (y * S + x) * 4; for (let q = 0; q < 4; q++) im.data[d + q] = a.r.bytes[s + q] ?? 0; } c.getContext('2d')!.putImageData(im, 0, 0); return (pics[k] = c);
}
