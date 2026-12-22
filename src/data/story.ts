/** The eight-stage run and everything said in it. All lines are written for this game; none is a historical quotation. */
import type { Rules, Side } from '../sim/types.ts';
import { HELP, IDS } from './fighters.ts';
export interface Leg { name: string; note: string; foes: string[]; map: string; help: string; boss?: boolean; dark?: boolean; /** Steps above or below the chosen level. */ lv: number; rules: Rules }
export const HOME: Record<string, string> = { newton: 'orchard', anning: 'orchard', faraday: 'hall', mozi: 'city' };
const RIVAL: Record<string, string> = { newton: 'faraday', faraday: 'newton', anning: 'mozi', mozi: 'anning' };
const ME: Side = {};
/** Health of a boss that never drops its transformation: some transformations are worth more than others. First alone, then against a team. */
const EVER: Record<string, [number, number]> = { newton: [1.2, 2.9], anning: [.7, 1.4], faraday: [1.06, 2.7], mozi: [1, 2.45] };

/** Stages for one fighter or for a team of three. Only the foes, the ground and the handicaps differ; the fight itself is always the same. */
export function ladder(ids: string[]): Leg[] {
  const solo = ids.length === 1, me = ids[0], O = solo ? IDS.filter((v) => v !== me && v !== RIVAL[me]) : [], R = RIVAL[me], left = IDS.find((v) => !ids.includes(v)) ?? R, hp = (n: number) => HELP[n % HELP.length];
  const duel = (n: number, foe: string, name: string, note: string, side: Side, lv: number): Leg => ({ name, note, foes: [foe], map: HOME[foe], help: hp(n), lv, rules: { rounds: 2, time: 60, side: [ME, side] } });
  const line = (n: number, foes: string[], map: string, name: string, note: string, side: Side, heal: number, lv: number): Leg => ({ name, note, foes, map, help: hp(n), lv, rules: { rounds: 1, time: 60, team: [ids, foes], side: [ME, side], heal } });
  const boss = (n: number, foe: string, map: string, name: string, note: string, side: Side): Leg => ({ name, note, foes: [foe], map, help: hp(n), boss: true, dark: side.dark, lv: 0, rules: solo ? { rounds: 1, time: 99, side: [ME, side] } : { rounds: 1, time: 99, team: [ids, [foe]], side: [ME, side], heal: 60 } });
  if (solo) return [
    duel(0, O[0], '初次切磋', '三局两胜', { hp: .8 }, -1), duel(1, O[1], '再会一人', '三局两胜', { hp: .95 }, -1),
    line(2, [O[0], O[1]], 'orchard', '连战两人', '一条血打两个人，每赢一场回一些血', { hp: .48 }, 260, 0),
    boss(0, me, 'orchard', '镜中的自己', '强敌 · 你会的它都会，而且更耐打', { hp: 1.08, dark: true }),
    duel(1, R, '宿敌登场', '三局两胜', { hp: .92 }, 0), line(2, [O[1], R], HOME[O[1]], '前后夹击', '一条血打两个人，每赢一场回一些血', { hp: .65 }, 260, 0),
    line(0, [O[0], O[1], R], 'city', '以一敌三', '一条血打三个人，每赢一场回一些血', { hp: .45 }, 260, 0),
    boss(1, R, HOME[R], '最后的辩论', '最终强敌 · 一直处于变身状态', { hp: EVER[R][0], ever: true }),
  ];
  const [a, b, c] = ids, L = left;
  return [
    line(0, [L, a, b], 'orchard', '小队集合', '三对三，倒下一个换下一个', { hp: .8 }, 120, -1), line(1, [b, L, c], 'hall', '雷雨接力', '三对三，倒下一个换下一个', { hp: .9 }, 120, -1), line(2, [c, a, L], 'city', '登上城头', '三对三，倒下一个换下一个', { hp: .88 }, 120, 0),
    boss(0, a, 'orchard', '队长的影子', '强敌 · 一个人顶一支小队', { hp: 2.5, atk: 1.15, dark: true }),
    line(1, [L, b, c], 'hall', '风雨更急', '三对三，倒下一个换下一个', { hp: .95 }, 120, 0), line(2, [a, c, L], 'city', '机关重重', '三对三，倒下一个换下一个', {}, 120, 0), line(0, [b, L, a], 'orchard', '决战前夜', '三对三，倒下一个换下一个', { hp: 1.05 }, 120, 0),
    boss(1, L, HOME[L], '没入选的那一位', '最终强敌 · 一直处于变身状态', { hp: EVER[L][1], atk: 1.1, ever: true }),
  ];
}

/** Two lines before a fight, keyed by both names; the first name speaks first. */
const TALK: Record<string, [string, string]> = {
  'newton:faraday': ['隔着那么远，引力也能拉住月亮。', '我总觉得中间有一张看不见的网，今天正好问问你。'],
  'newton:anning': ['石头往下掉，我能算出它落在哪。', '不用算，它就落在你头上。'],
  'mozi:newton': ['光从小孔进来，影子就倒过来了。', '巧了，我让光穿过的是一块棱镜。'],
  'faraday:anning': ['我当过装订书的学徒，读过不少讲石头的书。', '书里的石头，可没有我挖的这么沉。'],
  'anning:mozi': ['你这城墙底下，说不定埋着一条鱼龙。', '想挖，先过得了这道墙。'],
  'mozi:faraday': ['你手里没有弓弦，箭从哪里来？', '弦在空气里，只是你看不见。'],
};
const SELF: Record<string, [string, string]> = {
  newton: ['你算得出自己会落在哪里吗？', '那就用同一条定律，再算一遍。'], anning: ['你挖到的每一块骨头，我也挖过。', '那下一块，看谁先找到。'],
  faraday: ['两块一样的磁铁，会怎么样？', '同极相斥，所以你得让开。'], mozi: ['你守的城，我也守得住。', '那就看谁的墙先倒。'],
};
export function talk(me: string, foe: string): { id: string; s: string }[] { if (me === foe) return [{ id: foe, s: SELF[me][0] }, { id: me, s: SELF[me][1] }]; const k = [`${me}:${foe}`, `${foe}:${me}`].find((q) => TALK[q])!, [a, b] = k.split(':'); return [{ id: a, s: TALK[k][0] }, { id: b, s: TALK[k][1] }]; }
export const ENDING: Record<string, string> = {
  newton: '八场下来，苹果园里又落了一地果子。牛顿捡起一个擦了擦，把今天的胜负记进本子：原因还不全清楚，明天接着算。',
  anning: '安宁把锤子扛回肩上，沿着海边往回走。潮水刚退，崖壁上露出一小截弯弯的骨头，比什么奖杯都好看。',
  faraday: '雷雨停了，电学馆的灯还亮着。法拉第把线圈重新绕好，请每一位对手坐下来，看磁铁怎样让指针动起来。',
  mozi: '城门打开了。墨子把木匣合上，请大家进城吃饭。最好的机关，是让人不用再打。',
};
export const LEGS = 8;
