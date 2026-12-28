// 描く側の状態。ルールはこれを読まない
import { lerp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import type { PuppetSheet } from '../art/characters';
import type { Gfx, Env, Sprite } from '../webgl/renderer';
import type { Atlas, Cell } from '../art/tiles';
import type { Prop, Light, Region, CameraTarget } from '../../stage/types';
import type { Point3, Vec3, Vec4, Vec2 } from '../../math/vector';

/** 置物を描くための値 */
export interface PlacedProp {
  /** game にある物 */
  prop: Prop;
  /** 絵 */
  cell: Cell;
  /** 空の明るさ */
  sky: number;
  /** 記憶の灯籠のともり具合 */
  glow: number;
  lit: number;
}
/** 空気に漂う物 */
export interface Mote {
  x: number;
  /** 画面の縦の位置（y - z） */
  screenY: number;
  age: number;
  kind: 'petal' | 'spore' | 'mist' | 'ember' | 'dust';
  /** 残りの時間 */
  timeLeft: number;
  seed: number;
}
/** 近づくと飛び立つ小鳥 */
interface Bird extends Point3 {
  /** とまる場所 */
  homeX: number;
  homeY: number;
  homeZ: number;
  index: number;
  /** 飛び立ってからの時間 */
  fly: number;
  dir: number;
  away?: number;
}
interface Particle extends Point3 {
  velocityX: number;
  velocityY: number;
  velocityZ: number;
  life: number;
  age: number;
  size: number;
  color: number;
  gravity: number;
  drag: number;
  glow: number;
  floor: number;
  sway: number;
  fade: number;
  kind?: 'fire' | 'smoke';
}
/** 光。distance: 画面の中心からの遠さ */
export type SortedLight = Light & { distance?: number };
/** 広場の頭上の橋と階段。部屋の天井と同じように消す */
export interface Overhead {
  name: 'over';
}
/** 切り口の形を持つ場所。'slice' は、地面の断面を見せている間 */
type Cut = Region | Overhead | 'slice' | null;
/** 描くためだけの値。物ごとに lookOf() で引く */
interface Look {
  /** 前の tick の位置 */
  previousX?: number;
  previousY?: number;
  previousZ?: number;
  /** 壁に隠れているかと、次に調べるまでの時間 */
  occluded?: boolean;
  occlusionTime?: number;
  /** 空の明るさと、測ったコマ */
  sky?: number;
  skyFrame?: number;
  /** 泥に沈んだ深さ */
  sink?: number;
  /** 経った時間 */
  time?: number;
  /** 見えている割合 0..1 */
  visibility?: number;
  strength?: number;
  /** 旗の揺れの進み */
  phase?: number;
}
/** 縁に立った時の、落ちた先の知らせ。src/view/ui/play_display.ts が描く */
export interface EdgeMark extends Point3 {
  progress: number;
  color: Vec3;
  dead: boolean;
  look: boolean;
  loss: number;
}
/** 描く側の、ただ一つの状態。ルールはこれを読まない */
export interface View {
  time: number;
  dt: number;
  canvas: HTMLCanvasElement;
  gfx: Gfx;
  atlas: Atlas;
  puppetSheet: PuppetSheet;
  /** 0: 軽い、1、2: きれい */
  quality: number;
  /** 画質を自動で下げない */
  noAuto?: number;
  env: Env;
  /** 画面の明るさ（設定） */
  brightness: number;
  /** 揺れの大きさ（設定） */
  shakeScale: number;
  pixelRatio: number;

  // ---- カメラ
  camera: { offsetX: number; offsetY: number; zoom: number; targetBlend: number };
  baseWidth: number;
  baseHeight: number;
  /** 引いて見せる倍率の上限 */
  maxZoomOut: number;
  /** 横に見せるタイルの数の下限 */
  minTiles: number;
  /** 写す範囲の左上と大きさ（ドット） */
  left: number;
  top: number;
  viewWidth: number;
  viewHeight: number;
  /** 見ている所 */
  focusX: number;
  focusY: number;
  /** ルールに渡す、写っている範囲 */
  visibleArea: Vec4 | null;
  /** カメラを決まった所に置く */
  override: { x: number; screenY: number; zoom: number } | null;
  lastTarget: CameraTarget | null;
  /** 1: 次のコマは、滑らかに動かさず切り替える */
  snap: number;
  jump: number;
  /** 1 の間は、動きをすべて終わった形にする（テスト用） */
  jumped?: number;
  first: number;
  /** 1 の間は、画面を揺らさない。1 の間は、縁を暗くしない（写真） */
  still: number;
  flat: number;
  /** 縁からのぞき込む向きと度合い */
  peek: Vec2;
  peekAmount: number;
  /** 部屋の広い方への寄せ方と、次に測るまでのコマ数 */
  roomLean: Vec2;
  roomLeanFrames: number;
  roomLeanRegion: Region | null;

  // ---- ステージ
  built: number;
  blocks: PlacedProp[][];
  memoryLanterns: PlacedProp[];
  memoryCount: number;
  moths: (Point3 & { index: number })[];
  birds: Bird[];
  motes: Mote[];
  particles: Particle[];

  // ---- 切り口
  region: Cut | undefined;
  outdoorClip: Uint8Array;
  currentClip: Uint8Array;
  previousClip: Uint8Array;
  overheadClip: Uint8Array | null;
  sliceClip: Uint8Array | null;
  /** 切り口をちょうど合わせてはいけない高さ（タイルの 4 分の 1 が 1） */
  seams: Set<number> | null;
  clips: Record<string, Uint8Array>;
  clipKey: string | null;
  clipVersion: number;
  clipped: boolean;
  /** これから作っておく部屋の切り口 */
  waitingRegions: Region[];
  tick: number;
  quick: number;
  revealed: Vec2 | null;
  /** 切り口が切り替わる波 [x, y, 半径, …] と、経った時間 */
  wave: Vec4;
  waveTime: number;
  storey: Vec2;
  previousStorey: Vec2;
  isIndoors: boolean;
  wasIndoors: boolean;

  // ---- 1 コマの間に集めるもの
  puppetSprites: Sprite[];
  healthBars: (Point3 & { ratio: number; width: number })[];
  /** 主人公の絵。残像に使う */
  playerSprite: Sprite | null;
  edgeMark: EdgeMark | null;

  // ---- 少しずつ変わる値
  fade: number;
  white: number;
  /** 記憶を見ている度合い */
  memoryStrength: number;
  nearBank: number;
  lampDark?: number;
  isBehindBird: boolean;
  /** 主人公が水車の後ろにいる */
  isBehindWheel: boolean;
  /** 主人公を隠す物に開ける穴の半径。groundHole は地形に開ける分 */
  hole: number;
  groundHole: number;
  splitOpening: number;
  splitMist: number;
  overheadFade: number;
  deep: number;
  indoorMix: number;
  groundTone: Vec2;
  gateTime: number;
  beam: number;
}
// setup.ts の setUpView と showLevel が、ほかの値を足す
export const view = {
  time: 0,
  camera: { offsetX: 0, offsetY: 0, zoom: 1, targetBlend: 0 },
  baseWidth: 480,
  baseHeight: 270,
  maxZoomOut: 2.02,
  motes: [],
  quality: 2,
  shakeScale: 1,
  brightness: 1,
  override: null,
  lastTarget: null,
  snap: 0,
  jump: 0,
  first: 0,
  still: 0,
  flat: 0,
  peek: [0, 0],
  peekAmount: 0,
  roomLeanFrames: 0,
  built: 0,
  overheadClip: null,
  sliceClip: null,
  seams: null,
  clips: {},
  waitingRegions: [],
  tick: 0,
  quick: 0,
  edgeMark: null,
  playerSprite: null,
  fade: 0,
  white: 0,
  memoryStrength: 0,
  nearBank: 0,
  hole: 0,
  groundHole: 0,
  splitOpening: 0,
  splitMist: 0,
  overheadFade: 0,
  deep: 0,
  indoorMix: 0,
  groundTone: [0, 0],
  gateTime: 99,
  beam: 1,
} as Partial<View> as View;
// 描くためだけの値（前のコマの位置、灯のにじみ、隠れているかなど）は、game の物に書かず、物ごとにここへ置く
const looks = new WeakMap<object, Look>();
export const lookOf = (object: object) => {
  let look = looks.get(object);
  if (!look) looks.set(object, (look = {}));
  return look;
};
// 前の tick の位置と今の位置の間を取る
export const between = (point: Point3, blend: number): Vec3 => {
  const look = lookOf(point);
  return [
    lerp(look.previousX ?? point.x, point.x, blend),
    lerp(look.previousY ?? point.y, point.y, blend),
    lerp(look.previousZ ?? point.z, point.z, blend),
  ];
};
export const rememberPositions = () => {
  const remember = (point: Point3) => {
    const look = lookOf(point);
    look.previousX = point.x;
    look.previousY = point.y;
    look.previousZ = point.z;
  };
  remember(game.player);
  for (const foe of game.foes) remember(foe);
  for (const shot of game.shots) remember(shot);
};
