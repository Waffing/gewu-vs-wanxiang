import { AIDS, FIGHTERS, HALF, MAPS, PROJ } from '../data/fighters.ts';
import type { Ev, Fighter, World } from '../sim/types.ts';
import { AID_MAX, def, hitBox, hurtBox, moveOf, projBox } from '../sim/world.ts';
import type { Assets } from './assets.ts';
import type { Body } from './body/actor.ts';
import { Figure, bust } from './figure.ts';
import type { Gl, Tex } from './gl.ts';
import { SHOT, lifeOf } from './shots.ts';
import { STAGES } from './stages.ts';

interface Fx { a: string; x: number; y: number; t: number; d: number; f: number; r?: number; s?: number; vx?: number; vy?: number; g?: number; back?: boolean; tint?: number[]; mix?: number[]; al?: number; add?: boolean; follow?: Fighter; ox?: number; oy?: number; fr?: number; spin?: number; life?: number; /** Goes away when its maker leaves this move. */ mv?: string }
export interface Look { fx: number; shake: number; boxes: boolean; touch: boolean; safe: [number, number, number, number]; pre: [string, string]; post: [string, string]; train: boolean; hud: boolean; half: boolean; key: string }
/** A character posing on the select screen, with a little programme of moves. */
interface Poser { id: string; fig: Figure; b: Body; x: number; q: [string, string, number][]; left: number; wait: number; k: number; back: boolean; dark: boolean; in: number }
const VH = 270, mixc = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k), rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), ease = (u: number) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, out = (u: number) => 1 - (1 - cl(u, 0, 1)) ** 3, over = (u: number) => { u = cl(u, 0, 1) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
const FONT = '"PingFang SC","Microsoft YaHei","Noto Sans SC","Source Han Sans SC",system-ui,sans-serif', INK = [.075, .06, .125];
const SHOWS: Record<string, [string, string, number][][]> = {
  newton: [[['move', 'j1', 10], ['move', 'j2', 10], ['move', 'j3', 16], ['move', 'j4', 36]], [['move', 'wj', 36]], [['win', 'win', 120]], [['move', 'sj', 34]]],
  anning: [[['move', 'j1', 13], ['move', 'j2', 13], ['move', 'j3', 42]], [['move', 'wj', 40]], [['win', 'win', 120]], [['move', 'sj', 48]]],
  faraday: [[['move', 'j1', 9], ['move', 'j2', 9], ['move', 'j3', 10], ['move', 'j4', 14], ['move', 'j5', 38]], [['move', 'wj', 38]], [['win', 'win', 120]], [['move', 'u', 38]]],
  mozi: [[['move', 'j1', 13], ['move', 'j2', 13], ['move', 'j3', 30]], [['move', 'u', 44]], [['win', 'win', 120]], [['move', 'sj', 42]]],
  galileo: [[['move', 'j1', 10], ['move', 'j2', 10], ['move', 'j3', 16], ['move', 'j4', 36]], [['move', 'wj', 38]], [['win', 'win', 120]], [['move', 'u', 36]]],
  zhangheng: [[['move', 'j1', 11], ['move', 'j2', 11], ['move', 'j3', 13], ['move', 'j4', 38]], [['move', 'u', 42]], [['win', 'win', 120]], [['move', 'sj', 38]]],
  davinci: [[['move', 'j1', 9], ['move', 'j2', 9], ['move', 'j3', 14], ['move', 'j4', 36]], [['move', 'wj', 36]], [['win', 'win', 120]], [['move', 'u', 38]]],
  archimedes: [[['move', 'j1', 13], ['move', 'j2', 13], ['move', 'j3', 16], ['move', 'j4', 43]], [['move', 'wj', 41]], [['win', 'win', 120]], [['move', 'sj', 44]]],
  volta: [[['aid', 'call', 78]]], darwin: [[['aid', 'call', 78]]], copernicus: [[['aid', 'call', 78]]],
};

/** What sets a fighter apart on screen: energy flask, the blow struck when a match is chosen, what circles it when transformed, how much of the portrait fits the cut-in. */
const STYLE: Record<string, { flask: string; blow: [string, number]; ring?: [string, number]; pet?: string; wide?: number }> = {
  newton: { flask: 'f1', blow: ['j4', 40], ring: ['orb', 2] }, anning: { flask: 'f2', blow: ['j3', 40], ring: ['shard', 6], wide: 138 }, faraday: { flask: 'f3', blow: ['j5', 38], ring: ['zap', 4] }, mozi: { flask: 'f4', blow: ['j4', 42], wide: 128, ring: ['chip', 5], pet: 'beast' },
  galileo: { flask: 'f5', blow: ['j4', 38], ring: ['moon', 4] }, zhangheng: { flask: 'f6', blow: ['j4', 40], ring: ['bead', 5], wide: 128 }, davinci: { flask: 'f7', blow: ['j4', 38], ring: ['quill', 5] }, archimedes: { flask: 'f8', blow: ['j4', 45], ring: ['ballB', 3] },
};
/** Effects that stay with whoever made them, or that play in their own way. v is the number given in the move. */
const FXO: Record<string, (v: number, up: boolean) => Partial<Fx>> = {
  ballA: (v) => ({ life: v, d: 99, s: 2, spin: .12 }), venus: (v) => ({ life: v, d: 4.4 }), gust: (v) => ({ life: v, d: 2.6 }), vitru: (v) => ({ life: v, d: 3, back: true }), helix: (v) => ({ life: v, d: 2.2 }), float: (v) => ({ life: v, d: 5 }), mirror: (v) => ({ life: v, d: 4 }), beam: (v) => ({ life: v, d: 2 }), pulley: (v) => ({ life: v, d: 4 }),
  arc: (v, up) => ({ life: v, d: 2, r: up ? -.72 : 0 }), railF: () => ({ life: 18, d: 3 }), coil: (v) => ({ life: v, d: 3 }), cage: (v) => ({ life: v, d: 4 }), kite: (v) => ({ life: v, d: 4, back: true }), ptero: (v) => ({ life: v, d: 4, back: true }), prism: () => ({ life: 20, d: 8 }), lance: () => ({ d: 2.2 }),
};
const HELD = new Set(['ballA', 'venus', 'gust', 'vitru', 'helix', 'float', 'mirror', 'beam', 'pulley']);
const altOf = (w: World, i: number) => i === 1 && (w.team ? w.team[0].ids : [w.f[0].id]).includes(w.f[1].id);

export class Scene {
  gl: Gl; as: Assets; fx: Fx[] = []; fig: (Figure | null)[] = [null, null]; aid: (Figure | null)[] = [null, null]; cx = 0; cy = 0; z = 1; shake = 0; dark = 0; sea = 0; flash = 0; flashC = [1, 1, 1]; clock = 0; vw = 480; ui = 1; cut: { i: number; t: number; s: string; d: number } | null = null; mode: 'fight' | 'show' | 'title' = 'fight'; show: Poser[] = []; slide = 0;
  msg: { s: string; t: number; d: number; c: string; big?: boolean } | null = null; combo = [{ n: 0, d: 0, t: 0 }, { n: 0, d: 0, t: 0 }]; hurtT = [0, 0]; tips: { s: string; x: number; y: number; t: number; c: string }[] = []; deny = [0, 0]; leaves: { x: number; y: number; p: number; k: number }[] = [];
  private hpv = [1000, 1000]; private redv = [1000, 1000]; private bar = [0, 0]; private pop = [[0, 0, 0], [0, 0, 0]]; private qi = [0, 0]; private hudK = 0; private aidPop = [0, 0]; private punch = 0; private txt = new Map<string, { t: Tex; w: number; h: number; u: number }>(); private camN = 0; private icons: Record<string, Tex> = {}; private foot = [0, 0];
  constructor(gl: Gl, as: Assets) { this.gl = gl; this.as = as; for (let i = 0; i < 18; i++) this.leaves.push({ x: Math.random() * 1000 - 500, y: Math.random() * 260, p: Math.random() * 6, k: i % 3 }); }
  /** Prepares the picture for a new battle. */
  reset(w: World) {
    this.fx = []; this.cut = null; this.msg = null; this.tips = []; this.combo.forEach((c) => { c.n = c.d = c.t = 0; }); this.dark = this.sea = this.flash = this.shake = this.punch = 0; this.cx = 0; this.z = .9; this.cy = 0; this.camN = 0; this.hudK = 0; this.mode = 'fight'; this.clearShow();
    this.map = w.map; this.swp = 0; w.f.forEach((f, i) => { this.fig[i]?.free(); this.fig[i] = new Figure(this.gl, f.id, altOf(w, i)); this.aid[i]?.free(); this.aid[i] = new Figure(this.gl, f.help); this.fig[i]!.tick(f, 0); this.hpv[i] = this.redv[i] = f.hp; this.qi[i] = f.qi; });
  }
  map = 'orchard'; private swp = 0;
  /** In a team fight the next member takes the stage behind the sweep. */
  private enter(w: World) { w.f.forEach((f, i) => { if (this.fig[i]!.a.id !== f.id) { this.fig[i]!.free(); this.fig[i] = new Figure(this.gl, f.id, altOf(w, i)); this.fig[i]!.tick(f, 0); } else this.fig[i]!.a.teleport(); this.hpv[i] = this.redv[i] = f.hp; this.qi[i] = f.qi; }); this.fx = []; this.tips = []; this.camN = 0; }
  private clearShow() { for (const p of this.show) p.fig.free(); this.show = []; }
  /** Puts characters on the select stage. Those already there keep moving; new ones step in. */
  pose(list: { id: string; alt: boolean; x: number; face: 1 | -1; back?: boolean; dark?: boolean }[], low = false) {
    this.low = low; this.mode = 'show'; const old = this.show; this.show = list.map((c, i) => { const o = old[i]; if (o && o.id === c.id && o.fig.a.alt === c.alt && o.b.face === c.face && o.back === !!c.back) { o.x = c.x; o.dark = !!c.dark; return o; } o?.fig.free(); const acts = SHOWS[c.id][c.back ? 0 : 2]; return { id: c.id, fig: new Figure(this.gl, c.id, c.alt), b: { id: c.id, x: c.x, y: 0, vx: 0, vy: 0, face: c.face, st: 'idle', an: 'idle', at: 0, hs: 0 }, x: c.x, q: [...acts], left: c.back ? 40 : 6, wait: 0, k: 1, back: !!c.back, dark: !!c.dark, in: 0 }; }); for (const o of old.slice(list.length)) o.fig.free();
  }
  /** Everyone on the select stage strikes at once. */
  strike() { for (const p of this.show) if (!p.back) { p.q = [['move', ...STYLE[p.id].blow]]; p.left = 0; } this.flash = .5; this.flashC = [1, 1, 1]; this.shake = 5; }
  private poser(p: Poser) {
    const b = p.b; b.at++; p.in = Math.min(1, p.in + .07); if (--p.left <= 0) { const n = p.q.shift(); if (n) { b.st = n[0]; b.an = n[1]; b.at = 0; p.left = n[2]; } else { b.st = 'idle'; b.an = 'idle'; b.at = 0; p.left = 80 + Math.random() * 110; const s = SHOWS[p.id]; p.q = [...s[p.k++ % s.length]]; } } b.x = p.x; p.fig.tick(b, 0);
  }

  // ---------------------------------------------------------------- events
  add(a: string, x: number, y: number, d = 3, f = 1, o: Partial<Fx> = {}) { if (this.fx.length < 150) this.fx.push({ a, x, y, t: 0, d, f, ...o }); }
  private bits(a: string, n: number, x: number, y: number, v: number, o: Partial<Fx> = {}) { n = Math.round(n * this.look.fx); for (let i = 0; i < n; i++) this.add(a, x, y, 99, Math.random() < .5 ? 1 : -1, { vx: (Math.random() - .5) * v * 2, vy: Math.random() * v + v * .3, g: .3, fr: i, spin: (Math.random() - .5) * .3, life: 34 + Math.random() * 18, ...o }); }
  look: Look = { fx: 1, shake: 1, boxes: false, touch: false, safe: [0, 0, 0, 0], pre: ['', ''], post: ['', ''], train: false, hud: false, half: false, key: 'O' };

  on(e: Ev, w: World) {
    const x = e.x ?? 0, y = e.y ?? 0, f = e.f ?? 1;
    switch (e.k) {
      case 'hit': {
        const big = e.s === 'B', hv = e.s === 'H'; this.add(big ? 'hitB' : hv ? 'hitH' : e.s === 'C' ? 'hitC' : e.s === 'E' ? 'hitE' : 'hitS', x, y, big ? 3 : 2.4, f, { r: Math.random() * 6 }); if (e.s === 'E') this.add('zap', x + (Math.random() - .5) * 22, y + (Math.random() - .5) * 30, 2, f, { s: .8, r: Math.random() * 6 }); if (e.s === 'C') this.add('cut', x, y, 2, f, { r: (Math.random() - .5) * 2.4 }); if (big || hv) this.add('ring', x, y, 2, 1, { s: big ? 1 : .55, al: .8 }); this.bits('spark', big ? 7 : 3, x, y, big ? 5 : 3, { d: 6, life: 22 });
        this.shake = Math.max(this.shake, big ? 9 : hv ? 5 : 2); this.hurtT[e.i!] = 4; this.bar[e.i!] = big ? 12 : hv ? 9 : 6; if (big) this.punch = .07; else if (hv) this.punch = Math.max(this.punch, .03); { const o = w.f[e.i!]; this.fig[e.i!]?.a.push('kick', -f * -o.face * -1 * (big ? 9 : hv ? 7 : 4)); } if (big) { this.flash = .35; this.flashC = [1, 1, 1]; }
        const c = this.combo[1 - e.i!], o = w.f[e.i!]; c.n = o.cN; c.d = o.cD; c.t = 80; if (e.d) this.tips.push({ s: '反击', x, y: y + 26, t: 0, c: '#ffd76a' }); break;
      }
      case 'guard': this.fig[e.i!]?.a.push('kick', -3); this.add('guard', x, y, 2, 1, { r: Math.random() * 6 }); this.add('gring', x, y, 2); this.shake = Math.max(this.shake, 1.5); break;
      case 'break': this.add('break', x, y, 3); this.add('ring', x, y, 2); this.shake = 8; this.tips.push({ s: '破防', x, y: y + 34, t: 0, c: '#9af0ff' }); break;
      case 'armor': this.add('hitS', x, y, 2); this.tips.push({ s: '霸体', x, y: y + 30, t: 0, c: '#ffc46a' }); break;
      case 'tip': this.add('gring', x, y, 2, 1, { s: 1.5 }); this.tips.push({ s: '撬动', x, y: y + 34, t: 0, c: '#ffe27a' }); break;
      case 'mark': if (e.x !== undefined) { this.add('gring', x, y, 1.8, 1, { s: 1.2 }); if (e.v === 4 && this.stars[e.i!] < 4) this.tips.push({ s: '四星', x, y: y + 40, t: 0, c: '#e6c8ff' }); } else if (e.v === 0 && this.stars[e.i!] > 1) { const o = w.f[e.i!]; this.bits('spark', 6, o.x, o.y + 56, 4, { d: 6, life: 22 }); } this.stars[e.i!] = e.v ?? 0; break;
      case 'limit': this.tips.push({ s: '保护', x, y: y + 70, t: 0, c: '#d8d8e8' }); break;
      case 'tech': this.add('gring', x, y + 12, 2); this.tips.push({ s: '受身', x, y: y + 60, t: 0, c: '#b4f5c0' }); break;
      case 'counter': this.add('zap', x, y, 3, 1, { s: 1.7 }); this.add('gring', x, y, 2.4, 1, { s: 2 }); this.flash = .3; this.flashC = [.7, .95, 1]; this.shake = 6; this.tips.push({ s: '电笼反击', x, y: y + 44, t: 0, c: '#aef2ff' }); break;
      case 'boom': if (e.s === 'toadB') { this.add('dustB', x, y, 2.6); this.shake = Math.max(this.shake, 4); } else if (e.s === 'stoneB') { this.add('hitB', x, y + 20, 3); this.add('ringF', x, 2 + Math.max(0, y - 30), 2.4); this.add('dustB', x, Math.max(0, y - 20), 3); this.bits('shard', 8, x, y + 8, 5); this.shake = 9; this.punch = .05; } else { this.bits('spark', 6, x, y + 30, 4, { d: 6, life: 22 }); this.shake = Math.max(this.shake, 6); } break;
      case 'rise': this.add('dustB', x, y, 2.6); this.bits('chip', 4, x, y + 10, 3); break;
      case 'block': this.add('guard', x, y, 2, 1, { r: Math.random() * 6 }); this.bits('chip', 3, x, y, 3); break;
      case 'sweep': this.swp = 1; break;
      case 'deny': this.deny[e.i!] = 24; break;
      case 'aid': this.aid[e.i!]?.a.teleport(); this.add('smoke', x, y, 2.6, 1, { s: .9 }); this.add('gring', x, y + 40, 2.4, 1, { s: 1.4 }); this.tips.push({ s: AIDS[w.f[e.i!].help].name + ' · ' + e.s, x, y: y + 104, t: -14, c: '#ffe9a8' }); break;
      case 'aidEnd': this.add('smoke', x, y + 14, 2.4); break;
      case 'dash': this.add('dust', x - f * 12, y, 2.4, f); this.add('speed', x - f * 6, y + 14, 4, f, { al: .8 }); this.fig[e.i!]?.a.push('stretch', -1.6); break;
      case 'jump': case 'jump2': case 'land': { const q = w.f[0].x === x && w.f[0].y - y < 12 && w.f[0].y >= y - 1 ? 0 : 1; if (e.k === 'jump2') { this.add('gring', x, y + 4, 2, 1, { s: 1 }); this.fig[q]?.a.push('flip'); } else this.add('dust', x, y, 2.4); if (e.k !== 'land') this.fig[q]?.a.push('stretch', 1.5); break; }
      case 'phase': this.flash = .12; this.flashC = [.5, .7, 1]; this.add('smoke', x, y, 2.6); break;
      case 'phaseEnd': this.add('gring', x, y + 40, 2); break;
      case 'vanish': this.add('smoke', x, y, 2.8); if (!e.v) this.bits('shard', 5, x, y + 40, 3); break;
      case 'burst': this.add('burst', x, y, 2.6); this.flash = .4; this.flashC = [1, .92, .7]; this.shake = 8; break;
      case 'floor': this.add((e.v ?? 0) > 6 ? 'dustB' : 'dust', x, y, 3); this.shake = Math.max(this.shake, Math.min(7, (e.v ?? 0) * .6)); break;
      case 'wallhit': this.add('ring', x, y, 2, 1, { s: .5 }); this.shake = 4; break;
      case 'slam': this.add('crack', x, y, 3); this.add('ringF', x, y + 2, 2.4); this.add('dustB', x, y, 3); this.shake = 8; break;
      case 'rock': this.add('dust', x, 0, 3); this.bits('shard', 4, x, 8, 4); break;
      case 'pop': { const q = SHOT[e.s ?? '']; if (q) { if (q.pop) { this.bits(q.pop[0], q.pop[1], x, y + 4, 2.8, q.pop[0] === 'spark' ? { d: 6, life: 20 } : {}); this.add('spark', x, y + 4, 2); } break; } } if (e.s === 'wall') { this.bits('chip', 10, x, y + 40, 4.4); this.add('dustB', x, y, 2.6); } else if (e.s === 'beast') { this.bits('chip', 5, x, y + 24, 3.4); this.add('smoke', x, y, 2.2, 1, { s: .8 }); } else if (e.s?.startsWith('arrow')) { this.bits('chip', 2, x, y + 2, 2.4); this.add('spark', x, y, 2); } else if (e.s === 'stake') this.add('zap', x, y + 36, 2.2); else if (e.s === 'ammo') { this.bits('shard', 6, x, y, 3.4); this.add('dust', x, y - 14, 3); } else if (e.s === 'sword' || e.s === 'orb') this.add('spark', x, y, 2); else if (e.s?.startsWith('dart')) { this.bits('shard', 2, x, y + 2, 2); this.add('spark', x, y + 2, 2); } else if (e.s === 'finch') { this.bits('leaf', 3, x, y, 2); this.add('spark', x, y, 2); } else if (e.s === 'planet') { this.bits('shard', 3, x, y, 2.4); this.add('spark', x, y, 2, 1, { s: 1.6 }); } else if (e.s === 'well') this.add('ring', x, y, 1.6, 1, { s: .5 }); break;
      case 'fx': {
        const v = e.v ?? 0, o = w.f[e.i!], n = e.s!, own = FXO[n]; if (own) { const q = own(v, o.y > 8); this.add(n, x, y, 2.2, f, { follow: o, ox: x - o.x, oy: y - o.y, mv: HELD.has(n) ? o.mv : undefined, ...q, r: q.r ? q.r * f : n === 'arc' ? 0 : v && !q.life ? v * Math.PI / 180 * f : 0 }); }
        else if (n === 'form') { this.add(n, x + (v % 2 ? 6 : -2) * f, y + [0, 8, -4, 4, -8, 2, 6, -2, 0][v], 99, f, { fr: v, life: v === 8 ? 16 : 7, s: v === 8 ? 1.25 : 1 }); this.bits('chip', 2, x, y, 3); } else if (n === 'gate') this.add(n, x, y, 99, f, { back: true, life: v, fr: 0 });
        else this.add(n, x, y, n === 'ringF' || n === 'crack' ? 2.6 : 2.2, f, { r: v * Math.PI / 180 * f }); if (n === 'crack') { this.shake = Math.max(this.shake, 8); this.bits('shard', 6, x, y + 4, 5); } if (n === 'gate') this.shake = Math.max(this.shake, 9); break;
      }
      case 'super': { const s3 = (e.v ?? 0) >= 300; this.cut = { i: e.i!, t: 0, s: e.s!, d: s3 ? 50 : 30 }; this.flash = .5; this.flashC = [1, 1, 1]; const o = w.f[e.i!]; this.add('burst', o.x, o.y + 46, 2.6, 1, { back: true }); break; }
      case 'trans': this.cut = { i: e.i!, t: 0, s: '变身 · ' + e.s!, d: 30 }; this.add('burst', x, y + 45, 3); this.add('ringF', x, y, 3); this.flash = .5; this.flashC = rgb(def(w.f[e.i!]).color2); this.shake = 6; break;
      case 'untrans': this.add('smoke', x, y, 3); break;
      case 'round': this.msg = null; this.enter(w); break;
      case 'ready': this.say(w.rules.train ? '练习场' : w.team ? (w.round === 1 ? '三人小队' : w.last === 2 ? '双方换人' : `${FIGHTERS[w.f[1 - w.last].id].name} 上场`) : w.rules.rounds === 1 ? '一局定胜负' : w.round >= 3 ? '决胜局' : `第 ${'一二三四五'[w.round - 1]} 局`, 58, '#fff3c8'); break;
      case 'fight': this.say(w.rules.train ? '自由练习' : '开战！', 40, '#ffd35c', true); break;
      case 'last': this.flash = .9; this.flashC = [1, 1, 1]; this.shake = 12; break;
      case 'ko': this.say(e.v ? '时间到' : '灵感耗尽！', 90, '#ffb05c', true); if (!e.v) this.msg!.t = -26; break;
    }
  }
  /** Behind the menus, flashes and shaking are turned down. */
  calm() { if (this.mode !== 'title') return; this.flash *= .25; this.shake *= .5; }
  say(s: string, d: number, c: string, big = false) { this.msg = { s, t: 0, d, c, big }; }

  // ---------------------------------------------------------------- per tick
  tick(w: World) {
    this.clock++; if (this.swp > 0 && ++this.swp > 34) this.swp = 0; if (this.shake > 0) this.shake *= .84; this.punch *= .82; if (this.flash > 0) this.flash = Math.max(0, this.flash - .07); if (this.cut && ++this.cut.t >= this.cut.d) this.cut = null; if (this.msg && ++this.msg.t >= this.msg.d) this.msg = null;
    for (const c of this.combo) if (c.t > 0) c.t--; for (let i = 0; i < 2; i++) { if (this.hurtT[i] > 0) this.hurtT[i]--; if (this.deny[i] > 0) this.deny[i]--; if (this.bar[i] > 0) this.bar[i]--; if (this.aidPop[i] > 0) this.aidPop[i]--; for (let k = 0; k < 3; k++) if (this.pop[i][k] > 0) this.pop[i][k]--; }
    for (const p of this.fx) { p.t++; if (p.follow) { p.x = p.follow.x + (p.ox ?? 0); p.y = p.follow.y + (p.oy ?? 0); if (p.spin) p.r = (p.r ?? 0) + p.spin; } if (p.vx || p.vy) { p.x += p.vx ?? 0; p.y += p.vy ?? 0; p.vy = (p.vy ?? 0) - (p.g ?? 0); if (p.y < 2) { p.y = 2; p.vy = Math.abs(p.vy ?? 0) * .4; p.vx = (p.vx ?? 0) * .6; } if (p.spin) p.r = (p.r ?? 0) + p.spin; } }
    const an = this.as.meta.fx.anims; this.fx = this.fx.filter((p) => p.t < (p.life ?? an[p.a][1] * p.d) && (!p.mv || (p.follow!.st === 'move' && p.follow!.mv === p.mv))); for (const t of this.tips) t.t++; this.tips = this.tips.filter((t) => t.t < 46);
    for (const l of this.leaves) { l.x -= .5 + Math.sin(l.p + this.clock * .02) * .4; l.y -= .34; const hw = this.vw / this.z * .56; if (l.y < -40) { l.y = 260 / this.z; l.x = this.cx + (Math.random() - .3) * hw * 2; } else if (l.x < this.cx - hw) l.x += hw * 2; else if (l.x > this.cx + hw) l.x -= hw * 2; }
    this.slide += ((this.mode === 'title' ? .3 : 0) - this.slide) * (this.camN < 2 ? 1 : .12);
    if (this.mode === 'show') { for (const p of this.show) this.poser(p); this.dark += (.42 - this.dark) * .1; this.z += (this.pickZ() - this.z) * .12; this.cx += (0 - this.cx) * .12; this.cy += ((this.low ? -8 : -44) - this.cy) * .12; return; }
    const sup = w.frz > 0 && w.by >= 0, sea = w.f.some((f) => f.id === 'anning' && f.st === 'move' && f.mv === 'si' && f.t > 41 && f.t < 116) || w.pr.some((p) => p.k.startsWith('sea')), si = w.f.some((f) => f.mv === 'si' && f.t > 2 && f.t < 100);
    this.dark += ((sup ? 1 : si ? .72 : 0) - this.dark) * .2; this.sea += ((sea ? 1 : 0) - this.sea) * .09; this.hudK = Math.min(1, this.hudK + .035);
    w.f.forEach((f, i) => {
      const g = this.fig[i]!; g.tick(f, w.f[1 - i].y); const fast = f.st === 'dash' || f.st === 'phase' || f.ghost > 0 || (f.st === 'move' && FIGHTERS[f.id].moves[f.mv].cat === 3) || (f.tr && Math.abs(f.vx) > 2); if (this.look.fx > .3 && fast && w.t % 3 === 0 && f.hs === 0) { g.refresh(); g.ghost(f, rgb(def(f).color)); }
      if (f.st === 'run' && f.hs === 0) { this.foot[i] += Math.abs(f.vx); if (this.foot[i] > 54) { this.foot[i] = 0; this.add('dust', f.x - f.face * 12, f.y, 2, f.face, { s: .5, al: .8 }); } } else this.foot[i] = 40;
      if (f.aid) this.aid[i]!.tick({ id: f.help, x: f.aid.x, y: f.aid.y, vx: 0, vy: 0, face: f.aid.face, st: 'aid', an: 'call', at: f.aid.t, hs: 0 }, 0);
      this.hpv[i] += (f.hp - this.hpv[i]) * .3; if (Math.abs(f.hp - this.hpv[i]) < 1) this.hpv[i] = f.hp; if (this.redv[i] < f.red) this.redv[i] = f.red; else if (this.bar[i] === 0) this.redv[i] += (f.red - this.redv[i]) * .12; for (let k = 0; k < 3; k++) if (this.qi[i] < (k + 1) * 100 && f.qi >= (k + 1) * 100) this.pop[i][k] = 20; this.qi[i] = f.qi; if (f.aq >= AID_MAX && f.aq - (w.rules.inf ? 4 : .13) < AID_MAX && this.aidPop[i] === 0 && this.was[i] < AID_MAX) this.aidPop[i] = 24; this.was[i] = f.aq;
    });
    const [a, b] = w.f, gap = Math.abs(a.x - b.x), d = gap + Math.max(110, (this.look.touch ? 215 : 250) - gap * .24), top = Math.max(a.y, b.y) + (this.fx.some((p) => p.a === 'ptero') ? 46 : 0), hi = this.mode === 'title' ? .92 : this.look.touch ? 1.12 : 1, want = cl(Math.min(this.vw / d, 190 / (top + 104)), .5, hi), zz = w.ph === 'ko' && w.pt < 80 ? 1.4 : sup && this.cut ? Math.min(1.5, want + .24) : w.ph === 'intro' && w.round === 1 && !w.rules.train && this.mode === 'fight' ? this.arrive(w) : want, k = this.camN++ < 2 ? 1 : zz < this.z ? .13 : .07;
    this.z += (zz - this.z) * k; const hw = this.vw / 2 / this.z, lim = Math.max(0, HALF + 34 - hw), it = w.ph === 'intro' && w.round === 1 && !w.rules.train && this.mode === 'fight', foc = it ? (w.pt < 62 ? a.x : w.pt < 112 ? b.x : 0) : sup && w.by >= 0 ? w.f[w.by].x * .6 + (a.x + b.x) * .2 : (a.x + b.x) / 2; this.cx += (cl(foc, -lim, lim) - this.cx) * (k === 1 ? 1 : it ? .1 : .14); this.cx = cl(this.cx, -lim, lim); this.cy += (cl(top + 104 - 172 / this.z, 0, 150) - this.cy) * (k === 1 ? 1 : .14);
  }
  private was = [0, 0]; private stars = [0, 0];
  /** Opening shot: close on one fighter, then the other, then wide. */
  private arrive(w: World) { return w.pt < 112 ? 1.62 : .95; }
  pickZ() { return this.low ? 1.5 : 1.3; }
  /** The winner stands lower and closer than the pair on the select screen. */
  low = false;

  // ---------------------------------------------------------------- drawing
  cam(p: number, zk = 1) {                     // p: how much a layer follows the camera
    const zz = this.z * (1 + this.punch), z = 1 + (zz - 1) * zk, sh = this.look.shake * this.shake * p, sx = Math.sin(this.clock * 2.4) * sh * .5, sy = Math.cos(this.clock * 3.1) * sh * .6, base = 50 * (1 - (z - 1) * .35);
    const s = 2 / VH * z, a = this.gl.w / this.gl.h; this.gl.view(s / a, s, (-(this.cx * p) + sx) * s / a + this.slide, -1 + (base * 2 / VH) + (-(this.cy * p) + sy) * s); this.bot = -base / z + this.cy * p; this.half = this.vw / 2 / z * (1 + Math.abs(this.slide)); this.mid = this.cx * p; return z;
  }
  bot = 0; half = 0; mid = 0;
  private get ST() { return STAGES[this.map]; }
  lay(n: string, x: number, y: number, o: object = {}) { const k = this.ST.tex, S = this.as.meta[k], f = S.frames[S.names[n]]; if (x + f[2] / 2 < this.mid - this.half - 8 || x - f[2] / 2 > this.mid + this.half + 8) return; this.gl.quad(this.as.tex[k], f[0], f[1], f[2], f[3], x, y, f[2] / 2, f[3], o); }
  band(n: string, y: number, T: object) { const S = this.as.meta[this.ST.tex], w = S.frames[S.names[n]][2]; for (let x = Math.floor((this.mid - this.half) / w) * w; x < this.mid + this.half; x += w) this.lay(n, x + w / 2, y, T); }
  /** A layer picture turned about a point given as a share of its size. */
  spin(n: string, x: number, y: number, ax: number, ay: number, r: number, T: object) { const k = this.ST.tex, S = this.as.meta[k], f = S.frames[S.names[n]]; if (Math.abs(x - this.mid) < this.half + f[2]) this.gl.quad(this.as.tex[k], f[0], f[1], f[2], f[3], x, y, f[2] * ax, f[3] * ay, { ...T, r }); }
  /** One effect picture used as scenery. */
  pic2(n: string, i: number, x: number, y: number, o: object) { const X = this.as.meta.fx, f = X.frames[X.anims[n][0] + i]; this.gl.quad(this.as.tex.fx, f[0], f[1], f[2], f[3], x, y, f[4], f[5], o); }
  /** The top share h of an effect picture, standing on its foot. */
  crop(n: string, i: number, x: number, y: number, h: number, o: object) { const X = this.as.meta.fx, f = X.frames[X.anims[n][0] + i], k = Math.max(1, f[5] * h); this.gl.quad(this.as.tex.fx, f[0], f[1], f[2], k, x, y, f[4], k, o); }
  /** Slow shafts of sunlight. */
  beams() { if (this.dark < .5) for (let i = 0; i < 4; i++) { const x = this.mid + ((i * 260 - this.cx * .3 + 5200) % 1040) - 520; this.gl.quad(this.gl.white, 1, 1, 2, 2, x, 150, 1, 1, { sx: 16 + i * 6, sy: 240, r: -.5, tint: [1, .93, .7], a: .05 + .03 * Math.sin(this.clock * .012 + i * 2), add: true }); } }
  /** Foliage or cables hanging into the two upper corners. */
  top(n: string, x: number, m: { tint: number[] }) { this.cam(1.16); const k = this.ST.tex, S = this.as.meta[k], q = S.frames[S.names[n]], top = this.bot + VH / this.z; for (const f of [1, -1]) this.gl.quad(this.as.tex[k], q[0], q[1], q[2], q[3], -x * f, top + 6, 0, 0, { ...m, sx: f, r: Math.sin(this.clock * .02) * .02 * f }); }
  private stage(T: { tint: number[] }, near: { tint: number[] }) {
    const g = this.gl, A = this.ST, S = this.as.meta[A.tex], st = this.as.tex[A.tex], t = { T, near };
    g.view(2 / this.vw, 2 / VH, 0, 0); const sky = S.frames[S.names.sky]; for (let x = -this.vw / 2; x < this.vw / 2; x += 64) g.quad(st, sky[0], sky[1], 64, 270, x, 135 - cl(this.cy * .1, 0, 14), 0, 0, T); g.rect(-this.vw / 2, -135, this.vw, 30, T.tint.map((v, i) => v * A.haze[i])); A.back(this, t);
    const pz = 1 - 13 * .0045; this.cam(pz, .97); this.band(A.rail, 13, T);
    this.cam(1); const fl = S.frames[S.names.floor], P = (y: number) => 1 - y * .0045, H = 6; for (let i = 0; i * H < fl[3]; i++) { const y1 = 14 - i * H, y0 = y1 - H; if (y1 < this.bot - 2) break; const s1 = P(y1), s0 = P(y0), W = fl[2], a = Math.floor((this.cx - this.half / s1) / W), b = Math.ceil((this.cx + this.half / s1) / W); for (let q = a; q < b; q++) { const X = (v: number, s: number) => this.cx + (q * W + v - this.cx) * s; g.strip(st, fl[0], fl[1] + i * H, W, Math.min(H, fl[3] - i * H), y1, X(0, s1), X(W, s1), y0 - .4, X(0, s0), X(W, s0), near.tint); } }
    for (const p of MAPS[this.map].plats) A.plat(this, p, t);
  }
  private front(near: { tint: number[] }) { this.ST.front(this, { tint: near.tint.map((v) => v * .92) }); }
  /** Leaves, rain or dust in the air. */
  private weather(tint: number[]) {
    const X = this.as.meta.fx, k = this.ST.air, g = this.gl, lf = X.anims.leaf; if (k === 'rain') { const h = 300 / this.z, w = this.half * 2 + 120; for (let i = 0; i < 34; i++) { const v = 7 + i % 5, y = this.bot + h - ((i * 97 + this.clock * v) % h), x = this.mid - this.half - 40 + ((i * 173 + (this.bot + h - y) * -.22 + 4000 - this.cx * .2) % w + w) % w; g.poly([[x, y], [x + .9, y], [x + 4.4, y + 16], [x + 3.5, y + 16]], [.74 * tint[0], .82 * tint[1], tint[2]], .3); } return; }
    for (const l of this.leaves) { if (k === 'star') { const e = .5 + .5 * Math.sin(this.clock * .06 + l.p), z = 1 + e; g.rect(l.x - z, l.y, z * 2 + 1, 1, [.86, .92, 1], .3 + .5 * e); g.rect(l.x, l.y - z, 1, z * 2 + 1, [.86, .92, 1], .3 + .5 * e); continue; } if (k === 'dust') { g.rect(l.x, l.y, 1.4, 1.4, [1, .9 * tint[1], .62 * tint[2]], .5 + .4 * Math.sin(this.clock * .05 + l.p)); continue; } const f = X.frames[lf[0] + l.k]; g.quad(this.as.tex.fx, f[0], f[1], f[2], f[3], l.x, l.y, 4, 3, { r: this.clock * .05 + l.p, sx: Math.sin(this.clock * .07 + l.p), tint }); }
  }

  render(w: World) {
    const g = this.gl; this.vw = VH * g.w / g.h; const k = this.dark, tint = mixc([1, 1, 1], [.17, .19, .36], k), T = { tint }, near = { tint: mixc([1, 1, 1], [.30, .32, .52], k) }; this.stage(T, near);
    this.cam(1); if (this.look.fx > .3) this.weather(tint);
    const sh = (x: number, y: number, a = .8) => { const U = this.as.meta.ui, sf = U.frames[U.names.shadow], p = MAPS[this.map].plats.find((q) => x > q.x0 && x < q.x1 && y >= q.y), gy = p ? p.y : 0, s = cl(1 - (y - gy) / 260, .4, 1); g.quad(this.as.tex.ui, sf[0], sf[1], sf[2], sf[3], x, gy, 32, 7, { sx: s, sy: s * .8, a }); };
    if (this.mode === 'show') { for (const p of this.show) p.fig.refresh(); for (const p of this.show) sh(p.b.x, 0); for (const p of [...this.show].sort((a, b) => +b.back - +a.back)) { const e = out(p.in); p.fig.draw(p.b.x - p.b.face * (1 - e) * 60, p.back ? 9 : 0, p.b.face, { a: e, tint: p.dark ? [.38, .34, .6] : p.back ? [.72, .72, .86] : undefined }, p.back ? .92 : 1); } this.front(near); for (const p of this.fx) this.drawFx(p); if (this.flash > .02) { g.view(1, 1, 0, 0); g.rect(-1, -1, 2, 2, this.flashC, Math.min(.85, this.flash)); } g.flush(); return; }
    // shadows, ghosts, projectiles behind, fighters, effects
    const order = w.f[0].st === 'move' || w.f[1].st !== 'move' ? [1, 0] : [0, 1], skip = this.look.half; w.f.forEach((f, i) => { if (!skip || (this.clock + i) % 2 === 0) this.fig[i]?.refresh(); if (f.aid && (!skip || this.clock % 2)) this.aid[i]?.refresh(); sh(f.x, f.y); if (f.aid) sh(f.aid.x, f.aid.y, .6); });
    for (const p of this.fx) if (p.back) this.drawFx(p); for (const q of this.fig) q?.ghosts();
    this.shots(w, true); for (const f of w.f) if (f.aid) { const a = f.aid, n = AIDS[f.help].n, e = Math.min(1, a.t / 6, (n - a.t) / 8), hop = a.t < 8 ? (1 - a.t / 8) ** 2 * 34 : a.t > n - 20 ? (a.t - n + 20) * 1.6 : 0; this.aid[f.i]?.draw(a.x - a.face * (a.t > n - 20 ? (a.t - n + 20) * 1.8 : 0), a.y + hop, a.face, { a: e, mix: a.t < 5 ? [1, 1, 1, 1 - a.t / 5] : undefined }); }
    for (const i of order) this.body(w.f[i], w); this.shots(w, false);
    if (this.sea > .02) { const X = this.as.meta.fx, wv = X.anims.wave, a = Math.floor(this.clock / 5) % 6, lv = 62 * this.sea, n = Math.ceil(this.half / 128) + 1; for (const [oy, al, sp] of [[14, .5, .7], [0, .62, -1.1]]) { const f = X.frames[wv[0] + (a + oy) % 6]; for (let x = -n; x <= n; x++) { const X0 = Math.floor(this.cx / 128) * 128 + x * 128 + (this.clock * sp) % 128; g.quad(this.as.tex.fx, f[0], f[1], f[2], f[3], X0, lv + oy - 14, 0, 0, { a: al }); } g.rect(this.cx - 900, -140, 1800, Math.max(0, lv + oy - 14 - 63 + 140), [.094, .33, .5], al); } if (this.clock % 4 === 0) this.add('bubble', this.cx + (Math.random() - .5) * this.half * 2, 4, 99, 1, { vy: 1 + Math.random(), vx: .01, life: 40, fr: Math.floor(Math.random() * 3) }); }
    for (const p of this.fx) if (!p.back) this.drawFx(p); if (this.look.boxes) this.boxes(w); this.front(near); this.cam(1);
    for (const t of this.tips) if (t.t >= 0) this.text(t.s, t.x, t.y + Math.min(14, t.t * 1.2), 11 / Math.min(1, this.z + .1), t.c, .5, Math.min(1, (46 - t.t) / 10), t.t < 7 ? .4 + .6 * over(t.t / 7) : 1);
    if (this.flash > .02) { g.view(1, 1, 0, 0); g.rect(-1, -1, 2, 2, this.flashC, Math.min(.85, this.flash)); }
    if (this.look.hud) this.hud(w); if (this.swp > 0) this.sweep(); g.flush();
  }
  /** A slanted curtain between two rounds; the next fighter is in place once it has passed. */
  private sweep() { const g = this.gl, W = this.vw, t = this.swp, H = VH / 2 + 2, k = 34, L = (u: number) => -W / 2 - k * 2 + ease(u) * (W + k * 4), a = L((t - 15) / 15), b = L(t / 11); g.view(2 / W, 2 / VH, 0, 0); for (const [d, c] of [[16, [.87, .65, .22]], [9, [.76, .23, .2]], [0, INK]] as [number, number[]][]) g.poly([[a - d + k, H], [b + d + k, H], [b + d - k, -H], [a - d - k, -H]], c); }
  private drawFx(p: Fx) { const X = this.as.meta.fx, [o, n] = X.anims[p.a], loop = p.life !== undefined, i = p.fr !== undefined && p.d > 90 ? p.fr % n : loop && n > 1 && p.a !== 'spark' && p.a !== 'prism' ? Math.floor(p.t / p.d) % n : Math.min(n - 1, Math.floor(p.t / p.d)), f = X.frames[o + i], s = p.s ?? 1;
    if (p.a === 'beam') { const L = p.life ?? 37, k = Math.min(1, p.t / 4, (L - p.t) / 3) * (p.t > L - 6 ? 1.7 : .8 + .1 * Math.sin(p.t * 1.4)); this.gl.quad(this.as.tex.fx, f[0], f[1], f[2], f[3], p.x, p.y, f[4], f[5], { sx: p.f * 1.04, sy: k }); return; }
    if (p.a === 'pulley') { const u = cl(p.t / 7, 0, 1), y = p.y - u * u * 104, B = X.frames[X.anims.ballA[0]], g = this.gl; for (const q of [-1, 1]) g.rect(p.x + q * 9 - .7, q < 0 ? y : p.y - 26, 1.4, q < 0 ? p.y - y : 26, [.9, .74, .5]); g.quad(this.as.tex.fx, B[0], B[1], B[2], B[3], p.x - 9 * p.f, y, B[4], B[5], { sx: 1.1, sy: 1.1 }); }
    if (p.a === 'gate') { const up = Math.min(1, p.t / 9, ((p.life ?? 60) - p.t) / 12), h = Math.max(1, f[3] * (1 - (1 - up) ** 2)); this.gl.quad(this.as.tex.fx, f[0], f[1], f[2], h, p.x, 0, f[4], h, { sx: p.f, tint: [.86, .84, .92] }); return; } this.gl.quad(this.as.tex.fx, f[0], f[1], f[2], f[3], p.x, p.y, f[4], f[5], { sx: p.f * s, sy: s, r: p.r, a: p.al, tint: p.tint, mix: p.mix, add: p.add }); }
  private body(f: Fighter, w: World) {
    const g = this.gl, X = this.as.meta.fx, F = this.as.tex.fx, D = def(f), fig = this.fig[f.i]!; let x = f.x; if (f.hs > 0 && (f.st === 'hurt' || f.st === 'fly' || f.st === 'guardhit' || f.st === 'stun')) x += (f.hs % 2 ? 1 : -1) * Math.min(3, 1 + f.hs * .25);
    if (f.tr) { const [o, n] = X.anims.aura, a = X.frames[o + Math.floor(this.clock / 4) % n]; g.quad(F, a[0], a[1], a[2], a[3], x, f.y, a[4], a[5], { tint: rgb(D.color), a: .55 }); }
    const Y = STYLE[f.id], ring = Y.ring; if (f.tr && Y.pet && f.trCd < 14 && f.st !== 'ko') { const a = Math.min(1, (14 - f.trCd) / 10), [o, n] = X.anims[Y.pet], q = X.frames[o + (Math.abs(f.vx) > 1 ? Math.floor(this.clock / 4) % n : 0)]; g.quad(F, q[0], q[1], q[2], q[3], x - f.face * 52, f.y + (Math.abs(f.vx) > 1 ? 0 : Math.sin(this.clock * .06) * .8), q[4], q[5], { sx: f.face * .8, sy: .8, a }); }
    const orbit = (front: boolean) => { if (!f.tr || !ring) return; const [kind, n] = ring; for (let i = 0; i < n; i++) { const a = this.clock * .07 + i * Math.PI * 2 / n, s = Math.sin(a); if ((s > 0) !== front) continue; const m = X.anims[kind][1], q = X.frames[X.anims[kind][0] + (kind === 'zap' ? 1 + Math.floor(this.clock / 5 + i) % 3 : i % m)], z = ({ zap: .5, chip: 1.3, moon: .8, bead: .6, quill: .7, ballB: .8 } as Record<string, number>)[kind] ?? 1; g.quad(F, q[0], q[1], q[2], q[3], x + Math.cos(a) * 32, f.y + 46 + s * 10 + Math.sin(this.clock * .05 + i) * 4, q[4], q[5], { r: kind === 'orb' || kind === 'moon' ? 0 : a, sx: z, sy: z }); } };
    const lit = (front: boolean) => { for (let i = 0; i < f.mk; i++) { const a = -this.clock * .06 + i * Math.PI * 2 / f.mk, s = Math.sin(a); if ((s > 0) !== front || (f.mkT < 90 && f.mkT > 0 && this.clock % 10 < 4)) continue; const q = X.frames[X.anims.moon[0] + i % 4]; g.quad(F, q[0], q[1], q[2], q[3], x + Math.cos(a) * 25, f.y + 98 + s * 7, q[4], q[5], { sx: .62, sy: .62 }); } }; lit(false);
    orbit(false); const wh = this.hurtT[f.i] > 1 ? .8 : f.st === 'burst' ? .4 : w.frz > 0 && w.by === f.i ? .12 : 0, mix = wh ? [1, 1, 1, wh] : f.tired && f.stCd === 0 && this.clock % 16 < 8 ? [.5, .3, .6, .3] : f.st === 'phase' ? [...rgb(D.color), .7] : undefined;
    const dk = w.rules.side?.[f.i]?.dark; fig.draw(x, f.y, f.face, { mix: mix ?? (dk ? [.34, .2, .62, .18 + .08 * Math.sin(this.clock * .07)] : undefined), tint: dk ? [.38, .34, .6] : undefined, a: f.st === 'phase' ? .6 : 1 }); orbit(true); lit(true);
    if (f.st === 'stun') for (let i = 0; i < 3; i++) { const a = this.clock * .12 + i * 2.1, q = X.frames[X.anims.spark[0] + 2]; g.quad(F, q[0], q[1], q[2], q[3], x + Math.cos(a) * 17, f.y + 92 + Math.sin(a) * 5, q[4], q[5], { s: 1 } as object); }
  }
  private shots(w: World, back: boolean) {
    const g = this.gl, X = this.as.meta.fx, F = this.as.tex.fx; for (const p of w.pr) {
      if (p.dead) continue; const own = SHOT[p.k]; if (own) { if (!!own.back === back) own.draw(this, p, w, lifeOf(p)); continue; } const big = p.k === 'ichthyo' || p.k.startsWith('sea') || p.k === 'pillar', far = p.k === 'field' || p.k === 'wall' || p.k === 'stake'; if ((big || far || (p.k === 'planet' && p.tx < 0)) !== back) continue; const s = PROJ[p.k]; let a = p.k, i = 0, r = 0, sc = 1, y = p.y, al = 1;
      if (p.k.startsWith('rain')) { const f = X.frames[X.anims.arrow[0]], e = Math.min(1, p.t / 6, (s.life - p.t) / 8); for (let n = 0; n < 22; n++) { const u = ((n * 37 + p.t * 5) % 160) / 160, q = p.x + p.face * (((n * 61) % 210) - 118 + u * 60), v = p.y + 118 - u * 176; if (v > 2) g.quad(F, f[0], f[1], f[2], f[3], q, v, f[4], f[5], { sx: p.face * 1.15, sy: 1.15, r: -.62 * p.face, a: e }); } if (this.clock % 3 === 0) this.add('dust', p.x + (Math.random() - .5) * 190, 0, 2, 1, { s: .6 }); continue; }
      if (p.k === 'stake') { i = Math.floor(p.t / 9) % 4; sc = Math.min(1, p.t / 7) * (s.life - p.t < 60 && this.clock % 8 < 4 ? .94 : 1); } else if (p.k === 'stakeB') { i = Math.min(7, Math.floor(p.t / 3)); y += 48; } else if (p.k === 'strike') i = Math.min(4, Math.floor(p.t / 5)); else if (p.k === 'field') { i = Math.floor(p.t / 3) % 8; sc = Math.min(1, .3 + p.t / 9, .2 + (s.life - p.t) / 7); }
      else if (p.k === 'wall') { i = Math.min(2, p.ty); } else if (p.k === 'stone') { i = Math.floor(p.t / 4) % 4; } else if (p.k === 'beast') i = Math.floor(p.t / 3) % 6; else if (p.k === 'arrowD') { a = 'arrow'; r = Math.atan2(p.vy, Math.abs(p.vx)) * p.face; } else if (p.k === 'arrow' || p.k === 'stoneB') { if (p.k === 'stoneB') continue; }
      else if (p.k === 'volt') { i = Math.floor(p.t / 2) % 5; al = Math.min(1, (s.life - p.t) / 5); } else if (p.k === 'finch') i = Math.floor(p.t / 2.5) % 6; else if (p.k === 'planet') { i = p.a; sc = (.82 + p.tx * .2) * Math.min(1, p.t / 12, (s.life - p.t) / 12); } else if (p.k === 'well') { i = Math.floor(p.t / 4) % 8; sc = Math.min(1, p.t / 10, (s.life - p.t) / 8); } else if (p.k === 'orb') i = Math.floor(p.t / 4) % 2; else if (p.k === 'sword') { i = Math.round((p.a + 60) / 20); r = Math.atan2(p.ty, p.tx); sc = Math.min(1, p.t / 8); } else if (p.k === 'orbit') i = Math.min(12, Math.floor(p.t / 2.9)); else if (p.k === 'ammo') i = Math.floor(p.t / 3) % 8; else if (p.k.startsWith('dart')) { a = 'dart'; r = Math.atan2(p.vy, Math.abs(p.vx)) * p.face; }
      else if (p.k === 'pillar') { i = p.t < 4 ? 0 : p.t < 6 ? 1 : p.t < 9 ? 2 : p.t < 12 ? 3 : 4; if (p.t > 34) y = -(p.t - 34) * 9; } else if (p.k === 'seaB') { a = 'plesio'; i = Math.floor(p.t / 5) % 8; sc = 1.1; } else { a = 'ichthyo'; i = Math.floor(p.t / 4) % 8; sc = p.k === 'seaC' ? 1.15 : 1; }
      if (big && p.k !== 'pillar') al = Math.min(1, p.t / 5, (s.life - p.t) / 6); const f = X.frames[X.anims[a][0] + i]; if (p.k === 'pillar' && y < 0) { const cut = -y; g.quad(F, f[0], f[1], f[2], Math.max(1, f[3] - cut), p.x, 0, f[4], Math.max(1, f[5] - cut)); continue; }
      g.quad(F, f[0], f[1], f[2], f[3], p.x, y, f[4], f[5], { sx: p.k === 'sword' || p.k === 'orb' || p.k === 'planet' ? sc : p.face * sc, sy: sc, r, a: al }); if (p.k === 'sword' && this.clock % 3 === 0 && p.vx) this.add('spark', p.x, p.y, 2, 1, { s: .7 });
    }
  }
  private boxes(w: World) { const g = this.gl, d = (b: number[], c: number[]) => { g.rect(b[0], b[1], b[2], b[3], c, .28); g.rect(b[0], b[1], b[2], 1, c); g.rect(b[0], b[1] + b[3], b[2], 1, c); g.rect(b[0], b[1], 1, b[3], c); g.rect(b[0] + b[2], b[1], 1, b[3], c); }; for (const f of w.f) { d(hurtBox(f), f.inv > 0 ? [.5, .7, 1] : [.3, 1, .4]); const m = moveOf(f); for (const h of m?.hits ?? []) if (f.t >= h.t[0] && f.t <= h.t[1]) d(hitBox(f, h), [1, .25, .2]); } for (const p of w.pr) { const s = PROJ[p.k]; if (!p.dead) d(projBox(p), s.hit && p.t >= (s.from ?? 0) && p.t <= (s.to ?? 999) ? [1, .5, .1] : [.7, .7, .7]); } }

  // ---------------------------------------------------------------- text and HUD
  private glyph(s: string, size: number, col: string) {
    const px = Math.max(8, Math.round(size * this.gl.h / VH)), key = px + col + s; let e = this.txt.get(key);
    if (!e) { const c = document.createElement('canvas'), q = c.getContext('2d')!, font = `900 ${px}px ${FONT}`; q.font = font; const o = Math.ceil(px * .2); c.width = Math.ceil(q.measureText(s).width) + o * 2 + 2; c.height = Math.ceil(px * 1.35) + o * 2; const r = c.getContext('2d')!; r.font = font; r.textBaseline = 'middle'; r.lineJoin = 'round'; r.lineWidth = o * 1.7; r.strokeStyle = '#17112a'; r.strokeText(s, o + 1, c.height / 2 + 1); r.fillStyle = col; r.fillText(s, o + 1, c.height / 2);
      if (this.txt.size > 110) { const old = [...this.txt.entries()].sort((m, n) => m[1].u - n[1].u).slice(0, 36); for (const [n, v] of old) { this.gl.flush(); this.gl.drop(v.t); this.txt.delete(n); } } e = { t: this.gl.texture(c), w: c.width, h: c.height, u: 0 }; this.txt.set(key, e); }
    e.u = this.clock; return { e, z: size / px, o: Math.ceil(px * .2) * 2 };
  }
  text(s: string, x: number, y: number, size: number, col: string, al = 0, a = 1, k = 1) { const { e, z: q } = this.glyph(s, size, col), z = q * k; this.gl.quad(e.t, 0, 0, e.w, e.h, x, y, e.w * al, e.h / 2, { sx: z, sy: z, a }); return e.w * z; }
  /** A headline whose letters land one after another and fly apart at the end. */
  private title(s: string, y: number, size: number, col: string, t: number, d: number) {
    const L = [...s].map((c) => (c === ' ' ? { w: size * .4, c } : { w: ((q) => (q.e.w - q.o) * q.z)(this.glyph(c, size, col)) + size * .06, c })), tot = L.reduce((a, b) => a + b.w, 0), end = cl((t - d + 11) / 11, 0, 1); let x = -tot / 2; L.forEach(({ w, c }, i) => { const u = (t - i * 2.2) / 8; if (c !== ' ' && u > 0) { const k = 1 + (1 - over(u)) * 2.1, m = (x + w / 2) * (1 + end * end * 1.6); this.text(c, m, y + (1 - out(u)) * 16, size, col, .5, Math.min(1, u * 1.8) * (1 - end), k * (1 + end * .3)); } x += w; });
  }
  pic(n: string, x: number, y: number, o: { sx?: number; sy?: number; a?: number; tint?: number[]; mix?: number[] } = {}, ax = .5, ay = .5) { const U = this.as.meta.ui, f = U.frames[U.names[n]]; this.gl.quad(this.as.tex.ui, f[0], f[1], f[2], f[3], x, y, f[2] * ax, f[3] * ay, o); return f; }
  num(v: number, x: number, y: number, set: 'd' | 't', al: number, k = 1) { const s = String(v), U = this.as.meta.ui, W = U.frames[U.names[set + '0']][2] - 2, tw = s.length * W; let q = x - tw * al * k; for (const c of s) { this.pic(set + c, q, y, { sx: k, sy: k }, 0, .5); q += W * k; } return tw * k; }

  /** A bar with slanted ends; s is the side it grows towards, k how far its edges lean. */
  private slab(x0: number, s: number, n: number, y0: number, y1: number, c: number[], a = 1, k = .42) { if (n <= 0) return; const q = (y: number) => -s * (y - this.lean) * k, P = (x: number, y: number): [number, number] => [x + q(y), y]; this.gl.poly([P(x0, y0), P(x0 + s * n, y0), P(x0 + s * n, y1), P(x0, y1)], c, a); }
  private lean = 0;
  private icon(id: string, alt = false) { return (this.icons[id + alt] ??= this.gl.texture(bust(id, alt))); }

  private hud(w: World) {
    const g = this.gl, L = this.look, W = this.vw, H = VH, hw = W / 2, top = H / 2 - 6 - L.safe[0]; g.view(2 / W, 2 / H, 0, 0);
    if (this.cut) this.cutin(w);
    const sl = L.safe[3], sr = L.safe[1], bw = Math.min(196, hw - Math.max(sl, sr) - 66), inn = over(this.hudK * 1.25), hide = 1 - inn;
    for (const f of w.f) {
      const i = f.i, s = i ? 1 : -1, D = def(f), jolt = this.bar[i] > 0 ? Math.sin(this.clock * 2.6) * this.bar[i] * .28 : 0, x0 = s * (25 + hide * 260) + jolt, y0 = top + (this.bar[i] > 0 ? Math.cos(this.clock * 3.3) * this.bar[i] * .16 : 0), col = rgb(D.color); this.lean = y0 - 12;
      // health: a pale strip shows what the last string took, then drains
      const hp = this.hpv[i] / f.max, low = f.hp < f.max * .25, bl = low ? .5 + .5 * Math.sin(this.clock * .22) : 0; this.slab(x0 - s * 2, s, bw + 4, y0 - 5, y0 - 20, INK); this.slab(x0, s, bw, y0 - 7, y0 - 18, mixc([.21, .17, .27], [.42, .12, .16], bl)); this.slab(x0, s, bw * cl(this.redv[i] / f.max, 0, 1), y0 - 7, y0 - 18, this.bar[i] > 6 ? [1, .96, .86] : [.82, .22, .2]);
      const hc = (a: number[], b: number[]) => mixc(a, b, bl); this.slab(x0, s, bw * hp, y0 - 7, y0 - 18, hc([.80, .46, .15], [.80, .22, .14])); this.slab(x0, s, bw * hp, y0 - 7, y0 - 14, hc([.95, .70, .25], [1, .42, .22])); this.slab(x0, s, bw * hp, y0 - 7, y0 - 9.5, hc([1, .93, .58], [1, .74, .52])); if (hp > .02) this.slab(x0 + s * (bw * hp - 2), s, 2, y0 - 7, y0 - 18, [1, 1, .9]);
      const gl = (this.clock * 1.6 + i * 90) % 260; if (gl < bw * hp - 12) this.slab(x0 + s * gl, s, 9, y0 - 7, y0 - 18, [1, 1, 1], .22); for (let n = 1; n < 10; n++) this.slab(x0 + s * bw * n / 10 - s * .5, s, 1, y0 - 7, y0 - (n === 5 ? 14 : 10), INK, .8);
      // portrait
      const ix = x0 + s * (bw + 22), F = this.as.meta.faces, ff = F.frames[F.names[f.id + '_sel']], alt = altOf(w, i), dk = w.rules.side?.[i]?.dark, hurt = this.bar[i] > 0 ? .35 : 0, iy = y0 - 16; g.rect(ix - 19, iy - 19, 38, 38, INK); g.rect(ix - 17.5, iy - 17.5, 35, 35, [.87, .65, .22]); g.rect(ix - 16, iy - 16, 32, 32, mixc(col.map((v) => v * .6), [.9, .2, .16], hurt)); g.quad(alt ? this.altFace(f.id) : this.as.tex.faces, ff[0] + 62, ff[1] + 25, 70, 70, ix, iy, 35, 35, { sx: .457 * (i ? -1 : 1), sy: .457, mix: this.bar[i] > 5 ? [1, 1, 1, .4] : undefined, tint: dk ? [.36, .3, .56] : undefined });
      this.text(L.pre[i] + D.name + L.post[i], x0 + s * (bw - 6), y0 - 27, 9.5, '#fff8e6', i); if (w.team) { const Q = w.team[i], ty = y0 - 28; Q.ids.forEach((id, n) => { const x = x0 + s * (9 + n * 18), on = n === Q.at, out = n < Q.at, r = on ? 8.6 : 7.6; g.rect(x - r, ty - r, r * 2, r * 2, INK); g.rect(x - r + .9, ty - r + .9, r * 2 - 1.8, r * 2 - 1.8, on ? [1, .85, .42] : [.45, .4, .5]); g.rect(x - r + 1.8, ty - r + 1.8, r * 2 - 3.6, r * 2 - 3.6, rgb(FIGHTERS[id].color).map((v) => v * (out ? .2 : .55))); const z = (r - 1.6) / 19; g.quad(this.icon(id, i === 1 && w.team![0].ids.includes(id)), 1, 1, 38, 38, x, ty, 19, 19, { sx: z * s, sy: z, tint: out ? [.3, .3, .38] : undefined }); if (out) { const d = r - 2; g.poly([[x - d, ty + d], [x - d + 2, ty + d], [x + d, ty - d], [x + d - 2, ty - d]], [.86, .24, .22]); } }); } else for (let n = 0; n < w.rules.rounds; n++) { const x = x0 + s * (6 + n * 11), y = y0 - 26, r = (k: number, c: number[]) => g.poly([[x, y + k], [x + k, y], [x, y - k], [x - k, y]], c); r(5.6, INK); r(3.9, f.wins > n ? [1, .8, .3] : [.27, .22, .34]); if (f.wins > n) r(1.6 + Math.sin(this.clock * .1) * .5, [1, .98, .8]); }
      // energy flasks, stamina, assistant
      const low2 = L.touch, gy = (low2 ? top - 47 : -H / 2 + 19 + L.safe[2] * .5) - hide * (low2 ? -90 : 60), ex = low2 ? s * Math.min(bw + 25, 178) : s * (hw - (i ? sr : sl) - 19), full = STYLE[f.id].flask, sh = this.deny[i] > 0 ? Math.sin(this.deny[i] * 1.9) * this.deny[i] * .14 : 0;
      for (let n = 0; n < 3; n++) { const x = ex - s * n * 21 + sh, v = cl((f.qi - n * 100) / 100, 0, 1), U = this.as.meta.ui, e = U.frames[U.names[full]], pk = this.pop[i][n] / 20, k = 1 + Math.sin(pk * Math.PI) * .42, bob = v >= 1 ? Math.sin(this.clock * .08 + n * .9) * .8 : 0; this.pic('f0', x, gy + bob, { sx: k, sy: k }); if (v > 0) { const h = Math.max(1, Math.round(16 * v)) + 2; g.quad(this.as.tex.ui, e[0], e[1] + e[3] - h, e[2], h, x, gy + bob - e[3] * k / 2, e[2] / 2, h, { sx: k, sy: k, ...(v < 1 ? { tint: [.72, .72, .8] } : pk > 0 ? { mix: [1, 1, 1, pk * .8] } : {}) }); } if (pk > 0) { const r = U.frames[U.names.ring], z = .5 + (1 - pk) * .55; g.quad(this.as.tex.ui, r[0], r[1], r[2], r[3], x, gy, r[2] / 2, r[3] / 2, { sx: z, sy: z, a: pk }); } }
      const sx = ex - s * 55, sw = low2 ? 46 : 84; this.lean = gy; const sc = f.tired ? (this.clock % 10 < 5 ? [.95, .32, .3] : [.5, .2, .24]) : [.30, .78, .60]; this.slab(sx + sh + s * -1.5, -s, sw + 3, gy + 4, gy - 5, this.deny[i] % 8 > 3 ? [1, .3, .3] : INK, 1, -.42); this.slab(sx + sh, -s, sw, gy + 2.6, gy - 3.6, [.2, .2, .29], 1, -.42); this.slab(sx + sh, -s, sw * f.sta / 100, gy + 2.6, gy - 3.6, sc, 1, -.42); this.slab(sx + sh, -s, sw * f.sta / 100, gy + 2.6, gy + .8, sc.map((v) => Math.min(1, v + .28)), 1, -.42);
      if (f.help && w.rules) { const A = AIDS[f.help], q = f.aq / AID_MAX, rdy = q >= 1, ap = this.aidPop[i] / 24, k = 1 + Math.sin(ap * Math.PI) * .5 + (rdy ? Math.sin(this.clock * .12) * .03 : 0), ax = sx - s * (sw + (low2 ? 13 : 20)), r = 12, ac = rgb(A.color), oct = (z: number): [number, number][] => [[-.45, 1], [.45, 1], [1, .45], [1, -.45], [.45, -1], [-.45, -1], [-1, -.45], [-1, .45]].map(([a, b]) => [ax + a * z * k, gy + 1 + b * z * k]), pl = (z: number, c: number[], al = 1) => { const o = oct(z); g.poly([o[0], o[1], o[2], o[7]], c, al); g.poly([o[7], o[2], o[3], o[6]], c, al); g.poly([o[6], o[3], o[4], o[5]], c, al); };
        pl(r + 2.4, INK); pl(r + 1, rdy ? [1, .85, .42] : [.45, .4, .5]); pl(r - .6, rdy ? ac : ac.map((v) => v * .4)); const t = this.icon(f.help), up = Math.round(38 * q), iz = .56 * k; g.quad(t, 1, 1, 38, 38, ax, gy + 1, 19, 19, { sx: iz * -s, sy: iz, tint: [.34, .34, .44] }); if (up > 0) g.quad(t, 1, 39 - up, 38, up, ax, gy + 1 - 19 * iz, 19, up, { sx: iz * -s, sy: iz, mix: ap > 0 ? [1, 1, 1, ap * .7] : f.aid ? [1, 1, 1, .25] : undefined }); if (!rdy) g.rect(ax - 11 * k, gy + 1 - 19 * iz + up * iz, 22 * k, 1, [1, .95, .7], .8);
        if (!low2 && i === 0 && L.key) { const kx = ax + 13, ky = gy + 13; g.rect(kx - 5.5, ky - 5.5, 11, 11, INK); g.rect(kx - 4.7, ky - 4.7, 9.4, 9.4, rdy ? [1, .85, .42] : [.5, .45, .56]); g.rect(kx - 3.9, ky - 3.9, 7.8, 7.8, [.16, .12, .26]); this.text(L.key.replace('小键盘', ''), kx, ky + .4, 7.5, rdy ? '#ffe688' : '#cfc6da', .5); } }
      if (f.tr) this.text(D.trans.name, sx, gy + (low2 ? -11 : 12), 8, D.color2, i);
      // combo counter: every hit makes it jump
      const co = this.combo[i]; if (co.t > 0 && co.n > 1) { const u = co.t > 72 ? (co.t - 72) / 10 : 0, pop = 1 + u * .7 + Math.min(.35, co.n * .012), end = Math.min(1, co.t / 12), x = s * (hw - (i ? sr : sl) - (L.touch ? 168 : 16) + (1 - end) * 50), y = (L.touch ? 58 : 54) + Math.sin(u * 9) * u * 3; if (s < 0) { const q = this.num(co.n, x, y, 'd', 0, 1.3 * pop); this.text('连击', x + q + 3, y - 4, 11, '#ffe9a8', 0, end); this.text(`伤害 ${co.d}`, x, y - 22, 8.5, '#ffffff', 0, end); } else { const q = this.text('连击', x, y - 4, 11, '#ffe9a8', 1, end); this.num(co.n, x - q - 2, y, 'd', 1, 1.3 * pop); this.text(`伤害 ${co.d}`, x, y - 22, 8.5, '#ffffff', 1, end); } }
    }
    const cy = top - 16 + hide * 70, sec = Math.ceil(w.time / 60), beat = !w.rules.inf && !w.rules.train && sec <= 10 && w.ph === 'fight' ? 1 + ((w.time % 60) / 60) ** 4 * .35 : 1; this.pic('clock', 0, cy, { sx: beat, sy: beat, mix: beat > 1.02 ? [1, .3, .2, .3] : undefined }); if (w.rules.inf || w.rules.train) this.text('∞', 0, cy - 1, 15, '#5a3a40', .5); else this.num(sec, 0, cy + 1, 't', .5, beat);
    if (this.msg && this.msg.t >= 0) { const m = this.msg, a = out(m.t / 9) * (1 - ease((m.t - m.d + 9) / 9)), n = hw * out(m.t / 12), sk = 10; const band = (y0: number, y1: number, c: number[], al: number) => g.poly([[-n - sk, y1], [n + sk, y1], [n - sk, y0], [-n - sk * 3, y0]], c, al), h = 23 * a; band(30 - h, 30 + h, INK, .7); band(30 + h, 30 + h + 2, [1, .84, .42], 1); band(30 - h - 2, 30 - h, [1, .84, .42], 1); for (let i = 0; i < 6; i++) { const x = ((i * 211 + m.t * (9 + i * 2)) % (W + 200)) - hw - 100; g.rect(x, 30 - h + 5 + i * 7 * a, 40 + i * 9, 1, [1, .9, .6], .35 * a); } this.title(m.s, 30, m.big ? 31 : 24, m.c, m.t, m.d); }
  }
  private altT: Record<string, Tex> = {}; private altFace(id: string): Tex { if (!this.altT[id]) { const u = this.as.face(id + '_sel', true), i = new Image(); this.altT[id] = this.as.tex.faces; i.onload = () => { const c = document.createElement('canvas'), f = this.as.meta.faces.frames[this.as.meta.faces.names[id + '_sel']]; c.width = this.as.pic.faces.width; c.height = this.as.pic.faces.height; c.getContext('2d')!.drawImage(i, f[0], f[1]); this.altT[id] = this.gl.texture(c); }; i.src = u; } return this.altT[id]; }
  private cutin(w: World) {
    const c = this.cut!, g = this.gl, f = w.f[c.i], D = def(f), s = c.i ? -1 : 1, W = this.vw, u = c.t / c.d, o = u < .16 ? u / .16 : u > .84 ? (1 - u) / .16 : 1, e = o * o * (3 - 2 * o), hh = 47 * e, sk = 26 * s, cy = -4, P = (a: number, b: number): [number, number][] => [[-W / 2 - 30, cy + a - sk], [W / 2 + 30, cy + a + sk], [W / 2 + 30, cy + b + sk], [-W / 2 - 30, cy + b - sk]];
    g.poly(P(-hh - 4, hh + 4), [.08, .06, .14]); g.poly(P(-hh - 2, hh + 2), rgb(D.color2)); const col = rgb(D.color); g.poly(P(-hh, hh), col.map((v) => v * .55)); for (let i = 0; i < 9; i++) { const y = ((i * 37 + 11) % 86 - 43) * e, h = 1.5 + (i * 7) % 5, x = ((i * 173 + c.t * (16 + i * 3)) % (W + 300)) - 150 - W / 2, q = x * s, l = 90 + i * 14; g.poly([[q, cy + y + sk * 2 * q / W - h / 2], [q + l, cy + y + sk * 2 * (q + l) / W - h / 2], [q + l, cy + y + sk * 2 * (q + l) / W + h / 2], [q, cy + y + sk * 2 * q / W + h / 2]], col.map((v) => Math.min(1, v * 1.1 + .12)), .55); }
    const F = this.as.meta.faces, ff = F.frames[F.names[f.id + '_cut']], z = 1.25, dx = s * (-W * .17 + (1 - e) * -120 + c.t * .5), wd = STYLE[f.id].wide ?? ff[2], foot = cy - hh + sk * 2 * dx / W, rows = Math.min(ff[3], 102); // the head may rise above the band, the lower edge follows its slope
    if (e > .1) g.quad(altOf(w, c.i) ? this.altFace(f.id) : this.as.tex.faces, ff[0], ff[1], wd, rows * e, dx, foot, 100, rows * e, { sx: z * s, sy: z, k: sk * 2 / W, tint: w.rules.side?.[c.i]?.dark ? [.42, .36, .66] : undefined });
    this.text(c.s, s * (W * .16 + (1 - e) * 100), cy + sk * .3, 25, '#fffbe8', .5, e);
  }
}
