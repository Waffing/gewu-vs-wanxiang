/** The eight-stage run and everything said in it. All lines are written for this game; none is a historical quotation. */
import type { Rules, Side } from '../sim/types.ts';
import { HELP, IDS } from './fighters.ts';
export interface Leg { name: string; note: string; foes: string[]; map: string; help: string; boss?: boolean; dark?: boolean; /** Steps above or below the chosen level. */ lv: number; rules: Rules }
export const HOME: Record<string, string> = { newton: 'orchard', anning: 'orchard', faraday: 'hall', mozi: 'city', galileo: 'sky', zhangheng: 'sky', davinci: 'studio', archimedes: 'studio', franklin: 'hall', alhazen: 'city', lovelace: 'hall', mendeleev: 'studio' };
const RIVAL: Record<string, string> = { newton: 'faraday', faraday: 'newton', anning: 'mozi', mozi: 'anning', galileo: 'zhangheng', zhangheng: 'galileo', davinci: 'archimedes', archimedes: 'davinci', franklin: 'mendeleev', mendeleev: 'franklin', alhazen: 'lovelace', lovelace: 'alhazen' };
const ME: Side = {};
/** Health of a boss that never drops its transformation: some transformations are worth more than others. First alone, then against a team, then how hard it hits. */
export const EVER: Record<string, [number, number, number?]> = { newton: [1.07, 2.38], anning: [.89, 2.01, .7], faraday: [.94, 2.36], mozi: [.94, 2.35], galileo: [.91, 2.44, .86], zhangheng: [.84, 2.35, .76], davinci: [1.08, 2.65], archimedes: [.75, 1.93], franklin: [.9, 2.4], alhazen: [.73, 1.84], lovelace: [.88, 2.44], mendeleev: [.95, 2.31] };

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
      duel(1, R, '宿敌登场', '三局两胜', { hp: .92 }, 0), line(2, [O[4], O[5]], HOME[O[4]] === HOME[R] ? HOME[O[5]] : HOME[O[4]], '前后夹击', '一条血打两个人，每赢一场回一些血', { hp: .58 }, 260, 0),
      line(0, [O[6], O[7], O[8]], HOME[O[7]], '以一敌三', '一条血打三个人，每赢一场回一些血', { hp: .45 }, 260, 0),
      boss(1, R, '最后的辩论', '最终强敌 · 一直处于变身状态', { hp: EVER[R][0], atk: EVER[R][2] ?? 1, ever: true }),
    ];
  }
  const L = turn(IDS.filter((v) => !ids.includes(v))), last = L.includes(RIVAL[me]) ? RIVAL[me] : L[8], Q = L.filter((v) => v !== last), note = '三对三，倒下一个换下一个';
  return [
    line(0, [Q[0], Q[1], Q[2]], 'orchard', '小队集合', note, { hp: .8 }, 120, -1), line(1, [Q[3], last, Q[4]], 'hall', '雷雨接力', note, { hp: .9 }, 120, -1), line(2, [Q[5], Q[6], Q[7]], 'city', '登上城头', note, { hp: .88 }, 120, 0),
    boss(0, me, '队长的影子', '强敌 · 一个人顶一支小队', { hp: 2.5, atk: 1.15, dark: true }),
    line(1, [Q[2], Q[6], last], 'sky', '星空下的车轮战', note, { hp: .95 }, 120, 0), line(2, [Q[3], Q[5], Q[1]], 'studio', '工坊里的混战', note, {}, 120, 0), line(0, [Q[4], Q[7], last], 'orchard', '决战前夜', note, { hp: 1 }, 120, 0),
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
  'newton:franklin': ['苹果从树上往下掉，闪电也往下掉。', '有时候，闪电是从地上往上走的。'],
  'franklin:anning': ['打雷的时候，别站在崖顶上。', '雨一停石头就露出来了，我可等不及。'],
  'franklin:faraday': ['瓶子里存的电，够你吃一惊了。', '存着多可惜，我让它一直转下去。'],
  'mozi:franklin': ['你这风筝，骨架扎得不错。', '你那只木鸢能不能借我？飞得高，雷才近。'],
  'franklin:galileo': ['镜片磨成两截，看远看近都不用换。', '那我看星星的时候，还能顺便看清你。'],
  'zhangheng:franklin': ['雷从云里来，这话早就有人想过。', '想过还不够，我拴了一把钥匙上去问它。'],
  'davinci:franklin': ['让我看看你的风筝，我也画过会飞的东西。', '拿去看，可别在打雷的时候放。'],
  'archimedes:franklin': ['铁杆插那么高，不怕把雷招来？', '就是要招来，再顺着它送进地里。'],
  'alhazen:newton': ['光走的是直线，这一点我试过很多遍。', '走进棱镜，它还会分成七种颜色。'],
  'anning:alhazen': ['崖底下黑得很，你的光照得进去吗？', '开一个小孔就够，外面的样子会自己走进来。'],
  'alhazen:faraday': ['我相信能重复做出来的结果。', '那我再做一遍，你站近点看。'],
  'mozi:alhazen': ['小孔里的影子是倒的，我记过这件事。', '隔了那么远，那么久，你我看见的一样。'],
  'galileo:alhazen': ['透过镜片看见的，有人说是假的。', '那就请他们自己来看，看完再说。'],
  'zhangheng:alhazen': ['月亮自己不发光，是太阳照亮的。', '我也这么写过，还算了月光走过来的路。'],
  'davinci:alhazen': ['我也画过一间暗室，墙上开了个小孔。', '画得不错。现在，进来看看？'],
  'archimedes:alhazen': ['听说一面弯镜子能把光收成一点。', '收得好不好，要看弯得对不对。我来量。'],
  'newton:lovelace': ['一步一步算下去，总能算到头。', '那就写成步骤，让机器替你算。'],
  'lovelace:anning': ['你怎么知道该往哪里挖？', '看得多了，手比脑子先知道。这个你写得进卡片吗？'],
  'lovelace:faraday': ['我写过信给你，想跟你学电学。', '记得。今天这一课，咱们动手上。'],
  'mozi:lovelace': ['你的机器，能守城吗？', '能，只要你把守城的每一步都告诉它。'],
  'galileo:lovelace': ['自然这本书，是用数学写的。', '那我照着它的写法，再写一本给机器看。'],
  'lovelace:zhangheng': ['八条龙，八个方向，像一张只有八个孔的卡片。', '落下哪一颗球，就读出哪一个方向。'],
  'davinci:lovelace': ['我画的机器，都得有人去摇。', '我的也要摇，不过摇一次能做很多事。'],
  'archimedes:lovelace': ['我用多边形一步步逼近圆，算了很久。', '把那几步告诉我，机器不会嫌烦。'],
  'mendeleev:newton': ['你找出了力的规律，我找的是元素的。', '有规律就好办，下一个该是什么？'],
  'anning:mendeleev': ['我这儿有块骨头，你认得里面是什么吗？', '钙和磷。这两张牌，我都给你留着。'],
  'mendeleev:faraday': ['通上电，盐水里能跑出好几种元素。', '跑出多少，跟通过的电有关，我量过。'],
  'mozi:mendeleev': ['守城讲究各司其职。', '元素也一样，坐错位子就全乱了。'],
  'galileo:mendeleev': ['我在木星旁边找到四颗新的小星。', '我还没见到，就先给三种新元素留好了位子。'],
  'zhangheng:mendeleev': ['铜，我熟。浇过的铜件数不过来。', '它在我的表里也有个好位子，来看看。'],
  'mendeleev:davinci': ['你的颜料里，藏着我好几位老朋友。', '难怪颜色各有各的脾气。'],
  'archimedes:mendeleev': ['称一称轻重，就知道金冠里掺没掺别的。', '我也是从轻重开始，把它们一个个排好的。'],
  'franklin:alhazen': ['闪电那一下，照得到处都是影子。', '影子都朝外，正好告诉我光从哪里来。'],
  'franklin:lovelace': ['我每天给自己列一张单子，一条条照做。', '听着就像一个程序，只是跑在你身上。'],
  'mendeleev:franklin': ['凡事按表来，差一格都不行。', '天上的事可不看表，得抬头等。'],
  'alhazen:lovelace': ['别急着下结论，先看清楚再说。', '看之前，我已经把每一步都写好了。'],
  'alhazen:mendeleev': ['空着的格子，你怎么敢说里面有东西？', '你在暗室里，不也先猜到墙上会有光吗？'],
  'lovelace:mendeleev': ['你的卡片能排成表，我的卡片能排成队。', '那就比一比，谁先把对手排出去。'],
};
const SELF: Record<string, [string, string]> = {
  newton: ['你算得出自己会落在哪里吗？', '那就用同一条定律，再算一遍。'], anning: ['你挖到的每一块骨头，我也挖过。', '那下一块，看谁先找到。'],
  faraday: ['两块一样的磁铁，会怎么样？', '同极相斥，所以你得让开。'], mozi: ['你守的城，我也守得住。', '那就看谁的墙先倒。'],
  galileo: ['你看见的，我也看见了。', '那就比比，谁看得更仔细。'], zhangheng: ['两台地动仪，铜球会落在哪边？', '落在站不稳的那一边。'],
  davinci: ['你的字，也是反着写的？', '照照镜子，就知道谁是正的。'], archimedes: ['两边一样重，杠杆就平了。', '那我往后站一步。'],
  franklin: ['一片云，两只风筝，雷该听谁的？', '听线短的那个，它先够着。'], alhazen: ['你是我，还是我的倒影？', '你倒过来看看，就知道了。'],
  lovelace: ['你的下一步，我已经写在卡上了。', '巧了，这句话我也写过。'], mendeleev: ['同一个格子，坐不下两个人。', '那就得有一个，挪到下一行去。'],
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
  franklin: '云散了，富兰克林把风筝线一圈圈绕回木棍上，又给电学馆的屋顶装上一根尖尖的铁杆。下次打雷，大家可以睡个好觉。',
  alhazen: '海什木关上门，只留墙上一个小孔。对手们排着队进来，看外面的世界倒着映在墙上，没有人急着说话。',
  lovelace: '最后一张孔卡走完，机器停了下来。洛芙莱斯把整叠卡片从头到尾翻了一遍，在空白处写下：这里还可以更快。',
  mendeleev: '门捷列夫把纸牌一张张收回桌上，横着排，竖着排。有几个格子还空着，他用铅笔轻轻画了个圈，留给后来的人。',
};
export const LEGS = 8;
