/** Plain-data battle state: it can be copied, compared, replayed and sent over a wire. */
export const B = { L: 1, R: 2, U: 4, D: 8, J: 16, K: 32, DASH: 64, SK: 128, SP: 256, AS: 512 } as const;
export const BTN = [B.J, B.K, B.DASH, B.SK, B.SP, B.AS] as const;
export type Level = 'S' | 'C' | 'H' | 'B';            // light, cold light, heavy, blast
export interface Hit {
  t: [number, number]; box: [number, number, number, number];     // x (forward), y (up), w, h from the feet
  dmg: number; stun: number; kb: [number, number]; hs: number; lv: Level;
  fly?: boolean; every?: number; gd?: number; brk?: boolean; hard?: boolean; float?: number; low?: boolean; bind?: boolean;
}
export interface Move {
  name: string; key: string; n: number; cat: 0 | 1 | 2 | 3;        // normal, command normal, skill, super
  hits?: Hit[]; cancel?: number; chain?: string; cost?: number; frz?: [number, number];
  mot?: [number, number, number, number?][]; inv?: [number, number]; arm?: [number, number]; air?: boolean; toAir?: boolean;
  spawn?: [number, string, number, number][]; grav?: number; landLag?: number; slam?: number; fx?: [number, string, number, number, number?][]; se?: [number, string][]; hurt?: [number, number]; jc?: boolean; loopFrom?: number;
}
export interface ProjSpec {
  life: number; box: [number, number, number, number]; hit?: Omit<Hit, 't' | 'box'>; from?: number; to?: number; max: number; vx?: number; vy?: number; g?: number; roll?: boolean; home?: number; pull?: [number, number]; one?: boolean; sup?: boolean; ring?: number; aid?: boolean; solid?: boolean; last?: Partial<Hit>;
}
export interface FighterDef {
  id: string; name: string; title: string; years: string; camp: 'gewu' | 'wanxiang'; field: string; note: string; color: string; color2: string;
  speed: number; jump: number; weight: number; moves: Record<string, Move>; trans: { name: string; text: string };
  intro: string; win: string; fact: string; tips: string[];
}
/** An assistant that a fighter calls in: it arrives, acts once and leaves. */
export interface AidDef { id: string; name: string; title: string; years: string; field: string; color: string; act: string; text: string; fact: string; n: number; dx: number; spawn: [number, string, number, number][]; fx?: [number, string, number, number, number?][]; se?: [number, string][] }
export interface Aid { t: number; x: number; y: number; face: 1 | -1 }
export interface Plat { x0: number; x1: number; y: number }
export type State = 'intro' | 'idle' | 'run' | 'air' | 'land' | 'dash' | 'guard' | 'guardhit' | 'move' | 'hurt' | 'fly' | 'bounce' | 'lie' | 'getup' | 'tech' | 'stun' | 'burst' | 'phase' | 'trans' | 'win' | 'ko';
export interface Fighter {
  i: 0 | 1; id: string; x: number; y: number; vx: number; vy: number; face: 1 | -1; st: State; t: number; mv: string; an: string; at: number;
  hp: number; red: number; qi: number; sta: number; stCd: number; tired: boolean; jumps: number; adash: number; airUse: number;
  hs: number; stun: number; inv: number; plat: boolean; dropT: number; hits: number[]; con: number; next: string;
  cN: number; cD: number; cSup: boolean; cT: number; cUse: string[]; cLast: string; safe: boolean; hard: boolean; float: number; bnc: number; gface: number;
  tr: boolean; trCd: number; taken: number; buf: number[]; bdir: number[]; held: number; px: number; py: number; mid: number; techT: number; ghost: number; wins: number;
  help: string; aq: number; aid: Aid | null; up: boolean;
}
export interface Proj { id: number; k: string; o: 0 | 1; x: number; y: number; vx: number; vy: number; face: 1 | -1; t: number; n: number; last: number; a: number; tx: number; ty: number; dead: number; dmg: number }
export interface Ev { k: string; x?: number; y?: number; i?: number; s?: string; v?: number; f?: number; d?: number; r?: number }
export type Phase = 'intro' | 'fight' | 'ko' | 'over';
export interface Rules { rounds: number; time: number; train?: boolean; inf?: boolean }
export interface World { t: number; ph: Phase; pt: number; time: number; round: number; f: [Fighter, Fighter]; pr: Proj[]; nid: number; frz: number; slow: boolean; by: number; ev: Ev[]; rules: Rules; winner: number; last: number }
