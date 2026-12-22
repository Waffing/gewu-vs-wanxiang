import { B } from '../sim/types.ts';
export const ACTS = ['上', '下', '左', '右', '攻击', '跳跃', '冲刺', '远攻', '必杀', '援助'] as const;
export const BITS = [B.U, B.D, B.L, B.R, B.J, B.K, B.DASH, B.SK, B.SP, B.AS];
export const KEYS1 = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI', 'KeyO'];
export const KEYS2 = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4', 'Numpad5', 'Numpad6'];
/** For keyboards without a number pad. */
export const ALT2 = ['', '', '', '', 'Comma', 'Period', 'Slash', 'Semicolon', 'Quote', 'BracketRight'];
export const keyName = (c: string) => ({ ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketRight: ']', BracketLeft: '[', Space: '空格', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`' } as Record<string, string>)[c] ?? c.replace(/^Key|^Digit/, '').replace('Numpad', '小键盘').replace('ShiftLeft', '左Shift').replace('ShiftRight', '右Shift').replace('ControlLeft', '左Ctrl');

export class Keys {
  down = new Set<string>(); hit = new Set<string>(); k1 = [...KEYS1]; k2 = [...KEYS2]; grab: ((c: string) => void) | null = null; onKey: (c: string, e: KeyboardEvent) => void = () => 0;
  constructor() {
    addEventListener('keydown', (e) => { if (this.grab) { e.preventDefault(); const g = this.grab; this.grab = null; g(e.code); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space|Numpad|Slash|Quote|Tab)/.test(e.code)) e.preventDefault(); if (!e.repeat) { this.down.add(e.code); this.hit.add(e.code); } this.onKey(e.code, e); });
    addEventListener('keyup', (e) => this.down.delete(e.code)); const off = () => { this.down.clear(); this.hit.clear(); }; addEventListener('blur', off); document.addEventListener('visibilitychange', off);
  }
  /** Buttons held now; a tap shorter than one tick still counts once. */
  read(list: string[]): number { let v = 0; list.forEach((c, i) => { if (c && (this.down.has(c) || this.hit.has(c))) v |= BITS[i]; }); if ((v & 3) === 3) v &= ~3; return v; }
  flush() { this.hit.clear(); }
}

export interface PadCfg { size: number; alpha: number; gap: number }
interface Btn { id: string; label: string; bit: number; x: number; y: number; r: number; swipe?: boolean; el?: HTMLElement }
/** Positions are in hundredths of the screen height from the lower right corner, on the arc of the right thumb. */
const BTNS: Btn[] = [
  { id: 'j', label: '攻击', bit: B.J, x: 17, y: 19, r: 11.4, swipe: true }, { id: 'k', label: '跳跃', bit: B.K, x: 40, y: 12.5, r: 8.6 }, { id: 'l', label: '冲刺', bit: B.DASH, x: 40, y: 32.5, r: 8.8 },
  { id: 'u', label: '远攻', bit: B.SK, x: 19, y: 43.5, r: 9.6, swipe: true }, { id: 'i', label: '必杀', bit: B.SP, x: 42, y: 53.5, r: 9.6, swipe: true }, { id: 'o', label: '援助', bit: B.AS, x: 9.5, y: 64.5, r: 7.6 }, { id: 't', label: '变身', bit: B.J | B.K, x: 26.5, y: 66.5, r: 7 },
];
export class Pad {
  el: HTMLElement; cfg: PadCfg; on = false; private pts = new Map<number, { b?: Btn; x: number; y: number; t: number; done?: boolean; ax?: number; ay?: number }>(); private pulse: { bits: number; n: number }[] = []; private base: HTMLElement; private knob: HTMLElement; private stick = 0; toLocal: (x: number, y: number) => [number, number, number, number] = (x, y) => [x, y, innerWidth, innerHeight]; onPause = () => 0 as unknown; onFirst = () => 0 as unknown;
  constructor(el: HTMLElement, cfg: PadCfg) {
    this.el = el; this.cfg = cfg; el.innerHTML = `<div class="base"><i></i><i></i><i></i><i></i><b></b></div>${BTNS.map((b) => `<div class="pb p-${b.id}"><span>${b.label}</span>${b.swipe ? '<u>▲</u><s>▼</s>' : ''}</div>`).join('')}<button class="pause" aria-label="暂停">Ⅱ</button>`; this.base = el.querySelector('.base')!; this.knob = el.querySelector('.base b')!; BTNS.forEach((b) => { b.el = el.querySelector('.p-' + b.id)! as HTMLElement; });
    el.addEventListener('pointerdown', (e) => this.start(e)); el.addEventListener('pointermove', (e) => this.move(e)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) el.addEventListener(n, (e) => this.end(e as PointerEvent)); el.querySelector('.pause')!.addEventListener('click', () => this.onPause());
  }
  layout(h: number, w: number, safe: [number, number, number, number]) {
    const u = Math.min(h, w * .6) / 100, k = this.cfg.size, g = this.cfg.gap; for (const b of BTNS) { const s = b.el!.style, r = b.r * u * k; b.x; s.width = s.height = r * 2 + 'px'; s.right = (b.x * u * k + safe[1] + g * u) - r + 'px'; s.bottom = (b.y * u * k + Math.max(0, safe[2] - 8)) - r + 'px'; s.fontSize = r * .46 + 'px'; } this.el.style.setProperty('--a', String(this.cfg.alpha)); const q = 17 * u * k; this.base.style.width = this.base.style.height = q * 2 + 'px'; this.rest = [safe[3] + 25 * u * k + g * u, h - 27 * u * k - Math.max(0, safe[2] - 8), q]; this.home();
  }
  private rest: [number, number, number] = [0, 0, 0]; private home() { this.place(this.rest[0], this.rest[1]); this.knob.style.transform = ''; this.base.classList.remove('live'); }
  private place(x: number, y: number) { this.base.style.left = x - this.rest[2] + 'px'; this.base.style.top = y - this.rest[2] + 'px'; }
  show(v: boolean) { this.on = v; this.el.classList.toggle('on', v); if (!v) this.clear(); }
  clear() { this.pts.clear(); this.pulse = []; this.stick = 0; this.home(); for (const b of BTNS) b.el!.classList.remove('dn'); }
  private start(e: PointerEvent) {
    this.onFirst(); if ((e.target as HTMLElement).closest('.pause')) return; e.preventDefault(); const [x, y, w, h] = this.toLocal(e.clientX, e.clientY); try { this.el.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    let best: Btn | undefined, bd = 1e9; for (const b of BTNS) { const r = b.el!, cx = w - parseFloat(r.style.right) - r.offsetWidth / 2, cy = h - parseFloat(r.style.bottom) - r.offsetWidth / 2, d = Math.hypot(x - cx, y - cy) / (r.offsetWidth / 2); if (d < 1.28 && d < bd) { bd = d; best = b; } }
    if (best) { this.pts.set(e.pointerId, { b: best, x, y, t: performance.now() }); best.el!.classList.add('dn'); if (best.id === 'j' || !best.swipe) this.pulse.push({ bits: best.bit, n: 3 }); navigator.vibrate?.(8); return; }
    if (x < w * .45 && ![...this.pts.values()].some((p) => !p.b)) { const q = this.rest[2], X = Math.max(q * .8, x), Y = Math.min(h - q * .8, y); this.pts.set(e.pointerId, { x: X, y: Y, t: 0 }); this.place(X, Y); this.base.classList.add('live'); this.aim(x - X, y - Y); }
  }
  private aim(dx: number, dy: number) {
    const q = this.rest[2], l = Math.hypot(dx, dy) || 1, m = Math.min(l, q * .75); this.knob.style.transform = `translate(${dx / l * m}px,${dy / l * m}px)`; let v = 0; if (l > q * .26) { const ax = Math.abs(dx), ay = Math.abs(dy); if (ax > ay * .62) v |= dx > 0 ? B.R : B.L; if (ay > ax * 1.15) v |= dy > 0 ? B.D : B.U; } this.stick = v;
  }
  private move(e: PointerEvent) {
    const p = this.pts.get(e.pointerId); if (!p) return; const [x, y] = this.toLocal(e.clientX, e.clientY);
    if (!p.b) { const q = this.rest[2] * 1.25, dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy); if (l > q) { p.x += dx * (1 - q / l); p.y += dy * (1 - q / l); this.place(p.x, p.y); } this.aim(x - p.x, y - p.y); return; }
    if (p.b.swipe && !p.done && Math.abs(y - p.y) > p.b.el!.offsetWidth * .2) { p.done = true; this.pulse.push({ bits: p.b.bit | (y < p.y ? B.U : B.D), n: 3 }); p.b.el!.classList.add(y < p.y ? 'up' : 'lo'); const el = p.b.el!; setTimeout(() => el.classList.remove('up', 'lo'), 160); }
  }
  private end(e: PointerEvent) { const p = this.pts.get(e.pointerId); if (!p) return; this.pts.delete(e.pointerId); if (!p.b) { this.stick = 0; this.home(); return; } p.b.el!.classList.remove('dn'); if (p.b.swipe && p.b.id !== 'j' && !p.done) this.pulse.push({ bits: p.b.bit, n: 3 }); }
  /** A held skill button fires after a short wait, so a swipe has time to show itself. */
  read(): number { const now = performance.now(); for (const p of this.pts.values()) if (p.b?.swipe && p.b.id !== 'j' && !p.done && now - p.t > 110) { p.done = true; this.pulse.push({ bits: p.b.bit, n: 3 }); } let v = this.stick; const q = this.pulse[0]; if (q) { if (q.bits & (B.U | B.D)) v &= ~(B.U | B.D); if (q.n > 0) v |= q.bits; if (--q.n < -1) this.pulse.shift(); } return v; }
  /** Dims what cannot be used yet. The assistant key turns into the escape key while its owner is being hit. */
  state(qi: number, tr: boolean, aid: number, hurt: boolean) {
    const s = (i: string, on: boolean) => { const e = BTNS.find((b) => b.id === i)!.el!; e.classList.toggle('off', !on); return e; }; s('i', qi >= 100); s('t', qi >= 100 && !tr); const o = s('o', hurt ? qi >= 100 : aid >= 1), t = hurt ? '脱身' : '援助', v = hurt ? '1' : aid.toFixed(2); if (o.dataset.t !== t) { o.dataset.t = t; o.firstElementChild!.textContent = t; o.classList.toggle('esc', hurt); } if (o.dataset.v !== v) { o.dataset.v = v; o.style.setProperty('--q', v); }
  }
}
