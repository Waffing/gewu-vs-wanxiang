/** The eight-stage run and everything said in it. All lines are written for this game; none is a historical quotation. */
import type { Rules, Side } from '../sim/types.ts';
import { HELP, IDS } from './fighters.ts';
export interface Leg { name: string; note: string; foes: string[]; map: string; help: string; boss?: boolean; dark?: boolean; /** Steps above or below the chosen level. */ lv: number; rules: Rules }
export const HOME: Record<string, string> = { newton: 'orchard', anning: 'orchard', faraday: 'hall', mozi: 'city', galileo: 'sky', zhangheng: 'sky', davinci: 'studio', archimedes: 'studio' };
const RIVAL: Record<string, string> = { newton: 'faraday', faraday: 'newton', anning: 'mozi', mozi: 'anning', galileo: 'zhangheng', zhangheng: 'galileo', davinci: 'archimedes', archimedes: 'davinci' };
const ME: Side = {};
/** Health of a boss that never drops its transformation: some transformations are worth more than others. First alone, then against a team, then how hard it hits. */
const EVER: Record<string, [number, number, number?]> = { newton: [1.08, 2.62], anning: [.84, 1.98, .7], faraday: [.95, 2.6], mozi: [1.02, 2.45], galileo: [.88, 2.45, .86], zhangheng: [.92, 2.35, .76], davinci: [1.12, 2.65], archimedes: [.83, 2.2] };

/** Stages for one fighter or for a team of three. Only the foes, the ground and the handicaps differ; the fight itself is always the same. */
export function ladder(ids: string[]): Leg[] {
  const solo = ids.length === 1, me = ids[0], at = IDS.indexOf(me), hp = (n: number) => HELP[n % HELP.length], turn = (l: string[]) => l.map((_, i) => l[(i + at) % l.length]);      // everyone meets the others in a different order
  const duel = (n: number, foe: string, name: string, note: string, side: Side, lv: number): Leg => ({ name, note, foes: [foe], map: HOME[foe], help: hp(n), lv, rules: { rounds: 2, time: 60, side: [ME, side] } });
  const line = (n: number, foes: string[], map: string, name: string, note: string, side: Side, heal: number, lv: number): Leg => ({ name, note, foes, map, help: hp(n), lv, rules: { rounds: 1, time: 60, team: [ids, foes], side: [ME, side], heal } });
  const boss = (n: number, foe: string, name: string, note: string, side: Side): Leg => ({ name, note, foes: [foe], map: HOME[foe], help: hp(n), boss: true, dark: side.dark, lv: 0, rules: solo ? { rounds: 1, time: 99, side: [ME, side] } : { rounds: 1, time: 99, team: [ids, [foe]], side: [ME, side], heal: 60 } });
  if (solo) {
    const R = RIVAL[me], O = turn(IDS.filter((v) => v !== me && v !== R));
    return [
      duel(0, O[0], '初次切磋', '三局两胜', { hp: .8 }, -1), duel(1, O[1], '再会一人', '三局两胜', { hp: .95 }, -1),
      line(2, [O[2], O[3]], HOME[O[2]], '连战两人', '一条血打两个人，每赢一场回一些血', { hp: .48 }, 260, 0),
      boss(0, me, '镜中的自己', '强敌 · 你会的它都会，而且更耐打', { hp: 1.08, dark: true }),
      duel(1, R, '宿敌登场', '三局两胜', { hp: .92 }, 0), line(2, [O[4], O[5]], HOME[O[5]], '前后夹击', '一条血打两个人，每赢一场回一些血', { hp: .58 }, 260, 0),
      line(0, [O[1], O[3], O[0]], HOME[O[3]], '以一敌三', '一条血打三个人，每赢一场回一些血', { hp: .45 }, 260, 0),
      boss(1, R, '最后的辩论', '最终强敌 · 一直处于变身状态', { hp: EVER[R][0], atk: EVER[R][2] ?? 1, ever: true }),
    ];
  }
  const L = turn(IDS.filter((v) => !ids.includes(v))), last = L.includes(RIVAL[me]) ? RIVAL[me] : L[4], Q = L.filter((v) => v !== last), note = '三对三，倒下一个换下一个';
  return [
    line(0, [Q[0], Q[1], Q[2]], 'orchard', '小队集合', note, { hp: .8 }, 120, -1), line(1, [Q[3], last, Q[0]], 'hall', '雷雨接力', note, { hp: .9 }, 120, -1), line(2, [Q[1], Q[2], Q[3]], 'city', '登上城头', note, { hp: .88 }, 120, 0),
    boss(0, me, '队长的影子', '强敌 · 一个人顶一支小队', { hp: 2.5, atk: 1.15, dark: true }),
    line(1, [Q[2], Q[0], last], 'sky', '星空下的车轮战', note, { hp: .95 }, 120, 0), line(2, [Q[3], Q[1], Q[0]], 'studio', '工坊里的混战', note, {}, 120, 0), line(0, [Q[2], Q[3], last], 'orchard', '决战前夜', note, { hp: 1 }, 120, 0),
    boss(1, last, '守到最后的人', '最终强敌 · 一直处于变身状态', { hp: EVER[last][1], atk: 1.1 * (EVER[last][2] ?? 1), ever: true }),
  ];
}

/** Two lines before a fight, keyed by both names; the first name speaks first. */
const TALK: Record<string, [string, string]> = {
  'newton:faraday': ['隔着那么远，引力也能拉住月亮。', '我总觉得中间有一张看不见的网，今天正好问问你。'],
  'newton:anning': ['石头往下掉，我能算出它落在哪。', '不用算，它就落在你头上。'],
  'mozi:newton': ['光从小孔进来，影子就倒过来了。', '巧了，我让光穿过的是一块棱镜。'],
  'faraday:anning': ['我当过装订书的学徒，读过不少讲石头的书。', '书里的石头，可没有我挖的这么沉。'],
  'anning:mozi': ['你这城墙底下，说不定埋着一条鱼龙。', '想挖，先过得了这道墙。'],
  'newton:galileo': ['你丢下的那两个球，我一直在想。', '想明白了就好，我还等着听下文呢。'],
  'zhangheng:newton': ['地动了，我的铜球会先知道。', '那地为什么会动？这一问我还没算完。'],
  'davinci:newton': ['我照着鸟的样子画翅膀。', '翅膀推开空气，空气也推着翅膀，记得画上这一笔。'],
  'archimedes:newton': ['给我一个支点，地球也能撬动。', '先告诉我杠杆有多长，我替你算算要走多远。'],
  'galileo:anning': ['我看的是天上的坑坑洼洼。', '我看的是地里的，要不要比比谁的更老？'],
  'anning:zhangheng': ['地一动，崖壁就会掉下新的骨头。', '下回地动之前，我让铜球先告诉你。'],
  'anning:davinci': ['山顶上也能挖到贝壳，你说怪不怪？', '不怪，我在本子里也记过这件事。'],
  'anning:archimedes': ['这块石头你撬得动吗？', '撬得动，你先让开两步。'],
  'faraday:galileo': ['铁屑排成的线，你的望远镜看得见吗？', '看不见才好玩，说明还缺一件仪器。'],
  'faraday:zhangheng': ['我的指针会自己动。', '我的铜球也会，看来我们都信仪器。'],
  'davinci:faraday': ['线圈绕成螺旋，真好看。', '好看，通上电它还是一块磁铁。'],
  'archimedes:faraday': ['我这根杠杆是木头的，你的电过不来。', '那我就等你把它放下。'],
  'mozi:galileo': ['凡事要有凭据，你试过没有？', '试过，斜面上滚了一百来回。'],
  'zhangheng:mozi': ['木鸟要飞，得先问问风往哪边吹。', '那你看风，我来削木头。'],
  'mozi:davinci': ['我的木鸢，听说飞了一天。', '我的还在纸上，今天先借你的看看。'],
  'archimedes:mozi': ['守城的机关，我也造过几件。', '那正好，看看是你的爪子硬，还是我的墙硬。'],
  'galileo:zhangheng': ['望远镜里，木星身边有四颗小星。', '我数过两千五百颗星，你这四颗是新来的。'],
  'galileo:davinci': ['你画的翅膀，算过要多大力气吗？', '没算。画出来，自然有人替我算。'],
  'galileo:archimedes': ['我年轻时写过一篇小文章，讲的就是你称金冠的办法。', '那让我看看，你学得怎么样。'],
  'zhangheng:davinci': ['我的浑天仪，是靠水推着转的。', '水也能推？等等，我先画下来。'],
  'zhangheng:archimedes': ['听说你也做过一个会转的天球？', '做过，日月星都在上头，改天比一比。'],
  'davinci:archimedes': ['你的螺旋把水提上来，我的螺旋要把人提上去。', '那得先问问空气，答不答应。'],
  'mozi:faraday': ['你手里没有弓弦，箭从哪里来？', '弦在空气里，只是你看不见。'],
};
const SELF: Record<string, [string, string]> = {
  newton: ['你算得出自己会落在哪里吗？', '那就用同一条定律，再算一遍。'], anning: ['你挖到的每一块骨头，我也挖过。', '那下一块，看谁先找到。'],
  faraday: ['两块一样的磁铁，会怎么样？', '同极相斥，所以你得让开。'], mozi: ['你守的城，我也守得住。', '那就看谁的墙先倒。'],
  galileo: ['你看见的，我也看见了。', '那就比比，谁看得更仔细。'], zhangheng: ['两台地动仪，铜球会落在哪边？', '落在站不稳的那一边。'],
  davinci: ['你的字，也是反着写的？', '照照镜子，就知道谁是正的。'], archimedes: ['两边一样重，杠杆就平了。', '那我往后站一步。'],
};
export function talk(me: string, foe: string): { id: string; s: string }[] { if (me === foe) return [{ id: foe, s: SELF[me][0] }, { id: me, s: SELF[me][1] }]; const k = [`${me}:${foe}`, `${foe}:${me}`].find((q) => TALK[q])!, [a, b] = k.split(':'); return [{ id: a, s: TALK[k][0] }, { id: b, s: TALK[k][1] }]; }
export const ENDING: Record<string, string> = {
  newton: '八场下来，苹果园里又落了一地果子。牛顿捡起一个擦了擦，把今天的胜负记进本子：原因还不全清楚，明天接着算。',
  anning: '安宁把锤子扛回肩上，沿着海边往回走。潮水刚退，崖壁上露出一小截弯弯的骨头，比什么奖杯都好看。',
  faraday: '雷雨停了，电学馆的灯还亮着。法拉第把线圈重新绕好，请每一位对手坐下来，看磁铁怎样让指针动起来。',
  mozi: '城门打开了。墨子把木匣合上，请大家进城吃饭。最好的机关，是让人不用再打。',
  galileo: '天黑透了，伽利略把望远镜架在浑天台边上，让每一位对手轮流看一眼。木星旁边那四颗小星，今晚又换了位置。',
  zhangheng: '铜球都收回了龙口里。张衡在台阶上坐下，听了一会儿大地，没有动静，于是放心地去给漏刻添水。',
  davinci: '达芬奇把翅膀靠在墙边，翻开新的一页，先画下今天每个人出手的样子，又在角落里写了一行反着的小字。',
  archimedes: '阿基米德放下杠杆，舒舒服服地泡进浴池，看着水面一点点涨上来。有人问他赢的诀窍，他笑着说：站远一点，找准支点。',
};
export const LEGS = 8;
