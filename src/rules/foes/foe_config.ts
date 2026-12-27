// 敵の強さ、攻撃、種類ごとの違い
import { rnd } from '../game_state';
import type { Attack } from '../types';
import type { FoeType } from '../../stage/types';
import type { Fighter, Foe } from './foe';

/** 種類ごとの強さ */
export interface FoeStats {
  hp: number;
  r: number;
  h: number;
  spd: number;
  /** 気づく距離 */
  see: number;
  /** ひるむまでに受けられる衝撃 */
  poise: number;
  mass: number;
  /** 倒した時の火の粉 */
  gain: number;
  fly?: number;
}
export const FOE_STATS: Record<FoeType, FoeStats> = {
  soldier: { hp: 62, r: 0.33, h: 1.55, spd: 3.5, see: 7.6, poise: 1, mass: 1, gain: 42 },
  shield: { hp: 84, r: 0.42, h: 1.6, spd: 2.7, see: 7.2, poise: 2, mass: 1.5, gain: 70 },
  archer: { hp: 36, r: 0.3, h: 1.8, spd: 3, see: 12, poise: 1, mass: 0.9, gain: 55 },
  thrower: { hp: 42, r: 0.4, h: 1.4, spd: 3.2, see: 9.5, poise: 1, mass: 1, gain: 55 },
  watch: { hp: 265, r: 0.4, h: 2, spd: 3.8, see: 9, poise: 4, mass: 2.2, gain: 520 },
  moth: { hp: 9, r: 0.3, h: 0.5, spd: 4.6, see: 7, poise: 1, mass: 0.5, gain: 9, fly: 1 },
  angler: { hp: 66, r: 0.5, h: 1, spd: 5.4, see: 8, poise: 2, mass: 1.2, gain: 90 },
  golem: { hp: 430, r: 0.85, h: 3, spd: 2.05, see: 2.7, poise: 99, mass: 9, gain: 1000 },
  boss: { hp: 1500, r: 1.15, h: 3.4, spd: 4, see: 99, poise: 999, mass: 14, gain: 4000 },
};
export const FOE_ATTACKS: Record<Fighter, Attack[]> = {
  soldier: [
    { k: 0, wind: 0.56, hit: 0.12, rec: 0.56, dmg: 28, reach: 1.72, half: 0.72, lunge: 1.35, push: 6, range: 2.85 },
    { k: 1, wind: 0.46, hit: 0.12, rec: 0.5, dmg: 24, reach: 1.68, half: 1.1, lunge: 1.0, push: 5, range: 2.3 },
  ],
  shield: [
    {
      k: 0,
      wind: 0.6,
      hit: 0.15,
      rec: 0.74,
      dmg: 18,
      reach: 1.35,
      half: 0.85,
      lunge: 1.9,
      push: 10.5,
      edge: 1,
      range: 2.6,
    },
    { k: 1, wind: 0.6, hit: 0.12, rec: 0.6, dmg: 31, reach: 2.65, half: 0.3, lunge: 0.6, push: 5, range: 3.0 },
  ],
  watch: [
    { k: 0, wind: 0.52, hit: 0.14, rec: 0.32, dmg: 33, reach: 2.6, half: 1.35, lunge: 1.4, push: 8, range: 3.2 },
    { k: 1, wind: 0.45, hit: 0.14, rec: 0.56, dmg: 30, reach: 2.6, half: 1.35, lunge: 1.2, push: 8, range: 3 },
    { k: 2, wind: 0.76, hit: 0.2, rec: 0.8, dmg: 42, reach: 2.4, half: 0.3, lunge: 4.6, push: 12, edge: 1, range: 6 },
  ],
  golem: [
    { k: 0, wind: 0.95, hit: 0.16, rec: 0.95, dmg: 52, slam: 1.8, off: 2.0, lunge: 0.6, push: 9, range: 3.2 },
    { k: 1, wind: 0.76, hit: 0.22, rec: 0.75, dmg: 40, reach: 2.8, half: 1.6, lunge: 0.8, push: 11, range: 2.8 },
    { k: 2, wind: 0.66, hit: 0.12, rec: 0.65, dmg: 34, slam: 2.55, off: 0, lunge: 0, push: 11, range: 9 },
  ],
  angler: [{ k: 0, wind: 0.48, hit: 0.3, rec: 0.72, dmg: 32, leap: 1, push: 8, range: 4 }],
  moth: [{ k: 0, wind: 0.47, hit: 0.42, rec: 0.6, dmg: 11, dive: 1, push: 3, range: 3.2 }],
};
// 種類ごとの、強さ以外の違い。書いていない項目は BASE の値になる（絵の違いは view/scene の LOOK）
const PINK = [0xff6a9c, 0xe0256e, 0x4a3a5c, 0xffd3de],
  STONE = [0x8c87a4, 0x6b6686, 0xffffff];
/** 種類ごとの、強さ以外の違い */
interface FoeKind {
  husk: number;
  seeZ: number;
  keep: number;
  turn: number;
  hold: number;
  rush: number;
  second: number;
  rest: (f: Foe) => number;
  afterStun: () => number;
  ph: number;
  stride: number;
  foot: string;
  swing: string;
  blood: number[];
  shards: number[];
  die: string;
  beaten: string | null;
}
const BASE: FoeKind = {
  husk: 0, // these take one with a lantern on his neck for one of their own
  seeZ: 4.5, // 高さの違いがこれより大きい相手には気づかない
  keep: 19, // 持ち場からこれより離れると帰る
  turn: 6.5, // 構えている間に向きを変える速さ
  hold: 2.3, // 順番を待つ間の間合い
  rush: 1.68, // 走る相手を追う時の速さの倍率
  second: 0, // 1 撃目に続けて 2 撃目を出しやすいか
  rest: () => 0.4 + rnd(0.8), // 攻撃の後の休み
  afterStun: () => 0.1 + rnd(0.35),
  ph: 2.9, // 歩く足の速さ
  stride: 1.1, // 足音の間隔
  foot: 'fstep',
  swing: 'eswing',
  blood: PINK,
  shards: [0xff6a9c, 0xffd3de, 0x4a3a5c, 0x8d7894],
  die: 'kill',
  beaten: null, // 倒した時に出す言葉
};
const DIFF: Record<FoeType, Partial<FoeKind>> = {
  soldier: { husk: 1, second: 0.38 },
  shield: { husk: 1, hold: 2.5, rush: 1.95, afterStun: () => 0.15 },
  archer: { husk: 1, seeZ: 9, rest: (f) => (f.d.big ? 1.1 : 1.3 + rnd(0.8)) },
  thrower: { husk: 1, seeZ: 9, rest: () => 1.2 + rnd(0.9) },
  watch: { hold: 3.3, second: 0.72, rest: () => 0.35 + rnd(0.6), die: 'killBig', beaten: '夜番を倒した' },
  moth: {},
  angler: { rest: () => 0.5 + rnd(0.8) },
  golem: {
    keep: 14,
    turn: 2.6,
    rest: (f) => (f.armor ? 0.6 : 0.3) + rnd(0.45),
    ph: 1.7,
    stride: 1.5,
    foot: 'stomp',
    swing: 'golemSwing',
    blood: STONE,
    shards: [0x8c87a4, 0x6b6686, 0xff6a9c],
    die: 'killBig',
    beaten: '偽りの灯籠を砕いた',
  },
  boss: {},
};
export const FOE_KINDS = Object.fromEntries(
  Object.entries(DIFF).map(([type, difference]) => [type, { ...BASE, ...difference }]),
) as Readonly<Record<FoeType, FoeKind>>;
