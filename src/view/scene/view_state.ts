// 描く側の状態。ルールはこれを読まない
import { lerp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import type { Stage } from '../art/characters';
import type { Gfx, Env, Sprite } from '../webgl/renderer';
import type { Atlas, Cell } from '../art/tiles';
import type { Prop, Light, Region, CameraTarget } from '../../stage/types';
import type { Point3, Vec3, Vec4, Vec2 } from '../../math/vector';

/** 置物を描くための値。p は game の物、ほかは描くための値（a: 絵、sk: 空の明るさ、mk と on: 記憶の灯籠のともり具合） */
export interface Deco {
  p: Prop;
  a: Cell;
  sk: number;
  mk: number;
  on: number;
}
/** 空気に漂う物 */
export interface Mote {
  x: number;
  /** 画面の縦の位置（y - z） */
  s: number;
  t: number;
  k: 'petal' | 'spore' | 'mist' | 'ember' | 'dust';
  /** 残りの時間 */
  l: number;
  h: number;
}
/** 近づくと飛び立つ小鳥 */
interface Bird extends Point3 {
  /** とまる場所 */
  hx: number;
  hy: number;
  hz: number;
  i: number;
  /** 飛び立ってからの時間 */
  fly: number;
  dir: number;
  away?: number;
}
interface Particle extends Point3 {
  vx: number;
  vy: number;
  vz: number;
  life: number;
  t: number;
  size: number;
  c: number;
  g: number;
  drag: number;
  em: number;
  floor: number;
  sway: number;
  fade: number;
  kind?: 'fire';
}
/** 光。d: 画面の中心からの遠さ */
export type SortedLight = Light & { d?: number };
/** 広場の頭上の橋と階段。部屋の天井と同じように消す */
export interface Over {
  name: 'over';
}
/** 切り口の形を持つ場所。'slice' は、地面の断面を見せている間 */
type Cut = Region | Over | 'slice' | null;
/** 描くためだけの値。物ごとに own() で引く */
interface Look {
  /** 前の tick の位置 */
  px?: number;
  py?: number;
  pz?: number;
  /** 壁に隠れているかと、次に調べるまでの時間 */
  occ?: boolean;
  occT?: number;
  /** 空の明るさと、測ったコマ */
  sk?: number;
  skT?: number;
  /** 泥に沈んだ深さ */
  sink?: number;
  /** 経った時間 */
  t?: number;
  /** 見えている割合 0..1 */
  v?: number;
  k?: number;
  /** 旗の揺れの進み */
  a?: number;
}
/** 縁に立った時の、落ちた先の知らせ。src/view/ui/play_display.ts が描く */
export interface EdgeMark extends Point3 {
  k: number;
  c: Vec3;
  dead: boolean;
  look: boolean;
  loss: number;
}
/** 描く側の、ただ一つの状態。ルールはこれを読まない */
export interface View {
  t: number;
  dt: number;
  canvas: HTMLCanvasElement;
  g: Gfx;
  at: Atlas;
  stage: Stage;
  /** 0: 軽い、1、2: きれい */
  quality: number;
  /** 画質を自動で下げない */
  noAuto?: number;
  env: Env;
  /** 画面の明るさ（設定） */
  lum: number;
  /** 揺れの大きさ（設定） */
  shakeK: number;
  dpr: number;

  // ---- カメラ
  cam: { x: number; y: number; ox: number; oy: number; zoom: number; to: number };
  baseW: number;
  baseH: number;
  /** 引いて見せる倍率の上限 */
  big: number;
  /** 横に見せるタイルの数の下限 */
  minTiles: number;
  /** 写す範囲の左上と大きさ（ドット） */
  x0: number;
  y0: number;
  vw: number;
  vh: number;
  /** 見ている所 */
  fx: number;
  fy: number;
  /** ルールに渡す、写っている範囲 */
  view: Vec4 | null;
  /** カメラを決まった所に置く */
  override: { x: number; s: number; zoom: number } | null;
  lastTo: CameraTarget | null;
  /** 1: 次のコマは、滑らかに動かさず切り替える */
  snap: number;
  jump: number;
  /** 1 の間は、動きをすべて終わった形にする（道具とテスト） */
  jumped?: number;
  first: number;
  /** 1 の間は、画面を揺らさない。1 の間は、縁を暗くしない（写真） */
  still: number;
  flat: number;
  /** 縁からのぞき込む向きと度合い */
  peek: Vec2;
  peekT: number;
  /** 部屋の広い方への寄せ方と、次に測るまでのコマ数 */
  rc: Vec2;
  rcT: number;
  rcR: Region | null;

  // ---- ステージ
  built: number;
  blocks: Deco[][];
  mems: Deco[];
  memN: number;
  ambient: (Point3 & { i: number })[];
  birds: Bird[];
  amb: Mote[];
  parts: Particle[];

  // ---- 切り口
  region: Cut | undefined;
  clip0: Uint8Array;
  curClip: Uint8Array;
  oldClip: Uint8Array;
  overClip: Uint8Array | null;
  sliceClip: Uint8Array | null;
  clips: Record<string, Uint8Array>;
  clipK: string | null;
  clipN: number;
  clipped: boolean;
  /** これから作っておく部屋の切り口 */
  warm: Region[];
  tick: number;
  quick: number;
  revealed: Vec2 | null;
  /** 切り口が切り替わる波 [x, y, 半径, …] と、経った時間 */
  wave: Vec4;
  waveT: number;
  st0: Vec2;
  st1: Vec2;
  bg0: boolean;
  bg1: boolean;

  // ---- 1 コマの間に集めるもの
  dyn: Sprite[];
  bars: (Point3 & { k: number; w: number })[];
  /** 主人公の絵。残像に使う */
  pcell: Sprite | null;
  edgeUI: EdgeMark | null;

  // ---- 少しずつ変わる値
  fade: number;
  white: number;
  /** 記憶を見ている度合い */
  memK: number;
  near: number;
  lampDark?: number;
  overBird: boolean;
  hole: number;
  splitO: number;
  splitP: number;
  ovK: number;
  deep: number;
  bgm: number;
  gnd: Vec2;
  gateT: number;
  beam: number;
}
// setup.ts の setUpView と showLevel が、ほかの値を足す
export const view = {
  t: 0,
  cam: { x: 0, y: 0, ox: 0, oy: 0, zoom: 1, to: 0 },
  baseW: 480,
  baseH: 270,
  big: 2.02,
  amb: [],
  quality: 2,
  shakeK: 1,
  lum: 1,
  override: null,
  lastTo: null,
  snap: 0,
  jump: 0,
  first: 0,
  still: 0,
  flat: 0,
  peek: [0, 0],
  peekT: 0,
  rcT: 0,
  built: 0,
  overClip: null,
  sliceClip: null,
  clips: {},
  warm: [],
  tick: 0,
  quick: 0,
  edgeUI: null,
  pcell: null,
  fade: 0,
  white: 0,
  memK: 0,
  near: 0,
  hole: 0,
  splitO: 0,
  splitP: 0,
  ovK: 0,
  deep: 0,
  bgm: 0,
  gnd: [0, 0],
  gateT: 99,
  beam: 1,
} as Partial<View> as View;
// 描くためだけの値（前のコマの位置、灯のにじみ、隠れているかなど）は、game の物に書かず、物ごとにここへ置く
const looks = new WeakMap<object, Look>();
export const own = (o: object) => {
  let v = looks.get(o);
  if (!v) looks.set(o, (v = {}));
  return v;
};
// 前の tick の位置と今の位置の間を取る
export const between = (e: Point3, al: number): Vec3 => {
  const q = own(e);
  return [lerp(q.px ?? e.x, e.x, al), lerp(q.py ?? e.y, e.y, al), lerp(q.pz ?? e.z, e.z, al)];
};
export const rememberPositions = () => {
  const s = (e: Point3) => {
    const o = own(e);
    o.px = e.x;
    o.py = e.y;
    o.pz = e.z;
  };
  s(game.player);
  for (const f of game.foes) s(f);
  for (const f of game.shots) s(f);
};
