import type { Plat } from '../sim/types.ts';
import type { Scene } from './scene.ts';
/** Tints for the far and the near half of the picture; both darken during a super. */
export interface Tints { T: { tint: number[] }; near: { tint: number[] } }
interface Stage { tex: 'stage1' | 'stage2' | 'stage3' | 'stage4' | 'stage5'; haze: number[]; /** Colour of the distance. */ air2: number[]; /** Shades the scenery so that both fighters read clearly against it. */ dim: number[]; rail: string; back(s: Scene, t: Tints): void; plat(s: Scene, p: Plat, t: Tints): void; front(s: Scene, m: { tint: number[] }): void; air: 'leaf' | 'rain' | 'dust' | 'star' }
type L3 = [string, number, number, number];
const drift = (s: Scene, L: L3[], T: object, y0 = -30) => { s.cam(.06, .1); for (const [n, x, y, v] of L) s.lay(n, ((x + s.clock * v + 660) % 1400) - 700, y + y0, T); };
const mul = (c: number[], t: number[]) => c.map((v, i) => v * t[i]);

const orchard: Stage = {
  tex: 'stage1', haze: [.99, .88, .72], air2: [.72, .86, .96], dim: [.95, .96, 1], rail: 'rail', air: 'leaf',
  back(s, { T }) {
    const c = s.clock, sw = (p: number, k = .009) => ({ ...T, r: Math.sin(c * .016 + p) * k }); drift(s, [['cloudA', -210, 108, .06], ['cloudB', 180, 166, .11], ['cloudC', 20, 136, .08], ['cloudC', -330, 184, .12], ['cloudB', 420, 100, .07], ['cloudA', 560, 158, .05]], T);
    s.cam(.11, .16); s.band('peak', -4, T); s.cam(.2, .26); s.band('far', -14, T); s.cam(.32, .4); s.band('near', -14, T);
    s.cam(.52, .6); s.row([['treeC', -240], ['treeB', 60], ['treeC', 330]], 860, 0, sw); s.lay('house', -500, -4, T); s.lay('obs', 176, -4, T); s.lay(`arm${Math.floor(c / 5) % 12}`, -130, 0, T); s.lay('tower', 470, -4, T); s.spin('bob', 470, 80, .5, 0, Math.sin(c * .055) * .17, T); s.beams();
    s.cam(.7, .78); s.row([['treeA', 280]], 720, -2, (x) => sw(x, .007));
  },
  plat(s, p, { near }) {
    const x = (p.x0 + p.x1) / 2, g = s.gl; if (p.y < 100) { s.lay('trestle', x, p.y - 79, near); return; }
    for (const q of [-1, 1]) { const by = p.y + 28 + Math.sin(s.clock * .03 + q) * 1.6; g.rect(x + q * 106 - .5, p.y, 1, by - p.y + 6, mul([.42, .33, .3], near.tint)); s.lay('balloon', x + q * 106, by, near); } s.lay('plank', x, p.y - 13, near);
  },
  front(s, m) { s.cam(1.22); s.row([['grass', 0], ['grass', 410]], 860, s.bot - 6, (x) => ({ ...m, r: Math.sin(s.clock * .03 + x) * .02 })); s.top('branch', 1330, m); },
};

const hall: Stage = {
  tex: 'stage2', haze: [.86, .74, .66], air2: [.62, .64, .78], dim: [.86, .86, .94], rail: 'rail', air: 'rain',
  back(s, { T }) {
    const c = s.clock, far = c % 620; drift(s, [['cloudA', -300, 150, .09], ['cloudB', 120, 176, .13], ['cloudA', 330, 128, .07], ['cloudC', -60, 142, .16], ['cloudB', -480, 120, .1], ['cloudC', 560, 184, .15]], T);
    if (far < 22) s.pic2('strike', 1 + Math.floor(far / 6), s.mid + [-170, 120, 210, -60][Math.floor(c / 620) % 4], 18, { sx: .7, sy: .62, a: .75 * (1 - far / 22), tint: T.tint });
    s.cam(.14, .2); s.band('far', -10, T); s.cam(.28, .36); s.band('near', -16, T);
    s.cam(.5, .58); s.row([['inst', 0]], 560, -4, T);
    s.cam(.7, .78); for (const q of [-1, 1]) { s.lay('pylon', q * 300, -4, T); s.lay('jar', q * 214, -2, T); s.lay('jar', q * 246, -2, T); s.lay('jar', q * 700, -2, T); s.lay('pylon', q * 640, -4, T); s.lay('jar', q * 860, -2, T); s.lay('pylon', q * 960, -4, T); }
    const k = c % 150; if (k < 26) { const q = Math.floor(c / 150) % 2 ? 1 : -1; for (const d of [-1, 1]) s.pic2('arc', Math.floor(k / 3) % 5, q * 300 + d * 22, 176, { sx: d * .9, sy: .9, r: d * (.25 + Math.sin(c) * .12), a: Math.min(1, (26 - k) / 8), tint: T.tint }); }
  },
  plat(s, p, { near }) { const x = (p.x0 + p.x1) / 2; if (p.y < 100) { s.lay('low', x, p.y - 79, { tint: near.tint.map((v) => v * .8) }); return; } for (const q of [-1, 1]) for (const y of [0, 150, 300, 450]) s.lay('chain', x + q * 98, p.y - 2 + y, near); s.lay('high', x, p.y - 13, near); },
  front(s, m) { s.cam(1.22); s.row([['foot', 0]], 450, s.bot - 5, m); s.top('top', 1330, m); },
};

const city: Stage = {
  tex: 'stage3', haze: [.99, .82, .6], air2: [.93, .84, .72], dim: [.86, .86, .94], rail: 'rail', air: 'dust',
  back(s, { T }) {
    const c = s.clock, wh = (x: number, y: number) => { s.lay('stand', x, y, T); s.spin('wheel', x, y + 74, .5, .5, c * .008, T); };
    drift(s, [['cloudA', -240, 150, .06], ['cloudB', 210, 172, .1], ['cloudC', 40, 130, .08], ['cloudB', -470, 190, .09], ['cloudA', 520, 140, .05]], T); { const x = ((c * .32 + 300) % 1300) - 650; s.lay('kite', x, 142 + Math.sin(c * .02) * 7, { ...T, sx: .62, sy: .62, r: Math.sin(c * .02) * .06 }); }
    s.cam(.12, .18); s.band('far', -22, T); s.cam(.24, .3); s.band('near', -18, T); s.cam(.44, .5); s.band('wall', -8, T); s.lay('gate', 40, -6, T); s.beams();
    s.cam(.68, .76); s.lay('watch', -390, -4, T); s.lay('watch', 420, -4, T); wh(-190, -4); wh(690, -4); wh(-760, -4); for (const x of [-1000, -560, -270, 250, 560, 830, 1000]) s.lay('ban' + (Math.floor(c / 9) + Math.abs(x)) % 4, x, -4, T);
  },
  plat(s, p, { near }) {
    const x = (p.x0 + p.x1) / 2; if (p.y < 100) { s.lay('low', x, p.y - 79, near); return; }
    for (const q of [-1, 1]) { s.gl.rect(x + q * 86 - 1, p.y - 4, 2, 620, mul([.56, .42, .3], near.tint)); s.gl.rect(x + q * 86 - 1, p.y - 4, 1, 620, mul([.86, .7, .48], near.tint)); s.spin('cogB', x + q * 86, p.y - 14, .5, .5, q * s.clock * .02, near); } s.lay('high', x, p.y - 13, near);
  },
  front(s, m) { s.cam(1.22); s.row([['foot', 0]], 450, s.bot - 5, m); s.top('top', 1330, m); },
};

const sky: Stage = {
  tex: 'stage4', haze: [.62, .58, .78], air2: [.34, .36, .62], dim: [.88, .88, .94], rail: 'rail', air: 'star',
  back(s, { T }) {
    const c = s.clock; s.cam(.03, .05); s.band('stars', 60, T); drift(s, [['cloudA', -260, 96, .05], ['cloudB', 190, 118, .09], ['cloudC', 30, 84, .06], ['cloudB', -460, 78, .08], ['cloudC', 540, 104, .07]], T);
    s.cam(.1, .16); s.band('far', -18, T); s.cam(.26, .32); s.band('near', -16, T);
    s.cam(.5, .58); s.lay(`hun${Math.floor(c / 14) % 6}`, 0, -4, T); for (const q of [-1, 1]) { s.lay('jar', q * 208, -2, T); s.lay('clock', q * 372, -4, T); s.lay('jar', q * 560, -2, T); s.lay('clock', q * 740, -4, T); }
    s.cam(.7, .78); for (const x of [-960, -640, -360, -130, 130, 360, 640, 960]) s.lay('lamp', x, -3, T);
  },
  plat(s, p, { near }) { const x = (p.x0 + p.x1) / 2; if (p.y < 100) { s.lay('low', x, p.y - 79, near); return; } for (const q of [-1, 1]) for (const y of [p.y - 330, p.y - 166]) s.lay('post', x + q * 92, y, near); s.lay('high', x, p.y - 13, near); },
  front(s, m) { s.cam(1.22); s.row([['foot', 0]], 400, s.bot - 5, (x) => ({ ...m, r: Math.sin(s.clock * .024 + x) * .02 })); s.top('top', 1330, m); },
};

const studio: Stage = {
  tex: 'stage5', haze: [.99, .86, .7], air2: [.86, .86, .88], dim: [.76, .77, .87], rail: 'rail', air: 'dust',
  back(s, { T }) {
    const c = s.clock; drift(s, [['cloudA', -230, 150, .05], ['cloudB', 160, 176, .09], ['cloudC', 20, 132, .07], ['cloudB', -440, 184, .08], ['cloudA', 500, 150, .06]], T);
    s.cam(.12, .18); s.band('far', -20, T); s.cam(.24, .3); s.band('near', -20, T); s.cam(.46, .54); s.band('arc', -6, T); s.beams();
    s.cam(.6, .66); { for (const x of [-250, 330]) s.lay('wing', x, 134 + Math.sin(c * .016 + x) * 3, { ...T, r: Math.sin(c * .012 + x) * .02, mix: [.96, .88, .76, .3] }); }
    s.cam(.7, .78); for (const [n, x] of [['shelf', -430], ['easel', -290], ['globe', -205], ['desk', 210], ['easel', 372], ['shelf', 520], ['desk', -640], ['globe', 660], ['easel', -780], ['shelf', -920], ['desk', 800], ['easel', 940]] as [string, number][]) s.lay(n, x, -3, T);
  },
  plat(s, p, { near }) {
    const x = (p.x0 + p.x1) / 2; if (p.y < 100) { s.lay('low', x, p.y - 79, near); return; }
    for (const q of [-1, 1]) { s.gl.rect(x + q * 90 - 1, p.y - 4, 2, 620, mul([.55, .4, .3], near.tint)); s.gl.rect(x + q * 90 - 1, p.y - 4, 1, 620, mul([.9, .74, .52], near.tint)); s.pic2('pulley', 0, x + q * 90, p.y + 64, { r: q * s.clock * .012, sx: .8, sy: .8, tint: near.tint }); } s.lay('high', x, p.y - 13, near);
  },
  front(s, m) { s.cam(1.22); s.row([['foot', 0]], 480, s.bot - 12, m); s.top('top', 1330, m); },
};
export const STAGES: Record<string, Stage> = { orchard, hall, city, sky, studio };
