import type { Fighter } from '../sim/types.ts';
import type { Gl } from './gl.ts';
import { type Kind, VfxPass } from './vfx.ts';
/** One large effect in the world. d is its length in ticks; hold makes it linger while its maker is frozen by a blow. */
export interface Big { k: Kind; x: number; y: number; w: number; h: number; t: number; d: number; c0: number[]; c1: number[]; r?: number; back?: boolean; a?: number; vx?: number; follow?: Fighter; hold?: Fighter; ox?: number; oy?: number; seed: number }
export const GOLD: [number[], number[]] = [[.93, .42, .1], [1, .8, .3]], BLUE: [number[], number[]] = [[.14, .5, .95], [.5, .93, 1]], PALE: [number[], number[]] = [[.3, .58, .9], [.74, .92, 1]], DUST: [number[], number[]] = [[.5, .4, .33], [.86, .76, .62]];
/** A dark edge and a clear body made from one identifying colour. */
export const tones = (c: number[]): [number[], number[]] => { const m = Math.max(...c), v = c.map((q) => q / m); return [v.map((q) => q * q * .82 + .02), v.map((q) => Math.min(1, q * .78 + .3))]; };
export class Bigs {
  l: Big[] = []; pass: VfxPass; private n = 0;
  constructor(gl: Gl) { this.pass = new VfxPass(gl); }
  add(k: Kind, x: number, y: number, w: number, h: number, d: number, c: [number[], number[]], o: Partial<Big> = {}) { if (this.l.length > 40) this.l.shift(); this.l.push({ k, x, y, w, h, t: 0, d, c0: c[0], c1: c[1], seed: (this.n = (this.n + 1) % 64) * .37, ...o }); }
  tick() { for (const b of this.l) { b.t += b.hold && b.hold.hs > 0 ? .4 : 1; if (b.follow) { b.x = b.follow.x + (b.ox ?? 0); b.y = b.follow.y + (b.oy ?? 0); } if (b.vx) b.x += b.vx; } this.l = this.l.filter((b) => b.t < b.d); }
  draw(back: boolean, mid: number, half: number, px: number) { for (const b of this.l) if (b.t >= 0 && !!b.back === back && Math.abs(b.x - mid) < half + Math.abs(b.w)) this.pass.draw({ ...b, t: b.t / b.d, px }); }
}
