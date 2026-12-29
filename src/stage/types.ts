// ステージの形。地形と、そこに置く敵・物・仕掛けの型。
// 新しい仕掛けを足すときは、まずここに書く。書き忘れた所は、型の検査が教える
import type { Geometry } from './geometry';
import type { Point3, Area, Vec2, Vec3, Point2, Vec4 } from '../math/vector';

/** 0 と 1 で持つ印。古い書き方の所には真偽値も入る */
export type Flag = number | boolean;

// ------------------------------------------------------------------ 地形
/** 列の中の、中身の詰まった区間。上の面は slopeX, slopeY だけ傾く */
export interface Span {
  bottom: number;
  top: number;
  slopeX: number;
  slopeY: number;
  /** 上の面の絵 */
  topTile?: string;
  /** 横の面の絵 */
  sideTile?: string;
  /** 動く足場や壁（最初の地形には含めない） */
  dynamic?: number;
  lift?: number;
  navigable?: number;
  /** 1 の間は、すり抜けられる */
  ghost?: number;
  noWalk?: number;
}
export type Column = Span[];
/** 敵が歩ける面。neighbours は 4 方向の隣の番号（なければ -1） */
export interface NavNode extends Point3 {
  id: number;
  span: Span;
  neighbours: number[];
  blocked: number;
}
export interface RegionCell {
  ceiling: number;
  bottom: number;
  floor: number;
  groundFloor?: number;
  solid?: number;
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
export interface Decal extends Point3 {
  name: string;
  face?: number;
  heightPixels?: number;
  /** 1: 左右を入れ替える */
  flip?: number;
  /** 空の明るさ、下の端の高さ（決めなければ計算する） */
  sky?: number;
  bottomZ?: number;
  /** 床がなくても置く */
  force?: number;
  /** 置いた後で取り消す */
  skip?: number;
}
/** 壁に押し返される体 */
export interface Collider extends Point3 {
  radius: number;
  height: number;
  /** 最後に壁に押し返された向き */
  pushX?: number;
  pushY?: number;
}
/** ぶつかる円柱 */
export interface Solid extends Point3 {
  radius: number;
  height: number;
  prop?: Prop;
  /** これが立っている間、敵が通れない所 */
  free?: NavNode[];
  dead?: number;
}
export interface Prop extends Point3 {
  name: string;
  /** 上の端で吊るした絵。この長さだけ描く */
  down?: number;
  radius?: number;
  height?: number;
  /** 上から落ちて届く高さ（大きなきのこ） */
  catchHeight?: number;
  /** 火の消えた、墓の灯籠。灯が近づくとかすかに光り、火が当たると、火が入る */
  oldLantern?: number;
  /** 灯籠に火が入った時刻。消えている間はない */
  litAt?: number;
  /** 娘がともした灯籠。消されても、倒れるか休むと、またともっている */
  kept?: number;
  /** 墓守が土をかけて葬った。もう火は入らない */
  buried?: number;
  /** 壊せる */
  breakable?: number;
  solid?: Solid;
  node?: NavNode;
  rail?: number;
  flip?: Flag;
  noShadow?: number;
  ghost?: number;
  dead?: number;
  /** きのこが最後に揺れた時刻と、その大きさ */
  shakenAt?: number;
  shakeStrength?: number;
}
export type ItemKind = 'ember' | 'mask' | 'flint' | 'mirror' | 'drop' | 'handle' | 'spark' | 'mem';
export interface Item extends Point3 {
  kind: ItemKind;
  id: string;
  body?: number;
  after?: string;
  amount?: number;
  got?: number;
  /** 倒した敵が落とした */
  drop?: number;
}
export type FoeType =
  | 'soldier'
  | 'shield'
  | 'archer'
  | 'thrower'
  | 'watch'
  | 'digger'
  | 'sexton'
  | 'moth'
  | 'angler'
  | 'golem'
  | 'boss';
/** ステージに書かれた敵 */
export interface FoeDefinition extends Point3 {
  type: FoeType;
  dir?: number;
  id?: string;
  still?: number;
  patrol?: Vec2[];
  lurk?: number;
  roll?: number;
  range?: number;
  climb?: Vec3;
  trigger?: number[];
  camp?: number;
  after?: string;
  /** この印が付いたら、もう出ない */
  until?: string;
  roof?: number;
  big?: number;
  bait?: number;
  /** 火のない石灯籠のふりをした石の敵。斬るか、火をともそうとすると動き出す */
  dim?: number;
  once?: number;
  elite?: number;
}
export interface Light extends Point3 {
  radius: number;
  color: Vec3;
  brightness: number;
  flicker?: number;
}
/** 落ちる水 */
export interface Fall extends Point2 {
  topZ: number;
  bottomZ: number;
  width: number;
  /** 1: 岩の穴の中から出てくる。上の端を暗くする */
  mouth?: number;
  gone?: number;
  void?: number;
  /** この印が付いてから流れる */
  after?: string;
  /** 1: 凍っている。結末で氷がとけて、流れはじめる */
  frozen?: number;
}
export interface FlagPole extends Point3 {
  kind: number;
  seed: number;
}
export interface LevelText extends Point3 {
  text: string;
  know?: string;
}
export interface Level {
  geometry: Geometry;
  width: number;
  height: number;
  decals: Decal[];
  props: Prop[];
  solids: Solid[];
  enemies: FoeDefinition[];
  items: Item[];
  objects: ObjectDefinition[];
  lights: Light[];
  waters: number[][];
  falls: Fall[];
  texts: LevelText[];
  moths: Point3[];
  birds: Point3[];
  river: (x: number) => number;
  brink: (x: number) => number;
  split: Area;
  soft: (Area & { z: number })[];
  /** 落ちた時の被害に下限がある所（折れた杭の上、井戸の底）。height より高くから落ちると、少なくとも damage を受ける */
  deadly: (Area & { z: number; height: number; damage: number })[];
  spawn: Point3 & { dir: number };
  lamp: Point3;
  postCount: number;
  mushrooms: Prop[];
  flagPoles: FlagPole[];
  /** 水のあるマス → 水面の番号 */
  wet: Map<number, number>;
  shore: (x: number, y: number) => number;
  mud: number[][];
  smoke: Vec3;
}

// ------------------------------------------------------------------ 仕掛け
interface ObjectBase<Type extends string> {
  type: Type;
  id?: string;
  /** 記録に残る印の名前。立っていれば、始めた時に動いた後の形になる */
  flag?: string;
  /** 動いた */
  activated?: number;
  /** 動きの進み具合 0..1 */
  progress: number;
}
/** 地形に区間を足す仕掛け */
export interface Spanned {
  span: Span;
  cells: Vec4;
}
export interface Lamp extends ObjectBase<'lamp'>, Point3 {
  id: string;
}
export interface Ladder extends ObjectBase<'ladder'>, Point2 {
  id: string;
  bottomZ: number;
  topZ: number;
  /** 1: 巻き上げてある、2: 下ろしている途中 */
  rolled?: number;
  groove?: string;
  stop?: Solid[];
  hole?: number;
  slice?: number;
  /** はしごではなく、桶をつるした縄 */
  rope?: number;
  anim?: number;
  hit?: number;
}
export interface Gate extends ObjectBase<'gate'>, Spanned {
  id: string;
  flag: string;
  minX: number;
  maxX: number;
  y: number;
  bottomZ: number;
  topZ: number;
  kind: 'great' | 'door' | 'bars';
  from?: string;
  /** かんぬきのある側の部屋。扉のすぐ横に別の通路がある時だけ書く */
  barredRoom?: string;
  soundPlayed?: number;
}
export interface Lever extends ObjectBase<'lever'>, Point3 {
  id: string;
  flag: string;
  actionLabel: string;
  /** レバーの代わりに描く絵 */
  look?: string;
  swing?: number;
}
export interface Lift extends ObjectBase<'lift'>, Spanned, Area {
  id: string;
  flag: string;
  z: number;
  /** 止まる高さ。下から順に並べる */
  stops: number[];
  kind: 'slab' | 'well';
  /** 上から乗ってきて、途中の高さで止まった。降りずに動かすと、さらに下りる */
  goesDown?: boolean;
  wasOccupied?: boolean;
  active?: number;
  callTime?: number;
  targetZ?: number;
  moving?: number;
  speed?: number;
  ratchetTime?: number;
  rising?: number;
  keep?: number;
}
export interface Lid extends ObjectBase<'lid'>, Spanned, Area {
  id: string;
  flag: string;
  z: number;
  thickness: number;
  kind: 'wood' | 'stone';
  wet?: number;
  soundPlayed?: number;
}
export interface Valve extends ObjectBase<'valve'>, Point3 {
  id: string;
  flag: string;
  needs: ItemKind;
  turn?: number;
  soundPlayed?: number;
}
export interface Gear extends ObjectBase<'gear'>, Point3 {
  id: string;
  radius: number;
  spinSpeed: number;
  angle: number;
}
export interface Wheel extends ObjectBase<'wheel'>, Point3 {
  spinSpeed: number;
  /** かかる水の強さ。水門を開けるまでは 0 で、回らない */
  flow?: number;
  angle: number;
}
export interface Plank extends ObjectBase<'plank'>, Spanned, Area {
  id: string;
  flag: string;
  z: number;
  /** 留め金の場所 */
  catchX: number;
  catchY: number;
  rail: Span[];
  anim?: number;
}
export interface Vine extends ObjectBase<'vine'>, Spanned {
  id: string;
  flag: string;
  minX: number;
  maxX: number;
  y: number;
  bottomZ: number;
  topZ: number;
  burnedAt?: number;
}
export interface Crackwall extends ObjectBase<'crackwall'>, Spanned {
  id: string;
  flag: string;
  minX: number;
  maxX: number;
  y: number;
  bottomZ: number;
  topZ: number;
  health?: number;
}
export interface Bell extends ObjectBase<'bell'>, Point3 {
  id: string;
  cooldown: number;
  swing: number;
  fallen?: number;
}
export interface Fog extends ObjectBase<'fog'>, Spanned {
  id: string;
  minX: number;
  maxX: number;
  y: number;
  z: number;
}
export interface GreatLamp extends ObjectBase<'greatlamp'>, Point3 {
  id: string;
  lit: number;
  calm?: number;
}
export interface BarrelStand extends ObjectBase<'barrel'>, Point3 {}
export interface Roller extends ObjectBase<'roller'>, Point3 {
  id: string;
  /** 転がす敵の id */
  throwerId: string;
  dir?: number;
  cooldown: number;
}
export interface Post extends ObjectBase<'post'>, Point3 {
  id: string;
  skull?: boolean;
  /** 近道が開くと、ひとりでに灯る */
  auto?: Shortcut;
  litAt?: number;
}
export interface Mimic extends ObjectBase<'mimic'>, Point3 {
  id: string;
  eye?: number;
}
export interface Cat extends ObjectBase<'cat'>, Point3 {
  /** なでた時刻 */
  pet?: number;
  purr?: number;
}
/** 灯を取り戻して、その場に残った墓守。倒すまでは出ない */
export interface RestingSexton extends ObjectBase<'sexton'>, Point3 {
  id: string;
  dir: number;
  /** 灯を取り戻した時刻 */
  freedAt?: number;
}
export type StageObject =
  | Lamp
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
  | RestingSexton
  | Cat;
export type ObjectKind = StageObject['type'];
export type ObjectOfKind<Kind extends ObjectKind> = Extract<StageObject, { type: Kind }>;
/** 地形に区間を足すので、敵の通り道を変えることがある仕掛け */
export type SpanObject = Extract<StageObject, Spanned>;
/** ステージに書く時の形。動きの値は setUpGame が足すので、まだない */
type WithoutState<Definition> = Definition extends StageObject
  ? Omit<Definition, 'progress' | 'span' | 'cells' | 'rail' | 'cooldown' | 'swing' | 'angle' | 'lit'>
  : never;
export type ObjectDefinition = WithoutState<StageObject>;
/** 名前で引く仕掛け */
export interface ObjectsById {
  lamp: Lamp;
  s1: Ladder;
  great: Gate;
  shrine: Gate;
  court: Gate;
  cell: Gate;
  house: Gate;
  s4: Lift;
  well: Lift;
  gravelid: Lid;
  welllid: Lid;
  lv_well: Lever;
  wellrope: Ladder;
  valve: Valve;
  plank: Plank;
  fog: Fog;
  greatlamp: GreatLamp;
  mimic: Mimic;
  sexton: RestingSexton;
  [id: string]: StageObject;
}
/** カメラの行き先。zoom: 倍率 */
export interface CameraTarget extends Point3 {
  zoom: number;
  near?: number;
  startZ?: number;
  endZ?: number;
  from?: number;
}
export type Shortcut = 's1' | 's2' | 's3' | 's4' | 's5';
