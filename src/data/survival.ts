/** The endless run: one bar of health, one foe after another, and something useful to pack before each fight. */
import type { Rules, Side } from '../sim/types.ts';
import { AIDS, FIGHTERS, HELP, IDS } from './fighters.ts';
import { EVER, HOME } from './story.ts';

export interface Item { id: string; name: string; text: string; /** How many can be carried; 0 is used up at once. */ max: number }
export const REST = 360, MORE = 110, BREATH = 120;
export const ITEMS: Item[] = [
  { id: 'tea', name: '一壶热茶', text: `马上回复 ${REST} 点血`, max: 0 },
  { id: 'book', name: '厚笔记本', text: `血量上限 +${MORE}，并回复 ${MORE} 点血`, max: 5 },
  { id: 'lens', name: '放大镜', text: '造成的伤害 +10%', max: 5 },
  { id: 'coat', name: '厚外套', text: '受到的伤害 -7%', max: 5 },
  { id: 'ink', name: '墨水瓶', text: '得到的气 +35%', max: 4 },
  { id: 'dove', name: '信鸽', text: '援助攒得快 60%', max: 3 },
  { id: 'candy', name: '糖果盒', text: '造成伤害时，回复其中的 6%', max: 4 },
  { id: 'boots', name: '好鞋子', text: '冲刺和防御消耗的体力 -35%', max: 2 },
  { id: 'candle', name: '蜡烛头', text: '血量低于三成时，伤害 +30%', max: 3 },
  { id: 'flask', name: '备用烧瓶', text: '每场开始时多一瓶气', max: 2 },
  { id: 'watch', name: '怀表', text: '变身时气掉得慢 40%', max: 2 },
];
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

/** One run; it is saved between fights. n foes are beaten, got is the number of the fight already packed for. */
export interface Surv { id: string; aid: string; seed: number; n: number; got: number; hp: number; qi: number; aq: number; bag: Record<string, number>; t: number; best: number; str: number; all: number; aids: number }
export const begin = (id: string, aid: string, seed: number): Surv => ({ id, aid, seed, n: 0, got: 0, hp: 1000, qi: 100, aq: 60, bag: {}, t: 0, best: 0, str: 0, all: 0, aids: 0 });

/** The same seed always brings the same foes and the same choices. */
const dice = (...k: number[]) => { let h = 2166136261; for (const v of k) { h = Math.imul(h ^ (v & 0xffff), 16777619); h = Math.imul(h ^ (v >>> 16), 16777619); } return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mix = <T>(l: T[], r: () => number): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const most = (s: Surv) => 1000 + MORE * (s.bag.book ?? 0);
/** Three things to choose from before fight number s.n + 1. Tea is always among them when health is short, and never when there is nothing to mend. */
export function offer(s: Surv): string[] {
  const part = s.hp / most(s), l = mix(ITEMS.filter((i) => (i.max ? (s.bag[i.id] ?? 0) < i.max : part < .9)).map((i) => i.id), dice(s.seed, s.n, 77)).slice(0, 3);
  if (part < .5 && !l.includes('tea')) l[Math.floor(dice(s.seed, s.n, 5)() * 3)] = 'tea'; return l;
}
/** Packs one thing for the next fight. */
export function pack(s: Surv, id: string): void {
  s.got = s.n + 1; if (id === 'tea') s.hp += REST; else s.bag[id] = (s.bag[id] ?? 0) + 1; if (id === 'book') s.hp += MORE; s.hp = Math.min(s.hp, most(s));
}
/** After a won fight: a short breath, then on to the next. */
export function won(s: Surv, f: { hp: number; qi: number; aq: number }): void { s.n++; s.hp = Math.min(most(s), Math.max(0, f.hp) + BREATH); s.qi = Math.round(f.qi); s.aq = Math.round(f.aq); }
/** What the packed things do in a fight. */
export function kit(s: Surv): Side {
  const n = (k: string) => s.bag[k] ?? 0;
  return { hp: most(s) / 1000, now: s.hp, qi: Math.min(300, s.qi + 100 * n('flask')), aq: s.aq, atk: 1 + .1 * n('lens'), def: .93 ** n('coat'), gain: 1 + .35 * n('ink'), aid: 1 + .6 * n('dove'), leech: .06 * n('candy'), sta: 1 - .35 * n('boots'), rage: .3 * n('candle'), long: 1 - .4 * n('watch') };
}

export interface Foe { id: string; map: string; help: string; /** Level of the computer. */ lv: number; boss: boolean; side: Side }
/** Foe number n, counted from 1. Every fifth is a strong one: first the player's own shadow, later somebody who stays transformed. */
export function foe(s: Surv, n: number): Foe {
  const rest = IDS.filter((v) => v !== s.id), N = rest.length;
  // Everybody comes once before anybody comes again, and nobody twice in a row.
  const pick = (k: number, salt: number) => { let l: string[] = []; for (let q = 0; q <= Math.floor(k / N); q++) { const o = mix(rest, dice(s.seed, q, salt)); if (o[0] === l[N - 1]) o.push(o.shift()!); l = o; } return l[k % N]; }, plain = (k: number) => pick(k - 1 - Math.floor(k / 5), 3);
  const boss = n % 5 === 0, own = n === 5; let id = own ? s.id : plain(n); if (boss && !own) { const near = [plain(n - 1), plain(n + 1)]; for (let k = n / 5 - 2; near.includes((id = pick(k, 9))); k++); }
  const lv = n <= 4 ? 0 : n <= 10 ? 1 : n <= 17 ? 2 : 3, up = n - 1, hp = (.44 + .03 * up) * (own ? 1.1 : boss ? EVER[id][0] * .95 : 1), atk = (.66 + .02 * up) * (boss && !own ? EVER[id][2] ?? 1 : 1);
  return { id, map: HOME[id], help: HELP[n % HELP.length], lv, boss, side: { hp: Math.round(hp * 1000) / 1000, atk: Math.round(atk * 1000) / 1000, ever: boss && !own, dark: own } };
}
export const rules = (s: Surv, f: Foe): Rules => ({ rounds: 1, time: 0, nth: s.n + 1, map: f.map, side: [kit(s), f.side] });

/** Whether something read back from storage is a run that can be continued. */
export const valid = (v: Surv | null | undefined): v is Surv => !!v && !!FIGHTERS[v.id] && !!AIDS[v.aid] && [v.seed, v.n, v.got, v.hp, v.qi, v.aq, v.t, v.best, v.str, v.all, v.aids].every((x) => Number.isFinite(x) && x >= 0) && v.hp >= 1 && !!v.bag && typeof v.bag === 'object' && Object.entries(v.bag).every(([k, x]) => ITEM[k]?.max >= x && x > 0);
/** What people call somebody who got this far. */
export const RANKS: [number, string][] = [[0, '旁听生'], [5, '学徒'], [10, '助教'], [15, '讲师'], [20, '教授'], [30, '一代宗师']];
export const rank = (n: number) => RANKS.filter(([k]) => n >= k).at(-1)![1];
