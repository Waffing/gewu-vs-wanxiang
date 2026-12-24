/** How the projectiles of the second group of fighters look. Each entry draws one of them; those marked back stand behind the fighters. */
import { PROJ } from '../data/fighters.ts';
import type { Proj, World } from '../sim/types.ts';
import type { Bigs } from './big.ts';
import type { Gl } from './gl.ts';

export interface Pen { gl: Gl; clock: number; big: Bigs; shake: number; last: number; grain: number; count(n: string): number; line(x0: number, y0: number, x1: number, y1: number): void; /** A plain stroke. */ wire(x0: number, y0: number, x1: number, y1: number, w: number, c: number[], a?: number): void; /** Fighter o upside down, k times as large, lying k2 deep in shadow. */ mirror(o: number, x: number, y: number, face: number, k: number, a: number, dark: number): void; /** The element whose turn it is, for either side. */ el: number[]; bits(a: string, n: number, x: number, y: number, v: number, o?: object): void; look: { fx: number }; pic2(n: string, i: number, x: number, y: number, o: object): void; crop(n: string, i: number, x: number, y: number, h: number, o: object): void; add(a: string, x: number, y: number, d?: number, f?: number, o?: object): void }
export interface Look { back?: boolean; draw(s: Pen, p: Proj, w: World, life: number): void; pop?: [string, number] }
const fl = Math.floor, cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), ease = (u: number) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, pop = (u: number) => { u = cl(u, 0, 1) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
/** In over a frames, out over b. */
const fade = (p: Proj, life: number, a = 5, b = 6) => cl(Math.min(p.t / a, (life - p.t) / b), 0, 1), aim = (p: Proj) => Math.atan2(p.vy, Math.abs(p.vx)) * p.face, ROPE = [.42, .3, .24], ROPE2 = [.86, .7, .46];
export const line = (s: Pen, x0: number, y0: number, x1: number, y1: number, w: number, c: number[], a = 1) => { const dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; s.gl.poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c, a); };
const bead = (sc: number): Look => ({ draw(s, p) { s.pic2('bead', 0, p.x, p.y, { sx: sc, sy: sc, r: -p.t * .22 * p.face }); if (s.clock % 4 === 0) s.add('spark', p.x, p.y, 2, 1, { s: .6 }); }, pop: ['spark', 2] });
const bolt = (n: string, per: number, frames: number, sc = 1): Look => ({ draw(s, p, _w, life) { const e = Math.min(1, .5 + p.t / 8); s.pic2(n, fl(p.t / per) % frames, p.x, p.y, { sx: p.face * sc * e, sy: sc * e, r: aim(p), a: fade(p, life, 1, 5) }); }, pop: ['spark', 3] });
const quake: Look = { draw(s, p, _w, life) { const f = p.vx < 0 ? -1 : 1, e = Math.min(1, .4 + p.t / 8); s.pic2('quakeW', fl(p.t / 3) % 4, p.x, p.y, { sx: f * e * 1.1, sy: e * 1.1, a: fade(p, life, 1, 8) }); if (s.clock % 5 === 0) s.add('dust', p.x - f * 12, p.y, 2.2, f, { s: .7 }); } };
const wing = (sc: number): Look => ({ back: true, draw(s, p, _w, life) { const f = p.vx < 0 ? -1 : 1; s.pic2('orni', fl(p.t / 2.6) % 8, p.x, p.y, { sx: f * sc, sy: sc, r: Math.sin(p.t * .16) * .05 * f, a: fade(p, life) }); if (s.clock % 4 === 0) s.add('speed', p.x - f * 60 * sc, p.y + (Math.random() - .5) * 40, 4, f, { al: .7, back: true }); } });

export const SHOT: Record<string, Look> = {
  glint: bolt('glint', 2.4, 4), glintD: bolt('glint', 2.4, 4), jet: bolt('jet', 2.4, 4, 1.05), quillA: bolt('quill', 9, 1), quillB: bolt('quill', 9, 1), quillC: bolt('quill', 9, 1),
  ballA: { draw(s, p) { s.pic2('ballA', 0, p.x, p.y, { r: -p.t * .06 * p.face }); }, pop: ['shard', 3] }, ballB: { draw(s, p) { s.pic2('ballB', 0, p.x, p.y, { r: -p.t * .1 * p.face }); }, pop: ['chip', 3] },
  bob: { pop: ['spark', 4], draw(s, p, _w, life) { const a = fade(p, life, 8, 10), dx = p.x - p.tx, dy = p.ty - p.y, r = p.t < 2 ? 0 : Math.atan2(dx, dy); if (p.t > 1) { line(s, p.tx, p.ty, p.x, p.y + 14, 2, [.1, .07, .16], a); line(s, p.tx, p.ty, p.x, p.y + 14, 1, [1, .88, .6], a); } s.pic2('bob3', 0, p.x, p.y, { r, a }); s.pic2('ballB', 0, p.tx, p.t < 2 ? p.y : p.ty, { sx: .5, sy: .5, a }); if (Math.abs(dx) < 8 && s.clock % 2 === 0) s.add('spark', p.x, p.y, 2, 1, { s: .5 }); } },
  moon: { pop: ['spark', 3], draw(s, p, _w, life) { const e = pop(p.t / 12); s.pic2('moon', cl(Math.round((p.a + 36) / 24), 0, 3), p.x, p.y, { sx: e, sy: e, a: fade(p, life, 1, 6) }); if (p.tx && s.clock % 3 === 0) s.add('spark', p.x, p.y, 2, 1, { s: .7 }); } },
  moonB: { pop: ['spark', 8], draw(s, p, _w, life) { const e = pop(p.t / 14) * 1.7; s.pic2('moon', 3, p.x, p.y, { sx: e, sy: e, a: fade(p, life, 1, 6) }); if (s.clock % 2 === 0) s.add('spark', p.x, p.y, 2, 1, { s: 1 }); } },
  jove: { back: true, draw(s, p, _w, life) {
    const e = pop(p.t / 14) * (1 + Math.max(0, p.t - 54) * .012), a = fade(p, life, 4, 10), R = p.t < 48 ? 104 : 104 * (1 - ease((p.t - 48) / 9)), P = [0, 1, 2, 3].map((i) => { const t = p.t * .085 + i * Math.PI / 2; return { i, x: p.x + Math.cos(t) * R, y: p.y + 6 + Math.sin(t) * R * .3, z: Math.sin(t) }; });
    const m = (front: boolean) => { for (const q of P) if ((q.z < 0) === front) s.pic2('moon', q.i, q.x, q.y, { sx: 1.25 - q.z * .2, sy: 1.25 - q.z * .2, a }); }; m(false); s.pic2('jove', fl(p.t / 6) % 6, p.x, p.y + 6, { sx: e * 1.24, sy: e * 1.24, a }); m(true);
  } },
  hoop: { pop: ['spark', 5], draw(s, p) { s.pic2('hoop', fl(p.t / 2) % 6, p.x, p.y, { sx: p.face }); if (s.clock % 3 === 0) s.add('spark', p.x, p.y, 2, 1, { s: .6 }); } },
  toad: { back: true, pop: ['chip', 5], draw(s, p, _w, life) { const e = pop(p.t / 9), on = p.t % 90 > 78 ? 1 : 0; if (life - p.t < 60 && s.clock % 8 < 3) return; s.pic2('toad', on, p.x, p.y, { sx: p.face * (2 - e), sy: e }); } },
  toadB: { draw(s, p) { s.pic2('toadB', Math.min(7, fl(p.t / 3)), p.x, p.y, { sx: p.face }); } },
  waveF: quake, waveB: quake, ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((i) => ['bead' + i, bead(1)])), pearlA: bead(.8), pearlB: bead(.8), pearlC: bead(.8),
  drip: { pop: ['spark', 3], draw(s, p, _w, life) { const e = pop(p.t / 12); s.pic2('drip', fl(p.t / 5) % 2, p.x, p.y, { sx: e, sy: e, a: fade(p, life, 6, 5) }); } },
  dome: { back: true, draw(s, p, _w, life) { const e = pop(p.t / 14) * (p.t > 56 ? 1 + Math.sin((p.t - 56) * .5) * .04 : 1); s.pic2('dome', fl(p.t / 4) % 8, p.x, p.y + 28, { sx: p.face * e * 1.16, sy: e * 1.16, a: fade(p, life, 4, 10) }); if (s.clock % 3 === 0) { const t = Math.random() * 6.28; s.add('spark', p.x + Math.cos(t) * 96, p.y + 28 + Math.sin(t) * 96, 2.6, 1, { back: true }); } } },
  screw: { pop: ['chip', 3], draw(s, p, _w, life) { const e = pop(p.t / 9) * 1.12; s.pic2('screw', fl(p.t / 2) % 6, p.x, p.y, { sx: p.face * e, sy: e, r: -.1 * p.face, a: fade(p, life, 1, 6) }); if (s.clock % 6 === 0) s.add('speed', p.x, p.y - 12, 4, p.face, { r: -1.57, al: .5, back: true }); } },
  cart: { pop: ['chip', 7], draw(s, p) { s.pic2('car', fl(Math.abs(p.x) / 7) % 4, p.x, p.y + (p.t % 9 < 2 ? 1 : 0), { sx: p.face }); if (s.clock % 8 === 0) s.add('dust', p.x - p.face * 24, p.y, 2.2, p.face, { s: .55, al: .8 }); } },
  orniA: wing(1.35), orniB: wing(1.35), orniC: wing(1.8),
  chute: { pop: ['leaf', 5], draw(s, p, _w, life) { const e = pop(p.t / 12); s.pic2('chute', fl(p.t / 14) % 2, p.x, p.y, { sx: p.face * e, sy: e, r: Math.sin(p.t * .07) * .14, a: fade(p, life, 1, 10) }); } },
  claw: { draw(s, p, _w, life) {
    const u = p.t, y = u < 13 ? 210 - ease(u / 13) * 158 : u < 24 ? 52 : 52 + ease((u - 24) / 22) * 190, a = fade(p, life, 4, 8), Y = p.y + y; line(s, p.x, Y + 10, p.x, Y + 420, 3, [.1, .07, .16], a); for (let i = 0; i < 40; i++) s.gl.rect(p.x - .6, Y + 12 + i * 8 + (i % 2), 1.4, 5, i % 2 ? ROPE2 : ROPE, a);
    s.pic2('claw', u < 11 ? 0 : u < 14 ? 1 : 2, p.x, Y, { sx: 1.25, sy: 1.25, a }); if (u === 13) s.add('dust', p.x, p.y, 2.4);
  } },
  geyser: { back: true, draw(s, p, _w, life) { const up = ease(p.t / 9) * (1 - ease((p.t - 41) / 9)); s.crop('geyser', fl(p.t / 3) % 6, p.x, p.y, up, { sx: p.face * 1.05, a: fade(p, life, 1, 5) }); if (s.clock % 4 === 0) s.add('splash', p.x + (Math.random() - .5) * 80, p.y, 2.4, Math.random() < .5 ? 1 : -1); } },
  globe: { back: true, draw(s, p, w, life) {
    const u = p.t, a = fade(p, life, 4, 8), up = ease(u / 24), dn = ease((u - 50) / 8), y = p.y - 60 + up * 172 - dn * 88 + Math.sin(u * .3) * (u < 50 ? 1.5 : 0), f = w.f[p.o], dir = p.x < f.x ? -1 : 1, fx = p.x - dir * 74, hx = f.x + dir * 16, hy = f.y + 84 - up * 46 + dn * 10;
    line(s, hx, hy, p.x + dir * 40, y - 66, 8, [.1, .07, .16], a); line(s, hx, hy, p.x + dir * 40, y - 66, 5, ROPE, a); line(s, hx, hy + 1, p.x + dir * 40, y - 65, 2, ROPE2, a); s.gl.poly([[fx, p.y + 40], [fx, p.y + 40], [fx + 17, p.y], [fx - 17, p.y]], [.24, .22, .34], a); s.gl.poly([[fx, p.y + 37], [fx, p.y + 37], [fx + 4, p.y], [fx - 13, p.y]], [.52, .52, .66], a);
    s.pic2('globe', fl(u / 6) % 6, p.x, y, { sx: 1.16, sy: 1.16, a }); if (u < 26 && s.clock % 3 === 0) s.add('dust', p.x + (Math.random() - .5) * 150, p.y, 2.6);
  } },
};
export const lifeOf = (p: Proj) => PROJ[p.k].life;
