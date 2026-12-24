import { AIDS, FIGHTERS, GREAT, HELP, MAPS, PROJ, HALF, SPAN } from '../data/fighters.ts';
import { CHASE, FAR, FEEL as Q, IMPACT, TIER, TWICE, hold, still } from '../data/feel.ts';
import { B, BTN, type Fighter, type Hit, type Move, type Proj, type Rules, type Side, type State, type World } from './types.ts';

/** Things that pass through somebody and strike again and again keep their pace, or they would strike less often. */
const fast = (s: { hit?: { every?: number } }) => (s.hit?.every ? 1.06 : Q.shot);
const G = Q.g, BUF = 9, JUMP_KEEP = .86;
export const CAPS = TIER.map((t) => t.cap), COMBO_TICKS = 540;
const sgn = (v: number): 1 | -1 => (v < 0 ? -1 : 1);
const cl = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const def = (f: Fighter) => FIGHTERS[f.id];
export const moveOf = (f: Fighter): Move | null => (f.st === 'move' ? def(f).moves[f.mv] : null);

export const AID_MAX = 100, AID_RATE = 100 / 780;
function fighter(i: 0 | 1, id: string, help: string, max = 1000, atk = 1, side: Side = {}): Fighter {
  return { i, id, help, max, atk, side, sip: 0, aq: 60, aid: null, up: false, x: i ? 190 : -190, y: 0, vx: 0, vy: 0, face: i ? -1 : 1, st: 'idle', t: 0, mv: '', an: 'idle', at: 0, hp: max, red: max, qi: 0, sta: 100, stCd: 0, tired: false, jumps: 2, adash: 1, airUse: 0,
    hs: 0, stun: 0, inv: 0, plat: false, dropT: 0, hits: [], con: 0, next: '', cN: 0, cD: 0, cSup: 0, cS: 0, cT: 0, cUse: [], cLast: '', safe: false, hard: false, float: 0, bnc: 0, gface: 0,
    tr: false, trCd: 0, taken: 0, buf: [0, 0, 0, 0, 0, 0], bdir: [0, 0, 0, 0, 0, 0], held: 0, px: 0, py: 0, mid: 0, techT: 0, ghost: 0, wins: 0, mk: 0, mkT: 0, did: [], deck: [] };
}

export function create(a: string, b: string, rules: Rules, help: [string, string] = [HELP[0], HELP[1]]): World {
  const w: World = { t: 0, ph: 'intro', pt: 0, time: rules.time * 60, round: 1, f: [fighter(0, a, help[0]), fighter(1, b, help[1])], pr: [], nid: 1, frz: 0, slow: 0, by: -1, imp: 0, impAt: -99, ev: [], rules, winner: -1, last: -1, map: rules.map ?? 'orchard', team: rules.team ? [{ ids: rules.team[0], at: 0 }, { ids: rules.team[1], at: 0 }] : null };
  startRound(w); return w;
}

function startRound(w: World) {
  const first = w.round === 1, T = w.team; w.f.forEach((f, i) => {
    const S = w.rules.side?.[i], id = T ? T[i].ids[T[i].at] : f.id, max = Math.round(1000 * (S?.hp ?? 1)), n = fighter(f.i, id, f.help, max, (S?.atk ?? 1) * FIGHTERS[id].pow, S); n.wins = f.wins; n.aq = first ? 60 : Math.max(60, f.aq); n.qi = first ? 100 : Math.max(100, Math.min(200, f.qi));
    // In a team fight the one who won stays on with what is left; the next in line inherits the energy.
    if (T && !first) { if (w.last === i) { n.hp = n.red = Math.min(max, f.hp + (w.rules.heal ?? 120)); n.qi = f.qi; } else n.qi = Math.max(100, Math.min(300, f.qi)); }
    if (first && S) { if (S.now) n.hp = n.red = Math.min(max, S.now); n.qi = S.qi ?? n.qi; n.aq = S.aq ?? n.aq; }
    if (S?.ever) { n.tr = true; n.qi = Math.max(n.qi, 100); } Object.assign(f, n); if (w.rules.train) f.qi = 300; set(f, (first || (T && w.last !== i)) && !w.rules.train ? 'intro' : 'idle');
  });
  w.pr = []; w.time = w.rules.time * 60; w.frz = 0; w.imp = 0; w.ph = 'intro'; w.pt = 0; w.ev.push({ k: 'round', v: w.round });
}

function set(f: Fighter, st: State, an: string = st, keep = false) { f.st = st; f.t = 0; f.an = an; if (!keep) f.at = 0; }
const plats = (w: World) => MAPS[w.map].plats;
const onPlat = (w: World, x: number, y: number) => plats(w).some((p) => p.y === y && x > p.x0 - 8 && x < p.x1 + 8);
const air = (f: Fighter) => f.y > 0 && !f.plat;
const foe = (w: World, f: Fighter) => w.f[1 - f.i];
const faceTo = (f: Fighter, o: Fighter) => { if (o.x !== f.x) f.face = sgn(o.x - f.x); };

function neutral(f: Fighter) {
  f.mv = ''; f.next = '';
  if (air(f)) set(f, 'air', f.vy > 0 ? 'jump' : 'fall'); else set(f, 'idle');
}

const kind = (f: Fighter, k: string) => f.tr && def(f).trans.kind === k, jumps = (f: Fighter) => (def(f).jumps ?? 2) + (kind(f, 'wing') ? 2 : 0);
const free = (f: Fighter) => f.tr && def(f).trans.kind === 'free';
function useSta(f: Fighter, v: number) { if (free(f) && (f.st !== 'guard' && f.st !== 'guardhit')) return; f.sta -= v * (f.side.sta ?? 1); f.stCd = 42; if (f.sta <= 0) { f.sta = 0; f.tired = true; } }

/** A throw needs a standing foe within arm's reach, on the same ground. */
const throwable = (f: Fighter, o: Fighter) => ['idle', 'run', 'guard', 'land', 'guardhit'].includes(o.st) && o.inv <= 0 && o.hp > 0 && !air(o) && Math.abs(o.y - f.y) < 4 && Math.abs(o.x - f.x) < 54;
const toward = (f: Fighter, o: Fighter) => (f.held & (o.x > f.x ? B.R : B.L)) !== 0;

/** How many instructions a card holds, how many elements a hand. */
export const DECK = { punch: 4, draw: 3 };
/** The element whose turn it is. They come round in a fixed order, the same for everybody. */
export const TURN = 42, element = (w: World, f: Fighter) => (kind(f, 'law') && f.deck.length ? f.deck[0] : Math.floor(w.t / TURN) % 3);
/** The form a move takes, depending on what its fighter has gathered. */
function form(w: World, f: Fighter, id: string): string {
  const m = def(f).moves[id]; if (m.cast && f.deck.length >= DECK.draw) { const [a, b, c] = f.deck; f.deck = []; w.ev.push({ k: 'cast', x: f.x, y: f.y, i: f.i, v: a === b && b === c ? a : 3 }); return m.cast[a === b && b === c ? a : 3]; }
  const e = m.deal || m.draws ? element(w, f) : 0, to = m.deal ? m.deal[e] : id; if (m.draws && f.deck.length < DECK.draw) { f.deck.push(e); w.ev.push({ k: 'card', x: f.x, y: f.y, i: f.i, v: e, s: 'el' }); } return to;
}
/** Instructions as one number, so that a shot can carry them. */
const pack = (d: number[]) => d.reduceRight((n, c) => n * 5 + c, 0), ORDER = ['', 'datC', 'datU', 'datG', 'datH'];

function begin(w: World, f: Fighter, id: string, turn: boolean) {
  const sw = def(f).moves[id].swap; if (sw && w.pr.some((p) => p.o === f.i && p.k === sw[0] && !p.dead)) id = sw[1]; if (f.tr && def(f).moves['T' + id]) id = 'T' + id;
  const base = id; id = form(w, f, id); const m = def(f).moves[id], o = foe(w, f);
  if (m.punch && f.deck.length < DECK.punch) { f.deck.push(m.punch); w.ev.push({ k: 'card', x: f.x, y: f.y, i: f.i, v: m.punch }); }
  if (turn) { const d = (f.held & B.R ? 1 : 0) - (f.held & B.L ? 1 : 0); if (d && !(sgn(o.x - f.x) === -d && Math.abs(o.x - f.x) < 130)) f.face = d as 1 | -1; else faceTo(f, o); }
  if (m.cost) { foe(w, f).cS = 0; f.qi = Math.max(0, f.qi - m.cost); if (f.tr && f.qi <= 0) endTrans(w, f); w.ev.push({ k: 'super', i: f.i, s: m.name, v: m.cost, r: m.frz ? m.frz[0] + still(m.frz[1] - m.frz[0])[0] : 30 }); }
  if (o.cN === 0) f.did = []; f.did.push(id); if (base !== id) f.did.push(base); if (id === 'awu') f.jumps--;
  f.mv = id; f.hits = (m.hits ?? []).map(() => -9999); f.con = 0; f.next = ''; f.mid++; if (air(f)) f.airUse++;
  set(f, 'move', id); f.vx *= m.air ? .7 : .25; if (m.air && m.cat !== 3) { f.vy = Math.max(f.vy, 1.2); if (!air(f)) { f.y += .01; f.plat = false; } }
  if (m.grab) { faceTo(f, o); set(o, 'held', 'hurt'); o.mv = ''; o.vx = o.vy = 0; o.face = -f.face as 1 | -1; w.ev.push({ k: 'grab', x: (f.x + o.x) / 2, y: f.y + 50, i: f.i }); }
}

function endTrans(w: World, f: Fighter) { if (w.rules.side?.[f.i].ever) return; f.tr = false; w.ev.push({ k: 'untrans', i: f.i, x: f.x, y: f.y }); }

/** Consumes a buffered press. Returns the vertical modifier held at the press, or null. */
function take(f: Fighter, k: number): number | null { if (f.buf[k] <= 0) return null; f.buf[k] = 0; return f.bdir[k]; }

/** The move a buffered press asks for. cat is that of the move it would break off (-1 for none): a stronger kind may always follow, one of the same kind only once in a series. */
function wanted(w: World, f: Fighter, cat: number, chain?: string): string | null {
  const a = air(f), M = def(f).moves, o = foe(w, f), ok = (id: string) => { const m = M[id]; return m && (!m.cost || f.qi >= m.cost) && (id !== 'awu' || f.jumps > 0) && (m.cat > cat || (m.cat === cat && cat > 0 && cat < 3 && !f.did.includes(id) && !f.did.includes('T' + id))); };
  for (const k of [4, 3, 0]) {
    if (f.buf[k] <= 0) continue; const d = f.bdir[k], grip = !a && cat < 0 && !chain && d === 0 && toward(f, o) && throwable(f, o); let id = '';
    if (k === 4) id = a ? 'ai' : d === 1 ? 'wi' : d === -1 ? 'si' : 'i';
    else if (k === 3) id = a ? (d === 1 && M.awu ? 'awu' : d === -1 && M.asu ? 'asu' : 'au') : d === 1 ? 'wu' : d === -1 ? 'su' : grip && M.gu ? 'gu' : 'u';
    else id = a ? (d === -1 && M.asj ? 'asj' : chain ?? 'aj') : d === 1 ? 'wj' : d === -1 ? 'sj' : chain ?? (grip && M.gj ? 'gj' : 'j1');
    if (a && f.airUse >= (def(f).airMax ?? 6)) continue;
    if (k === 0 && chain && id === chain) { f.buf[k] = 0; return id; }
    if (id === 'si' && f.qi < 300 && f.qi >= 100) id = 'i';
    if (ok(id)) { f.buf[k] = 0; return id; }
  }
  return null;
}

function tryDash(w: World, f: Fighter): boolean {
  const inAir = air(f); if (f.buf[2] <= 0 || f.tired || (inAir && f.adash <= 0)) return false;
  f.buf[2] = 0; const d = (f.held & B.R ? 1 : 0) - (f.held & B.L ? 1 : 0); if (d) f.face = d as 1 | -1;
  useSta(f, inAir ? 24 : 20); if (inAir) f.adash--; set(f, 'dash'); f.vx = f.face * Q.dash[0]; f.vy = 0; w.ev.push({ k: 'dash', x: f.x, y: f.y, i: f.i, f: f.face }); return true;
}

function tryPhase(w: World, f: Fighter): boolean {
  if (f.buf[2] <= 0 || f.qi < 50 || f.tired) return false;
  f.up = f.bdir[2] === 1; f.buf[2] = 0; f.qi -= 50; useSta(f, 28); const o = foe(w, f); set(f, 'phase', 'dash'); f.px = f.x; f.py = f.y;
  w.ev.push({ k: 'phase', x: f.x, y: f.y, i: f.i }); f.face = sgn(o.x - f.x); f.inv = 18; return true;
}

function tryJump(w: World, f: Fighter): boolean {
  if (f.buf[1] <= 0) return false; const a = air(f), d = f.bdir[1];
  if (!a && d === -1 && f.plat) { f.buf[1] = 0; f.plat = false; f.dropT = 14; f.y -= 1; f.vy = -2; set(f, 'air', 'fall'); return true; }
  if (f.jumps <= 0) return false;
  f.buf[1] = 0; f.jumps--; f.vy = def(f).jump * Q.jump * (a ? .82 : 1); const h = (f.held & B.R ? 1 : 0) - (f.held & B.L ? 1 : 0); f.vx = h * def(f).speed * Q.run; f.plat = false; if (f.y <= 0) f.y = .01;
  set(f, 'air', 'jump'); if (h) f.face = h as 1 | -1; w.ev.push({ k: a ? 'jump2' : 'jump', x: f.x, y: f.y }); return true;
}

function tryTrans(w: World, f: Fighter): boolean {
  if (f.tr || air(f) || f.qi < 100 || f.buf[0] <= 0 || f.buf[1] <= 0 || Math.abs(f.buf[0] - f.buf[1]) > 4) return false;
  f.buf[0] = f.buf[1] = 0; f.tr = true; f.vx = 0; f.inv = 34; set(f, 'trans'); w.frz = 34; w.slow = 0; w.by = f.i; w.ev.push({ k: 'trans', i: f.i, x: f.x, y: f.y, s: def(f).trans.name }); return true;
}

function tryBurst(w: World, f: Fighter): boolean {
  if (f.buf[5] <= 0) return false; f.buf[5] = 0;
  if (f.qi < 100 || f.cD > 230 || f.cSup || f.hp <= 0) { w.ev.push({ k: 'deny', i: f.i }); return false; }
  f.qi -= 100; const o = foe(w, f); clearCombo(f);
  if (def(f).camp === 'gewu') { set(f, 'burst'); f.vx = 0; f.vy = 0; f.inv = 32; f.hs = 0; w.ev.push({ k: 'burst', x: f.x, y: f.y + 45, i: f.i }); }
  else { w.ev.push({ k: 'vanish', x: f.x, y: f.y, i: f.i }); f.x = cl(o.x - o.face * 50, -HALF, HALF); f.y = o.y; f.vx = f.vy = 0; f.hs = 0; f.inv = 22; faceTo(f, o); f.plat = o.plat; neutral(f); w.ev.push({ k: 'vanish', x: f.x, y: f.y, i: f.i, v: 1 }); }
  return true;
}

/** O in the open calls the assistant; while being hit the same key breaks free instead. */
function tryAid(w: World, f: Fighter): boolean {
  if (f.buf[5] <= 0) return false; f.buf[5] = 0; if (f.aid || f.aq < AID_MAX) { w.ev.push({ k: 'deny', i: f.i, v: 1 }); return false; }
  const d = AIDS[f.help]; f.aq = 0; const x = cl(f.x + d.dx * f.face, -HALF + 14, HALF - 14); f.aid = { t: 0, x, y: f.plat && onPlat(w, x, f.y) ? f.y : 0, face: f.face }; w.ev.push({ k: 'aid', i: f.i, x, y: f.aid.y, s: d.act, f: f.face }); return true;
}
function helpers(w: World) {
  for (const f of w.f) {
    if (!f.aid) { if (w.ph === 'fight') f.aq = Math.min(AID_MAX, f.aq + (w.rules.inf ? 4 : AID_RATE * (f.side.aid ?? 1))); continue; }
    const a = f.aid, d = AIDS[f.help]; a.t++; if (w.ph === 'fight') for (const s of d.spawn) if (s[0] === a.t) spawnAt(w, f, s[1], a.x + s[2] * a.face, a.y + s[3], a.face, s[2]);
    for (const e of d.fx ?? []) if (e[0] === a.t) w.ev.push({ k: 'fx', s: e[1], x: a.x + e[2] * a.face, y: a.y + e[3], f: a.face, i: f.i, v: e[4] ?? 0 }); for (const e of d.se ?? []) if (e[0] === a.t) w.ev.push({ k: 'se', s: e[1], x: a.x });
    if (a.t >= d.n) { w.ev.push({ k: 'aidEnd', x: a.x, y: a.y, i: f.i }); f.aid = null; }
  }
}
function spawnAt(w: World, f: Fighter, k: string, x: number, y: number, face: 1 | -1, a: number) { const s = PROJ[k]; w.pr.push({ id: w.nid++, k, o: f.i, x, y, vx: (s.vx ?? 0) * fast(s) * face, vy: (s.vy ?? 0) * (s.g ? 1 : fast(s)), face, t: 0, n: 0, last: -9999, a, tx: 0, ty: 0, dead: 0, dmg: s.hit?.dmg ?? 0 }); }

function clearCombo(f: Fighter) { f.cN = f.cD = f.cT = 0; f.cSup = 0; f.cS = 0; f.cUse = []; f.cLast = ''; f.safe = false; f.hard = false; f.bnc = 0; f.float = 0; }

/** One fighter tick: input buffering is done before this. */
function act(w: World, f: Fighter) {
  const o = foe(w, f), D = def(f); f.t++; f.at++; if (f.inv > 0) f.inv--; if (f.dropT > 0) f.dropT--; if (f.trCd > 0) f.trCd--; if (f.techT > 0) f.techT--; if (f.ghost > 0) f.ghost--;
  const dir = (f.held & B.R ? 1 : 0) - (f.held & B.L ? 1 : 0), frozen = w.ph !== 'fight';
  if (f.stCd > 0) f.stCd--; else if (f.sta < 100) { f.sta = Math.min(100, f.sta + (f.tired ? .5 : f.st === 'guard' ? .22 : .75)); if (f.tired && f.sta >= 40) f.tired = false; }
  if (f.tr && f.st !== 'trans' && !w.rules.inf && !w.rules.side?.[f.i].ever) { f.qi -= .32 * (f.side.long ?? 1); if (f.qi <= 0) { f.qi = 0; endTrans(w, f); } }
  if (f.mkT > 0 && !kind(o, 'mark') && --f.mkT <= 0) f.mk = 0;
  if (kind(f, 'tick') && f.trCd <= 0 && w.ph === 'fight' && !['trans', 'hurt', 'fly', 'bounce', 'lie', 'stun'].includes(f.st)) { const T = D.trans; f.trCd = T.cd; spawn(w, f, T.shot!, T.dx ?? 0, T.dy ?? 0); }
  if (kind(f, 'twin') && f.trCd <= 0 && w.ph === 'fight' && !air(f) && ['idle', 'run', 'land', 'guard', 'move'].includes(f.st) && !w.pr.some((p) => p.o === f.i && !p.dead && PROJ[p.k].image)) { f.trCd = D.trans.cd; spawn(w, f, D.trans.shot!, (o.x - f.x) * f.face + 96, 0); }
  if (w.rules.inf) { f.sta = 100; f.tired = false; f.qi = 300; }
  switch (f.st) {
    case 'idle': case 'run': case 'land': case 'guard': {
      f.jumps = jumps(f); f.adash = free(f) ? 2 : 1; f.airUse = 0; if (f.st !== 'guard' || f.t > 14) faceIdle(f, o, dir);
      if (frozen) { f.vx *= .7; if (f.st !== 'idle') set(f, 'idle'); break; }
      if (tryTrans(w, f)) break;
      if (f.buf[2] > 0 && f.bdir[2] !== 0 && tryPhase(w, f)) break;
      const id = wanted(w, f, -1); if (id) { begin(w, f, id, true); break; }
      if (tryDash(w, f) || tryJump(w, f)) break;
      tryAid(w, f);
      if (f.held & B.D) { f.vx *= .6; if (f.st !== 'guard') { set(f, 'guard'); f.gface = f.face; } break; }
      if (f.st === 'guard') set(f, 'idle');
      if (dir) { f.face = dir as 1 | -1; if (f.st !== 'run') set(f, 'run'); f.vx += (dir * D.speed * Q.run - f.vx) * .42; }
      else { f.vx *= .62; if (f.st === 'run' || (f.st === 'land' && f.t >= 9)) set(f, 'idle'); }
      break;
    }
    case 'air': {
      if (f.an === 'jump' && f.vy < .6) { f.an = 'fall'; f.at = 0; }
      if (D.glide) { const g = f.vy <= -D.glide * 1.5 && !!(f.held & B.K) && !frozen; if (g !== (f.an === 'glide') && (g || f.an === 'glide')) { f.an = g ? 'glide' : 'fall'; f.at = 0; } }
      if (!frozen) { const id = wanted(w, f, -1); if (id) { begin(w, f, id, true); break; } if ((f.buf[2] > 0 && f.bdir[2] !== 0 && tryPhase(w, f)) || tryDash(w, f) || tryJump(w, f)) break; f.vx += cl(dir * D.speed * Q.run - f.vx, -Q.air, Q.air); tryAid(w, f); }
      break;
    }
    case 'dash': {
      f.vx = f.face * (f.t < Q.dash[1] ? Q.dash[0] : Q.dash[2]); if (f.y > 0 && !f.plat) f.vy = 0; if (f.t === 3) f.inv = 8;
      if (f.t >= 5 && !frozen) { const id = wanted(w, f, -1); if (id) { begin(w, f, id, true); break; } if (f.t >= 8 && tryJump(w, f)) break; }
      if (f.t >= Q.dash[3]) { f.vx *= .6; faceTo(f, o); neutral(f); } break;
    }
    case 'phase': {
      const k = Math.min(1, f.t / 11), sd = sgn(o.x - f.px), tx = cl(f.up ? f.px + cl(o.x - sd * 34 - f.px, -480, 480) : f.px + cl(o.x + sd * 46 - f.px, -600, 600), -HALF, HALF), ty = f.up ? o.y + 78 : o.y; f.x = f.px + (tx - f.px) * k; f.y = f.py + (ty - f.py) * k; f.vx = f.vy = 0; f.ghost = 6;
      if (f.t >= 12) { f.y = Math.max(0, f.y); f.plat = !f.up && o.plat && f.y === o.y && onPlat(w, f.x, f.y); faceTo(f, o); f.airUse = 0; f.adash = 1; f.jumps = Math.max(1, f.jumps); neutral(f); w.ev.push({ k: 'phaseEnd', x: f.x, y: f.y, i: f.i }); } break;
    }
    case 'move': stepMove(w, f); break;
    case 'guardhit': f.vx *= .82; f.stun--; if (tryPhase(w, f) || tryBurst(w, f)) break; if (f.stun <= 0) set(f, 'guard', 'guard', false); break;
    case 'hurt': f.vx *= .86; f.stun--; f.cT++; if (tryBurst(w, f)) break; if (f.stun <= 0) { clearCombo(f); f.inv = 3; neutral(f); } break;
    case 'stun': f.vx *= .84; f.stun--; if (f.stun <= 0) { f.sta = 60; f.tired = false; f.inv = 8; neutral(f); } break;
    case 'fly': {
      f.cT++; if (f.float > 0) f.float--; if (f.an === 'fly' && f.vy < -2.4) { f.an = 'drop'; f.at = 0; } if (f.buf[1] > 0 || f.buf[2] > 0) f.techT = 12; if (tryBurst(w, f)) break; break;
    }
    case 'bounce': if (f.t >= 16 && !air(f)) { set(f, 'lie'); f.inv = 99; } break;
    case 'lie': f.vx *= .7; f.inv = 40; if (f.hp > 0 && f.t >= (f.hard ? 24 : 14)) { clearCombo(f); set(f, 'getup'); } break;
    case 'getup': f.vx = 0; f.inv = 14; if (f.t >= 23) { f.inv = 8; faceTo(f, o); neutral(f); } break;
    case 'tech': f.vx *= .95; if (f.t >= 21) { f.inv = 4; faceTo(f, o); neutral(f); } break;
    case 'held': {
      // Pressing J or U at once breaks the hold.
      if (f.t < 10 && (f.buf[0] > 0 || f.buf[3] > 0) && !f.tired) { f.buf[0] = f.buf[3] = 0; f.y = o.y; f.plat = o.plat; neutral(f); neutral(o); f.vx = -f.face * 7; o.vx = -o.face * 7; f.inv = o.inv = 10; useSta(f, 18); w.ev.push({ k: 'tech', x: (f.x + o.x) / 2, y: f.y, i: f.i, v: 1 }); break; }
      if (o.st !== 'move' || !moveOf(o)?.grab) neutral(f); break;
    }
    case 'burst': f.vx = 0; f.vy = 0; if (f.t >= 8 && f.t < 12) for (const q of [o]) if (Math.abs(q.x - f.x) < 96 && Math.abs(q.y - f.y) < 110 && q.inv <= 0 && q.st !== 'fly') hurt(w, q, f, { t: [0, 0], box: [0, 0, 0, 0], dmg: 24, stun: 30, kb: [8, 5], hs: 9, lv: 'H', fly: true, gd: 0 }, sgn(q.x - f.x), 'burst', q.x, q.y + 45, false); if (f.t >= 26) neutral(f); break;
    case 'trans': f.vx = 0; if (f.t >= 44) { f.inv = 4; neutral(f); } break;
    case 'intro': case 'win': case 'ko': f.vx *= .8; break;
  }
}

function faceIdle(f: Fighter, o: Fighter, dir: number) { if (!dir) faceTo(f, o); }

function stepMove(w: World, f: Fighter) {
  const m = def(f).moves[f.mv], o = foe(w, f), t = f.t; let moved = false;
  if (t <= 4 && m.cat === 0 && !m.air && f.buf[1] > 0 && f.qi >= 100 && !f.tr) { f.buf[0] = f.buf[1]; if (tryTrans(w, f)) return; }
  // A swipe on a touch button shows its direction a moment after the press, so the opening ticks of the plain blow can still turn into the other one.
  if ((f.mv === 'aj' || f.mv === 'aj2' || f.mv === 'aj3') && t <= 8 && !f.con && f.buf[0] > 0 && f.bdir[0] < 0 && def(f).moves.asj) { f.buf[0] = 0; return begin(w, f, 'asj', false); }
  if (f.mv === 'gj' && t <= 7 && !f.con && f.buf[0] > 0 && f.bdir[0] !== 0) { const id = f.bdir[0] > 0 ? 'wj' : 'sj'; f.buf[0] = 0; if (o.st === 'held') neutral(o); return begin(w, f, id, false); }
  if (f.mv === 'j1' && t <= 8 && !f.con && f.buf[0] > 0 && f.bdir[0] !== 0) { const id = f.bdir[0] > 0 ? 'wj' : 'sj'; f.buf[0] = 0; return begin(w, f, id, false); }
  for (const [a, b, vx, vy] of m.mot ?? []) if (t >= a && t < b) { f.vx = f.face * vx * (f.con && m.hits?.some((h) => h.t[1] >= t) ? 1.05 : Q.step); if (vy !== undefined && (vy > 0 || air(f))) { f.vy = vy * (vy > 1 ? Q.rise : vy < 0 ? Q.dive : 1); f.plat = false; if (f.y <= 0 && vy > 0) f.y = .01; } moved = true; }
  if (!moved && !air(f)) f.vx *= .78;
  if (m.inv && t >= m.inv[0] && t < m.inv[1]) f.inv = Math.max(f.inv, 1);
  if (m.frz && t === m.frz[0]) { [w.frz, w.slow] = still(m.frz[1] - m.frz[0]); w.by = f.i; if (!m.air) faceTo(f, o); }
  if (m.warp && t === m.warp[0]) { const [, d, up, far] = m.warp, sd = sgn(o.x - f.x); w.ev.push({ k: 'warp', x: f.x, y: f.y, i: f.i }); f.x = cl(f.x + cl(o.x - sd * d - f.x, -far, far), -HALF + 12, HALF - 12); if (up || air(o) || o.y !== f.y) { f.y = Math.max(m.air ? .01 : 0, o.y + up); f.plat = !up && !m.air && o.plat; f.vy = 0; } faceTo(f, o); w.ev.push({ k: 'warp', x: f.x, y: f.y, i: f.i, v: 1 }); }
  if (m.grab && o.st === 'held') carry(w, f, o, m, t);
  for (const s of m.spawn ?? []) if (s[0] === t) spawn(w, f, s[1], s[2], s[3]);
  for (const e of m.big ?? []) if (e[0] === t) w.ev.push({ k: 'big', s: e[1], x: f.x + e[2] * f.face, y: f.y + e[3], f: f.face, i: f.i, v: e[4] ?? 100 });
  for (const b of [m.boom, m.boom2]) if (b && t === b[0]) for (const p of [...w.pr]) if (p.o === f.i && p.k === b[1] && !p.dead) {
    const S = PROJ[b[1]], T = PROJ[b[2]], up = kind(f, 'sky'), full = S.kite ? Math.min(1, (p.t + (up ? 30 : 0)) / S.kite[2]) : 0; if (S.kite && up) p.t = 20; else p.dead = 1;
    spawnAt(w, f, b[2], p.x, T.ground ? 0 : p.y, f.face, full); w.pr[w.pr.length - 1].dmg = Math.round((T.hit?.dmg ?? 0) * (1 + .75 * full)); w.ev.push({ k: 'boom', x: p.x, y: p.y, s: b[2] });
  }
  if (m.trade && t === m.trade[0]) { const p = w.pr.find((q) => q.o === f.i && q.k === m.trade![1] && !q.dead); if (p) { const [x, y, pl] = [f.x, f.y, f.plat]; w.ev.push({ k: 'warp', x, y, i: f.i }); f.x = cl(p.x, -HALF + 12, HALF - 12); f.y = p.y; f.plat = p.y > 0 && onPlat(w, f.x, p.y); p.x = x; p.y = pl ? y : 0; f.vx = f.vy = 0; faceTo(f, o); w.ev.push({ k: 'warp', x: f.x, y: f.y, i: f.i, v: 1 }); } }
  for (const e of m.fx ?? []) if (e[0] === t) w.ev.push({ k: 'fx', s: e[1], x: f.x + e[2] * f.face, y: f.y + e[3], f: f.face, i: f.i, v: e[4] ?? 0 });
  for (const e of m.se ?? []) if (e[0] === t) w.ev.push({ k: 'se', s: e[1], x: f.x });
  if (w.ph === 'fight' && w.frz <= 0) {
    if (m.cat < 3) tryAid(w, f);
    // The follow-up answers to the bare button, and to the same combination pressed a second time.
    const on = (b: string, k: number) => f.buf[k] > 0 && (f.bdir[k] === 0 || m.key.endsWith((f.bdir[k] > 0 ? 'W+' : 'S+') + b));
    for (const [b, id, from, hit] of m.then ?? []) { const k = b === 'J' ? 0 : b === 'U' ? 3 : 4, n = def(f).moves[id]; if (t >= from && on(b, k) && (!hit || f.con === 1) && (!n.cost || f.qi >= n.cost)) { f.buf[k] = 0; return begin(w, f, id, !n.warp && !hit); } }
    const c = m.cancel ?? 999;
    if (m.chain && t >= c && f.buf[0] > 0 && air(f) === !!m.air && f.bdir[0] === 0) { const id = wanted(w, f, -1, m.chain); if (id) return begin(w, f, id, true); }
    const due = m.then?.some(([b, , from, hit]) => { const k = b === 'J' ? 0 : b === 'U' ? 3 : 4; return t < from && on(b, k) && (!hit || f.con === 1); });   // a written follow-up comes before the plain technique on the same button
    // Once a shot has left the hand its owner may run in behind it.
    if (!f.con && m.cat === 2 && !m.air && m.spawn && t >= m.spawn[m.spawn.length - 1][0] + CHASE && f.sta > 40 && tryDash(w, f)) return;
    if (f.con && t >= c) {
      const id = due ? '' : wanted(w, f, m.cat); if (id && id !== f.mv) return begin(w, f, id, true);
      if (f.buf[2] > 0 && f.bdir[2] !== 0 && tryPhase(w, f)) return; if (m.cat < 3 && tryDash(w, f)) return;
      if ((m.jc || m.air) && tryJump(w, f)) return;
    }
  }
  if (m.air && !air(f) && t > 4) { if (m.landLag) { f.vx = 0; if (m.crash) spawn(w, f, m.crash, 14, 0); w.ev.push({ k: 'slam', x: f.x + f.face * 14, y: f.y, i: f.i }); f.stun = m.landLag; set(f, 'land'); f.t = 9 - Math.min(9, m.landLag); f.hs = m.landLag - 9; } else { set(f, 'land'); w.ev.push({ k: 'land', x: f.x, y: f.y }); } f.mv = ''; return; }
  if (t >= m.n) { f.vx *= .5; faceTo(f, o); neutral(f); }
}

/** The victim of a throw goes where the thrower puts it, and is struck at the ticks the move names. */
function carry(w: World, f: Fighter, o: Fighter, m: Move, t: number) {
  const G = m.grab!, H = m.hits ?? []; let i = 0; while (i < G.length - 2 && G[i + 1][0] <= t) i++; const [t0, x0, y0] = G[i], [t1, x1, y1] = G[i + 1], u = cl((t - t0) / Math.max(1, t1 - t0), 0, 1), k = u * u * (3 - 2 * u);
  o.x = cl(f.x + (x0 + (x1 - x0) * k) * f.face, -HALF + 12, HALF - 12); o.y = Math.max(0, f.y + y0 + (y1 - y0) * k); o.vx = o.vy = 0; o.plat = false; f.inv = Math.max(f.inv, 2); const an = o.y - f.y > 16 ? 'fly' : 'hurt'; if (o.an !== an) { o.an = an; o.at = 0; }
  for (const h of H) if (h.t[0] === t) { const last = h === H[H.length - 1]; hurt(w, o, f, h, f.face, f.mv, o.x, o.y + 46, false); f.con = 1; f.hs = Math.max(f.hs, w.imp > 0 ? IMPACT.rest : hold(h)); if (!last) { set(o, 'held', an); o.at = 4; } }
}

function spawn(w: World, f: Fighter, k: string, dx: number, dy: number) {
  const s = PROJ[k], o = foe(w, f); if (s.one) for (const q of w.pr) if (q.o === f.i && q.k === k && !q.dead) q.dead = 1;
  if (s.many) { const own = w.pr.filter((q) => q.o === f.i && q.k === k && !q.dead); if (own.length >= s.many) { own[0].dead = 1; w.ev.push({ k: 'pop', s: k, x: own[0].x, y: own[0].y }); } }
  let x = f.x + dx * f.face, y = f.y + dy;
  if (k === 'orbit') { const d = cl((o.x - f.x) * f.face, 30, 300); x = f.x + d * f.face; y = Math.max(50, Math.abs(o.x - x) < 90 ? o.y + 44 : 50); }
  if (k === 'pillar') { y = 0; if (Math.abs(x) > HALF + 20) return; } if (s.still || k === 'well') { x = cl(x, -HALF + 20, HALF - 20); if (dy === 0) y = f.plat && onPlat(w, x, f.y) ? f.y : 0; }
  if (s.onFoe) { x = f.x + cl((o.x - f.x) * f.face, 30, s.onFoe) * f.face; y = Math.abs(o.x - x) < 60 ? o.y + dy : dy; if (s.spread) x += dx * f.face; }
  let dmg = s.hit?.dmg ?? 0, a = dx; if (s.engine) { a = pack(f.deck.length ? f.deck : [1]); if (!kind(f, 'loop')) f.deck = []; } if (k === 'orbit') { dmg += Math.min(80, Math.round(f.taken * .2)); f.taken = 0; }
  const T = s.lob; w.pr.push({ id: w.nid++, k, o: f.i, x, y, vx: T ? cl((o.x - x) / T, f.face > 0 ? .8 : -13, f.face > 0 ? 13 : -.8) : (s.vx ?? 0) * fast(s) * f.face, vy: T ? cl((o.y + 24 - y) / T + (s.g ?? 0) * T / 2, 4, 13) : (s.vy ?? 0) * (s.g ? 1 : fast(s)), face: f.face, t: 0, n: 0, last: -9999, a, tx: s.swing ? x : 0, ty: 0, dead: 0, dmg });
}

function box(f: Fighter): [number, number, number, number] {
  let hh = 84, hw = 13; const m = moveOf(f); if (m?.hurt) hh = m.hurt[0]; if (f.st === 'fly' || f.st === 'bounce') { hw = 26; hh = 50; return [f.x - hw, f.y + 12, hw * 2, hh]; } if (f.st === 'dash') hh = 62;
  return [f.x + f.face * 5 - hw, f.y, hw * 2, hh];
}
const lap = (a: number[], b: number[]) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
export const hurtBox = box;
export const hitBox = (f: Fighter, h: Hit): [number, number, number, number] => [f.face > 0 ? f.x + h.box[0] : f.x - h.box[0] - h.box[2], f.y + h.box[1], h.box[2], h.box[3]];
export const projBox = (p: Proj): [number, number, number, number] => { const s = PROJ[p.k].box; return [p.face > 0 ? p.x + s[0] : p.x - s[0] - s[2], p.y + s[1], s[2], s[3]]; };

function strikes(w: World) {
  const q: (() => void)[] = [];
  for (const f of w.f) {
    const m = moveOf(f), o = foe(w, f); if (!m?.hits || f.hs > 0 || (w.frz > 0)) continue;
    if (!m.grab && !kind(o, 'twin')) for (const p of w.pr) if (p.o === o.i && !p.dead && PROJ[p.k].frail && p.t > 8 && m.hits.some((h) => f.t >= h.t[0] && f.t <= h.t[1] && lap(hitBox(f, h), projBox(p)))) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y + (PROJ[p.k].kite ? 0 : 40) }); }
    if (!m.grab) m.hits.forEach((h, i) => {
      if (f.t < h.t[0] || f.t > h.t[1] || o.inv > 0 || o.hp <= 0 || f.t - f.hits[i] < (h.every ?? 999)) return;
      const a = hitBox(f, h), b = box(o); if (!lap(a, b)) return; f.hits[i] = f.t;
      const x = cl((Math.max(a[0], b[0]) + Math.min(a[0] + a[2], b[0] + b[2])) / 2, o.x - 16, o.x + 16), y = cl((Math.max(a[1], b[1]) + Math.min(a[1] + a[3], b[1] + b[3])) / 2, o.y + 26, o.y + 70);
      q.push(() => { const r = hurt(w, o, f, h, f.face, f.mv, x, y, false); f.con = r; if (r === 1) { f.hs = Math.max(f.hs, w.imp > 0 ? IMPACT.rest : hold(h)); const T = def(f).trans; if (f.tr && T.shot && m.cat < 2 && f.trCd <= 0) { f.trCd = T.cd; spawn(w, f, T.shot, T.dx ?? 0, T.dy ?? 0); } } else f.hs = Math.max(f.hs, Math.min(7, hold(h))); });
    });
  }
  q.forEach((g) => g());
}

/** Applies one hit. Returns 1 for a clean hit, 2 for a guarded one, 3 for armour. */
function hurt(w: World, o: Fighter, a: Fighter, h: Hit, dir: number, src: string, x: number, y: number, proj: boolean): number {
  const might = a.atk * (a.side.rage && a.hp < a.max * .3 ? 1 + a.side.rage : 1) * (o.side.def ?? 1), m = moveOf(o), m0 = proj ? null : moveOf(a), sup = (def(a).moves[src]?.cat === 3) || !!PROJ[src]?.sup, from = proj ? -dir : sgn(a.x - o.x);
  if ((o.st === 'guard' || o.st === 'guardhit') && o.face === from) {
    const lose = h.brk ? 62 : h.gd ?? h.dmg * .30; useSta(o, lose); o.hp = Math.max(1, o.hp - (sup ? Math.round(h.dmg * .12 * might) : 0)); o.red = Math.min(o.red, o.hp + 0); a.qi = gain(w, a, h.dmg * .09);
    if (o.sta <= 0 || h.brk) { o.stun = 50; set(o, 'stun'); o.vx = dir * 3; o.hs = IMPACT.rest; w.imp = Math.max(w.imp, 26); w.impAt = w.t + w.imp; w.ev.push({ k: 'break', x, y, i: o.i }); clearCombo(o); return 2; }
    o.stun = cl(Math.round(h.stun * .55), 8, 16); o.vx = dir * cl(Math.abs(h.kb[0]) * 1.3 + 1.6, 2.6, 8); o.hs = Math.min(7, hold(h)); set(o, 'guardhit'); wall(w, o, a, proj, dir); w.ev.push({ k: 'guard', x: o.x + from * 18, y, f: from, i: o.i }); return 2;
  }
  if (m?.ctr && !sup && o.t >= m.ctr[0] && o.t <= m.ctr[1]) { const id = m.ctr[2]; o.inv = 20; o.hs = 0; a.hs = Math.max(a.hs, 16); w.ev.push({ k: 'counter', x, y, i: o.i }); o.face = sgn(a.x - o.x); begin(w, o, id, false); return 3; }
  const arm = m && !sup && ((m.arm && o.t >= m.arm[0] && o.t <= m.arm[1]) || (o.tr && def(o).trans.kind === 'armor' && o.trCd <= 0));
  if (arm) { if (!(m!.arm && o.t >= m!.arm[0] && o.t <= m!.arm[1])) o.trCd = def(o).trans.cd; const d = Math.round(h.dmg * .5 * might); o.hp = Math.max(1, o.hp - d); o.taken += d; o.hs = 4; w.ev.push({ k: 'armor', x, y, i: o.i, v: d }); return 3; }
  const fresh = !(o.st === 'hurt' || o.st === 'fly' || o.st === 'bounce' || o.st === 'stun'), counter = !!m && fresh; if (fresh) clearCombo(o);
  const tier = sup ? (src === 'si' || GREAT.has(src) ? 2 : 1) : 0, T = TIER[tier]; if (sup && !o.cS) o.cS = Math.max(T.floor, 1 - T.drop * o.cN) * (o.cSup ? TWICE : 1); if (tier > o.cSup) o.cSup = tier; o.cN++; const rep = o.cUse.filter((s) => s === src).length, stale = src !== o.cLast ? rep : 0; if (src !== o.cLast) { o.cUse.push(src); o.cLast = src; }
  const A = def(a), tip = !!h.tip && (kind(a, 'lever') || Math.abs(o.x - a.x) >= h.tip); if (tip) w.ev.push({ k: 'tip', x, y, i: o.i });
  const plus = (A.marks ? 1 + A.marks[2] * o.mk : 1) * (tip ? 1.35 : 1) * (m0?.air && kind(a, 'wing') ? 1.15 : 1), burn = h.burn ? h.burn * o.mk : 0;
  const scale = (sup ? o.cS : Math.max(T.floor, 1 - T.drop * (o.cN - 1)) * (stale ? .5 : 1)) * (counter ? 1.12 : 1), cap = CAPS[o.cSup];
  const d = Math.max(1, Math.min(Math.round((h.dmg * plus + burn) * scale * might), Math.max(1, cap - o.cD))); o.cD += d; o.hp = Math.max(0, o.hp - d); o.taken += d;
  if (h.burn && o.mk) { o.mk = 0; w.ev.push({ k: 'mark', i: o.i, v: 0 }); }
  else if (A.marks && (h.mark || (kind(a, 'mark') && m0 && m0.cat < 2))) { o.mk = Math.min(A.marks[0], o.mk + (h.mark ?? 1)); o.mkT = A.marks[1]; w.ev.push({ k: 'mark', x, y, i: o.i, v: o.mk }); }
  if (def(o).marks && a.mk > 0 && fresh && !kind(o, 'mark')) { a.mk--; w.ev.push({ k: 'mark', i: a.i, v: a.mk }); }
  if (a.side.leech && a.hp > 0) { a.sip += d * a.side.leech; const q = Math.floor(a.sip); a.sip -= q; a.hp = Math.min(a.max, a.hp + q); a.red = Math.max(a.red, a.hp); }
  a.qi = gain(w, a, sup ? 0 : d * .4); o.qi = gain(w, o, d * (sup ? .1 : .19));
  const kd = o.cD >= cap || o.cN >= 34 || o.cT >= COMBO_TICKS, dec = Math.max(.5, 1 - .022 * o.cN) * (stale ? .7 : 1), up = air(o) || h.fly || o.hp <= 0 || kd;
  // Blows that lead into the next one of the same technique keep the victim within its reach; only the last throws far.
  const q0 = PROJ[src], more = proj ? !!q0 && h.lv !== 'B' && (!!q0.sup || !!h.every) : !!m0 && src !== 'burst' && ((!!h.every && h.t[1] >= a.t + h.every) || !!m0.hits?.some((q) => q !== h && q.t[0] > a.t) || (m0.cat === 3 && !!(m0.spawn?.length || m0.crash))), push = more ? 1 : Q.push, lift = more ? (!proj && a.vy > 2 ? Q.rise : 1.04) : Q.lift;
  o.hs = hold(h) + (tip ? 4 : 0); const n = !more && !(m0?.grab && m0.hits![m0.hits!.length - 1] !== h) ? (h.lv === 'B' ? (sup ? IMPACT.sup : IMPACT.B) : h.lv === 'H' || tip ? IMPACT.H : m0 && m0.cat > 0 && !proj ? IMPACT.S : 0) : 0;
  if (n) { const v = Math.round((n + (counter ? 3 : 0)) * (w.t - w.impAt < IMPACT.gap ? IMPACT.again : 1) * (proj ? .75 : 1)); w.imp = Math.max(w.imp, v); w.impAt = w.t + w.imp; o.hs = proj ? Math.max(IMPACT.rest, Math.round(hold(h) * .4)) : IMPACT.rest; w.ev.push({ k: 'imp', x, y, i: o.i, f: dir, v, s: h.lv, d: sup ? 1 : 0 }); }
  o.mv = ''; o.face = -dir as 1 | -1; if (!up && dir === 0) faceTo(o, a);
  if (up) {
    let vy = h.kb[1] > 0 ? h.kb[1] * lift : h.kb[1]; if (vy >= 0 && air(o)) vy = Math.max(vy, more ? 3.2 : 4.2); if (vy > 0) vy *= Math.max(.62, 1 - .02 * o.cN) / def(o).weight; if (vy >= 0 && vy < 4 && !air(o)) vy = 5;
    // The last blow of a plain string sends its target flying.
    const end = !more && m0?.cat === 0 && !m0.air && h.kb[1] > 0 && h.kb[1] < 7; if (end) vy = Math.max(vy, 6.6 / def(o).weight);
    // The last blow of a technique that strikes forward sends its target across the stage.
    const far = !more && !!m0 && m0.cat > 0 && (h.lv === 'H' || h.lv === 'B') && h.kb[0] >= 3 && h.kb[1] > 0 && h.kb[1] < 8 ? FAR : 1;
    o.vx = dir * (end ? Math.max(6.4, h.kb[0] * push) : h.kb[0] * push * far); o.vy = vy; o.plat = false; if (o.y <= 0) o.y = .01; o.float = h.float ?? 0; o.hard = !!h.hard || o.hp <= 0; o.techT = 0; set(o, 'fly'); o.stun = Math.round(h.stun * dec);
    if (kd) { o.safe = true; o.inv = 90; o.hard = true; w.ev.push({ k: 'limit', x: o.x, y: o.y, i: o.i }); }
  } else { o.vx = dir * h.kb[0] * push; o.stun = Math.max(9, Math.round(h.stun * dec)); if (h.bind) { o.stun = Math.max(o.stun, 24); } set(o, 'hurt', o.cN % 2 ? 'hurt' : 'hurt2'); wall(w, o, a, proj, dir); }
  // A technique that runs on while it strikes takes its victim along.
  if (more && !proj && m0?.mot && Math.abs(a.vx) > 4 && sgn(a.vx) === dir && Math.abs(o.vx) < Math.abs(a.vx)) o.vx = a.vx * 1.02;
  w.ev.push({ k: 'hit', x, y, s: tip && h.lv !== 'B' ? 'H' : h.lv, u: tier, v: d, f: dir, i: o.i, d: counter ? 1 : 0, r: hold(h) }); if (o.hp <= 0) w.ev.push({ k: 'last', x, y, i: o.i });
  return 1;
}
/** Cosine from a short series, so every machine gets the same bits. */
function cosA(x: number): number { x -= Math.round(x / 6.283185307) * 6.283185307; const s = x * x; return 1 - s / 2 * (1 - s / 12 * (1 - s / 30 * (1 - s / 56 * (1 - s / 90 * (1 - s / 132))))); }
const gain = (w: World, f: Fighter, v: number) => (f.tr && !w.rules.side?.[f.i].ever ? f.qi : Math.min(300, f.qi + v * (f.side.gain ?? 1)));
/** At the edge of the stage the push goes to the attacker instead. */
function wall(_w: World, o: Fighter, a: Fighter, proj: boolean, dir: number) { if (!proj && Math.abs(o.x) >= HALF - 2 && sgn(o.x) === dir && !air(a)) a.vx = -dir * 6; }

function physics(w: World, f: Fighter) {
  if (f.st === 'phase' || f.st === 'held' || f.st === 'lie' && f.y <= 0) { f.y = Math.max(0, f.y); return; }
  const m = moveOf(f), was = f.y; f.x += f.vx;
  if (air(f) || f.vy > 0) {
    let g = G * (m?.grav ?? 1); if (f.st === 'dash' || f.st === 'burst') g = 0; if (f.st === 'fly') g = f.float > 0 ? G * .5 : G * (1 + .03 * f.cN); if (f.float > 0 && f.vy < 0 && f.st === 'fly') f.vy *= .7;
    f.vy = Math.max(-Q.fall, f.vy - g); if (f.st === 'air' && f.an === 'glide' && f.held & B.K) f.vy = Math.max(f.vy, -def(f).glide! * 1.5); f.y += f.vy; f.vx *= f.st === 'fly' ? .99 : 1;
    const P = f.vy <= 0 && f.dropT <= 0 && !(f.st === 'move' && m?.landLag) ? plats(w).find((p) => f.x > p.x0 - 6 && f.x < p.x1 + 6 && was >= p.y && f.y <= p.y) : undefined;
    if (f.vy <= 0 && f.y <= 0) { f.y = 0; land(w, f, false); }
    else if (P) { f.y = P.y; land(w, f, true); }
  } else if (f.plat && !onPlat(w, f.x, f.y)) { f.plat = false; if (['idle', 'run', 'guard', 'land'].includes(f.st)) { f.jumps = 1; set(f, 'air', 'fall'); } f.vy = -.5; }
  const e = HALF - 12; if (f.x < -e || f.x > e) { f.x = cl(f.x, -e, e); if (f.st === 'fly' && Math.abs(f.vx) > 7) { f.vx *= -.45; w.ev.push({ k: 'wallhit', x: f.x, y: f.y + 40 }); } }
}

/** Whoever is caught in a special stays caught until its last blow. */
const caught = (w: World, f: Fighter) => f.cS > 0 && (moveOf(foe(w, f))?.cat === 3 || w.pr.some((p) => p.o !== f.i && !p.dead && PROJ[p.k].sup));

function land(w: World, f: Fighter, plat: boolean) {
  const v = -f.vy; f.vy = 0; f.plat = plat;
  if (f.st === 'fly') {
    if (f.techT > 0 && !f.hard && !f.tired && f.hp > 0) { const d = (f.held & B.R ? 1 : 0) - (f.held & B.L ? 1 : 0); useSta(f, 25); clearCombo(f); set(f, 'tech'); f.inv = 22; f.vx = (d || -f.face) * 5.4; w.ev.push({ k: 'tech', x: f.x, y: f.y, i: f.i }); return; }
    w.ev.push({ k: 'floor', x: f.x, y: f.y, v }); if (f.bnc < 1) { f.bnc++; f.vy = v > 12.5 ? 7 : 3.4; f.y += .01; f.plat = false; f.vx *= .55; set(f, 'bounce'); f.inv = f.safe || (v <= 12.5 && !caught(w, f)) ? 60 : 0; return; }
    set(f, 'lie'); f.inv = 60; return;
  }
  if (f.st === 'bounce') { set(f, 'lie'); f.inv = 60; w.ev.push({ k: 'floor', x: f.x, y: f.y, v: 2 }); return; }
  if (f.st === 'air') { set(f, 'land'); f.vx *= .5; w.ev.push({ k: 'land', x: f.x, y: f.y }); }
  const mv = moveOf(f); if (mv?.slam) w.ev.push({ k: 'slam', x: f.x + f.face * mv.slam, y: f.y, i: f.i });
  if (f.st === 'move' && !moveOf(f)!.air && moveOf(f)!.toAir) { f.mv = ''; set(f, 'land'); w.ev.push({ k: 'land', x: f.x, y: f.y }); }
}

/** The camera can only see so far: whoever runs further away is held at its edge. */
function leash(w: World) { const [a, b] = w.f, d = b.x - a.x, m = Math.abs(d) - SPAN; if (m <= 0) return; const s = sgn(d), u = Math.max(0, -a.vx * s), v = Math.max(0, b.vx * s), q = u + v > 0 ? u / (u + v) : .5; a.x += s * m * q; b.x -= s * m * (1 - q); }
function push(w: World) {
  const [a, b] = w.f, free = (f: Fighter) => f.st === 'held' || f.st === 'dash' || f.st === 'phase' || f.st === 'fly' || f.st === 'bounce' || f.st === 'lie' || f.st === 'getup' || f.st === 'tech' || (f.st === 'move' && f.inv > 0); if (free(a) || free(b)) return;
  const d = b.x - a.x, min = 36; if (Math.abs(d) >= min || Math.abs(a.y - b.y) > 70) return; const s = d === 0 ? (a.face > 0 ? 1 : -1) : sgn(d), p = (min - Math.abs(d)) / 2, e = HALF - 12;
  a.x = cl(a.x - s * p, -e, e); b.x = cl(b.x + s * p, -e, e); const r = min - Math.abs(b.x - a.x); if (r > .01) { if (Math.abs(a.x) >= e) b.x += s * r; else if (Math.abs(b.x) >= e) a.x -= s * r; }
}

/** Shots that other shots pass by. */
const lone = (k: string) => { const s = PROJ[k]; return !!(s.sup || s.still || s.ring || s.wall || s.kite) || k === 'well' || k === 'pillar' || k === 'volt'; };
function shots(w: World) {
  for (const p of w.pr) {
    const s = PROJ[p.k], a = w.f[p.o], o = w.f[1 - p.o]; if (p.dead) { p.dead++; continue; } p.t++;
    if (s.kite) {
      // It leans the way its owner leans, a little faster than anybody runs, and drifts ahead by itself at first.
      const [v, up] = s.kite, d = (a.held & B.R ? 1 : 0) - (a.held & B.L ? 1 : 0); if (['fly', 'bounce', 'lie', 'stun', 'ko'].includes(a.st)) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y }); continue; }
      p.vx += ((d ? d * v : p.t < 70 ? p.face * 1.7 : 0) - p.vx) * .1; p.x = cl(p.x + p.vx, Math.max(-HALF + 30, a.x - 560), Math.min(HALF - 30, a.x + 560)); p.y += (up + cosA(p.t * .06) * 7 - p.y) * .075; if (kind(a, 'sky')) p.t = Math.min(p.t, s.kite[2] + 60);
    } else if (s.image) {
      const e = moveOf(a)?.echo, lost = ['fly', 'lie', 'ko'].includes(a.st) && !kind(a, 'twin'); if (lost) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y + 40 }); continue; }
      if (Math.abs(o.x - p.x) > 6) p.face = sgn(o.x - p.x); if (kind(a, 'twin')) p.t = Math.min(p.t, 60); if (e && a.t >= e[0] && p.tx !== a.mid && p.t > 9) { p.tx = a.mid; spawnAt(w, a, e[1], p.x, p.y + (PROJ[e[1]].vx ? 46 : 0), p.face, 0); w.ev.push({ k: 'echo', x: p.x, y: p.y, i: p.o, f: p.face, s: e[1] }); }
    } else if (s.engine) {
      const [from, per0] = s.engine, per = kind(a, 'loop') ? Math.round(per0 * .62) : per0, n = p.t - from; let c = p.a, k = 0; if (n >= 0 && n % per === 0) { for (; k < n / per; k++) c = Math.floor(c / 5); c %= 5; }
      if (n >= 0 && n % per === 0) { const to = ORDER[c]; if (!to) { if (n > per) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y + 30 }); continue; } } else { const T = PROJ[to], dir = sgn(o.x - p.x); p.face = dir; const x = T.onFoe ? p.x + cl((o.x - p.x) * dir, 0, T.onFoe) * dir : p.x + 26 * dir; spawnAt(w, a, to, x, T.onFoe ? (Math.abs(o.x - x) < 40 && o.plat ? o.y : 0) : p.y + (T.roll ? 0 : 48), dir, 0); w.ev.push({ k: 'run', x: p.x, y: p.y, i: p.o, v: c, f: dir }); } }
    } else if (s.ring) { const q = p.t * .075 + p.a * 2.0944, r = s.ring * Math.min(1, p.t / 14); p.x = a.x + cosA(q) * r; p.y = a.y + 48 + cosA(q + 1.5708) * r * .34; p.tx = cosA(q + 1.5708); p.face = sgn(o.x - a.x); }
    else if (s.swing) { const [amp, per, len] = s.swing, dx = amp * cosA(p.t / per * 6.283185307 + (p.face > 0 ? 3.14159265 : 0)), nx = p.tx + dx; p.vx = nx - p.x || .01; p.x = nx; if (p.t === 1) p.ty = p.y; p.y = p.ty - Math.sqrt(len * len - dx * dx); }
    else if (s.home) {
      const ready = !s.wait || p.t >= s.wait + (p.a + 60) / 20 * 2; if (!ready) { p.x = a.x + p.a; p.tx = 0; p.ty = 1; }
      else { let dx = o.x - p.x, dy = o.y + 44 - p.y; const l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l; if (p.k === 'orb' || (p.vx === 0 && p.vy === 0)) { p.vx = p.k === 'orb' ? p.vx * .82 + dx * s.home * Q.home * .3 : dx * s.home * Q.home; p.vy = p.k === 'orb' ? p.vy * .82 + dy * s.home * Q.home * .3 : dy * s.home * Q.home; } p.x += p.vx; p.y += p.vy; const q = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1; p.tx = p.vx / q; p.ty = p.vy / q; }
    } else { if (s.turn) { p.vx = s.vx! * fast(s) * p.face * (1 - p.t / s.turn); if (p.t > s.turn) { p.y += (a.y + 46 - p.y) * .1; if (Math.abs(p.x - a.x) < 24) { p.dead = 1; continue; } } } p.x += p.vx; p.y += p.vy; if (p.k === 'finch') p.y += cosA(p.t * .2 + p.id) * .9; if (s.g) { p.vy -= s.g; if (!s.lob && p.y < 20) { p.y = 20; p.vy = p.vy < -2 ? -p.vy * .45 : 0; } } }
    if (s.burst && (p.y < 6 || (p.t > 4 && o.inv <= 0 && o.hp > 0 && lap(projBox(p), box(o))))) { p.dead = 1; spawnAt(w, a, s.burst, p.x, Math.max(0, p.y - 30), p.vx < 0 ? -1 : 1, 0); w.ev.push({ k: 'boom', x: p.x, y: Math.max(6, p.y), s: s.burst }); continue; }
    if (s.mine && p.t > 16 && o.inv <= 0 && o.hp > 0 && o.st !== 'lie' && Math.abs(o.x - p.x) < s.mine[0] && o.y - p.y < 64 && o.y > p.y - 20) { p.dead = 1; spawnAt(w, a, s.mine[1], p.x, p.y, o.x < p.x ? -1 : 1, 0); w.ev.push({ k: 'boom', x: p.x, y: p.y, s: s.mine[1] }); continue; }
    const mo = moveOf(o); if (mo?.refl && o.t >= mo.refl[0] && o.t <= mo.refl[1] && !s.sup && !s.still && !s.ring && !s.wall && !s.aid && s.hit && p.t > 2 && lap(projBox(p), [o.x - 58, o.y - 8, 116, 118])) { p.o = o.i; p.vx = -p.vx * 1.15; p.vy = Math.abs(p.vy) * .4; p.face = -p.face as 1 | -1; p.t = Math.min(p.t, 6); p.n = 0; p.last = -9999; o.con = o.con || 2; w.ev.push({ k: 'refl', x: p.x, y: p.y, i: o.i }); continue; }
    if (s.wall) {
      if (p.t === 1) w.ev.push({ k: 'rise', x: p.x, y: p.y }); const d = o.x - p.x, pass = o.st === 'dash' || o.st === 'phase' || o.st === 'fly' || o.st === 'bounce' || o.st === 'lie' || (o.st === 'move' && o.inv > 0); if (Math.abs(d) > 21 || pass || o.y - p.y > 80 || p.tx === 0) p.tx = sgn(d); else if (p.t > 9) o.x = p.x + p.tx * 21;
      for (const q of w.pr) if (q.o !== p.o && !q.dead && (!lone(q.k) || q.k === 'well') && lap(projBox(p), projBox(q))) { q.dead = 1; if (PROJ[q.k].solid) p.ty = s.wall; w.ev.push({ k: 'pop', s: q.k, x: q.x, y: q.y }, { k: 'block', x: q.x, y: q.y }); if (++p.ty >= s.wall) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y }); break; } } if (p.dead) continue;
    }
    if (!s.still && !s.kite && p.k !== 'pillar' && p.k !== 'orbit' && p.k !== 'well' && !s.roll && !s.aid && !s.wall && p.y < 3 && p.t > 3 && !s.sup) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y }); continue; }
    if (s.wait && p.y < 4) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: 4 }); continue; }
    if (p.t >= s.life || Math.abs(p.x) > HALF + 340 || (s.aid && Math.abs(p.x) > HALF) || (s.solid && Math.abs(p.x) > HALF - 8)) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y }); continue; }
    if (p.k === 'pillar' && p.t === 1) w.ev.push({ k: 'rock', x: p.x, y: 0 });
    if (s.pull && p.t >= (s.from ?? 0) && p.t <= (s.to ?? 999) && o.inv <= 0 && o.hs <= 0 && o.st !== 'dash' && o.st !== 'lie') { const dx = p.x - o.x; if (Math.abs(dx) < s.pull[0] && Math.abs(dx) > 5 && Math.abs(o.y + 40 - p.y) < 120) { o.x += sgn(dx) * s.pull[1] * (o.st === 'guard' || o.st === 'guardhit' ? .45 : 1); if (o.st === 'fly') o.vy += .12; } }
    if (s.drag && p.t < s.drag && (o.st === 'hurt' || o.st === 'fly')) { o.x += cl((p.x - o.x) * .12, -5, 5); o.stun = Math.max(o.stun, 6); if (o.st === 'fly') { o.vy = Math.max(o.vy, .2); o.y += cl(p.y - 40 - o.y, -2, 2) * .5; } }
    if (!s.hit || p.t < (s.from ?? 0) || p.t > (s.to ?? 999) || p.n >= s.max || o.inv > 0 || o.hp <= 0 || p.t - p.last < (s.hit.every ?? 999)) continue;
    const A = projBox(p), Bx = box(o); if (!lap(A, Bx)) continue; p.last = p.t; p.n++;
    const fin = p.n >= s.max && s.last, h: Hit = { t: [0, 0], box: s.box, ...s.hit, dmg: p.dmg, ...(fin ? s.last : {}) } as Hit, dir = p.vx ? sgn(p.vx) : p.k === 'orbit' ? a.face : sgn(o.x - a.x);
    hurt(w, o, a, h, dir, p.k, cl(p.x, o.x - 14, o.x + 14), cl(p.y, o.y + 24, o.y + 70), true); if (p.n >= s.max && !lone(p.k)) { p.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y }); }
  }
  // Two solid shots cancel each other out.
  for (const p of w.pr) for (const q of w.pr) if (p.o < q.o && !p.dead && !q.dead && !lone(p.k) && !lone(q.k) && lap(projBox(p), projBox(q))) { p.dead = q.dead = 1; w.ev.push({ k: 'pop', s: p.k, x: p.x, y: p.y }); }
  w.pr = w.pr.filter((p) => p.dead < 2);
}

function read(f: Fighter, now: number, slow: boolean) {
  // While a technique is still landing its blows, the next key waits for it instead of running out.
  const mw = moveOf(f), wait = !!mw && f.con === 1 && mw.cancel !== undefined && f.t < mw.cancel && mw.cancel - f.t < 24;
  const edge = now & ~f.held; f.held = now; BTN.forEach((b, i) => { if (edge & b) { f.buf[i] = BUF; f.bdir[i] = now & B.U ? 1 : now & B.D ? -1 : 0; } else if (f.buf[i] > 0 && !slow && !wait) f.buf[i]--; });
}

export function step(w: World, a: number, b: number) {
  w.ev = []; w.t++; const inp = [a, b]; if (w.imp > 0) { w.imp--; for (const f of w.f) read(f, inp[f.i], true); return; } w.pt++;
  if (w.ph === 'intro') { const n = w.round === 1 && !w.rules.train ? 150 : w.team && !w.rules.train ? 100 : 70; if (w.pt === n - 66) w.ev.push({ k: 'ready' }); if (w.pt >= n) { w.ph = 'fight'; w.pt = 0; w.ev.push({ k: 'fight' }); for (const f of w.f) if (f.st === 'intro') set(f, 'idle'); } }
  for (const f of w.f) read(f, inp[f.i], f.hs > 0 || w.frz > 0);
  if (w.ph === 'intro') w.f.forEach((f) => { f.buf.fill(0); });
  if (w.ph === 'over') { inp[0] = inp[1] = 0; }
  if (w.frz > 0) { w.frz--; const f = w.f[w.by]; if (f && !(w.slow && w.frz % w.slow)) { if (f.hs > 0) f.hs--; else { act(w, f); if (f.st === 'move' && air(f)) f.vy = 0; } } if (w.frz === 0) w.by = -1; return; }
  if (w.ph === 'fight' && !w.rules.inf && w.rules.time && --w.time <= 0) { w.time = 0; finish(w); }
  for (const f of w.f) { if (f.hs > 0) { f.hs--; continue; } act(w, f); }
  for (const f of w.f) if (f.hs <= 0) physics(w, f);
  push(w); leash(w); helpers(w); if (w.ph === 'fight') { strikes(w); shots(w); } else w.pr = w.pr.filter((p) => ++p.t < PROJ[p.k].life && !p.dead);
  for (const f of w.f) { if (f.st !== 'hurt' && f.st !== 'fly') f.red += cl(f.hp - f.red, -6, f.max); if (w.rules.train && f.st === 'idle' && f.cN === 0 && f.hp < f.max && f.t > 20) { f.hp = f.red = f.max; } if (w.rules.train && f.hp <= 0) f.hp = 1; }
  if (w.ph === 'fight' && !w.rules.train && (w.f[0].hp <= 0 || w.f[1].hp <= 0)) finish(w);
  if (w.ph === 'ko' || w.ph === 'over') after(w);
}

function finish(w: World) {
  const [a, b] = w.f; w.ph = 'ko'; w.pt = 0; const pa = a.hp / a.max, pb = b.hp / b.max; w.last = pa === pb ? 2 : pa > pb ? 0 : 1; const time = a.hp > 0 && b.hp > 0;
  if (w.last === 2) { a.wins++; b.wins++; } else w.f[w.last].wins++; w.ev.push({ k: 'ko', v: time ? 1 : 0, i: w.last });
  w.pr = w.pr.filter((p) => PROJ[p.k].sup);
}

function after(w: World) {
  if (w.pt === 86) for (const f of w.f) {
    const lose = w.last === 2 || f.i !== w.last; if (f.hp <= 0 && ['fly', 'bounce', 'lie'].includes(f.st)) continue;
    if (!air(f)) { set(f, lose ? 'ko' : 'win'); f.vx = 0; }
  }
  const T = w.team, n = T ? 150 : 210; if (w.ph === 'over') return; const need = w.rules.rounds, [a, b] = w.f, max = Math.max(a.wins, b.wins), left = T?.map((q, i) => q.ids.length - q.at - (w.last === 2 || w.last !== i ? 1 : 0)), done = left ? left.some((v) => v <= 0) : max >= need;
  if (!done && w.pt === n - 12) w.ev.push({ k: 'sweep' }); if (w.pt < (done ? 210 : n)) return;
  if (done) { w.ph = 'over'; w.pt = 0; const p = left ? left : [a.wins - b.wins, b.wins - a.wins]; w.winner = p[0] === p[1] ? 2 : p[0] > p[1] ? 0 : 1; w.ev.push({ k: 'over', i: w.winner }); return; }
  T?.forEach((q, i) => { if (w.last === 2 || w.last !== i) q.at++; }); w.round++; startRound(w);
}

/** A cheap fingerprint for replay and determinism checks. */
export function hash(w: World): number {
  let h = 2166136261; const s = JSON.stringify([w.t, w.f.map((f) => [f.id, f.x, f.y, f.hp, f.qi, f.st, f.t, f.aq]), w.pr.map((p) => [p.k, p.x, p.y])]); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0;
}
