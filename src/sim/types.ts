/** Plain-data battle state: it can be copied, compared, replayed and sent over a wire. */
export const B = { L: 1, R: 2, U: 4, D: 8, J: 16, K: 32, DASH: 64, SK: 128, SP: 256, AS: 512 } as const;
export const BTN = [B.J, B.K, B.DASH, B.SK, B.SP, B.AS] as const;
export type Level = 'S' | 'C' | 'E' | 'H' | 'B';      // light, cold light, electric, heavy, blast
export interface Hit {
  t: [number, number]; box: [number, number, number, number];     // x (forward), y (up), w, h from the feet
  dmg: number; stun: number; kb: [number, number]; hs: number; lv: Level;
  fly?: boolean; every?: number; gd?: number; brk?: boolean; hard?: boolean; float?: number; low?: boolean; bind?: boolean;
  /** Leaves this many marks on the foe. */ mark?: number; /** Spends the marks for this much extra damage each. */ burn?: number; /** Struck from at least this far away, the blow is heavier. */ tip?: number;
}
export interface Move {
  name: string; key: string; n: number; cat: 0 | 1 | 2 | 3;        // normal, command normal, skill, super
  hits?: Hit[]; cancel?: number; chain?: string; cost?: number; frz?: [number, number];
  mot?: [number, number, number, number?][]; inv?: [number, number]; arm?: [number, number]; air?: boolean; toAir?: boolean;
  spawn?: [number, string, number, number][]; grav?: number; landLag?: number; slam?: number; fx?: [number, string, number, number, number?][]; se?: [number, string][]; hurt?: [number, number]; jc?: boolean; loopFrom?: number;
  /** While the first kind of shot is out, this move becomes the second one. */ swap?: [string, string];
  /** At a tick, turns one's own shot of a kind into another. */ boom?: [number, string, string];
  /** The same for a second kind. */ boom2?: [number, string, string];
  /** Struck between these ticks, the fighter takes nothing and answers with the named move. */ ctr?: [number, number, string]; hidden?: boolean;
  /** Pressing a button again during the move goes on to another one: button, move, first tick, only after a clean hit. */ then?: ['J' | 'U' | 'I', string, number, boolean?][];
  /** Shots that come near between these ticks fly back at whoever sent them. */ refl?: [number, number];
  /** A throw: where the victim is carried (tick, forward, up) until the last entry lets go. */ grab?: [number, number, number][];
  /** Lands beside the foe: tick, distance in front of it (negative is behind), height above it, how far it reaches. */ warp?: [number, number, number, number];
  /** Shot set off where a dive lands. */ crash?: string;
  /** An image standing on the stage joins in: tick, the shot it makes. */ echo?: [number, string];
  /** At a tick, changes places with one's own shot of this kind. */ trade?: [number, string];
  /** Punches this instruction into the card (1 ahead, 2 up, 3 low, 4 heavy). */ punch?: number;
  /** Which form the move takes, by the element whose turn it is. */ deal?: string[]; /** Picks that element up. */ draws?: boolean;
  /** With three elements in hand: the form for three of each kind, and for a mixed hand. */ cast?: string[];
  /** Large effects: tick, name, forward, up, size in percent. */ big?: [number, string, number, number, number?][];
}
export interface ProjSpec {
  life: number; box: [number, number, number, number]; hit?: Omit<Hit, 't' | 'box'>; from?: number; to?: number; max: number; vx?: number; vy?: number; g?: number; roll?: boolean; home?: number; pull?: [number, number]; one?: boolean; sup?: boolean; ring?: number; aid?: boolean; solid?: boolean; last?: Partial<Hit>;
  /** Stops this many enemy shots and bars the way on foot. */ wall?: number;
  /** Flight time of a lobbed shot that is aimed at the foe. */ lob?: number;
  /** Stays where it is put, untouched by other shots. */ still?: boolean;
  /** Appears on the foe, no further away than this. */ onFoe?: number;
  /** Bursts into another shot when it lands or strikes. */ burst?: string;
  /** With onFoe: the forward offset is kept, so several fall side by side. */ spread?: boolean;
  /** Until this tick, a foe that was hit is drawn to its middle. */ drag?: number;
  /** Bursts into another shot once a foe comes this close. */ mine?: [number, string];
  /** How many can be out at once; the oldest gives way. */ many?: number;
  /** Slows down until this tick, then flies back to its owner. */ turn?: number;
  /** Swings from a point: how far to each side, ticks per full swing, length of the line. */ swing?: [number, number, number];
  /** A homing shot hangs beside its owner for this long first. */ wait?: number;
  /** Rides the wind: speed when its owner leans to a side, height, ticks until it carries a full charge. */ kite?: [number, number, number];
  /** Repeats what its owner does. */ image?: boolean; /** Carries out the punched instructions: first tick, ticks between them. */ engine?: [number, number];
  /** One blow of the foe knocks it out. */ frail?: boolean; /** Set off in the air, it still starts at the ground. */ ground?: boolean;
}
export interface FighterDef {
  id: string; name: string; title: string; years: string; camp: 'gewu' | 'wanxiang'; field: string; note: string; color: string; color2: string;
  /** Scales every blow of this fighter. */ pow: number; speed: number; jump: number; weight: number; moves: Record<string, Move>; /** marks: most at once, how long they last, extra damage for each. */ marks?: [number, number, number];
  /** Jumps before landing, falling speed while jump is held, moves per flight. */ jumps?: number; glide?: number; airMax?: number;
  /** shot: hits call a shot. armor: takes a blow without stopping. free: dashes cost nothing. mark: every normal marks and marks stay. tick: a shot falls on the foe every cd ticks. wing: more jumps, stronger air moves. lever: every blow counts as struck from far away. sky: the kite stays up after a strike and charges faster. twin: an image is always there and cannot be broken. loop: the punched card is kept and runs faster. law: every element drawn is the same as the first. */
  trans: { name: string; text: string; kind: 'shot' | 'armor' | 'free' | 'mark' | 'tick' | 'wing' | 'lever' | 'sky' | 'twin' | 'loop' | 'law'; shot?: string; cd: number; dx?: number; dy?: number };
  /** How the computer plays this fighter. */ ai: AiPlan;
  intro: string; win: string; fact: string; tips: string[];
}
/** [weight, keys]. Keys are written as on the keyboard: W S for up and down, F forward, R back, J K L U I O; a number holds them that long, a space starts the next press. */
export type Pick = [number, string];
export interface AiPlan {
  heavy?: boolean; /** How long it waits between actions at each level, 1 is normal. */ pace: [number, number, number, number]; /** How much more or less often it opens with a choice at each level. */ lean?: Record<string, number[]>; /** The same against one particular opponent, on top of lean. */ vs?: Record<string, Record<string, number[]>>;
  near: Pick[]; mid: Pick[]; far: Pick[]; /** What follows a move that hit. */ route: Record<string, Pick[]>; sup: Record<string, string>;
  /** Sets off its own trap when the foe is this close to it. */ trap?: [string, string, number]; /** Its I sets these off when the foe stands near one. */ boom?: string; /** Answers a threat. */ ctr?: string; /** Answers a shot. */ wall?: string; /** Holds S+U back until this much is gathered. */ save?: number;
}
/** An assistant that a fighter calls in: it arrives, acts once and leaves. */
export interface AidDef { id: string; name: string; title: string; years: string; field: string; color: string; act: string; text: string; fact: string; n: number; dx: number; spawn: [number, string, number, number][]; fx?: [number, string, number, number, number?][]; se?: [number, string][] }
export interface Aid { t: number; x: number; y: number; face: 1 | -1 }
export interface Plat { x0: number; x1: number; y: number }
export type State = 'intro' | 'idle' | 'run' | 'air' | 'land' | 'dash' | 'guard' | 'guardhit' | 'move' | 'hurt' | 'fly' | 'bounce' | 'lie' | 'getup' | 'tech' | 'stun' | 'held' | 'burst' | 'phase' | 'trans' | 'win' | 'ko';
export interface Fighter {
  i: 0 | 1; id: string; max: number; atk: number; x: number; y: number; vx: number; vy: number; face: 1 | -1; st: State; t: number; mv: string; an: string; at: number;
  hp: number; red: number; qi: number; sta: number; stCd: number; tired: boolean; jumps: number; adash: number; airUse: number;
  hs: number; stun: number; inv: number; plat: boolean; dropT: number; hits: number[]; con: number; next: string;
  cN: number; cD: number; /** the heaviest weight in the combination so far (0 plain, 1 special, 2 great special) and what the running special counts for */ cSup: 0 | 1 | 2; cS: number; cT: number; cUse: string[]; cLast: string; safe: boolean; hard: boolean; float: number; bnc: number; gface: number;
  tr: boolean; trCd: number; taken: number; buf: number[]; bdir: number[]; held: number; px: number; py: number; mid: number; techT: number; ghost: number; wins: number; side: Side; /** Healing that has not yet made a whole point. */ sip: number;
  help: string; aq: number; /** Techniques used since the foe was last free. */ did: string[]; aid: Aid | null; up: boolean; /** Marks a foe has left on this fighter, and how long they still last. */ mk: number; mkT: number; /** Punched instructions or drawn elements, oldest first. */ deck: number[];
}
export interface Proj { id: number; k: string; o: 0 | 1; x: number; y: number; vx: number; vy: number; face: 1 | -1; t: number; n: number; last: number; a: number; tx: number; ty: number; dead: number; dmg: number }
export interface Ev { k: string; x?: number; y?: number; i?: number; s?: string; v?: number; f?: number; d?: number; r?: number; /** weight of a blow: 0 plain, 1 special, 2 great special */ u?: number }
export type Phase = 'intro' | 'fight' | 'ko' | 'over';
export interface MapDef { id: string; name: string; plats: Plat[] }
/** Handicaps and help for one side. hp and atk scale it; ever keeps it transformed; dark draws it as a shadow. */
export interface Side {
  hp?: number; atk?: number; ever?: boolean; dark?: boolean; /** Health, energy and assistant it walks in with. */ now?: number; qi?: number; aq?: number;
  /** Factors: damage taken, energy gained, assistant charge, stamina spent, energy a transformation burns. */ def?: number; gain?: number; aid?: number; sta?: number; long?: number;
  /** Shares: of the damage dealt that heals, of extra damage below three tenths of health. */ leech?: number; rage?: number;
}
export interface Rules { rounds: number; time: number; train?: boolean; inf?: boolean; map?: string; team?: [string[], string[]]; side?: [Side, Side]; heal?: number; /** Which foe of an endless run this is; time 0 means no clock. */ nth?: number }
/** Members fight one after another; at is the one on stage. */
export interface Team { ids: string[]; at: number }
export interface World { t: number; ph: Phase; pt: number; time: number; round: number; f: [Fighter, Fighter]; pr: Proj[]; nid: number; frz: number; slow: number; by: number; /** ticks the whole world still stands after a heavy blow, and when that last ended */ imp: number; impAt: number; ev: Ev[]; rules: Rules; winner: number; last: number; map: string; team: [Team, Team] | null }
