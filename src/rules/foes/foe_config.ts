// 敵の強さ、攻撃、種類ごとの違い
import { random } from '../game_state';
import type { Attack } from '../types';
import type { FoeType } from '../../stage/types';
import type { Fighter, Foe } from './foe';

/** 種類ごとの強さ */
export interface FoeStats {
  health: number;
  radius: number;
  height: number;
  speed: number;
  /** 気づく距離 */
  sight: number;
  /** ひるむまでに受けられる衝撃 */
  poise: number;
  mass: number;
  /** 倒した時の火の粉 */
  gain: number;
  fly?: number;
}
export const FOE_STATS: Record<FoeType, FoeStats> = {
  soldier: { health: 62, radius: 0.33, height: 1.55, speed: 3.5, sight: 7.6, poise: 1, mass: 1, gain: 42 },
  shield: { health: 84, radius: 0.42, height: 1.6, speed: 2.7, sight: 7.2, poise: 2, mass: 1.5, gain: 70 },
  archer: { health: 36, radius: 0.3, height: 1.8, speed: 3, sight: 12, poise: 1, mass: 0.9, gain: 55 },
  thrower: { health: 42, radius: 0.4, height: 1.4, speed: 3.2, sight: 9.5, poise: 1, mass: 1, gain: 55 },
  digger: { health: 98, radius: 0.42, height: 1.7, speed: 2.5, sight: 6.6, poise: 2, mass: 1.6, gain: 78 },
  sexton: { health: 900, radius: 0.75, height: 2.6, speed: 2.8, sight: 13, poise: 99, mass: 9, gain: 2500 },
  watch: { health: 265, radius: 0.4, height: 2, speed: 3.8, sight: 9, poise: 4, mass: 2.2, gain: 520 },
  moth: { health: 9, radius: 0.3, height: 0.5, speed: 4.6, sight: 7, poise: 1, mass: 0.5, gain: 9, fly: 1 },
  angler: { health: 66, radius: 0.5, height: 1, speed: 5.4, sight: 8, poise: 2, mass: 1.2, gain: 90 },
  golem: { health: 430, radius: 0.85, height: 3, speed: 2.05, sight: 2.7, poise: 99, mass: 9, gain: 1000 },
  boss: { health: 1500, radius: 1.15, height: 3.4, speed: 4, sight: 99, poise: 999, mass: 14, gain: 4000 },
};
/** 画面の下に体力の棒が出る敵の名前 */
export const BOSS_NAMES = { boss: '火喰鳥', sexton: '墓守' } as const;
export const FOE_ATTACKS: Record<Fighter, Attack[]> = {
  soldier: [
    {
      index: 0,
      windup: 0.56,
      active: 0.12,
      recovery: 0.56,
      damage: 28,
      reach: 1.72,
      half: 0.72,
      lunge: 1.35,
      push: 6,
      range: 2.85,
      weapon: 'sword',
    },
    {
      index: 1,
      windup: 0.46,
      active: 0.12,
      recovery: 0.5,
      damage: 24,
      reach: 1.68,
      half: 1.1,
      lunge: 1.0,
      push: 5,
      range: 2.3,
      weapon: 'sword',
    },
  ],
  shield: [
    {
      index: 0,
      windup: 0.6,
      active: 0.15,
      recovery: 0.74,
      damage: 18,
      reach: 1.35,
      half: 0.85,
      lunge: 1.9,
      push: 10.5,
      edge: 1,
      range: 2.6,
      weapon: 'shove',
    },
    {
      index: 1,
      windup: 0.6,
      active: 0.12,
      recovery: 0.6,
      damage: 31,
      reach: 2.65,
      half: 0.3,
      lunge: 0.6,
      push: 5,
      range: 3.0,
      weapon: 'spear',
    },
  ],
  digger: [
    {
      index: 0,
      windup: 0.86,
      active: 0.13,
      recovery: 1,
      damage: 40,
      slam: 1,
      offset: 1.5,
      impact: 'spade',
      lunge: 1,
      push: 7,
      range: 2.7,
    },
    {
      index: 1,
      windup: 0.6,
      active: 0.14,
      recovery: 0.7,
      damage: 27,
      reach: 1.95,
      half: 1.2,
      lunge: 0.8,
      push: 7,
      range: 2.4,
      weapon: 'spade',
    },
  ],
  sexton: [
    // 振り下ろし。鋤が床に刺さる
    {
      index: 0,
      windup: 0.95,
      active: 0.14,
      recovery: 0.85,
      damage: 48,
      slam: 1.4,
      offset: 2.5,
      impact: 'spade',
      lunge: 0.8,
      push: 9,
      range: 4,
    },
    // 横払い。懐に入れば当たらない
    {
      index: 1,
      windup: 0.78,
      active: 0.2,
      recovery: 0.65,
      damage: 38,
      reach: 3.6,
      half: 1.5,
      inner: 1.75,
      lunge: 0.5,
      push: 10,
      range: 3.6,
      weapon: 'spade',
    },
    // 返しの横払い
    {
      index: 2,
      windup: 0.52,
      active: 0.2,
      recovery: 0.9,
      damage: 34,
      reach: 3.6,
      half: 1.5,
      inner: 1.75,
      lunge: 0.7,
      push: 10,
      range: 3.6,
      weapon: 'spade',
    },
    // 土かけ。懐の相手を突き放す
    {
      index: 3,
      windup: 0.56,
      active: 0.16,
      recovery: 0.5,
      damage: 26,
      reach: 3.2,
      half: 0.6,
      push: 13,
      edge: 1,
      range: 2.4,
      weapon: 'soil',
    },
    { index: 4, windup: 0.9, active: 0.14, recovery: 0.7, damage: 36, hurl: 1, range: 12 },
    // 退きながらの振り下ろし。懐に入り続ける相手に、鋤の先を当てる
    {
      index: 5,
      windup: 0.9,
      active: 0.14,
      recovery: 0.75,
      damage: 48,
      slam: 1.4,
      offset: 2.5,
      impact: 'spade',
      stepBack: 4.6,
      push: 9,
      range: 1.75,
    },
    // 突き。背負子を捨てた後に、離れた相手へ踏みこむ
    {
      index: 6,
      windup: 0.72,
      active: 0.24,
      recovery: 0.85,
      damage: 40,
      reach: 3.3,
      half: 0.3,
      lunge: 4.6,
      push: 11,
      range: 8.5,
      weapon: 'spade',
    },
  ],
  watch: [
    {
      index: 0,
      windup: 0.52,
      active: 0.14,
      recovery: 0.32,
      damage: 33,
      reach: 2.6,
      half: 1.35,
      lunge: 1.4,
      push: 8,
      range: 3.2,
      weapon: 'greatsword',
    },
    {
      index: 1,
      windup: 0.45,
      active: 0.14,
      recovery: 0.56,
      damage: 30,
      reach: 2.6,
      half: 1.35,
      lunge: 1.2,
      push: 8,
      range: 3,
      weapon: 'greatsword',
    },
    {
      index: 2,
      windup: 0.76,
      active: 0.2,
      recovery: 0.8,
      damage: 42,
      reach: 2.4,
      half: 0.3,
      lunge: 4.6,
      push: 12,
      edge: 1,
      range: 6,
      weapon: 'greatsword',
    },
  ],
  golem: [
    {
      index: 0,
      windup: 0.95,
      active: 0.16,
      recovery: 0.95,
      damage: 52,
      slam: 1.8,
      offset: 2.0,
      lunge: 0.6,
      push: 9,
      range: 3.2,
    },
    {
      index: 1,
      windup: 0.76,
      active: 0.22,
      recovery: 0.75,
      damage: 40,
      reach: 2.8,
      half: 1.6,
      lunge: 0.8,
      push: 11,
      range: 2.8,
      weapon: 'stoneArm',
    },
    {
      index: 2,
      windup: 0.66,
      active: 0.12,
      recovery: 0.65,
      damage: 34,
      slam: 2.55,
      offset: 0,
      lunge: 0,
      push: 11,
      range: 9,
    },
  ],
  angler: [{ index: 0, windup: 0.48, active: 0.3, recovery: 0.72, damage: 32, leap: 1, push: 8, range: 4 }],
  moth: [{ index: 0, windup: 0.47, active: 0.42, recovery: 0.6, damage: 11, dive: 1, push: 3, range: 3.2 }],
};
// 種類ごとの、強さ以外の違い。書いていない項目は BASE の値になる（絵の違いは view/scene の LOOK）
const PINK = [0xff6a9c, 0xe0256e, 0x4a3a5c, 0xffd3de],
  STONE = [0x8c87a4, 0x6b6686, 0xffffff];
/** 種類ごとの、強さ以外の違い */
interface FoeKind {
  husk: number;
  sightHeight: number;
  keep: number;
  turn: number;
  hold: number;
  rush: number;
  second: number;
  rest: (foe: Foe) => number;
  afterStun: () => number;
  strideRate: number;
  stride: number;
  foot: string;
  swing: string;
  blood: number[];
  shards: number[];
  die: string;
  beaten: string | null;
  /** 火の入った灯籠へ行き、土をかける秒数。0 なら行かない */
  buries: number;
}
const BASE: FoeKind = {
  husk: 0, // these take one with a lantern on his neck for one of their own
  sightHeight: 4.5, // 高さの違いがこれより大きい相手には気づかない
  keep: 19, // 持ち場からこれより離れると帰る
  turn: 6.5, // 構えている間に向きを変える速さ
  hold: 2.3, // 順番を待つ間の間合い
  rush: 1.68, // 走る相手を追う時の速さの倍率
  second: 0, // 1 撃目に続けて 2 撃目を出しやすいか
  rest: () => 0.4 + random(0.8), // 攻撃の後の休み
  afterStun: () => 0.1 + random(0.35),
  strideRate: 2.9, // 歩く足の速さ
  stride: 1.1, // 足音の間隔
  foot: 'fstep',
  swing: 'eswing',
  blood: PINK,
  shards: [0xff6a9c, 0xffd3de, 0x4a3a5c, 0x8d7894],
  die: 'kill',
  beaten: null, // 倒した時に出す言葉
  buries: 0,
};
const DIFFERENCES: Record<FoeType, Partial<FoeKind>> = {
  soldier: { husk: 1, second: 0.38 },
  shield: { husk: 1, hold: 2.5, rush: 1.95, afterStun: () => 0.15 },
  archer: { husk: 1, sightHeight: 9, rest: (foe) => (foe.definition.big ? 1.1 : 1.3 + random(0.8)) },
  thrower: { husk: 1, sightHeight: 9, rest: () => 1.2 + random(0.9) },
  digger: { husk: 1, hold: 2.7, rest: () => 0.6 + random(0.9), strideRate: 2.4, stride: 1, buries: 2.5 },
  sexton: {
    keep: 15,
    turn: 3.4,
    rest: (foe) => (foe.unloaded ? 0.05 : 0.15) + random(0.3),
    strideRate: 1.9,
    stride: 1.35,
    foot: 'stomp',
    swing: 'golemSwing',
    die: 'killBig',
    beaten: '墓守が 灯を取り戻した',
    buries: 2.4,
  },
  watch: { hold: 3.3, second: 0.72, rest: () => 0.35 + random(0.6), die: 'killBig', beaten: '夜番を倒した' },
  moth: {},
  angler: { rest: () => 0.5 + random(0.8) },
  golem: {
    keep: 14,
    turn: 2.6,
    rest: (foe) => (foe.armor ? 0.6 : 0.3) + random(0.45),
    strideRate: 1.7,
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
  Object.entries(DIFFERENCES).map(([type, difference]) => [type, { ...BASE, ...difference }]),
) as Readonly<Record<FoeType, FoeKind>>;
