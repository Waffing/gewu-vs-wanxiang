import { FIGHTERS, IDS } from '../data/fighters.ts';
import { LEVELS, makeAi, think, type Ai } from '../ai/ai.ts';
import { Sound } from '../audio/audio.ts';
import { ACTS, ALT2, KEYS1, KEYS2, Keys, Pad, keyName } from '../input/input.ts';
import { Assets } from '../render/assets.ts';
import { Gl } from '../render/gl.ts';
import { Scene } from '../render/scene.ts';
import { create, step } from '../sim/world.ts';
import type { Move, World } from '../sim/types.ts';

type Mode = 'cpu' | 'duo' | 'demo' | 'train';
const MODES: Record<Mode, string> = { cpu: '对战电脑', duo: '双人同屏', demo: '看电脑互打', train: '练习场' };
const SAVE = 'gewu-vs-wanxiang', DEF = { sfx: .8, mus: .5, shake: 1, fx: 1, res: 0, perf: false, size: 1, alpha: .82, gap: 0, k1: [...KEYS1], k2: [...KEYS2], lv: 1, vib: true };
type Cfg = typeof DEF;
const q = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;

export class App {
  cfg: Cfg; root = q('#app'); ui = q('#ui'); keys = new Keys(); pad: Pad; snd = new Sound(); gl!: Gl; as = new Assets(); sc!: Scene; w: World | null = null; ai: (Ai | null)[] = [null, null];
  mode: Mode = 'cpu'; pick: [string, string] = [IDS[0], IDS[1]]; screen = 'load'; paused = false; touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && innerWidth < 1100; rot = false; W = 1; H = 1; safe: [number, number, number, number] = [0, 0, 0, 0]; slow = 0; dummy = 0; boxes = false; training = { guard: false };
  private acc = 0; private prev = 0; private times: number[] = []; private costs: number[] = []; private scale = 1; private bad = 0; private perfEl: HTMLElement | null = null; private seed = 1; private back: (() => void) | null = null; private overAt = 0; errors: string[] = [];
  constructor() {
    let s = {}; try { s = JSON.parse(localStorage.getItem(SAVE) ?? '{}'); } catch { /* storage may be blocked */ } this.cfg = { ...DEF, ...s }; if (this.cfg.k1?.length !== 10) this.cfg.k1 = [...KEYS1]; if (this.cfg.k2?.length !== 10) this.cfg.k2 = [...KEYS2];
    this.keys.k1 = this.cfg.k1; this.keys.k2 = this.cfg.k2; this.snd.volume(this.cfg.sfx, this.cfg.mus); this.pad = new Pad(q('#pad'), this.cfg); this.pad.toLocal = (x, y) => this.local(x, y); this.pad.onPause = () => this.pause();
    addEventListener('resize', () => this.size()); addEventListener('orientationchange', () => setTimeout(() => this.size(), 200)); visualViewport?.addEventListener('resize', () => this.size()); addEventListener('contextmenu', (e) => e.preventDefault()); for (const n of ['gesturestart', 'dblclick']) addEventListener(n, (e) => e.preventDefault()); document.addEventListener('touchmove', (e) => { if (!(e.target as HTMLElement).closest?.('.panel')) e.preventDefault(); }, { passive: false });
    for (const n of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(n, (e) => { this.snd.unlock(); if (n === 'pointerdown' && (e as PointerEvent).pointerType === 'touch' && !this.touch) { this.touch = true; this.size(); this.pads(); } }, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.screen === 'fight' && !this.paused && this.mode !== 'demo') this.pause(); } this.prev = 0; const c = this.snd.c; if (c instanceof AudioContext) void (document.hidden ? c.suspend() : c.resume()).catch(() => 0); });
    this.keys.onKey = (c, e) => this.key(c, e); this.size();
  }
  save() { try { localStorage.setItem(SAVE, JSON.stringify(this.cfg)); } catch { /* ignore */ } }

  // ---------------------------------------------------------------- layout
  size() {
    const vw = innerWidth, vh = innerHeight, p = document.createElement('div'); p.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.append(p); const c = getComputedStyle(p), s = [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map(parseFloat); p.remove();
    this.rot = this.touch && vh > vw * 1.05; let w = this.rot ? vh : vw, h = this.rot ? vw : vh; const sf = this.rot ? [s[1], s[2], s[3], s[0]] : s, W0 = w, H0 = h; if (w / h < 1.5) h = Math.round(w / 1.5); if (w / h > 2.45) w = Math.round(h * 2.45);
    const st = this.root.style, ox = (W0 - w) / 2, oy = (H0 - h) / 2; this.W = w; this.H = h; st.width = w + 'px'; st.height = h + 'px'; st.transform = this.rot ? `translate(${vw - oy}px,${ox}px) rotate(90deg)` : `translate(${ox}px,${oy}px)`; st.fontSize = Math.max(11.5, h / 27) + 'px'; this.off = [ox, oy];
    this.safe = [Math.max(0, sf[0] - oy), Math.max(0, sf[1] - ox), Math.max(0, sf[2] - oy), Math.max(0, sf[3] - ox)] as typeof this.safe; ['--st', '--sr', '--sb', '--sl'].forEach((n, i) => st.setProperty(n, this.safe[i] + 'px')); this.root.classList.toggle('touch', this.touch); this.pad.layout(h, w, this.safe);
    if (this.sc) { const k = 270 / h; this.sc.look.safe = this.safe.map((v) => v * k) as typeof this.safe; this.sc.look.touch = this.touch; }
  }
  private off = [0, 0];
  local(x: number, y: number): [number, number, number, number] { return this.rot ? [y - this.off[0], innerWidth - x - this.off[1], this.W, this.H] : [x - this.off[0], y - this.off[1], this.W, this.H]; }

  // ---------------------------------------------------------------- start
  async boot() {
    this.ui.innerHTML = '<div class="load"><div>正在布置苹果园天文台……</div><div class="bar"><i></i></div></div>';
    try { this.gl = new Gl(q<HTMLCanvasElement>('#cv')); await this.as.load(this.gl, (k) => { const i = q('.bar i'); if (i) i.style.width = k * 100 + '%'; }); } catch (e) { this.ui.innerHTML = `<div class="load"><div>打不开游戏画面</div><small>${(e as Error).message}<br>请换用新版 Chrome、Edge 或 Safari 浏览器</small></div>`; return; }
    this.sc = new Scene(this.gl, this.as); this.size(); this.title(); requestAnimationFrame((t) => this.loop(t));
  }
  private bg() { this.w = create(this.pick[0], this.pick[1], { rounds: 9, time: 99, train: true }); this.w.f[0].x = -150; this.w.f[1].x = 150; this.sc.reset(); }
  private loop = (t: number) => {
    requestAnimationFrame(this.loop); const dt = this.prev ? Math.min(100, t - this.prev) : 16.67; this.prev = t; const T = 1000 / 60; if (this.gl.lost || !this.w) return; const t0 = performance.now();
    this.acc += Math.abs(dt - T) < 2.6 ? T : dt; let n = 0; const live = this.screen === 'fight' && !this.paused; while (this.acc >= T - .01 && n < 4) { this.acc -= T; n++; if (live) this.tick(); else if (this.screen !== 'fight') { this.w.ev = []; step(this.w, 0, 0); this.sc.tick(this.w); } } if (n >= 4) this.acc = 0; if (!n) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), cap = [1080, 720, 540][this.cfg.res] ?? 1080, ph = Math.round(Math.max(270, Math.min(this.H * dpr, cap) * this.scale)); this.gl.begin(Math.round(ph * this.W / this.H), ph); this.sc.render(this.w); this.costs.push(performance.now() - t0); this.times.push(dt); if (this.times.length > 90) this.meter();
  };
  private meter() {
    const s = [...this.times].sort((a, b) => a - b), avg = s.reduce((a, b) => a + b) / s.length, cost = this.costs.reduce((a, b) => a + b) / this.costs.length; this.times = []; this.costs = []; if (avg > 19.5) { if (++this.bad >= 2 && this.scale > .5) { this.scale -= .17; this.bad = 0; } } else this.bad = 0;
    if (this.cfg.perf && !this.perfEl) { const b = document.createElement('button'); b.className = 'perf'; b.onclick = () => this.copyPerf(); this.root.append(b); this.perfEl = b; } if (!this.cfg.perf && this.perfEl) { this.perfEl.remove(); this.perfEl = null; }
    if (this.perfEl) this.perfEl.textContent = `${(1000 / avg).toFixed(1)} FPS  最慢 ${s[s.length - 3].toFixed(1)} ms\n计算 ${cost.toFixed(2)} ms\n${this.gl.w}×${this.gl.h}  绘制 ${this.gl.draws} 次`;
  }
  private copyPerf() { const s = this.perfEl!.textContent + '\n' + navigator.userAgent + `\n${innerWidth}×${innerHeight} @${devicePixelRatio}`; const no = () => { this.perfEl!.textContent += '\n不能自动复制，请截图'; }; if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => { this.perfEl!.textContent += '\n已复制'; }, no); else no(); }

  // ---------------------------------------------------------------- battle
  private p1() { const k = this.keys; let v = k.read(k.k1); if (this.mode !== 'duo') v |= k.read(k.k2) | k.read(ALT2); if (this.pad.on) v |= this.pad.read(); return (v & 3) === 3 ? v & ~3 : v; }
  private tick() {
    if (this.slow > 0 && --this.slow % 3) { this.sc.tick(this.w!); return; } const w = this.w!, k = this.keys, a = this.ai[0] ? think(this.ai[0], w, 0) : this.p1(); let b = 0; if (this.ai[1]) b = think(this.ai[1], w, 1); else if (this.mode === 'duo') b = k.read(k.k2) | k.read(ALT2); else if (this.mode === 'train' && this.training.guard) b = 8; k.flush(); step(w, a, b);
    for (const e of w.ev) { this.sc.on(e, w); this.snd.event(e); if (e.k === 'last') this.slow = 60; if (e.k === 'over') this.overAt = 26; if (e.k === 'hit' && this.touch && this.cfg.vib && e.i === 1 && (e.r ?? 0) > 8) navigator.vibrate?.(14); } this.sc.tick(w); if (this.pad.on) this.pad.state(w.f[0].qi, w.f[0].tr); if (this.overAt > 0 && --this.overAt === 0) this.result();
  }
  start() {
    this.seed = (this.seed * 48271 + 11) % 2147483647; const r = Math.floor(performance.now() * 7) + this.seed, tr = this.mode === 'train'; this.ai = [this.mode === 'demo' ? makeAi(this.cfg.lv, r + 3) : null, this.mode === 'cpu' || this.mode === 'demo' ? makeAi(this.cfg.lv, r + 17) : null];
    this.w = create(this.pick[0], this.pick[1], { rounds: 2, time: 60, train: tr, inf: tr }); this.sc.reset(); this.sc.look.train = tr; this.sc.look.hud = true; const n = this.pick.map((i) => FIGHTERS[i].name); this.sc.look.names = this.mode === 'duo' ? [`1P ${n[0]}`, `2P ${n[1]}`] : this.mode === 'demo' ? [n[0], n[1]] : [n[0], tr ? '木桩' : `${n[1]} · ${LEVELS[this.cfg.lv]}`]; this.apply(); this.screen = 'fight'; this.paused = false; this.slow = 0; this.overAt = 0; this.acc = 0; this.ui.innerHTML = ''; this.back = () => this.pause(); this.pads(); this.keys.flush(); this.snd.duck = 1; this.snd.volume(this.cfg.sfx, this.cfg.mus); this.snd.music(true);
    if (tr) { const d = document.createElement('div'); d.className = 'train'; d.innerHTML = '<button class="btn s" data-a="g">木桩：站立</button><button class="btn s" data-a="b">判定框：关</button>'; this.ui.append(d); d.onclick = (e) => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; if (b.dataset.a === 'g') { this.training.guard = !this.training.guard; b.textContent = '木桩：' + (this.training.guard ? '防御' : '站立'); } else { this.sc.look.boxes = !this.sc.look.boxes; b.textContent = '判定框：' + (this.sc.look.boxes ? '开' : '关'); } b.blur(); }; }
  }
  private apply() { const l = this.sc.look; l.shake = this.cfg.shake; l.fx = this.cfg.fx; l.touch = this.touch; if (!l.train) { l.boxes = false; this.training.guard = false; } }
  private pads() { this.pad.show(this.touch && this.screen === 'fight' && !this.paused && this.mode !== 'demo'); if (this.touch && this.mode === 'demo' && this.screen === 'fight') this.demoPause(); }
  private demoPause() { const b = document.createElement('button'); b.className = 'pause'; b.textContent = 'Ⅱ'; b.onclick = () => this.pause(); this.ui.append(b); }

  // ---------------------------------------------------------------- pages
  private page(html: string, cls = '', back: (() => void) | null = null) { this.ui.innerHTML = `<div class="scr ${cls}">${html}</div>`; this.back = back; const s = this.ui.firstElementChild as HTMLElement; s.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button,.key')) this.snd.play((e.target as HTMLElement).closest('.main') ? 'ok' : 'ui'); }); return s; }
  private on(r: HTMLElement, m: Record<string, (b: HTMLElement) => void>) { r.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'); if (b) m[b.dataset.a!]?.(b); }); if (!this.touch && (navigator.userActivation?.hasBeenActive ?? true)) q<HTMLElement>('.main', r)?.focus(); }
  title() {
    this.screen = 'title'; this.paused = false; this.pad.show(false); this.sc.look.boxes = false; this.sc.look.train = this.sc.look.hud = false; this.snd.music(false); this.bg();
    const r = this.page(`<div class="title" style="text-align:center"><img alt="格物VS万象" src="${this.as.uiUrl('logo')}"><div class="sub">科学家格斗 · 原创试玩版</div></div><div class="menu"><button class="btn main" data-a="cpu">对战电脑</button><button class="btn" data-a="duo">双人同屏</button><button class="btn" data-a="train">练习场</button><button class="btn" data-a="demo">看电脑互打</button><button class="btn s" data-a="help">怎么玩</button><button class="btn s" data-a="set">设置</button></div><div class="foot">M1 手感试玩 · 牛顿对安宁</div>`);
    const go = (m: Mode) => () => { if (m === 'duo' && this.touch) return this.note('双人同屏需要键盘', '两个人各用一半键盘，请在电脑上玩这个模式。', () => this.title()); this.mode = m; this.select(); };
    this.on(r, { cpu: go('cpu'), duo: go('duo'), demo: go('demo'), train: go('train'), help: () => this.help(() => this.title()), set: () => this.settings(() => this.title()) });
  }
  private note(h: string, s: string, b: () => void) { const r = this.page(`<div class="panel"><h2>${h}</h2><p>${s}</p><div class="row"><button class="btn main" data-a="b">知道了</button></div></div>`, 'shade', b); this.on(r, { b }); }
  select() {
    this.screen = 'select'; this.sc.look.hud = false; this.pad.show(false); this.snd.music(false); if (!this.w || !this.w.rules.train) this.bg(); const m = this.mode, side = (i: 0 | 1) => { const d = FIGHTERS[this.pick[i]], alt = i === 1 && this.pick[0] === this.pick[1]; return `<div class="side ${i ? 'r' : ''}" style="--c:${d.color}"><div class="tag">${m === 'duo' ? (i ? '2P' : '1P') : m === 'demo' ? '电脑' : i ? (m === 'train' ? '木桩' : '对手') : '你'}</div><div class="ph"><img alt="" src="${this.as.face(d.id + '_sel', alt)}"></div><button class="arr l" data-a="p${i}" aria-label="上一个">◀</button><button class="arr n" data-a="p${i}" aria-label="下一个">▶</button><div class="info"><b>${d.name}</b><em>${d.title}</em><br>${d.camp === 'gewu' ? '格物院' : '万象坊'} · ${d.field} · ${d.years}<br>${d.note}</div></div>`; };
    const r = this.page(`<div class="pick">${side(0)}<div class="mid"><small>${MODES[m]}</small><div class="vs">VS</div>${m === 'cpu' || m === 'demo' ? `<div class="lv">${LEVELS.map((l, i) => `<button class="btn ${i === this.cfg.lv ? 'sel' : ''}" data-a="lv" data-i="${i}">${l}</button>`).join('')}</div>` : m === 'duo' ? '<small>1P：WASD + JKLUIO<br>2P：方向键 + 小键盘 1–6</small>' : '<small>气和体力无限</small>'}<button class="btn main" data-a="go">开始</button><button class="btn s" data-a="back">返回</button></div>${side(1)}</div>`, 'shade', () => this.title());
    const sw = (i: 0 | 1) => { this.pick[i] = IDS[(IDS.indexOf(this.pick[i]) + 1) % IDS.length]; this.select(); }; this.on(r, { p0: () => sw(0), p1: () => sw(1), lv: (b) => { this.cfg.lv = +b.dataset.i!; this.save(); this.select(); }, go: () => this.start(), back: () => this.title() });
  }
  pause() {
    if (this.screen !== 'fight' || this.overAt > 0) return; this.paused = true; this.pads(); this.snd.duck = .3; this.snd.volume(this.cfg.sfx, this.cfg.mus); const keep = q('.train', this.ui), r = this.page(`<div class="panel" style="text-align:center"><h2>暂停</h2><div class="menu" style="margin:0"><button class="btn main" data-a="go">继续</button><button class="btn" data-a="mv">出招表</button><button class="btn" data-a="set">设置</button><button class="btn" data-a="sel">重新选人</button><button class="btn" data-a="re">重新开始</button><button class="btn" data-a="ti">回到标题</button></div></div>`, 'shade', () => go());
    if (keep) { keep.style.display = 'none'; this.ui.append(keep); } const go = () => { this.ui.innerHTML = ''; if (keep) { keep.style.display = ''; this.ui.append(keep); } this.paused = false; this.back = () => this.pause(); this.apply(); this.pads(); this.keys.flush(); this.snd.duck = 1; this.snd.volume(this.cfg.sfx, this.cfg.mus); }, again = () => { this.pause0(keep); };
    this.on(r, { go, mv: () => this.moves(again), set: () => this.settings(again), sel: () => this.select(), re: () => this.start(), ti: () => this.title() });
  }
  private pause0(keep: Element | null) { this.ui.innerHTML = ''; if (keep) this.ui.append(keep); this.pause(); }
  private keyOf(m: Move) { if (!this.touch) return m.key; return m.key.replace('空中 ', '跳起后 ').replace(/([WS])\+([JUI])/, (_, d, k) => `${d === 'W' ? '▲' : '▼'}${k}`).replace(/J/g, '普攻').replace('U', '技能').replace('I', '必杀'); }
  private moves(b: () => void) {
    const col = (id: string) => { const d = FIGHTERS[id], M = d.moves, K = ['sj', 'wj', 'u', 'wu', 'su', 'i', 'wi', 'si', 'aj', 'au', 'ai']; return `<div><h2>${d.name}</h2><table class="moves">${K.map((k) => `<tr><td>${this.keyOf(M[k])}</td><td>${M[k].name}</td><td>${M[k].cost ? '★'.repeat(M[k].cost! / 100) : ''}</td></tr>`).join('')}<tr><td>${this.touch ? '变身键' : 'J+K'}</td><td>${d.trans.name}：${d.trans.text}</td><td>★</td></tr></table><p style="font-size:.95em;margin-top:.4em">${d.tips.map((t) => '· ' + t).join('<br>')}</p></div>`; };
    const ids = [...new Set(this.pick)], r = this.page(`<div class="panel" style="width:56em"><div class="${ids.length > 1 ? 'cols' : ''}">${ids.map(col).join('')}</div><div class="row"><small>★ = 一瓶气${this.touch ? '；▲▼ = 在按键上往上或往下滑' : ''}</small><button class="btn main s" data-a="b">返回</button></div></div>`, 'shade', b); this.on(r, { b });
  }
  help(b: () => void) {
    const k = (s: string) => `<kbd>${s}</kbd>`, t = this.touch, r = this.page(`<div class="panel" style="width:50em"><h2>怎么玩</h2><div class="cols"><p>${t ? `<b>左边</b>按住拖动：左右跑，往下拖是防御<br><b>普攻</b>连点出连招<br><b>技能、必杀、普攻</b>键上往上滑或往下滑，会出另外两招<br><b>跳</b>可以连跳两次；<b>冲刺</b>能穿过对手<br><b>变身</b>和<b>反制</b>在右上方` : `${k('A')}${k('D')} 移动，${k('S')} 防御，${k('K')} 跳（可跳两次）<br>${k('J')} 普攻，连按出连招<br>${k('U')} 技能，${k('I')} 必杀<br>按住 ${k('W')} 或 ${k('S')} 再按 J、U、I，会出另外两招<br>${k('L')} 冲刺，能穿过对手；${k('J')}+${k('K')} 变身<br>${k('Esc')} 暂停和出招表`}</p><p><b>绕后</b>：防御时按冲刺，花半瓶气绕到对手身后<br><b>反制</b>：挨打时按${t ? '反制' : k('O')}，花一瓶气脱身<br><b>受身</b>：被打飞快落地时按跳或冲刺<br><b>取消</b>：普攻打中后可以接技能、必杀或冲刺<br><b>破防</b>：一直防御体力会见底，然后站不稳</p></div><div class="row"><button class="btn main s" data-a="b">明白了</button></div></div>`, 'shade', b); this.on(r, { b });
  }
  settings(b: () => void) {
    const c = this.cfg, rg = (k: string, l: string, a: number, z: number, s = .05) => `<label>${l}</label><input type="range" data-k="${k}" min="${a}" max="${z}" step="${s}" value="${(c as unknown as Record<string, number>)[k]}">`, ks = (n: 1 | 2) => `<div class="keys">${ACTS.map((a, i) => `<div class="key" role="button" tabindex="0" data-a="key" data-n="${n}" data-i="${i}"><small>${a}</small><span>${keyName((n === 1 ? c.k1 : c.k2)[i])}</span></div>`).join('')}</div>`;
    const r = this.page(`<div class="panel" style="width:44em"><h2>设置</h2><div class="set">${rg('sfx', '音效', 0, 1)}${rg('mus', '音乐', 0, 1)}${rg('shake', '震屏', 0, 1.5)}${rg('fx', '碎屑与残影', 0, 1, .25)}<label>清晰度</label><select data-k="res"><option value="0">高</option><option value="1">中</option><option value="2">低（省电）</option></select><label>性能面板</label><div><input type="checkbox" data-k="perf" ${c.perf ? 'checked' : ''} style="width:1.5em;height:1.5em;vertical-align:middle"> 显示帧率，点面板可复制</div>${this.touch ? rg('size', '按键大小', .75, 1.3) + rg('alpha', '按键清晰度', .25, 1) + rg('gap', '离屏幕边缘', 0, 12, 1) : `<label>1P 键位</label>${ks(1)}<label>2P 键位</label>${ks(2)}`}</div><div class="row"><button class="btn s" data-a="def">恢复默认</button><button class="btn main s" data-a="b">返回</button></div></div>`, 'shade', () => done());
    const done = () => { this.save(); if (this.touch) this.pad.el.classList.remove('on'); this.apply(); b(); }; q<HTMLSelectElement>('select', r).value = String(c.res); if (this.touch) this.pad.el.classList.add('on');
    r.addEventListener('input', (e) => { const i = e.target as HTMLInputElement, k = i.dataset.k; if (!k) return; (c as unknown as Record<string, unknown>)[k] = i.type === 'checkbox' ? i.checked : +i.value; this.snd.volume(c.sfx, c.mus); if (k === 'sfx') this.snd.play('hitS'); this.pad.layout(this.H, this.W, this.safe); });
    this.on(r, { b: done, def: () => { const lv = c.lv; Object.assign(c, DEF, { lv, k1: [...KEYS1], k2: [...KEYS2] }); this.keys.k1 = c.k1; this.keys.k2 = c.k2; this.snd.volume(c.sfx, c.mus); this.pad.layout(this.H, this.W, this.safe); this.settings(b); }, key: (el) => { r.querySelectorAll('.key').forEach((x) => x.classList.remove('wait')); el.classList.add('wait'); q('span', el).textContent = '按键…'; this.keys.grab = (code) => { if (code !== 'Escape') { const l = el.dataset.n === '1' ? c.k1 : c.k2, i = +el.dataset.i!, old = l[i]; for (const m of [c.k1, c.k2]) { const j = m.indexOf(code); if (j >= 0) m[j] = old; } l[i] = code; } this.save(); this.settings(b); }; } });
  }
  result() {
    const w = this.w!; this.screen = 'result'; this.pad.show(false); this.snd.music(false); if (w.winner !== 2) this.snd.play('win'); const i = w.winner === 2 ? 0 : w.winner, d = FIGHTERS[this.pick[i]], alt = i === 1 && this.pick[0] === this.pick[1], head = w.winner === 2 ? '不分胜负' : this.mode === 'cpu' ? (w.winner === 0 ? '你赢了！' : `${d.name}获胜`) : this.mode === 'duo' ? `${w.winner + 1}P ${d.name}获胜` : `${d.name}获胜`; const keep = w.f.map((f) => f.wins);
    const r = this.page(`<div class="panel"><h2>${head}　${keep[0]} : ${keep[1]}</h2><div class="res"><img alt="" style="background:${d.color}" src="${this.as.face(d.id + '_sel', alt)}"><div><p><b>${d.name}</b>：“${d.win}”</p><div class="fact"><b>小知识</b><p>${d.fact}</p></div></div></div><div class="row" style="margin-top:.4em"><button class="btn main" data-a="re">再来一局</button><button class="btn" data-a="sel">重新选人</button><button class="btn" data-a="ti">回到标题</button></div></div>`, 'shade', () => this.title()); this.on(r, { re: () => this.start(), sel: () => this.select(), ti: () => this.title() });
  }
  private key(c: string, e: KeyboardEvent) {
    if (e.repeat && !c.startsWith('Arrow')) return; if (c === 'Escape' || (c === 'KeyP' && this.screen === 'fight' && !this.paused && !this.keys.k1.includes('KeyP'))) { this.back?.(); return; } if (this.screen === 'fight' && !this.paused) return;
    if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'SELECT') return; const d = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[c], cur = document.activeElement as HTMLElement; if (c === 'KeyJ' && cur?.matches?.('button,.key')) { cur.click(); return; } if (c === 'Enter' && cur?.matches?.('.key')) { cur.click(); return; } if (!d) return;
    const all = [...this.ui.querySelectorAll<HTMLElement>('button,.key')].filter((b) => b.offsetParent), R = (b: HTMLElement) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }; if (!all.includes(cur)) { all[0]?.focus(); return; } const [x, y] = R(cur); let best: HTMLElement | null = null, bd = 1e9; for (const b of all) { if (b === cur) continue; const [bx, by] = R(b), f = (bx - x) * d[0] + (by - y) * d[1], s = Math.abs((bx - x) * d[1]) + Math.abs((by - y) * d[0]); if (f < 4) continue; const v = f + s * 2.2; if (v < bd) { bd = v; best = b; } } if (best) { best.focus(); this.snd.play('ui'); }
  }
}
