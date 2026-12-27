// 世界の形。ルール（sim、objs、foes、boss）と、それを描く側（view、memory、ui、main）が、同じ型を見る。
// 新しい値や仕掛けや敵の攻撃を足すときは、まずここに書く。書き忘れた所は、型の検査が教える
import type { RNG } from '../math/core';
import type { Geo } from '../stage/geometry';
import type { Player } from './game';
import type { Foe } from './foes';
import type { Scene } from '../view/scene/memories';

// ------------------------------------------------------------------ 位置と数
export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];
export interface XY {
  x: number;
  y: number;
}
export interface XYZ extends XY {
  z: number;
}
export interface Area {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
/** [x0, x1, y0, y1, z0, z1]。z は省ける */
export type Box = readonly [number, number, number, number, number?, number?];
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
/** ステージに書く時の形。動きの値は G.init が足すので、まだない */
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
/** 転がる樽 */
export interface Barrel extends Body {
  home?: BarrelStand;
  still?: number;
  a: number;
  burn?: number;
  dead?: number;
  boom?: number;
  mine?: number;
  life?: number;
}
export interface Water {
  /** 水面の高さ */
  z: Float32Array;
  /** 水があるか */
  on: Float32Array;
  col: Float32Array;
}

// ------------------------------------------------------------------ 動く体
/** G.move が動かす体 */
export interface Body extends XYZ {
  vx: number;
  vy: number;
  vz: number;
  r: number;
  h: number;
  dir?: number;
  air?: number;
  /** 落ち始めた高さ */
  fz?: number;
  /** 縁から落ちない */
  guard?: Flag;
  /** 落ちずに渡る（回避） */
  float?: number;
  /** 最後に壁に押し返された向き */
  nx?: number;
  ny?: number;
}
export interface MoveResult {
  edge: Vec2 | null;
  wall: number;
  land: number;
  solid?: Solid;
  vz?: number;
}
/** 主人公の剣の一振り。s: 振り始め、a: 当たる間、r: 戻り、d: 傷、c: 持久力 */
export interface Blow {
  s: number;
  a: number;
  r: number;
  d: number;
  c: number;
  lunge: number;
  reach: number;
  half: number;
  push: number;
  full?: number;
}
export type BlowKind = 'atk' | 'thrust' | 'heavy';
export type PlayerAct =
  | BlowKind
  | 'idle'
  | 'run'
  | 'dash'
  | 'charge'
  | 'shoot'
  | 'heal'
  | 'hurt'
  | 'plunge'
  | 'fall'
  | 'climb'
  | 'rest'
  | 'home'
  | 'light'
  | 'kick'
  | 'die';
export type Button = 'atk' | 'dash' | 'shoot' | 'heal';
/** 縁に立った時の、落ちた先の見通し */
export interface EdgeLook extends XYZ {
  nx: number;
  ny: number;
  h: number;
  loss: number;
  dead: boolean;
  veil: boolean;
  wet: boolean;
  cap: boolean;
  k: number;
  leap?: boolean;
}
export interface ScarfKnot extends XYZ {
  vx: number;
  vy: number;
  vz: number;
}
/** この tick の歩き方 */
export interface Gait {
  mud: boolean;
  wade: number;
  steer: number;
  spd: number;
}
export type DeathCause = 'fall' | 'hit' | 'mask' | 'water';
/** 主人公が受ける一撃 */
export interface PlayerHit {
  push?: number;
  edge?: number;
  by?: Foe | null;
  /** 回避の無敵を無視する */
  pierce?: number;
}
/** 敵が受ける一撃 */
export interface FoeHit {
  push?: number;
  heavy?: Flag;
  big?: Flag;
  start?: number;
  plunge?: number;
  kind?: string;
  src?: Player | null;
  /** 当たった所（ボスは頭か足） */
  at?: SoftSpot | null;
}
export type HitResult = 'hit' | 'block' | 'kill' | null;
/** 体の中の、柔らかい所 */
export interface SoftSpot extends XYZ {
  r: number;
}
/** 剣の一振りで、同じ相手に二度当てないための記録 */
export type HitSet = Set<Foe | Barrel | Obj | Shot>;

// ------------------------------------------------------------------ 敵
export type FoeState =
  | 'idle'
  | 'notice'
  | 'chase'
  | 'wind'
  | 'hit'
  | 'rec'
  | 'stun'
  | 'broken'
  | 'stag'
  | 'return'
  | 'lurk'
  | 'camp'
  | 'roof'
  | 'drop'
  | 'under'
  | 'climbUp'
  | 'bait'
  | 'roar'
  | 'sit'
  | 'rising'
  | 'hop'
  | BossState;
export type BossMove = 'kick' | 'spin' | 'peck' | 'leap' | 'breath' | 'spit' | 'charge' | 'feather' | 'round';
export type BossState = BossMove | 'perch' | 'intro' | 'stalk' | 'stag' | 'rage';
/** 敵の攻撃。wind: 構え、hit: 当たる間、rec: 隙 */
export interface Attack {
  k: number;
  wind: number;
  hit: number;
  rec: number;
  dmg: number;
  reach?: number;
  half?: number;
  lunge?: number;
  push?: number;
  edge?: number;
  shove?: number;
  shoot?: number;
  V?: number;
  lob?: number;
  dive?: number;
  range?: number;
  leap?: number;
  slam?: number;
  off?: number;
}
/** 鳥の足。t が 1 になるまで (fx, fy) から (tx, ty) へ踏み出す */
export interface Foot extends XYZ {
  t: number;
  fx: number;
  fy: number;
  tx: number;
  ty: number;
}

// ------------------------------------------------------------------ 飛ぶ物、広がる物
interface ShotBase extends XYZ {
  vx: number;
  vy: number;
  vz: number;
  r: number;
  life: number;
  dmg: number;
  t: number;
  by?: Foe;
  /** 主人公の側の弾 */
  mine?: number;
  /** はね返した弾 */
  refl?: number;
  done?: number;
  stuck?: number;
  push?: number;
  fire?: number;
}
export interface Arrow extends ShotBase {
  k: 'arrow';
  dg?: boolean;
  /** 1: 鳥の羽 */
  fe?: number;
  e?: number;
}
export interface Pot extends ShotBase {
  k: 'pot';
  tx: number;
  ty: number;
  tz: number;
  T: number;
}
export interface Bolt extends ShotBase {
  k: 'bolt';
}
export type Shot = Arrow | Pot | Bolt;
/** 溜め攻撃で走る炎 */
export interface Flame extends XYZ {
  dir: number;
  t: number;
  life: number;
  dmg: number;
  hit: HitSet;
}
/** 地面に残る火 */
export interface Fire extends XYZ {
  r: number;
  t: number;
  life: number;
  mine?: number;
}
/** 地面を広がる輪 */
export interface Wave extends XYZ {
  r: number;
  v: number;
  max: number;
  dmg: number;
  done?: number;
}
/** 外れて転がる、敵の頭の灯籠 */
export interface Head extends XYZ {
  vx: number;
  vy: number;
  vz: number;
  t: number;
  a: number;
  w: number;
  k: FoeType;
  still: number;
}
interface FxBase<K extends string> {
  k: K;
  life: number;
}
/** 一度だけ見せる効果 */
export type FxDef =
  | (FxBase<'boom'> & XYZ & { r: number })
  | (FxBase<'dust'> & XYZ & { r: number })
  | (FxBase<'cut'> & XYZ & { a: number; r: number })
  | (FxBase<'eslash'> & { src: Foe; dir: number; r: number; half: number; sgn: number })
  | (FxBase<'ghost'> & XYZ & { dir: number })
  | (FxBase<'glint'> & { src: Foe; up?: number })
  | (FxBase<'orb'> & XYZ & { vx: number; vy: number; vz: number })
  | (FxBase<'ring'> & XYZ & { r: number; c: number; w: number })
  | (FxBase<'slash'> & {
      src: Player;
      dir: number;
      act: BlowKind;
      combo: number;
      r: number;
      sgn: number;
      amber: boolean;
    })
  | (FxBase<'star'> & XYZ & { c: number; r: number; a?: number });
export type Fx = FxDef & { t: number };
export type FxOf<K extends Fx['k']> = Extract<Fx, { k: K }>;
/** 敵の攻撃の、届く範囲の予告。u: 溜まり具合 0..1 */
export type Tele =
  | (XYZ & { k: 'cone'; dir: number; half: number; r: number; u: number })
  | (XYZ & { k: 'disc'; r: number; u: number })
  | (XYZ & { k: 'line'; dir: number; len: number; w: number; u: number })
  | (XYZ & { k: 'laser'; dir: number; s: number; a: number; hot: boolean; len?: number });

/** 粒の動き */
export interface PartOpt {
  g?: number;
  drag?: number;
  em?: number;
  /** 地面で止まる高さ */
  floor?: number;
  sway?: number;
  /** 0: 消えるまで薄くならない */
  fade?: number;
  kind?: 'fire';
}
/** 粒をまとめて散らす */
export interface BurstOpt extends PartOpt {
  sp?: number;
  up?: number;
  life?: number;
  size?: number;
  dir?: number;
  spread?: number;
}

// ------------------------------------------------------------------ 演出
export interface Timer {
  t: number;
  f: () => void;
}
/** 決まった動きをする場面 */
export interface Seq {
  t: number;
  len: number;
  f: (t: number, dt: number) => void;
  end?: () => void;
  free?: number;
  keepLock?: number;
}
export interface SeqOpt {
  /** 動きを止めない */
  free?: number;
  keepLock?: number;
}
/** カメラの行き先。k: 倍率 */
export interface CamTo extends XYZ {
  k: number;
  near?: number;
  z0?: number;
  z1?: number;
  from?: number;
}
/** 地面を切って、断面を見せる高さ */
export interface Slice {
  z: number;
  up?: boolean;
  lad?: number;
}
/** 再生中の、町の記憶 */
export interface Memo {
  m: Scene;
  o: XYZ & { id?: string };
  t: number;
  end: number;
  note: number;
  cam: number;
}
/** いま調べられる物 */
export type Prompt =
  /** 仕掛け。off: 敵に追われていて使えない */
  | (XYZ & { o: Obj; label: string; text?: undefined; off?: boolean })
  /** 壁や床の文字 */
  | (XYZ & { label: string; text: LevelText; o?: undefined; off?: undefined });
export interface EndState {
  t: number;
  ep?: number;
  fl?: number;
  pic?: number;
}

// ------------------------------------------------------------------ 入力と記録
/** 1 tick の入力 */
export interface Input {
  mag: number;
  ang: number;
  /** 狙う向き。狙っていなければ null */
  aim: number | null;
  atk?: Flag;
  atkHeld?: Flag;
  dash?: Flag;
  shoot?: Flag;
  heal?: Flag;
  use?: Flag;
  touch?: boolean;
  /** 画面に写っている範囲 [中心 x, 中心 y - z, 幅の半分, 高さの半分] */
  view?: Vec4 | null;
}
export interface Stats {
  time: number;
  deaths: number;
  kills: number;
  dash?: number;
  swings?: number;
  shots?: number;
  sparks?: number;
  sneak?: number;
  taken?: number;
  hits?: number;
  dodges?: number;
  perfect?: number;
  parry?: number;
  heals?: number;
  pushed?: number;
  fall?: number;
  killer?: FoeType;
  cuts?: number;
  mem?: number;
  leap?: number;
  bait?: number;
  home?: number;
  plunge?: number;
}
export interface Lost extends XYZ {
  n: number;
  t: number;
}
export type Growth = 'hp' | 'st' | 'at';
export type Shortcut = 's1' | 's2' | 's3' | 's4' | 's5';
export type SafeSpot = XYZ & { dir: number };
/** 端末に残す記録 */
export interface Save {
  v: number;
  /** 残した時刻 */
  t?: number;
  ember?: number;
  at?: (SafeSpot & { hp: number; drops: number; ammo: number; slain: string[] }) | null;
  flags: Record<string, number>;
  got: string[];
  lv: Record<Growth, number>;
  loop: number;
  sparks: number;
  lost: Lost | null;
  lit: number;
  stats: Partial<Stats>;
  path?: Vec3[];
  deaths?: Vec3[];
  seen: Record<string, number>;
}

// ------------------------------------------------------------------ ルールから外への知らせ
export type Notice = 'zone' | 'boss' | 'bossWin' | 'breath' | 'warp';
export interface ZoneNotice {
  s: string;
  k: string;
}
/** 場面を外へ伝える口。main.ts が、音・描画・画面の表示につなぐ */
export interface Outlets {
  sfx: (n: string, x?: number, y?: number, z?: number, mat?: string | number) => void;
  vib: (ms: number) => void;
  say: (s: string, t?: number, at?: number[] | null) => void;
  pop: (a: string, b: string, kind: ItemKind) => void;
  show: (what: Notice, o?: ZoneNotice) => void;
  part: (
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    size: number,
    c: number,
    o?: PartOpt,
  ) => void;
  stepParts: (dt: number) => void;
  openRest: () => void;
  found: ((k: ItemKind) => void) | null;
  onSave: ((s: Save) => void) | null;
  memOf: (id: string) => Scene | undefined;
}

// ------------------------------------------------------------------ 1 回の遊びの間だけ続く値
/** 値の意味は game.ts の freshState に書いてある */
export interface PlayState {
  time: number;
  realT: number;
  stop: number;
  slow: number;
  shake: number;
  shakeT: number;
  shake0: number;
  shakeT0: number;
  kx: number;
  ky: number;
  hurtFlash: number;
  timers: Timer[];
  flags: Record<string, number>;
  stats: Stats;
  seen: Record<string, number>;
  loop: number;
  lampLit: number;
  ember: number;
  lost: Lost | null;
  path: Vec3[];
  pathT: number;
  deaths: Vec3[];
  safe: SafeSpot | null;
  safeT: number;
  saveT: number;
  slain: Record<string, number>;
  loadSlain: string[] | null;
  dead: { t: number; why: DeathCause } | null;
  grace: number;
  prompt: Prompt | null;
  useT: number;
  lampT: number;
  gainT: number;
  zone: string | null;
  zoneT: number;
  region: Region | null;
  hubShot: number;
  lip: boolean;
  lipT: number;
  grooves: Partial<Record<Shortcut, number>>;
  wind: number;
  boss: Boss | null;
  bossOn: number;
  tokens: number;
  crowd: number;
  lastStrike: number;
  shots: Shot[];
  fires: Fire[];
  flames: Flame[];
  waves: Wave[];
  heads: Head[];
  fx: Fx[];
  tele: Tele[];
  seq: Seq | null;
  lock: number;
  memo: Memo | null;
  slice: Slice | null;
  sliceUp: number;
  gush: number;
  camTo: CamTo | null;
  panTower: number;
  panT: number;
  clipN: number;
  reveal: Vec2 | null;
  view: Vec4 | null;
  orb: XYZ | null;
  dawn: number;
  ended: number;
  endS: EndState | null;
}

/** 主人公が狙える仕掛け */
export interface Target extends XYZ {
  r: number;
  h: number;
  obj: Plank | Bell;
  // 弾の狙いは、敵と仕掛けを同じように扱う
  fly?: undefined;
  alert?: undefined;
  lying?: undefined;
}
/** 主人公の攻撃が届く範囲を、向きと一緒に渡す */
export type Facing = XYZ & { dir: number };
/** 敵の通り道の、主人公までの歩数 */
export interface Flow {
  d: Int16Array | null;
  s: Int32Array;
  q: Int32Array;
  k: number;
  node: number;
  t: number;
}

// ------------------------------------------------------------------ 世界
/** ルールの全部が読み書きする、ただ一つの世界。中身は sim、objs、foes、boss、ending が分けて作る */
export interface Game extends PlayState, Outlets {
  // 遊びをまたいで進み続ける
  frame: number;
  rng: RNG;
  // G.init がステージから作る
  L: Level;
  geo: Geo;
  water: Water;
  props: Prop[];
  objs: Obj[];
  ob: ObjById;
  gears: Gear[];
  barrels: Barrel[];
  items: Item[];
  player: Player;
  foes: Foe[];
  /** 大きな滝の水の量。水門を開けると止まる */
  fallK: number;
  /** ぶつかる物を、マスごとに分けたもの */
  solidAt: Solid[][];
  flow: Flow;
  /** 傷を受けない（調べる時だけ） */
  god?: Flag;

  // ---- sim: 一歩、体の動き、弾
  reset: () => void;
  step: (I: Input, dt?: number) => void;
  burst: (x: number, y: number, z: number, n: number, c: number | number[], o?: BurstOpt) => void;
  addFx: (f: FxDef) => void;
  ring: (x: number, y: number, z: number, r: number, c: number, life?: number, w?: number) => void;
  quake: (m: number, t?: number) => void;
  freeze: (t: number) => void;
  kick: (a: number, px: number) => void;
  addSolid: (s: Solid) => Solid;
  rmSolid: (s: Solid) => void;
  hitSolids: (e: Body) => Solid | null;
  groundAt: (x: number, y: number, z: number, step?: number) => number;
  move: (e: Body, dt: number) => MoveResult;
  deepWater: (x: number, y: number, z: number) => number | null;
  wade: (x: number, y: number, z: number) => number;
  updateFlow: (dt: number) => void;
  flowAt: (e: XYZ) => number;
  flowDir: (e: XYZ) => Vec2 | null;
  see: (a: XYZ, b: XYZ, h?: number) => boolean;
  mushAt: (x: number, y: number, z: number) => Prop | null;
  mushAhead: (p: XYZ, nx: number, ny: number) => Prop | null;
  veiled: (p: XYZ, g: number) => boolean;
  softAt: (x: number, y: number, z: number) => boolean;
  fallLoss: (h: number, x: number, y: number, z: number) => number;
  deflect: (s: Shot, p: Player, home?: number) => void;
  explode: (x: number, y: number, z: number, r: number, dmg: number, o?: ExplodeOpt) => void;
  flame: (p: Player) => void;
  dropHead: (f: Foe, dir: number, v: number) => void;

  // ---- objs: 仕掛け、持ち物、休む、死、記録
  init: (L: Level, save?: Partial<Save> | null) => void;
  applyFlags: () => void;
  own: () => void;
  memN: () => Vec2;
  surface: (e: XYZ) => string;
  inMud: (x: number, y: number, z: number) => boolean;
  flag: (k: string, v?: number) => void;
  navBlock: (o: SpanObj, v: number) => void;
  ladderTop: (p: XYZ) => Ladder | null;
  ladderPull: (p: XYZ, I: Input) => Vec2 | null;
  ladderFoot: (p: XYZ, I: Input) => Ladder | null;
  breakProp: (p: Prop) => void;
  breakAround: (x: number, y: number, z: number, r: number) => void;
  kindleAt: (x: number, y: number, z: number) => void;
  breakWalls: (x: number, y: number, z: number, r: number) => void;
  hitThings: (p: Facing, m: { reach: number; half: number }, big: Flag, set: HitSet) => void;
  targets: () => Target[];
  shotHit: (s: Shot) => boolean;
  gain: (n: number, x: number, y: number, z: number) => void;
  spawnFoes: (first?: number) => void;
  wear: (on: number) => void;
  /** 帰れない理由。帰れるなら null */
  canHome: () => string | null;
  goHome: () => void;
  arrive: () => void;
  rest: () => void;
  onDeath: (why: DeathCause, by?: Foe | null) => void;
  respawn: () => void;
  save: () => Save;
  load: (s: Partial<Save>) => void;
  nextLoop: (s: Save) => Save;
  stCount: (max: number) => Vec2;
  cost: () => number;
  levelUp: (k: Growth) => boolean;
  reshape: (at?: Vec2) => void;
  settle: () => void;
  first: (k: string) => number;
  zoneOf: (i: XYZ) => string;
  play: (len: number, f: Seq['f'], end?: () => void, o?: SeqOpt) => void;
  openShortcut: (k: Shortcut) => void;
  moveLift: (o: Lift, to?: number) => void;
  after: (t: number, f: () => void) => void;
  stepObjs: (I: Input, dt: number) => void;

  // ---- foes、boss
  dropItem: (kind: ItemKind, x: number, y: number, z: number, id: string) => void;
  stepFoes: (dt: number) => void;
  initBoss: (f: Foe) => void;
  startBoss: () => void;
  stepWaves: (dt: number) => void;

  // ---- ending
  ending: () => void;
  stepEnding: (dt: number) => void;
  endPicture: () => void;
  stepPan: (dt: number) => void;
  idle: (dt: number) => void;
}
export interface ExplodeOpt {
  mine?: number;
  all?: number;
  /** 残る火の長さ。0 なら残らない */
  fire?: number;
  by?: Foe;
  self?: number;
}

// ------------------------------------------------------------------ 鳥
/** ボスだけが持つ体の値。G.initBoss が足す */
export interface Boss extends Foe {
  feet: [Foot, Foot];
  neck: XYZ[];
  /** 体の高さ */
  bh: number;
  /** 頭の行き先 */
  head: Vec3 | null;
  belly: number;
  ph2: number;
  last: BossMove[];
  rd: number;
  beak: number;
  lean: number;
  wing: number;
  jump: number;
  trail: number;
  once: number;
  leg: number;
  run: number;
  rg: number;
  lampStun: number;
  bhT: number;
  snap?: number;
  scr?: number;
  next?: BossMove | null;
  /** 続けて出した回数 */
  sub: number;
  pk?: number;
  up?: number;
  sx: number;
  sy: number;
  /** 大灯にぶつかった回数 */
  bump: number;
  brT?: number;
}
