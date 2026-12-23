/** All sound is synthesised here; there are no recordings. */
import type { Ev } from '../sim/types.ts';
type Ctx = AudioContext | OfflineAudioContext;
export class Sound {
  c: Ctx | null = null; sfx = .8; mus = .5; private out!: GainNode; private mg!: GainNode; private nz!: AudioBuffer; private last: Record<string, number> = {}; private timer = 0; private at = 0; private step = 0; private on = false; private soft = false; duck = 1;
  /** Must be called from a tap or key press. */
  unlock() { if (this.c) { if (this.c instanceof AudioContext && this.c.state !== 'running') void this.c.resume().catch(() => 0); return; } const K = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!K) return; try { this.attach(new K({ latencyHint: 'interactive' })); void (this.c as unknown as AudioContext).resume().catch(() => 0); if (this.on) { this.on = false; this.music(true, this.soft); } } catch { this.c = null; } }
  attach(c: Ctx) {
    this.c = c; const l = c.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 3, v = Math.abs(x); cv[i] = Math.sign(x) * (v < .5 ? v : .5 + .45 * Math.tanh((v - .5) / .45)); } l.curve = cv; const pre = c.createGain(); pre.gain.value = 1 / 3; pre.connect(l); l.connect(c.destination); this.out = c.createGain(); this.out.gain.value = this.sfx * .7; this.out.connect(pre); this.mg = c.createGain(); this.mg.gain.value = this.mus * .34; this.mg.connect(pre);
    this.nz = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.nz.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (Math.imul(s, 48271) & 0x7fffffff) || 1; d[i] = s / 0x3fffffff - 1; }
  }
  volume(sfx: number, mus: number) { this.sfx = sfx; this.mus = mus; if (this.c) { this.out.gain.value = sfx * .7; this.mg.gain.value = mus * .34 * this.duck; } }
  private env(v: number, a: number, d: number, t: number, to?: AudioNode) { const g = this.c!.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(v * .012, t + a + d); g.gain.linearRampToValueAtTime(0, t + a + d + .02); g.connect(to ?? this.out); return g; }
  private tone(ty: OscillatorType, f0: number, f1: number, d: number, v: number, o: { a?: number; w?: number; to?: AudioNode; t?: number } = {}) { const c = this.c!, t = (o.t ?? c.currentTime) + (o.w ?? 0), q = c.createOscillator(); q.type = ty; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); q.connect(this.env(v, o.a ?? .003, d, t, o.to)); q.start(t); q.stop(t + d + .06); }
  private noise(ft: BiquadFilterType, f0: number, f1: number, d: number, v: number, o: { a?: number; w?: number; q?: number; to?: AudioNode; t?: number } = {}) { const c = this.c!, t = (o.t ?? c.currentTime) + (o.w ?? 0), s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = this.nz; s.loop = true; f.type = ft; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); s.connect(f); f.connect(this.env(v, o.a ?? .003, d, t, o.to)); s.start(t, (this.step * .137 + t * 3.7) % .9); s.stop(t + d + .06); }
  play(n: string) {
    const c = this.c; if (!c || this.sfx <= 0) return; if (c.currentTime - (this.last[n] ?? -1) < .045) return; this.last[n] = c.currentTime; const T = this.tone.bind(this), N = this.noise.bind(this);
    switch (n) {
      case 'swing': N('bandpass', 1100, 4200, .10, .66, { a: .015, q: 1.2 }); break;
      case 'swingH': N('bandpass', 380, 2100, .19, .95, { a: .035, q: 1 }); N('highpass', 3000, 6500, .09, .2, { a: .04 }); break;
      case 'thrust': N('bandpass', 1800, 5200, .09, .56, { a: .01, q: 2 }); T('triangle', 1500, 2400, .06, .05); break;
      case 'hitS': N('highpass', 3400, 1500, .035, .5); N('lowpass', 3000, 260, .11, .72); T('triangle', 230, 58, .13, .7); T('sine', 120, 46, .14, .5); break;
      case 'hitC': N('highpass', 3200, 6400, .09, .5); T('square', 1900, 700, .05, .12); N('lowpass', 2600, 300, .09, .5); T('triangle', 300, 70, .13, .6); T('triangle', 2640, 2480, .16, .10, { w: .01 }); break;
      case 'hitE': N('highpass', 2800, 7200, .12, .46); T('sawtooth', 1700, 160, .09, .2); T('triangle', 280, 66, .13, .6); T('sawtooth', 2400, 300, .05, .14, { w: .05 }); break;
      case 'hitH': N('highpass', 4200, 1400, .05, .7); N('lowpass', 2300, 110, .26, 1); T('sine', 175, 36, .34, 1); T('triangle', 88, 40, .30, .6, { w: .02 }); T('square', 460, 90, .07, .16); N('lowpass', 420, 70, .40, .4, { w: .06 }); break;
      case 'hitB': N('highpass', 5200, 1100, .08, .8); N('lowpass', 1900, 60, .62, 1); T('sine', 150, 26, .70, 1); T('triangle', 74, 30, .60, .8, { w: .03 }); T('sawtooth', 260, 38, .2, .24); N('bandpass', 900, 180, .55, .5, { w: .08 }); break;
      // The world stops: a drop into the deep that rings on through the silence, and after it the matter that broke.
      case 'impS': T('sine', 130, 34, .34, .7); N('lowpass', 900, 70, .30, .5); break;
      case 'impH': T('sine', 118, 24, .62, 1); T('triangle', 59, 24, .5, .6, { w: .02 }); N('lowpass', 1300, 46, .55, .8); N('bandpass', 2600, 300, .30, .3, { w: .05, q: .8 }); break;
      case 'impB': T('sine', 104, 20, 1.05, 1); T('triangle', 52, 20, .9, .8, { w: .03 }); N('lowpass', 1600, 38, .95, 1); N('bandpass', 3400, 160, .62, .42, { w: .05, q: .7 }); T('sine', 62, 24, .7, .6, { w: .2 }); break;
      case 'mat0': for (const [w, f] of [[0, 2600], [.05, 1900], [.09, 3100], [.16, 1500], [.24, 2300]]) { T('sawtooth', f, f * .3, .045, .15, { w }); N('highpass', 4200, 7600, .04, .3, { w }); } break;
      case 'mat1': for (const [w, f] of [[.01, 2093], [.05, 2637], [.09, 3136], [.13, 3951], [.18, 4699]]) T('triangle', f, f * .985, .42, .13, { w }); N('highpass', 5200, 8200, .16, .26); break;
      case 'mat2': for (const [w, f] of [[0, 880], [.06, 1319], [.12, 1760], [.2, 2637]]) T('sine', f, f, .62, .16, { w }); break;
      case 'mat3': for (const [f, v, d] of [[131, .42, 1.3], [208, .3, 1.1], [349, .22, .9], [563, .16, .7], [932, .1, .5]]) T('triangle', f, f * .985, d, v); break;
      case 'mat4': for (const [w, f] of [[.02, 520], [.1, 380], [.17, 460], [.28, 300]]) { N('bandpass', f, f * .5, .08, .7, { w, q: 2 }); T('triangle', f * .5, 60, .06, .24, { w }); } N('lowpass', 500, 90, .5, .5); break;
      case 'mat5': for (const [w, f] of [[.01, 420], [.08, 310], [.15, 360], [.25, 250]]) { T('triangle', f, f * .62, .07, .42, { w }); T('square', f * 2.3, f * 1.6, .02, .1, { w }); } break;
      case 'mat6': N('bandpass', 900, 3600, .10, .5, { a: .02, q: 1 }); N('lowpass', 1500, 180, .34, .6, { w: .07 }); T('sine', 190, 70, .22, .3, { w: .07 }); break;
      case 'mat7': N('bandpass', 420, 1900, .22, .7, { a: .03, q: .9 }); N('bandpass', 1900, 500, .42, .46, { w: .16, q: .8 }); for (const w of [.2, .29, .36]) T('sine', 420 + w * 900, 900 + w * 900, .05, .14, { w }); break;
      case 'mat8': for (const w of [.02, .09, .16, .23, .3]) { T('square', 1400, 900, .018, .13, { w }); N('bandpass', 2400, 1600, .03, .34, { w, q: 2 }); } T('triangle', 220, 110, .16, .2, { w: .36 }); break;
      case 'mat9': for (const [w, f] of [[.02, 380], [.08, 560], [.13, 470], [.19, 720], [.26, 900]]) T('sine', f, f * 1.9, .07, .24, { w }); N('highpass', 3400, 6800, .4, .16, { w: .04 }); break;
      case 'mat10': for (const f of [1047, 1568, 2093]) T('sine', f, f * 1.01, .75, .12, { a: .05 }); N('highpass', 6400, 9000, .4, .12, { a: .08 }); break;
      case 'guard': T('square', 1250, 900, .05, .11); T('triangle', 640, 520, .10, .26); N('bandpass', 2600, 1700, .06, .24, { q: 3 }); break;
      case 'break': T('square', 980, 160, .30, .18); N('highpass', 1600, 5600, .30, .42); T('triangle', 1960, 1200, .26, .22, { w: .03 }); T('triangle', 1480, 880, .28, .18, { w: .07 }); break;
      case 'dash': N('bandpass', 600, 3600, .15, .8, { a: .012 }); T('sine', 150, 60, .10, .3); break;
      case 'jump': T('sine', 240, 470, .10, .16); N('bandpass', 700, 1300, .07, .12); break;
      case 'land': N('lowpass', 500, 120, .08, .34); break;
      case 'floor': N('lowpass', 900, 60, .30, .85); T('sine', 120, 34, .26, .8); N('highpass', 2200, 900, .06, .2, { w: .02 }); break;
      case 'phase': T('sine', 1100, 260, .20, .22); N('bandpass', 4200, 700, .20, .22, { q: 2 }); break;
      case 'charge': T('sawtooth', 220, 880, .16, .07, { a: .05 }); T('sine', 440, 1760, .16, .12, { a: .05 }); break;
      case 'prism': [1319, 1568, 1976, 2349, 2637].forEach((f, i) => T('triangle', f, f, .22, .12, { w: i * .022 })); N('highpass', 5200, 7800, .22, .10); break;
      case 'well': T('sine', 330, 62, .50, .46, { a: .04 }); T('sine', 338, 58, .50, .26, { a: .04 }); N('lowpass', 900, 90, .40, .24, { a: .08 }); break;
      case 'blast': N('lowpass', 2400, 160, .26, .70); T('sine', 180, 520, .16, .32); break;
      case 'fall': T('sine', 900, 160, .22, .22); break;
      case 'beam': N('bandpass', 420, 2600, .62, .8, { a: .03, q: .8 }); T('sawtooth', 98, 74, .62, .26, { a: .02 }); T('sawtooth', 147, 110, .56, .16, { a: .03 }); T('sine', 62, 40, .66, .8); T('triangle', 880, 1480, .5, .09, { a: .05 }); N('highpass', 4200, 7600, .4, .2, { w: .05 }); break;
      case 'refl': T('triangle', 1760, 2640, .16, .3); T('square', 2200, 3300, .06, .1); N('highpass', 3000, 7000, .1, .4); break;
      case 'grab': N('lowpass', 1800, 240, .09, .8); T('triangle', 210, 90, .1, .6); T('square', 520, 260, .05, .12); break;
      case 'warp': T('sine', 1400, 190, .14, .3); N('bandpass', 5200, 700, .15, .5, { q: 1.4 }); break;
      case 'domain': T('sine', 52, 30, 1.7, 1); N('bandpass', 180, 3400, 1.1, .6, { a: .7 }); [147, 220, 294, 440].forEach((f, i) => T('sawtooth', f, f, 1.1, .07, { a: .25, w: i * .06 })); T('triangle', 1175, 2349, .9, .09, { a: .3, w: .1 }); break;
      case 'quake': N('lowpass', 620, 46, .52, 1); T('sine', 92, 27, .52, .92); N('bandpass', 1500, 500, .18, .30, { w: .03 }); break;
      case 'roll': N('lowpass', 420, 260, .42, .44, { a: .04 }); T('triangle', 120, 80, .22, .24); break;
      case 'wing': N('bandpass', 520, 1500, .16, .7, { a: .05 }); N('bandpass', 520, 1500, .16, .56, { a: .05, w: .16 }); T('sawtooth', 1250, 720, .22, .07, { w: .04 }); break;
      case 'wave': N('lowpass', 320, 1700, .55, .52, { a: .28 }); N('bandpass', 1400, 500, .70, .30, { a: .10, w: .35 }); break;
      case 'super': N('highpass', 5600, 1500, .14, .6); T('sine', 96, 28, 1.1, 1); N('bandpass', 260, 5200, .62, .5, { a: .5, w: .04 }); [392, 587, 784, 1175].forEach((f, i) => T('sawtooth', f, f * 1.01, .42, .085, { w: .02 + i * .03 })); T('triangle', 2349, 2349, .7, .1, { w: .03 }); break;
      case 'trans': [294, 440, 587, 880, 1175].forEach((f, i) => T('square', f, f, .24, .075, { w: i * .045 })); N('lowpass', 2400, 160, .4, .4); break;
      case 'burst': N('lowpass', 3200, 120, .4, .8); T('sine', 260, 48, .36, .62); T('triangle', 1175, 2349, .22, .16); break;
      case 'zap': N('highpass', 2400, 7200, .30, .46, { q: 2 }); T('sawtooth', 1900, 180, .10, .22); T('square', 90, 110, .32, .20, { a: .01 }); [.07, .15, .22].forEach((d) => T('sawtooth', 2600, 300, .05, .16, { w: d })); break;
      case 'spark': N('highpass', 3200, 7600, .10, .30, { q: 2 }); T('sawtooth', 2300, 420, .06, .12); break;
      case 'coil': T('sawtooth', 92, 184, .34, .16, { a: .06 }); T('sine', 184, 368, .34, .26, { a: .06 }); N('bandpass', 2800, 5200, .30, .16, { a: .08, q: 3 }); break;
      case 'clang': T('triangle', 1320, 1290, .24, .24); T('triangle', 2110, 2060, .16, .14); T('square', 660, 640, .05, .10); N('highpass', 4200, 2600, .05, .18); break;
      case 'thunder': N('highpass', 5200, 1200, .09, .6); N('lowpass', 2600, 60, .8, 1, { w: .03 }); T('sine', 120, 28, .6, .9, { w: .03 }); T('sawtooth', 1600, 120, .12, .2); break;
      case 'wood': T('triangle', 420, 260, .06, .5); T('sine', 190, 120, .09, .5); N('bandpass', 1300, 700, .05, .4, { q: 2 }); break;
      case 'spring': T('triangle', 260, 980, .13, .30); T('triangle', 980, 520, .12, .16, { w: .10 }); break;
      case 'bow': N('bandpass', 1500, 4800, .09, .5, { q: 1.5 }); T('triangle', 520, 190, .10, .40); break;
      case 'gear': [0, .05, .10, .15].forEach((w, i) => { T('square', 900 + i * 60, 700, .022, .13, { w }); N('bandpass', 2400, 1800, .02, .3, { w, q: 3 }); }); break;
      case 'tip': T('triangle', 190, 760, .14, .42); T('square', 1480, 1480, .05, .09, { w: .05 }); N('bandpass', 1100, 3200, .10, .34, { q: 2 }); break;
      case 'croak': T('sawtooth', 130, 250, .10, .2); T('sawtooth', 150, 290, .12, .2, { w: .09 }); T('sine', 220, 880, .16, .26, { w: .04 }); N('lowpass', 1800, 300, .14, .4); break;
      case 'star1': case 'star2': case 'star3': case 'star4': { const f = [1175, 1319, 1568, 1976][+n[4] - 1]; T('triangle', f, f, .26, .2); T('sine', f * 2, f * 2, .16, .08, { w: .03 }); break; }
      case 'star0': [1976, 1568, 1319, 1175].forEach((f, i) => T('triangle', f, f, .14, .12, { w: i * .035 })); break;
      case 'gong': [147, 221, 311, 392].forEach((f, i) => T('sine', f, f * .985, 1.1 - i * .18, .34 - i * .06, { a: .006 })); N('lowpass', 900, 200, .14, .4); break;
      case 'call': N('bandpass', 600, 3400, .20, .5, { a: .06 }); [784, 1175, 1568].forEach((f, i) => T('triangle', f, f, .20, .17, { w: i * .05 })); break;
      case 'leave': N('bandpass', 2600, 700, .18, .3, { a: .03 }); break;
      case 'wipe': N('bandpass', 380, 3000, .26, .85, { a: .11, q: 1.1 }); break;
      case 'stamp': N('lowpass', 1500, 110, .20, .62); T('sine', 150, 46, .22, .66); T('triangle', 1175, 1175, .20, .10, { w: .02 }); break;
      case 'punch': T('square', 1500, 900, .025, .16); N('highpass', 3600, 2200, .03, .34); T('triangle', 300, 170, .05, .34); break;
      case 'deal1': case 'deal2': case 'deal3': { const f = [988, 1319, 1760][+n[4] - 1]; N('bandpass', 2600, 5200, .05, .3, { q: 2 }); T('triangle', f, f * 1.01, .2, .2); T('sine', f * 2, f * 2, .12, .07, { w: .03 }); break; }
      case 'cast': [659, 880, 1109, 1480].forEach((f, i) => T('triangle', f, f * 1.02, .3, .15, { w: i * .03 })); N('bandpass', 700, 4200, .3, .4, { a: .06 }); T('sine', 110, 52, .3, .5); break;
      case 'glass': [1976, 2637, 3520].forEach((f, i) => T('sine', f, f * .99, .3 - i * .06, .12, { a: .01 })); N('highpass', 5200, 7600, .08, .14); break;
      case 'shatter': N('highpass', 4200, 7600, .16, .5); [2489, 3136, 2093].forEach((f, i) => T('triangle', f, f * .9, .1, .12, { w: i * .025 })); N('lowpass', 1600, 200, .16, .5); break;
      case 'tech': T('triangle', 700, 1400, .09, .18); break;
      case 'deny': T('square', 170, 130, .10, .10); break;
      case 'ui': T('triangle', 880, 1100, .06, .20); break;
      case 'ok': T('triangle', 784, 784, .08, .22); T('triangle', 1175, 1175, .14, .22, { w: .06 }); break;
      case 'ready': T('triangle', 587, 587, .20, .22); break;
      case 'fight': T('sawtooth', 294, 588, .18, .12); [587, 880, 1175].forEach((f) => T('square', f, f, .32, .07, { w: .08 })); N('lowpass', 2600, 160, .34, .5, { w: .08 }); break;
      case 'ko': T('sine', 150, 28, .9, 1); N('lowpass', 2600, 60, .85, .8); [880, 698, 587, 440].forEach((f, i) => T('triangle', f, f, .42, .14, { w: .12 + i * .13 })); break;
      case 'win': [587, 740, 880, 1175, 880, 1175].forEach((f, i) => T('square', f, f, .26, .15, { w: i * .11 })); break;
    }
  }
  /** m: what the striker's blows are made of. */
  event(e: Ev, m0 = -1) {
    const m: Record<string, string> = { guard: 'guard', break: 'break', armor: 'guard', dash: 'dash', jump: 'jump', jump2: 'jump', land: 'land', floor: 'floor', slam: 'quake', wallhit: 'floor', phase: 'phase', vanish: 'phase', burst: 'burst', tech: 'tech', deny: 'deny', super: 'super', trans: 'trans', untrans: 'phase', ready: 'ready', fight: 'fight', ko: 'ko', rock: 'floor', rise: 'wood', block: 'wood', tip: 'tip', counter: 'thunder', refl: 'refl', grab: 'grab', warp: 'warp', cast: 'cast', echo: 'glass', sweep: 'wipe', aid: 'call', aidEnd: 'leave' };
    if (e.k === 'imp') { this.play(e.s === 'B' ? 'impB' : e.s === 'H' ? 'impH' : 'impS'); if (m0 >= 0 && e.s !== 'S') this.play('mat' + m0); if (this.c) { const g = this.mg.gain, t = this.c.currentTime, v = this.mus * .34 * this.duck; g.cancelScheduledValues(t); g.setValueAtTime(v * .25, t); g.linearRampToValueAtTime(v, t + (e.v ?? 12) / 60 + .3); } return; }
    if (e.k === 'hit') this.play('hit' + e.s); else if (e.k === 'se') this.play(e.s!); else if (e.k === 'boom') this.play(e.s === 'stoneB' ? 'quake' : e.s === 'toadB' ? 'croak' : e.s === 'skyF' ? 'thunder' : e.s === 'engineB' ? 'floor' : /^(jarB|naB|flaskB)$/.test(e.s ?? '') ? 'shatter' : 'blast');
    else if (e.k === 'card') this.play(e.s === 'el' ? 'deal' + ((e.v ?? 0) + 1) : 'punch'); else if (e.k === 'run') this.play('gear'); else if (e.k === 'mark') { if (e.x !== undefined) this.play('star' + Math.min(4, e.v ?? 1)); else if (!e.v) this.play('star0'); } else if (m[e.k]) { this.play(m[e.k]); if (e.k === 'super' && (e.v ?? 0) >= 300) this.play('domain'); }
  }
  /** An original eight-bar battle loop in D minor. */
  music(on: boolean, soft = false) { if (on === this.on && soft === this.soft) return; this.on = on; this.soft = soft; clearInterval(this.timer); if (!on || !this.c) return; this.step = 0; this.at = this.c.currentTime + .08; this.timer = window.setInterval(() => this.pump(), 60); }
  pump(until = this.c!.currentTime + .22) {
    if (!this.c || (this.c instanceof AudioContext && this.c.state !== 'running')) return; const S = 60 / (this.soft ? 104 : 152) / 4; if (this.at < this.c.currentTime - .4) this.at = this.c.currentTime + .05;
    for (; this.at < until; this.at += S, this.step++) { if (this.mus > 0) this.note(this.step % 128, this.at); }
  }
  private note(i: number, t: number) {
    const o = { to: this.mg, t }, hz = (n: number) => 440 * 2 ** ((n - 69) / 12), bar = i >> 4, q = i & 15, root = [38, 38, 34, 36, 38, 41, 34, 33][bar], third = [3, 3, 4, 4, 3, 4, 4, 4][bar];
    if (this.soft) { // menus: the same tune, slow and without drums
      if (q === 0) { this.tone('sine', hz(root), hz(root), 1.5, .5, { ...o, a: .05 }); for (const n of [0, third, 7]) this.tone('triangle', hz(root + 12 + n), hz(root + 12 + n), 1.9, .085, { ...o, a: .3 }); } if (q % 2 === 0) { const n = root + 24 + [0, 7, 12, third + 12, 12, 7, third, 7][q >> 1]; this.tone('triangle', hz(n), hz(n), .5, .15, { ...o, a: .006 }); }
      const L = ['5.......9.......', '7.......5.......', '9.....A...9.....', '7.......4.......', '5.......9.......', 'C.......9.......', 'A.......7...5...', '4.......7.......'][bar][q]; if (L !== '.') { const n = 60 + parseInt(L, 16); this.tone('sine', hz(n), hz(n), .9, .22, { ...o, a: .03 }); } return;
    }
    if (q % 2 === 0) { const b = root + [0, 0, 12, 0, 0, 12, 0, 7][q >> 1]; this.tone('sawtooth', hz(b), hz(b), .15, .24, o); this.tone('sine', hz(b), hz(b), .16, .34, o); }
    if (q === 0 || q === 6 || q === 10) this.tone('sine', 150, 42, .15, .85, o); if (q === 4 || q === 12) { this.noise('bandpass', 1900, 1300, .13, .50, { ...o, q: .7 }); this.tone('triangle', 230, 130, .08, .28, o); } if (q % 2 === 0) this.noise('highpass', 7600, 8600, .035, q % 4 === 2 ? .16 : .08, o);
    const ar = root + 24 + [0, third, 7, 12, 7, third, 12, 7][q & 7]; this.tone('triangle', hz(ar), hz(ar), .10, .13, o);
    const L = ['2...5.7.9..7.5..', '2...5.7.C.9.7...', 'A...9.7.5...2...', '7...9.7.5.4.....', '2.2.5.7.9...C...', 'E..C..9.7...5...', 'A.9.7.5.7.5.2...', '1...4...7.9.4...'][bar][q]; if (L !== '.') { const n = 60 + parseInt(L, 16); this.tone('square', hz(n), hz(n), .24, .115, { ...o, a: .008 }); this.tone('square', hz(n) * 1.006, hz(n) * 1.006, .24, .06, { ...o, a: .008 }); }
  }
}
