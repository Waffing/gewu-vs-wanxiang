import { FIGHTERS, HALF, PLAT, PROJ } from '../data/fighters.ts';
import type { Ev, Fighter, World } from '../sim/types.ts';
import { def, hitBox, hurtBox, moveOf, projBox } from '../sim/world.ts';
import type { Assets, Frame } from './assets.ts';
import type { Gl, Tex } from './gl.ts';

interface Fx { a: string; x: number; y: number; t: number; d: number; f: number; r?: number; s?: number; vx?: number; vy?: number; g?: number; back?: boolean; tint?: number[]; mix?: number[]; al?: number; add?: boolean; follow?: Fighter; ox?: number; oy?: number; fr?: number; spin?: number; life?: number }
interface Ghost { i: number; fr: Frame; x: number; y: number; face: number; t: number; n: number; c: number[] }
export interface Look { fx: number; shake: number; boxes: boolean; touch: boolean; safe: [number, number, number, number]; names: [string, string]; train: boolean; hud: boolean }
const VH = 270, mixc = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k), rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const FONT = '"PingFang SC","Microsoft YaHei","Noto Sans SC","Source Han Sans SC",system-ui,sans-serif';

export class Scene {
  gl: Gl; as: Assets; fx: Fx[] = []; ghosts: Ghost[] = []; cx = 0; cy = 0; z = 1; shake = 0; dark = 0; sea = 0; flash = 0; flashC = [1, 1, 1]; clock = 0; vw = 480; ui = 1; cut: { i: number; t: number; s: string; d: number } | null = null;
  msg: { s: string; t: number; d: number; c: string; big?: boolean } | null = null; combo = [{ n: 0, d: 0, t: 0 }, { n: 0, d: 0, t: 0 }]; hurtT = [0, 0]; tips: { s: string; x: number; y: number; t: number; c: string }[] = []; deny = [0, 0]; leaves: { x: number; y: number; p: number; k: number }[] = []; arrive = 0;
  private txt = new Map<string, { t: Tex; w: number; h: number; u: number }>(); private camN = 0;
  constructor(gl: Gl, as: Assets) { this.gl = gl; this.as = as; for (let i = 0; i < 16; i++) this.leaves.push({ x: Math.random() * 1000 - 500, y: Math.random() * 230, p: Math.random() * 6, k: i % 3 }); }
  reset() { this.fx = []; this.ghosts = []; this.cut = null; this.msg = null; this.tips = []; this.combo.forEach((c) => { c.n = c.d = c.t = 0; }); this.dark = this.sea = this.flash = this.shake = 0; this.cx = 0; this.z = 1; this.camN = 0; }

  // ---------------------------------------------------------------- events
  add(a: string, x: number, y: number, d = 3, f = 1, o: Partial<Fx> = {}) { if (this.fx.length < 150) this.fx.push({ a, x, y, t: 0, d, f, ...o }); }
  private bits(a: string, n: number, x: number, y: number, v: number, o: Partial<Fx> = {}) { n = Math.round(n * this.look.fx); for (let i = 0; i < n; i++) this.add(a, x, y, 99, Math.random() < .5 ? 1 : -1, { vx: (Math.random() - .5) * v * 2, vy: Math.random() * v + v * .3, g: .3, fr: i, spin: (Math.random() - .5) * .3, life: 34 + Math.random() * 18, ...o }); }
  look: Look = { fx: 1, shake: 1, boxes: false, touch: false, safe: [0, 0, 0, 0], names: ['', ''], train: false, hud: false };

  on(e: Ev, w: World) {
    const x = e.x ?? 0, y = e.y ?? 0, f = e.f ?? 1;
    switch (e.k) {
      case 'hit': {
        const big = e.s === 'B', hv = e.s === 'H'; this.add(big ? 'hitB' : hv ? 'hitH' : e.s === 'C' ? 'hitC' : 'hitS', x, y, big ? 3 : 2.4, f, { r: Math.random() * 6 }); if (e.s === 'C') this.add('cut', x, y, 2, f, { r: (Math.random() - .5) * 2.4 }); if (big || hv) this.add('ring', x, y, 2, 1, { s: big ? 1 : .55, al: .8 }); this.bits('spark', big ? 7 : 3, x, y, big ? 5 : 3, { d: 6, life: 22 });
        this.shake = Math.max(this.shake, big ? 9 : hv ? 5 : 2); this.hurtT[e.i!] = 4; if (big) { this.flash = .35; this.flashC = [1, 1, 1]; }
        const c = this.combo[1 - e.i!], o = w.f[e.i!]; c.n = o.cN; c.d = o.cD; c.t = 80; if (e.d) this.tips.push({ s: '反击', x, y: y + 26, t: 0, c: '#ffd76a' }); break;
      }
      case 'guard': this.add('guard', x, y, 2, 1, { r: Math.random() * 6 }); this.add('gring', x, y, 2); this.shake = Math.max(this.shake, 1.5); break;
      case 'break': this.add('break', x, y, 3); this.add('ring', x, y, 2); this.shake = 8; this.tips.push({ s: '破防', x, y: y + 34, t: 0, c: '#9af0ff' }); break;
      case 'armor': this.add('hitS', x, y, 2); this.tips.push({ s: '霸体', x, y: y + 30, t: 0, c: '#ffc46a' }); break;
      case 'limit': this.tips.push({ s: '保护', x, y: y + 70, t: 0, c: '#d8d8e8' }); break;
      case 'tech': this.add('gring', x, y + 12, 2); this.tips.push({ s: '受身', x, y: y + 60, t: 0, c: '#b4f5c0' }); break;
      case 'deny': this.deny[e.i!] = 24; break;
      case 'dash': this.add('dust', x - f * 12, y, 2.4, f); break;
      case 'jump': case 'land': this.add('dust', x, y, 2.4); break;
      case 'jump2': this.add('gring', x, y + 4, 2, 1, { s: 1 }); break;
      case 'phase': this.flash = .12; this.flashC = [.5, .7, 1]; this.add('smoke', x, y, 2.6); break;
      case 'phaseEnd': this.add('gring', x, y + 40, 2); break;
      case 'vanish': this.add('smoke', x, y, 2.8); if (!e.v) this.bits('shard', 5, x, y + 40, 3); break;
      case 'burst': this.add('burst', x, y, 2.6); this.flash = .4; this.flashC = [1, .92, .7]; this.shake = 8; break;
      case 'floor': this.add((e.v ?? 0) > 6 ? 'dustB' : 'dust', x, y, 3); this.shake = Math.max(this.shake, Math.min(7, (e.v ?? 0) * .6)); break;
      case 'wallhit': this.add('ring', x, y, 2, 1, { s: .5 }); this.shake = 4; break;
      case 'slam': this.add('crack', x, y, 3); this.add('ringF', x, y + 2, 2.4); this.add('dustB', x, y, 3); this.shake = 8; break;
      case 'rock': this.add('dust', x, 0, 3); this.bits('shard', 4, x, 8, 4); break;
      case 'pop': if (e.s === 'ammo') { this.bits('shard', 6, x, y, 3.4); this.add('dust', x, y - 14, 3); } else if (e.s === 'sword' || e.s === 'orb') this.add('spark', x, y, 2); else if (e.s?.startsWith('dart')) { this.bits('shard', 2, x, y + 2, 2); this.add('spark', x, y + 2, 2); } else if (e.s === 'well') this.add('ring', x, y, 1.6, 1, { s: .5 }); break;
      case 'fx': { const v = e.v ?? 0, o = w.f[e.i!]; if (e.s === 'ptero') this.add('ptero', x, y, 4, f, { back: true, follow: o, oy: y - o.y, ox: (x - o.x), life: v, d: 4 }); else this.add(e.s!, x, y, e.s === 'rays' || e.s === 'raysA' ? 2.2 : e.s === 'prism' ? 8 : e.s === 'ringF' || e.s === 'crack' ? 2.6 : 2.2, f, { r: v * Math.PI / 180 * f, life: e.s === 'prism' ? 20 : undefined, follow: e.s === 'prism' || e.s === 'lance' ? o : undefined, ox: x - o.x, oy: y - o.y }); if (e.s === 'crack') { this.shake = Math.max(this.shake, 8); this.bits('shard', 6, x, y + 4, 5); } break; }
      case 'super': { const s3 = (e.v ?? 0) >= 300; this.cut = { i: e.i!, t: 0, s: e.s!, d: s3 ? 50 : 30 }; this.flash = .5; this.flashC = [1, 1, 1]; const o = w.f[e.i!]; this.add('burst', o.x, o.y + 46, 2.6, 1, { back: true }); break; }
      case 'trans': this.cut = { i: e.i!, t: 0, s: '变身 · ' + e.s!, d: 30 }; this.add('burst', x, y + 45, 3); this.add('ringF', x, y, 3); this.flash = .5; this.flashC = rgb(def(w.f[e.i!]).color2); this.shake = 6; break;
      case 'untrans': this.add('smoke', x, y, 3); break;
      case 'round': this.arrive = 0; this.msg = null; break;
      case 'ready': this.say(w.rules.train ? '练习场' : w.round >= 3 ? '决胜局' : `第 ${'一二三四五'[w.round - 1]} 局`, 58, '#fff3c8'); break;
      case 'fight': this.say(w.rules.train ? '自由练习' : '开战！', 40, '#ffd35c', true); break;
      case 'last': this.flash = .9; this.flashC = [1, 1, 1]; this.shake = 12; break;
      case 'ko': this.say(e.v ? '时间到' : '灵感耗尽！', 90, '#ffb05c', true); if (!e.v) this.msg!.t = -26; break;
    }
  }
  say(s: string, d: number, c: string, big = false) { this.msg = { s, t: 0, d, c, big }; }

  // ---------------------------------------------------------------- per tick
  tick(w: World) {
    this.clock++; if (this.shake > 0) this.shake *= .84; if (this.flash > 0) this.flash = Math.max(0, this.flash - .07); if (this.cut && ++this.cut.t >= this.cut.d) this.cut = null; if (this.msg && ++this.msg.t >= this.msg.d) this.msg = null;
    for (const c of this.combo) if (c.t > 0) c.t--; for (let i = 0; i < 2; i++) { if (this.hurtT[i] > 0) this.hurtT[i]--; if (this.deny[i] > 0) this.deny[i]--; }
    for (const p of this.fx) { p.t++; if (p.follow) { p.x = p.follow.x + (p.ox ?? 0); p.y = p.follow.y + (p.oy ?? 0); } if (p.vx || p.vy) { p.x += p.vx ?? 0; p.y += p.vy ?? 0; p.vy = (p.vy ?? 0) - (p.g ?? 0); if (p.y < 2) { p.y = 2; p.vy = Math.abs(p.vy ?? 0) * .4; p.vx = (p.vx ?? 0) * .6; } if (p.spin) p.r = (p.r ?? 0) + p.spin; } }
    const an = this.as.meta.fx.anims; this.fx = this.fx.filter((p) => p.t < (p.life ?? an[p.a][1] * p.d)); for (const t of this.tips) t.t++; this.tips = this.tips.filter((t) => t.t < 46); for (const g of this.ghosts) g.t++; this.ghosts = this.ghosts.filter((g) => g.t < g.n);
    const sup = w.frz > 0 && w.by >= 0, sea = w.f.some((f) => f.id === 'anning' && f.mv === 'si' && f.t > 41 && f.t < 116) || w.pr.some((p) => p.k.startsWith('sea')), si = w.f.some((f) => f.mv === 'si' && f.t > 2 && f.t < 100);
    this.dark += ((sup ? 1 : si ? .72 : 0) - this.dark) * .2; this.sea += ((sea ? 1 : 0) - this.sea) * .09;
    if (this.look.fx > .3) for (const f of w.f) { const fast = f.st === 'dash' || f.st === 'phase' || f.ghost > 0 || (f.st === 'move' && FIGHTERS[f.id].moves[f.mv].cat === 3) || (f.tr && Math.abs(f.vx) > 2); if (fast && w.t % 3 === 0 && f.hs === 0) this.ghosts.push({ i: f.i, fr: this.frame(f), x: f.x, y: f.y, face: f.face, t: 0, n: 13, c: rgb(def(f).color) }); }
    for (const l of this.leaves) { l.x -= .45 + Math.sin(l.p + this.clock * .02) * .3; l.y -= .32; if (l.y < -40) { l.y = 230; l.x = this.cx + (Math.random() - .3) * 700; } }
    const [a, b] = w.f, d = Math.abs(a.x - b.x) + 235, top = Math.max(a.y, b.y) + (this.fx.some((p) => p.a === 'ptero') ? 46 : 0), want = cl(Math.min(this.vw / d, VH / (top + 176)), 1, 1.42), zz = w.ph === 'ko' && w.pt < 80 ? 1.5 : sup && this.cut ? Math.min(1.6, want + .16) : want, k = this.camN++ < 2 ? 1 : .09;
    this.z += (zz - this.z) * k; const hw = this.vw / 2 / this.z, lim = Math.max(0, HALF + 24 - hw), foc = sup && w.by >= 0 ? w.f[w.by].x * .5 + (a.x + b.x) * .25 : (a.x + b.x) / 2; this.cx += (cl(foc, -lim, lim) - this.cx) * (k * 1.5 > 1 ? 1 : k * 1.5); this.cx = cl(this.cx, -lim, lim); this.cy += (cl(top - 88, 0, 50) - this.cy) * k * 1.3;
  }

  frame(f: Fighter): Frame { const m = this.as.meta[f.id as 'newton'], a = m.anims[f.an] ?? m.anims.idle, t = a.loop ? f.at % a.n : f.at + (f.st === 'move' && f.hs > 0 ? 2 : 0); let i = 0; while (i + 1 < a.t.length && a.t[i + 1] <= t) i++; return m.frames[a.f[i]]; }

  // ---------------------------------------------------------------- drawing
  private cam(p: number, zk = 1) {                     // p: how much a layer follows the camera
    const z = 1 + (this.z - 1) * zk, sh = this.look.shake * this.shake * p, sx = Math.sin(this.clock * 2.4) * sh * .5, sy = Math.cos(this.clock * 3.1) * sh * .6, base = 50 * (1 - (z - 1) * .35);
    const s = 2 / VH * z, a = this.gl.w / this.gl.h; this.gl.view(s / a, s, (-(this.cx * p) + sx) * s / a, -1 + (base * 2 / VH) + (-(this.cy * p) + sy) * s); return z;
  }
  render(w: World) {
    const g = this.gl, S = this.as.meta.stage1, st = this.as.tex.stage1, aspect = g.w / g.h; this.vw = VH * aspect; const lay = (n: string, x: number, y: number, o = {}) => { const f = S.frames[S.names[n]]; g.quad(st, f[0], f[1], f[2], f[3], x, y, f[2] / 2, f[3], o); };
    const k = this.dark, tint = mixc([1, 1, 1], [.17, .19, .36], k), T = { tint }, near = { tint: mixc([1, 1, 1], [.30, .32, .52], k) };
    g.view(2 / this.vw, 2 / VH, 0, 0); const sky = S.frames[S.names.sky]; for (let x = -this.vw / 2; x < this.vw / 2; x += 64) g.quad(st, sky[0], sky[1], 64, 270, x, 135 - this.cy * .1, 0, 0, T); g.rect(-this.vw / 2, -135, this.vw, 30, tint.map((v, i) => v * [.99, .88, .72][i]));
    this.cam(.08, .1); for (const [n, x, y, v] of [['cloudA', -210, 100, .045], ['cloudB', 180, 158, .08], ['cloudC', 20, 128, .06], ['cloudC', -330, 176, .09], ['cloudB', 420, 92, .05]] as [string, number, number, number][]) lay(n, ((x + this.clock * v + 460) % 1000) - 460, y - 30, T);
    this.cam(.18, .25); lay('far', 0, -16, T); this.cam(.32, .4); lay('near', 0, -14, T);
    this.cam(.52, .6); lay('treeC', -330, 2, T); lay('treeC', 48, 0, T); lay('obs', 176, -4, T); lay(`arm${Math.floor(this.clock / 9) % 12}`, -96, 0, T); lay('treeB', -196, 0, T); lay('treeB', 330, 0, T);
    this.cam(.7, .78); lay('treeA', -300, -2, T); lay('treeA', 312, -2, T); this.cam(.9, .95); for (let x = -5; x <= 5; x++) lay('rail', x * 128, 13, T);
    const fl = S.frames[S.names.floor]; for (let i = 0; i < 16; i++) { const p = .9 + i * .0135, z = this.cam(p, .95 + i * .004); void z; g.quad(st, fl[0], fl[1] + i * 6, fl[2], 6.4, 0, 14 - i * 6, fl[2] / 2, 0, near); }
    this.cam(1); if (this.look.fx > .3) { const X = this.as.meta.fx, lf = X.anims.leaf; for (const l of this.leaves) { const f = X.frames[lf[0] + l.k]; g.quad(this.as.tex.fx, f[0], f[1], f[2], f[3], l.x, l.y, 4, 3, { r: this.clock * .05 + l.p, sx: Math.sin(this.clock * .07 + l.p), tint }); } }
    for (const s of [-1, 1]) { g.rect(s * 62 - .5, PLAT.y, 1, 34, [.42 * near.tint[0], .33 * near.tint[1], .3 * near.tint[2]]); lay('balloon', s * 62, PLAT.y + 30 + Math.sin(this.clock * .03 + s) * 1.5, near); } lay('plank', 0, PLAT.y - 13, near);
    // shadows, ghosts, projectiles behind, fighters, effects
    const U = this.as.meta.ui, sf = U.frames[U.names.shadow], order = w.f[0].st === 'move' || w.f[1].st !== 'move' ? [1, 0] : [0, 1]; for (const f of w.f) { const gy = Math.abs(f.x) < 78 && f.y >= PLAT.y ? PLAT.y : 0, s = cl(1 - (f.y - gy) / 260, .4, 1); g.quad(this.as.tex.ui, sf[0], sf[1], sf[2], sf[3], f.x, gy, 32, 7, { sx: s, sy: s * .8, a: .8 }); }
    for (const p of this.fx) if (p.back) this.drawFx(p);
    for (const q of this.ghosts) { const t = this.tex(w.f[q.i], w); g.quad(t, q.fr[0], q.fr[1], q.fr[2], q.fr[3], q.x, q.y, q.fr[4], q.fr[5], { sx: q.face, a: .42 * (1 - q.t / q.n), mix: [...q.c, .8] }); }
    this.shots(w, true); for (const i of order) this.body(w.f[i], w); this.shots(w, false);
    if (this.sea > .02) { const X = this.as.meta.fx, wv = X.anims.wave, a = Math.floor(this.clock / 5) % 6, lv = 62 * this.sea; for (const [oy, al, sp] of [[14, .5, .7], [0, .62, -1.1]]) { const f = X.frames[wv[0] + (a + oy) % 6]; for (let x = -7; x < 8; x++) { const X0 = Math.floor(this.cx / 128) * 128 + x * 128 + (this.clock * sp) % 128; g.quad(this.as.tex.fx, f[0], f[1], f[2], f[3], X0, lv + oy - 14, 0, 0, { a: al }); } g.rect(this.cx - 700, -90, 1400, Math.max(0, lv + oy - 14 - 63 + 90), [.094, .33, .5], al); } if (this.clock % 4 === 0) this.add('bubble', this.cx + (Math.random() - .5) * 460, 4, 99, 1, { vy: 1 + Math.random(), vx: .01, life: 40, fr: Math.floor(Math.random() * 3) }); }
    for (const p of this.fx) if (!p.back) this.drawFx(p); if (this.look.boxes) this.boxes(w);
    for (const t of this.tips) this.text(t.s, t.x, t.y + Math.min(14, t.t * 1.2), 11, t.c, .5, Math.min(1, (46 - t.t) / 10));
    if (this.flash > .02) { g.view(1, 1, 0, 0); g.rect(-1, -1, 2, 2, this.flashC, Math.min(.85, this.flash)); }
    if (this.look.hud) this.hud(w); g.flush();
  }
  private tex(f: Fighter, w: World): Tex { return f.i === 1 && w.f[0].id === f.id ? this.as.alt(this.gl, f.id as 'newton') : this.as.tex[f.id]; }
  private drawFx(p: Fx) { const X = this.as.meta.fx, [o, n] = X.anims[p.a], loop = p.life !== undefined, i = p.fr !== undefined && p.d > 90 ? p.fr % n : loop && n > 1 && p.a !== 'spark' && p.a !== 'prism' ? Math.floor(p.t / p.d) % n : Math.min(n - 1, Math.floor(p.t / p.d)), f = X.frames[o + i], s = p.s ?? 1; this.gl.quad(this.as.tex.fx, f[0], f[1], f[2], f[3], p.x, p.y, f[4], f[5], { sx: p.f * s, sy: s, r: p.r, a: p.al, tint: p.tint, mix: p.mix, add: p.add }); }
  private body(f: Fighter, w: World) {
    const g = this.gl, X = this.as.meta.fx, F = this.as.tex.fx, D = def(f), fr = this.frame(f); let x = f.x; if (f.hs > 0 && (f.st === 'hurt' || f.st === 'fly' || f.st === 'guardhit' || f.st === 'stun')) x += (f.hs % 2 ? 1 : -1) * Math.min(3, 1 + f.hs * .25);
    if (f.tr) { const [o, n] = X.anims.aura, a = X.frames[o + Math.floor(this.clock / 4) % n]; g.quad(F, a[0], a[1], a[2], a[3], x, f.y, a[4], a[5], { tint: rgb(D.color), a: .55 }); }
    const orbit = (front: boolean) => { if (!f.tr) return; const kind = f.id === 'newton' ? 'orb' : 'shard', n = f.id === 'newton' ? 2 : 6; for (let i = 0; i < n; i++) { const a = this.clock * .07 + i * Math.PI * 2 / n, s = Math.sin(a); if ((s > 0) !== front) continue; const q = X.frames[X.anims[kind][0] + i % X.anims[kind][1]]; g.quad(F, q[0], q[1], q[2], q[3], x + Math.cos(a) * 32, f.y + 46 + s * 10 + Math.sin(this.clock * .05 + i) * 4, q[4], q[5], { r: kind === 'shard' ? a : 0 }); } };
    orbit(false); const wh = this.hurtT[f.i] > 1 ? .8 : f.st === 'burst' ? .4 : w.frz > 0 && w.by === f.i ? .12 : 0, mix = wh ? [1, 1, 1, wh] : f.tired && f.stCd === 0 && this.clock % 16 < 8 ? [.5, .3, .6, .3] : f.st === 'phase' ? [...rgb(D.color), .7] : undefined;
    g.quad(this.tex(f, w), fr[0], fr[1], fr[2], fr[3], x, f.y, fr[4], fr[5], { sx: f.face, mix, a: f.st === 'phase' ? .6 : 1 }); orbit(true);
    if (f.st === 'stun') for (let i = 0; i < 3; i++) { const a = this.clock * .12 + i * 2.1, q = X.frames[X.anims.spark[0] + 2]; g.quad(F, q[0], q[1], q[2], q[3], x + Math.cos(a) * 17, f.y + 92 + Math.sin(a) * 5, q[4], q[5], { s: 1 } as object); }
  }
  private shots(w: World, back: boolean) {
    const g = this.gl, X = this.as.meta.fx, F = this.as.tex.fx; for (const p of w.pr) {
      if (p.dead) continue; const big = p.k === 'ichthyo' || p.k.startsWith('sea') || p.k === 'pillar'; if (big !== back) continue; const s = PROJ[p.k]; let a = p.k, i = 0, r = 0, sc = 1, y = p.y, al = 1;
      if (p.k === 'well') { i = Math.floor(p.t / 4) % 8; sc = Math.min(1, p.t / 10, (s.life - p.t) / 8); } else if (p.k === 'orb') i = Math.floor(p.t / 4) % 2; else if (p.k === 'sword') { i = Math.round((p.a + 60) / 20); r = Math.atan2(p.ty, p.tx); sc = Math.min(1, p.t / 8); } else if (p.k === 'orbit') i = Math.min(12, Math.floor(p.t / 2.9)); else if (p.k === 'ammo') i = Math.floor(p.t / 3) % 8; else if (p.k.startsWith('dart')) { a = 'dart'; r = Math.atan2(p.vy, Math.abs(p.vx)) * p.face; }
      else if (p.k === 'pillar') { i = p.t < 4 ? 0 : p.t < 6 ? 1 : p.t < 9 ? 2 : p.t < 12 ? 3 : 4; if (p.t > 34) y = -(p.t - 34) * 9; } else if (p.k === 'seaB') { a = 'plesio'; i = Math.floor(p.t / 5) % 8; sc = 1.1; } else { a = 'ichthyo'; i = Math.floor(p.t / 4) % 8; sc = p.k === 'seaC' ? 1.15 : 1; }
      if (big && p.k !== 'pillar') al = Math.min(1, p.t / 5, (s.life - p.t) / 6); const f = X.frames[X.anims[a][0] + i]; if (p.k === 'pillar' && y < 0) { const cut = -y; g.quad(F, f[0], f[1], f[2], Math.max(1, f[3] - cut), p.x, 0, f[4], Math.max(1, f[5] - cut)); continue; }
      g.quad(F, f[0], f[1], f[2], f[3], p.x, y, f[4], f[5], { sx: p.k === 'sword' || p.k === 'orb' ? sc : p.face * sc, sy: sc, r, a: al }); if (p.k === 'sword' && this.clock % 3 === 0 && p.vx) this.add('spark', p.x, p.y, 2, 1, { s: .7 });
    }
  }
  private boxes(w: World) { const g = this.gl, d = (b: number[], c: number[]) => { g.rect(b[0], b[1], b[2], b[3], c, .28); g.rect(b[0], b[1], b[2], 1, c); g.rect(b[0], b[1] + b[3], b[2], 1, c); g.rect(b[0], b[1], 1, b[3], c); g.rect(b[0] + b[2], b[1], 1, b[3], c); }; for (const f of w.f) { d(hurtBox(f), f.inv > 0 ? [.5, .7, 1] : [.3, 1, .4]); const m = moveOf(f); for (const h of m?.hits ?? []) if (f.t >= h.t[0] && f.t <= h.t[1]) d(hitBox(f, h), [1, .25, .2]); } for (const p of w.pr) { const s = PROJ[p.k]; if (!p.dead) d(projBox(p), s.hit && p.t >= (s.from ?? 0) && p.t <= (s.to ?? 999) ? [1, .5, .1] : [.7, .7, .7]); } }

  // ---------------------------------------------------------------- text and HUD
  text(s: string, x: number, y: number, size: number, col: string, al = 0, a = 1, k = 1) {
    const px = Math.max(8, Math.round(size * this.gl.h / VH)), key = px + col + s; let e = this.txt.get(key);
    if (!e) { const c = document.createElement('canvas'), q = c.getContext('2d')!, font = `900 ${px}px ${FONT}`; q.font = font; const o = Math.ceil(px * .2); c.width = Math.ceil(q.measureText(s).width) + o * 2 + 2; c.height = Math.ceil(px * 1.35) + o * 2; const r = c.getContext('2d')!; r.font = font; r.textBaseline = 'middle'; r.lineJoin = 'round'; r.lineWidth = o * 1.7; r.strokeStyle = '#17112a'; r.strokeText(s, o + 1, c.height / 2 + 1); r.fillStyle = col; r.fillText(s, o + 1, c.height / 2);
      if (this.txt.size > 90) { const old = [...this.txt.entries()].sort((m, n) => m[1].u - n[1].u).slice(0, 30); for (const [n, v] of old) { this.gl.flush(); this.gl.drop(v.t); this.txt.delete(n); } } e = { t: this.gl.texture(c), w: c.width, h: c.height, u: 0 }; this.txt.set(key, e); }
    e.u = this.clock; const z = size / px * k; this.gl.quad(e.t, 0, 0, e.w, e.h, x, y, e.w * al, e.h / 2, { sx: z, sy: z, a }); return e.w * z;
  }
  pic(n: string, x: number, y: number, o: { sx?: number; sy?: number; a?: number; tint?: number[]; mix?: number[] } = {}, ax = .5, ay = .5) { const U = this.as.meta.ui, f = U.frames[U.names[n]]; this.gl.quad(this.as.tex.ui, f[0], f[1], f[2], f[3], x, y, f[2] * ax, f[3] * ay, o); return f; }
  num(v: number, x: number, y: number, set: 'd' | 't', al: number, k = 1) { const s = String(v), U = this.as.meta.ui, W = U.frames[U.names[set + '0']][2] - 2, tw = s.length * W; let q = x - tw * al * k; for (const c of s) { this.pic(set + c, q, y, { sx: k, sy: k }, 0, .5); q += W * k; } return tw * k; }

  private hud(w: World) {
    const g = this.gl, L = this.look, W = this.vw, H = VH, hw = W / 2, top = H / 2 - 6 - L.safe[0]; g.view(2 / W, 2 / H, 0, 0);
    if (this.cut) this.cutin(w);
    const sl = L.safe[3], sr = L.safe[1], bw = Math.min(196, hw - Math.max(sl, sr) - 66), INK = [.075, .06, .125];
    for (const f of w.f) {
      const s = f.i ? 1 : -1, x0 = s * 25, D = def(f), bar = (v: number, y: number, h: number, c: number[]) => { const n = bw * cl(v, 0, 1); g.rect(s < 0 ? x0 - n : x0, y, n, h, c); };
      g.rect(s < 0 ? x0 - bw - 2 : x0 - 2, top - 20, bw + 4, 15, INK); g.rect(s < 0 ? x0 - bw : x0, top - 18, bw, 11, [.23, .19, .28]); bar(f.red / 1000, top - 18, 11, [.76, .2, .2]); const hp = f.hp / 1000, low = hp < .25 && this.clock % 20 < 10; bar(hp, top - 18, 4, low ? [.86, .3, .2] : [.80, .48, .17]); bar(hp, top - 14, 4, low ? [1, .5, .3] : [.94, .69, .25]); bar(hp, top - 10, 3, low ? [1, .8, .6] : [1, .9, .5]);
      for (let i = 1; i < 10; i++) { const x = x0 + s * bw * i / 10; g.rect(x - .5, top - 18, 1, i === 5 ? 7 : 4, INK); }
      const ix = x0 + s * (bw + 21), F = this.as.meta.faces, ff = F.frames[F.names[f.id + '_sel']], alt = f.i === 1 && w.f[0].id === f.id; g.rect(ix - 17, top - 33, 34, 34, rgb(D.color).map((v) => v * .55)); g.quad(alt ? this.altFace(f.id as 'newton') : this.as.tex.faces, ff[0] + 62, ff[1] + 25, 74, 74, ix, top - 16, 37, 37, { sx: .46 * (f.i ? -1 : 1), sy: .46 }); g.rect(ix - 19, top - 35, 38, 3, INK); g.rect(ix - 19, top - 1, 38, 3, INK); g.rect(ix - 19, top - 35, 3, 39, INK); g.rect(ix + 16, top - 35, 3, 39, INK); g.rect(ix - 17, top - 1, 34, 1, [.87, .65, .22]); g.rect(ix - 17, top - 33, 34, 1, [.57, .37, .11]); g.rect(ix - 17, top - 33, 1, 33, [.87, .65, .22]); g.rect(ix + 16, top - 33, 1, 33, [.87, .65, .22]);
      this.text(L.names[f.i] || D.name, x0 + s * (bw - 2), top - 27, 9.5, '#fff8e6', f.i); for (let i = 0; i < w.rules.rounds; i++) { const x = s * (29 + i * 10); g.rect(x - 4, top - 31, 8, 8, INK); g.rect(x - 3, top - 30, 6, 6, f.wins > i ? [1, .8, .3] : [.25, .2, .32]); if (f.wins > i) g.rect(x - 3, top - 27, 3, 3, [1, .95, .7]); }
      // resources: flasks and the stamina ruler
      const low2 = L.touch, gy = low2 ? top - 47 : -H / 2 + 17 + L.safe[2] * .5, ex = low2 ? s * (Math.min(bw + 25, 160)) : s * (hw - (f.i ? sr : sl) - 18), full = f.id === 'anning' ? 'f2' : 'f1';
      for (let i = 0; i < 3; i++) { const x = ex - s * i * 21, v = cl((f.qi - i * 100) / 100, 0, 1), U = this.as.meta.ui, e = U.frames[U.names[full]]; this.pic('f0', x, gy); if (v > 0) { const h = Math.max(1, Math.round(16 * v)) + 2; g.quad(this.as.tex.ui, e[0], e[1] + e[3] - h, e[2], h, x, gy - e[3] / 2, e[2] / 2, h, v < 1 ? { tint: [.72, .72, .8] } : this.clock % 40 < 4 ? { mix: [1, 1, 1, .5] } : {}); } }
      const sx = ex - s * 60, sw = low2 ? 60 : 92, stx = s < 0 ? sx : sx - sw; g.rect(stx - 1.5, gy - 5, sw + 3, 8, INK); g.rect(stx, gy - 3.5, sw, 5, [.2, .2, .28]); const sv = sw * f.sta / 100, c = f.tired ? (this.clock % 10 < 5 ? [.9, .3, .3] : [.5, .2, .24]) : [.33, .8, .62]; g.rect(s < 0 ? stx : stx + sw - sv, gy - 3.5, sv, 5, c); g.rect(s < 0 ? stx : stx + sw - sv, gy - .5, sv, 1.6, c.map((v) => Math.min(1, v + .3))); if (this.deny[f.i] % 8 > 3) g.rect(stx - 1.5, gy - 5, sw + 3, 8, [1, .3, .3], .6);
      if (f.tr) this.text(D.trans.name, sx + (s < 0 ? 0 : 0), gy + 11, 8, D.color2, f.i);
      const co = this.combo[f.i]; if (co.t > 0 && co.n > 1) { const pop = co.t > 74 ? 1 + (co.t - 74) * .05 : 1, x = s * (hw - (f.i ? sr : sl) - (L.touch ? 168 : 14)), y = L.touch ? 62 : 56, a = Math.min(1, co.t / 14); void a; if (s < 0) { const q = this.num(co.n, x, y, 'd', 0, 1.25 * pop); this.text('连击', x + q + 3, y - 4, 11, '#ffe9a8', 0); this.text(`伤害 ${co.d}`, x, y - 21, 8.5, '#ffffff', 0); } else { const q = this.text('连击', x, y - 4, 11, '#ffe9a8', 1); this.num(co.n, x - q - 2, y, 'd', 1, 1.25 * pop); this.text(`伤害 ${co.d}`, x, y - 21, 8.5, '#ffffff', 1); } }
    }
    this.pic('clock', 0, top - 16); if (w.rules.inf || w.rules.train) this.text('∞', 0, top - 17, 15, '#5a3a40', .5); else this.num(Math.ceil(w.time / 60), 0, top - 15, 't', .5, 1);
    if (this.msg && this.msg.t >= 0) { const m = this.msg, a = Math.min(1, (m.d - m.t) / 8), k = m.t < 7 ? 1.9 - m.t * .13 : 1; g.rect(-hw, 6, W, 2, [1, .85, .45], a * .8); g.rect(-hw, 8, W, 44, INK, a * .62); g.rect(-hw, 52, W, 2, [1, .85, .45], a * .8); this.text(m.s, 0, 30, m.big ? 30 : 23, m.c, .5, a, k); }
  }
  private altT: Record<string, Tex> = {}; private altFace(id: 'newton' | 'anning'): Tex { if (!this.altT[id]) { const u = this.as.face(id + '_sel', true), i = new Image(); this.altT[id] = this.as.tex.faces; i.onload = () => { const c = document.createElement('canvas'), f = this.as.meta.faces.frames[this.as.meta.faces.names[id + '_sel']]; c.width = this.as.pic.faces.width; c.height = this.as.pic.faces.height; c.getContext('2d')!.drawImage(i, f[0], f[1]); this.altT[id] = this.gl.texture(c); }; i.src = u; } return this.altT[id]; }
  private cutin(w: World) {
    const c = this.cut!, g = this.gl, f = w.f[c.i], D = def(f), s = c.i ? -1 : 1, W = this.vw, u = c.t / c.d, o = u < .16 ? u / .16 : u > .84 ? (1 - u) / .16 : 1, e = o * o * (3 - 2 * o), hh = 47 * e, sk = 26 * s, cy = -4, P = (a: number, b: number): [number, number][] => [[-W / 2 - 30, cy + a - sk], [W / 2 + 30, cy + a + sk], [W / 2 + 30, cy + b + sk], [-W / 2 - 30, cy + b - sk]];
    g.poly(P(-hh - 4, hh + 4), [.08, .06, .14]); g.poly(P(-hh - 2, hh + 2), rgb(D.color2)); const col = rgb(D.color); g.poly(P(-hh, hh), col.map((v) => v * .55)); for (let i = 0; i < 9; i++) { const y = ((i * 37 + 11) % 86 - 43) * e, h = 1.5 + (i * 7) % 5, x = ((i * 173 + c.t * (16 + i * 3)) % (W + 300)) - 150 - W / 2, q = x * s, l = 90 + i * 14; g.poly([[q, cy + y + sk * 2 * q / W - h / 2], [q + l, cy + y + sk * 2 * (q + l) / W - h / 2], [q + l, cy + y + sk * 2 * (q + l) / W + h / 2], [q, cy + y + sk * 2 * q / W + h / 2]], col.map((v) => Math.min(1, v * 1.1 + .12)), .55); }
    const F = this.as.meta.faces, ff = F.frames[F.names[f.id + '_cut']], z = 1.25, dx = s * (-W * .17 + (1 - e) * -120 + c.t * .5), wd = f.id === 'anning' ? 138 : ff[2], foot = cy - hh + sk * 2 * dx / W, rows = Math.min(ff[3], 102); // the head may rise above the band, the lower edge follows its slope
    if (e > .1) g.quad(c.i === 1 && w.f[0].id === f.id ? this.altFace(f.id as 'newton') : this.as.tex.faces, ff[0], ff[1], wd, rows * e, dx, foot, 100, rows * e, { sx: z * s, sy: z, k: sk * 2 / W });
    this.text(c.s, s * (W * .16 + (1 - e) * 100), cy + sk * .3, 25, '#fffbe8', .5, e);
  }
}
