// ステージの形。地形と、そこに置く敵・物・仕掛けの型。
// 新しい仕掛けを足すときは、まずここに書く。書き忘れた所は、型の検査が教える
import type { Geo } from './geometry';
import type { XYZ, Area, Vec2, Vec3, XY, Vec4 } from '../math/vector';

/** 0 と 1 で持つ印。古い書き方の所には真偽値も入る */
export type Flag = number | boolean;

// ------------------------------------------------------------------ 地形
/** 列の中の、中身の詰まった区間 [a, b]。上の面は gx, gy だけ傾く */
export interface Span {
  a: number;
  b: number;
  gx: number;
  gy: number;
  /** 上の面の絵 */
  m?: string;
  /** 横の面の絵 */
  f?: string;
  /** 動く足場や壁（最初の地形には含めない） */
  dyn?: number;
  lift?: number;
  nav?: number;
  /** 1 の間は、すり抜けられる */
  ghost?: number;
  nowalk?: number;
}
export type Column = Span[];
/** 敵が歩ける面。e は 4 方向の隣の番号（なければ -1） */
export interface NavNode extends XYZ {
  id: number;
  s: Span;
  e: number[];
  block: number;
}
export interface RegionCell {
  zc: number;
  zlo: number;
  zf: number;
  zb?: number;
  so?: number;
}
/** 部屋から外が見える所 */
export interface RegionExtra extends Area {
  clip?: number;
  reveal?: number;
  z?: number;
  flag?: string;
}
/** 天井を切り取って中を見せる部屋 */
export interface Region {
  id: number;
  name: string;
  cells: Map<number, RegionCell>;
  extra: RegionExtra[];
  dark: number;
  solid?: number;
  pillars?: number;
  deep?: number;
  floor?: number;
  last?: number;
}

// ------------------------------------------------------------------ ステージに置く物
export interface Decal extends XYZ {
  name: string;
  face?: number;
  hpx?: number;
  /** 1: 左右を入れ替える */
  flip?: number;
  /** 空の明るさ、下の端の高さ（決めなければ計算する） */
  sky?: number;
  z0?: number;
  /** 床がなくても置く */
  force?: number;
  /** 置いた後で取り消す */
  skip?: number;
}
/** 壁に押し返される体 */
export interface Collider extends XYZ {
  r: number;
  h: number;
  /** 最後に壁に押し返された向き */
  nx?: number;
  ny?: number;
}
/** ぶつかる円柱 */
export interface Solid extends XYZ {
  r: number;
  h: number;
  prop?: Prop;
  /** これが立っている間、敵が通れない所 */
  free?: NavNode[];
  dead?: number;
}
export interface Prop extends XYZ {
  name: string;
  down?: number;
  r?: number;
  h?: number;
  /** 上から落ちて届く高さ（大きなきのこ） */
  hi?: number;
  /** 灯が近づくと光る、昔の灯籠 */
  mem?: number;
  /** 壊せる */
  brk?: number;
  solid?: Solid;
  node?: NavNode;
  rail?: number;
  flip?: Flag;
  nosh?: number;
  ghost?: number;
  sc?: number;
  dead?: number;
  /** きのこが最後に揺れた時刻と、その大きさ */
  boing?: number;
  bk?: number;
}
export type ItemKind = 'ember' | 'mask' | 'flint' | 'mirror' | 'drop' | 'handle' | 'spark' | 'mem';
export interface Item extends XYZ {
  kind: ItemKind;
  id: string;
  body?: number;
  after?: string;
  n?: number;
  got?: number;
  /** 倒した敵が落とした */
  drop?: number;
}
export type FoeType = 'soldier' | 'shield' | 'archer' | 'thrower' | 'watch' | 'moth' | 'angler' | 'golem' | 'boss';
/** ステージに書かれた敵 */
export interface FoeDef extends XYZ {
  type: FoeType;
  dir?: number;
  id?: string;
  still?: number;
  patrol?: Vec2[];
  lurk?: number;
  roll?: number;
  range?: number;
  climb?: Vec3;
  trig?: number[];
  camp?: number;
  after?: string;
  roof?: number;
  big?: number;
  bait?: number;
  once?: number;
  elite?: number;
}
export interface Light extends XYZ {
  r: number;
  c: Vec3;
  k: number;
  fl?: number;
}
/** 落ちる水 */
export interface Fall extends XY {
  z0: number;
  z1: number;
  w: number;
  gone?: number;
  void?: number;
  flag?: string;
  reg?: string;
}
export interface FlagPole extends XYZ {
  k: number;
  s: number;
}
export interface LevelText extends XYZ {
  s: string;
  know?: string;
}
export interface Level {
  geo: Geo;
  W: number;
  H: number;
  decals: Decal[];
  props: Prop[];
  solids: Solid[];
  enemies: FoeDef[];
  items: Item[];
  objs: ObjDef[];
  lights: Light[];
  waters: number[][];
  falls: Fall[];
  texts: LevelText[];
  moths: XYZ[];
  birds: XYZ[];
  river: (x: number) => number;
  brink: (x: number) => number;
  split: Area;
  soft: (Area & { z: number })[];
  spawn: XYZ & { dir: number };
  lamp: XYZ;
  nPost: number;
  mushes: Prop[];
  flags: FlagPole[];
  /** 水のあるマス → 水面の番号 */
  wet: Map<number, number>;
  shore: (x: number, y: number) => number;
  mud: number[][];
  smoke: Vec3;
}

// ------------------------------------------------------------------ 仕掛け
interface ObjBase<T extends string> {
  t: T;
  id?: string;
  /** 記録に残る印の名前。立っていれば、始めた時に動いた後の形になる */
  flag?: string;
  /** 動いた */
  on?: number;
  /** 動きの進み具合 0..1 */
  k: number;
}
/** 地形に区間を足す仕掛け */
export interface Spanned {
  sp: Span;
  cells: Vec4;
}
export interface LampObj extends ObjBase<'lamp'>, XYZ {
  id: string;
}
export interface Ladder extends ObjBase<'ladder'>, XY {
  id: string;
  z0: number;
  z1: number;
  /** 1: 巻き上げてある、2: 下ろしている途中 */
  rolled?: number;
  groove?: string;
  stop?: Solid[];
  hole?: number;
  slice?: number;
  anim?: number;
  hit?: number;
}
export interface Gate extends ObjBase<'gate'>, Spanned {
  id: string;
  flag: string;
  x0: number;
  x1: number;
  y: number;
  z0: number;
  z1: number;
  kind: 'great' | 'door' | 'bars';
  from?: string;
  snd?: number;
}
export interface Lever extends ObjBase<'lever'>, XYZ {
  id: string;
  flag: string;
  act: string;
  sw?: number;
}
export interface Lift extends ObjBase<'lift'>, Spanned, Area {
  id: string;
  flag: string;
  z: number;
  stops: Vec2;
  kind: 'slab' | 'well';
  was?: boolean;
  active?: number;
  callT?: number;
  to?: number;
  mov?: number;
  v?: number;
  hum?: number;
  rise?: number;
  keep?: number;
}
export interface Lid extends ObjBase<'lid'>, Spanned, Area {
  id: string;
  flag: string;
  z: number;
  th: number;
  kind: 'wood' | 'stone';
  wet?: number;
  snd?: number;
}
export interface Valve extends ObjBase<'valve'>, XYZ {
  id: string;
  flag: string;
  needs: ItemKind;
  turn?: number;
  snd?: number;
}
export interface Gear extends ObjBase<'gear'>, XYZ {
  id: string;
  r: number;
  w: number;
  a: number;
}
export interface Wheel extends ObjBase<'wheel'>, XYZ {
  w: number;
  a: number;
}
export interface Plank extends ObjBase<'plank'>, Spanned, Area {
  id: string;
  flag: string;
  z: number;
  /** 留め金の場所 */
  hx: number;
  hy: number;
  rail: Span[];
  anim?: number;
}
export interface Vine extends ObjBase<'vine'>, Spanned {
  id: string;
  flag: string;
  x0: number;
  x1: number;
  y: number;
  z0: number;
  z1: number;
  t0?: number;
}
export interface Crackwall extends ObjBase<'crackwall'>, Spanned {
  id: string;
  flag: string;
  x0: number;
  x1: number;
  y: number;
  z0: number;
  z1: number;
  hp?: number;
}
export interface Bell extends ObjBase<'bell'>, XYZ {
  id: string;
  cd: number;
  sw: number;
  fallen?: number;
}
export interface Fog extends ObjBase<'fog'>, Spanned {
  id: string;
  x0: number;
  x1: number;
  y: number;
  z: number;
}
export interface GreatLamp extends ObjBase<'greatlamp'>, XYZ {
  id: string;
  lit: number;
  calm?: number;
}
export interface BarrelStand extends ObjBase<'barrel'>, XYZ {}
export interface Roller extends ObjBase<'roller'>, XYZ {
  id: string;
  /** 転がす敵の id */
  by: string;
  dir?: number;
  cd: number;
}
export interface Post extends ObjBase<'post'>, XYZ {
  id: string;
  skull?: boolean;
  /** 近道が開くと、ひとりでに灯る */
  auto?: Shortcut;
  t0?: number;
}
export interface Mimic extends ObjBase<'mimic'>, XYZ {
  id: string;
  eye?: number;
}
export interface Cat extends ObjBase<'cat'>, XYZ {
  /** なでた時刻 */
  pet?: number;
  purr?: number;
}
export type Obj =
  | LampObj
  | Ladder
  | Gate
  | Lever
  | Lift
  | Lid
  | Valve
  | Gear
  | Wheel
  | Plank
  | Vine
  | Crackwall
  | Bell
  | Fog
  | GreatLamp
  | BarrelStand
  | Roller
  | Post
  | Mimic
  | Cat;
export type ObjKind = Obj['t'];
export type ObjOf<K extends ObjKind> = Extract<Obj, { t: K }>;
/** 地形に区間を足すので、敵の通り道を変えることがある仕掛け */
export type SpanObj = Extract<Obj, Spanned>;
/** ステージに書く時の形。動きの値は setUpGame が足すので、まだない */
type Def<T> = T extends Obj ? Omit<T, 'k' | 'sp' | 'cells' | 'rail' | 'cd' | 'sw' | 'a' | 'lit'> : never;
export type ObjDef = Def<Obj>;
/** 名前で引く仕掛け */
export interface ObjById {
  lamp: LampObj;
  s1: Ladder;
  great: Gate;
  shrine: Gate;
  court: Gate;
  cell: Gate;
  house: Gate;
  s4: Lift;
  well: Lift;
  welllid: Lid;
  pool: Lid;
  valve: Valve;
  plank: Plank;
  fog: Fog;
  greatlamp: GreatLamp;
  mimic: Mimic;
  [id: string]: Obj;
}
/** カメラの行き先。k: 倍率 */
export interface CamTo extends XYZ {
  k: number;
  near?: number;
  z0?: number;
  z1?: number;
  from?: number;
}
export type Shortcut = 's1' | 's2' | 's3' | 's4' | 's5';
