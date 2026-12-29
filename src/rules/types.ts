// ルールの状態の形。ルールと、それを描く側（view）が、同じ型を見る。
// 新しい値や敵の攻撃を足すときは、まずここに書く。書き忘れた所は、型の検査が教える
import type { Random } from '../math/random';
import type { Geometry } from '../stage/geometry';
import type { Player } from './player/player';
import type { Foe } from './foes/foe';
import type { Scene } from '../stage/memories';
import type {
  BarrelStand,
  Collider,
  Flag,
  Solid,
  StageObject,
  FoeType,
  LevelText,
  ItemKind,
  Region,
  Shortcut,
  CameraTarget,
  Plank,
  Bell,
  Level,
  Prop,
  ObjectsById,
  Gear,
  Item,
} from '../stage/types';
import type { Point3, Vec2, Vec4, Vec3 } from '../math/vector';

/** 転がる樽 */
export interface Barrel extends Body {
  home?: BarrelStand;
  still?: number;
  angle: number;
  burn?: number;
  dead?: number;
  fuse?: number;
  mine?: number;
  life?: number;
}
export interface Water {
  /** 水面の高さ */
  z: Float32Array;
  /** 水があるか */
  filled: Float32Array;
  color: Float32Array;
}

// ------------------------------------------------------------------ 動く体
/** moveBody が動かす体 */
export interface Body extends Collider {
  velocityX: number;
  velocityY: number;
  velocityZ: number;
  dir?: number;
  air?: number;
  /** 落ち始めた高さ */
  fallStartZ?: number;
  /** 縁から落ちない */
  guard?: Flag;
  /** 落ちずに渡る（回避） */
  float?: number;
}
export interface MoveResult {
  edge: Vec2 | null;
  wall: number;
  land: number;
  solid?: Solid;
  velocityZ?: number;
}
/** 主人公の剣の一振り。windup: 振り始め、active: 当たる間、recovery: 戻り、cost: 減る持久力 */
export interface Blow {
  windup: number;
  active: number;
  recovery: number;
  damage: number;
  cost: number;
  lunge: number;
  reach: number;
  half: number;
  push: number;
  fullDamage?: number;
}
export type BlowKind = 'attack' | 'thrust' | 'heavy';
export type PlayerAction =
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
export type Button = 'attack' | 'dash' | 'shoot' | 'heal';
/** 縁に立った時の、落ちた先の見通し */
export interface EdgeLook extends Point3 {
  normalX: number;
  normalY: number;
  drop: number;
  dead: boolean;
  veil: boolean;
  wet: boolean;
  mushroom: boolean;
  leap?: boolean;
}
export interface ScarfKnot extends Point3 {
  velocityX: number;
  velocityY: number;
  velocityZ: number;
}
/** この tick の歩き方 */
export interface Gait {
  mud: boolean;
  wade: number;
  steer: number;
  speed: number;
}
export type DeathCause = 'fall' | 'hit' | 'mask' | 'water';
/** 主人公が受ける一撃 */
export interface PlayerHit {
  push?: number;
  edge?: number;
  attacker?: Foe | null;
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
  source?: Player | null;
  /** 当たった所（ボスは頭か足） */
  spot?: SoftSpot | null;
}
export type HitResult = 'hit' | 'block' | 'kill' | null;
/** 体の中の、柔らかい所 */
export interface SoftSpot extends Point3 {
  radius: number;
}
/** 剣の一振りで、同じ相手に二度当てないための記録 */
export type HitSet = Set<Foe | Barrel | StageObject | Shot>;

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
  | GraveState
  | BossState;
/** 墓の者だけの動き。toGrave: 火の入った灯籠へ向かう、bury: 土をかける、unload: 背負子を捨てる */
export type GraveState = 'toGrave' | 'bury' | 'unload';
export type BossMove = 'kick' | 'spin' | 'peck' | 'leap' | 'breath' | 'spit' | 'charge' | 'feather' | 'round';
export type BossState = BossMove | 'perch' | 'intro' | 'stalk' | 'stag' | 'rage';
/** 敵の攻撃。windup: 構え、active: 当たる間、recovery: 隙 */
export interface Attack {
  index: number;
  windup: number;
  active: number;
  recovery: number;
  damage: number;
  reach?: number;
  half?: number;
  lunge?: number;
  push?: number;
  edge?: number;
  shove?: number;
  shoot?: number;
  shotSpeed?: number;
  lob?: number;
  dive?: number;
  range?: number;
  leap?: number;
  slam?: number;
  offset?: number;
  /** slam が打った所の見た目。書かなければ、石のこぶし */
  impact?: ImpactWeapon;
  /** 横払いが当たらない、懐の広さ */
  inner?: number;
  /** 構えの前半で、この速さで後ろへ下がる */
  stepBack?: number;
  /** 背の石灯籠を投げる */
  hurl?: number;
  weapon?: StrikeWeapon;
}
/** 鳥の足。progress が 1 になるまで (fromX, fromY) から (toX, toY) へ踏み出す */
export interface Foot extends Point3 {
  progress: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

// ------------------------------------------------------------------ 飛ぶ物、広がる物
interface ShotBase extends Point3 {
  velocityX: number;
  velocityY: number;
  velocityZ: number;
  radius: number;
  life: number;
  damage: number;
  age: number;
  attacker?: Foe;
  /** 主人公の側の弾 */
  mine?: number;
  /** はね返した弾 */
  reflected?: number;
  done?: number;
  stuck?: number;
  push?: number;
  fire?: number;
}
export interface Arrow extends ShotBase {
  kind: 'arrow';
  /** 1: 鳥の羽 */
  feather?: number;
}
export interface Pot extends ShotBase {
  kind: 'pot';
  targetX: number;
  targetY: number;
  targetZ: number;
  flightTime: number;
  /** 石灯籠。火は出ず、落ちた所を石でつぶす */
  stone?: number;
}
export interface Bolt extends ShotBase {
  kind: 'bolt';
}
export type Shot = Arrow | Pot | Bolt;
/** 溜め攻撃で走る炎 */
export interface Flame extends Point3 {
  dir: number;
  age: number;
  life: number;
  damage: number;
  hit: HitSet;
}
/** 地面に残る火 */
export interface Fire extends Point3 {
  radius: number;
  age: number;
  life: number;
  mine?: number;
}
/** 地面を広がる輪 */
export interface Wave extends Point3 {
  radius: number;
  speed: number;
  maxRadius: number;
  damage: number;
  done?: number;
}
/** 外れて転がる、敵の頭の灯籠 */
export interface Head extends Point3 {
  velocityX: number;
  velocityY: number;
  velocityZ: number;
  age: number;
  angle: number;
  spinSpeed: number;
  foeType: FoeType;
  still: number;
}
/** 何で打ったか。攻撃が出た瞬間の見た目は、これで決まる（view/scene/blows.ts） */
export type StrikeWeapon =
  | 'sword'
  | 'spear'
  | 'shove'
  | 'greatsword'
  | 'spade'
  | 'soil'
  | 'stoneArm'
  | 'claw'
  | 'wing'
  | 'beak';
export type ImpactWeapon = 'stoneFist' | 'birdBody' | 'body' | 'fire' | 'spade' | 'lantern';
interface EffectBase<Kind extends string> {
  kind: Kind;
  life: number;
}
/** 一度だけ見せる効果 */
export type EffectDefinition =
  | (EffectBase<'boom'> & Point3 & { radius: number })
  | (EffectBase<'dust'> & Point3 & { radius: number })
  | (EffectBase<'cut'> & Point3 & { angle: number; radius: number })
  /** 敵の斬撃。radius と half は、実際に当たる範囲と同じにする。half が 0 なら突き。from は、踏みこみながら突く攻撃の、始まりの場所 */
  | (EffectBase<'eslash'> & {
      source: Foe;
      weapon: StrikeWeapon;
      dir: number;
      radius: number;
      half: number;
      side: number;
      from?: Vec2;
    })
  | (EffectBase<'ghost'> & Point3 & { dir: number })
  | (EffectBase<'glint'> & { source: Foe; offsetZ?: number })
  /** 地面への衝撃。radius は、実際に当たる範囲と同じにする */
  | (EffectBase<'impact'> & Point3 & { radius: number; weapon: ImpactWeapon })
  | (EffectBase<'orb'> & Point3 & { velocityX: number; velocityY: number; velocityZ: number })
  | (EffectBase<'ring'> & Point3 & { radius: number; color: number; width: number })
  | (EffectBase<'slash'> & {
      source: Player;
      dir: number;
      action: BlowKind;
      combo: number;
      radius: number;
      side: number;
      amber: boolean;
    })
  | (EffectBase<'star'> & Point3 & { color: number; radius: number; angle?: number });
export type Effect = EffectDefinition & { age: number };
export type EffectOfKind<Kind extends Effect['kind']> = Extract<Effect, { kind: Kind }>;
/** 粒の動き */
export interface ParticleOptions {
  gravity?: number;
  drag?: number;
  glow?: number;
  /** 地面で止まる高さ */
  floor?: number;
  sway?: number;
  /** 0: 消えるまで薄くならない */
  fade?: number;
  kind?: 'fire' | 'smoke';
}
/** 粒をまとめて散らす */
export interface BurstOptions extends ParticleOptions {
  speed?: number;
  upSpeed?: number;
  life?: number;
  size?: number;
  dir?: number;
  spread?: number;
}

// ------------------------------------------------------------------ 演出
export interface Timer {
  time: number;
  action: () => void;
}
/** 決まった動きをする場面 */
export interface Sequence {
  time: number;
  length: number;
  update: (time: number, dt: number) => void;
  end?: () => void;
  free?: number;
  keepLock?: number;
}
export interface SequenceOptions {
  /** 動きを止めない */
  free?: number;
  keepLock?: number;
}
/** 地面を切って、断面を見せる高さ */
export interface Slice {
  z: number;
  rising?: boolean;
  onLadder?: number;
}
/** 再生中の、町の記憶 */
export interface RunningMemory {
  scene: Scene;
  place: Point3 & { id?: string };
  time: number;
  end: number;
  nextNote: number;
  cameraStep: number;
}
/** いま調べられる物 */
export type Prompt =
  /** 仕掛け。blocked: 敵に追われていて使えない */
  | (Point3 & { object: StageObject; label: string; text?: undefined; blocked?: boolean })
  /** 壁や床の文字 */
  | (Point3 & { label: string; text: LevelText; object?: undefined; blocked?: undefined });
export interface EndingState {
  time: number;
  /** 大灯の火が町と谷に届く場面が始まってからの時間 */
  dawnTime?: number;
  dawnShown?: number;
  epilogueDone?: number;
  flashed?: number;
  pictureDone?: number;
}

// ------------------------------------------------------------------ 入力と記録
/** 1 tick の入力 */
export interface Input {
  tilt: number;
  angle: number;
  /** 狙う向き。狙っていなければ null */
  aim: number | null;
  attack?: Flag;
  attackHeld?: Flag;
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
export interface Lost extends Point3 {
  amount: number;
  age: number;
}
export type Growth = 'health' | 'stamina' | 'attack';
export type SafeSpot = Point3 & { dir: number };
/* oxlint-disable id-length -- 端末に残っている名前なので、変えられない */
/** 端末に残す記録。前の版で残した記録も読むので、項目の名前は変えない */
export interface Save {
  v: number;
  /** 残した時刻 */
  t?: number;
  ember?: number;
  at?: (SafeSpot & { hp: number; drops: number; ammo: number; slain: string[] }) | null;
  flags: Record<string, number>;
  got: string[];
  lv: { hp: number; st: number; at: number };
  loop: number;
  sparks: number;
  lost: (Point3 & { n: number; t: number }) | null;
  lit: number;
  stats: Partial<Stats>;
  path?: Vec3[];
  deaths?: Vec3[];
  seen: Record<string, number>;
}
/* oxlint-enable id-length */

// ------------------------------------------------------------------ ルールから外への知らせ
export type Notice = 'zone' | 'boss' | 'breath' | 'warp';
/** 大きく出す名前。場所の名前か、ボスの名前 */
export interface NameNotice {
  name: string;
  zone: string;
}
/** 場面を外へ伝える口。src/app/main.ts が、音・描画・画面の表示につなぐ */
export interface Outlets {
  sfx: (name: string, x?: number, y?: number, z?: number, material?: string | number) => void;
  vib: (milliseconds: number) => void;
  say: (text: string, duration?: number, place?: number[] | null) => void;
  pop: (title: string, text: string, kind: ItemKind) => void;
  show: (what: Notice, named?: NameNotice) => void;
  addParticle: (
    x: number,
    y: number,
    z: number,
    velocityX: number,
    velocityY: number,
    velocityZ: number,
    life: number,
    size: number,
    color: number,
    options?: ParticleOptions,
  ) => void;
  stepParticles: (dt: number) => void;
  openRest: () => void;
  found: ((kind: ItemKind) => void) | null;
  onSave: ((save: Save) => void) | null;
  memoryOf: (id: string) => Scene | undefined;
}

// ------------------------------------------------------------------ 1 回の遊びの間だけ続く値
/** 値の意味は game_state.ts の freshState に書いてある */
export interface PlayState {
  time: number;
  realTime: number;
  stop: number;
  slow: number;
  shake: number;
  shakeTime: number;
  shakeStart: number;
  shakeDuration: number;
  kickX: number;
  kickY: number;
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
  pathTime: number;
  deaths: Vec3[];
  safe: SafeSpot | null;
  safeTime: number;
  saveTime: number;
  slain: Record<string, number>;
  loadSlain: string[] | null;
  dead: { time: number; cause: DeathCause } | null;
  grace: number;
  prompt: Prompt | null;
  useTime: number;
  lampTime: number;
  gainTime: number;
  zone: string | null;
  zoneTime: number;
  region: Region | null;
  /** 場面の間、主人公のいる部屋の代わりに見せる部屋の名前 */
  shownRoom: string | null;
  hubShot: number;
  atBridgeEnd: boolean;
  bridgeEndTime: number;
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
  effects: Effect[];
  sequence: Sequence | null;
  lock: number;
  memory: RunningMemory | null;
  slice: Slice | null;
  sliceUp: number;
  cameraTarget: CameraTarget | null;
  panTower: number;
  panTime: number;
  terrainVersion: number;
  /** 川の源の氷がどれだけとけたか 0..1 */
  thaw: number;
  reveal: Vec2 | null;
  view: Vec4 | null;
  orb: Point3 | null;
  dawn: number;
  /** 町の人が、自分が誰かを思い出した割合 0..1。灯籠の色が橙に戻る */
  recalled: number;
  ended: number;
  ending: EndingState | null;
}

/** 主人公が狙える仕掛け */
export interface Target extends Point3 {
  radius: number;
  height: number;
  object: Plank | Bell;
  // 弾の狙いは、敵と仕掛けを同じように扱う
  fly?: undefined;
  alert?: undefined;
  lying?: undefined;
}
/** 光弾の狙いが向く、消えた灯籠。敵か仕掛けが同じ向きにあれば、そちらを先に狙う */
export interface DarkLantern extends Point3 {
  isLantern: true;
  fly?: undefined;
  alert?: undefined;
  lying?: undefined;
}
/** 主人公の攻撃が届く範囲を、向きと一緒に渡す */
export type Facing = Point3 & { dir: number };
/** 敵の通り道の、主人公までの歩数 */
export interface Flow {
  distance: Int16Array | null;
  stamp: Int32Array;
  queue: Int32Array;
  currentStamp: number;
  node: number;
  time: number;
}

// ------------------------------------------------------------------ 世界
/** ルールの全部が読み書きする、ただ一つの世界 */
export interface Game extends PlayState, Outlets {
  // 遊びをまたいで進み続ける
  frame: number;
  random: Random;
  // setUpGame がステージから作る
  level: Level;
  geometry: Geometry;
  water: Water;
  props: Prop[];
  /** props のうちの、火が入る墓の灯籠 */
  oldLanterns: Prop[];
  objects: StageObject[];
  objectById: ObjectsById;
  gears: Gear[];
  barrels: Barrel[];
  items: Item[];
  player: Player;
  foes: Foe[];
  /** 大きな滝の水の量。水門を開けると止まる */
  fallFlow: number;
  /** ぶつかる物を、マスごとに分けたもの */
  solidsAt: Solid[][];
  flow: Flow;
  /** 傷を受けない（調べる時だけ） */
  god?: Flag;
}
export interface ExplosionOptions {
  mine?: number;
  all?: number;
  /** 残る火の長さ。0 なら残らない */
  fire?: number;
  attacker?: Foe;
  self?: number;
}

// ------------------------------------------------------------------ 鳥
/** ボスだけが持つ体の値。setUpBoss が足す */
export interface Boss extends Foe {
  feet: [Foot, Foot];
  neck: Point3[];
  /** 体の高さ */
  bodyHeight: number;
  /** 頭の行き先 */
  head: Vec3 | null;
  belly: number;
  secondPhase: number;
  lastMoves: BossMove[];
  roundDirection: number;
  beak: number;
  lean: number;
  wing: number;
  jumpHeight: number;
  trail: number;
  once: number;
  leg: number;
  run: number;
  rageWaveDone: number;
  lampStun: number;
  targetBodyHeight: number;
  snap?: number;
  screamed?: number;
  next?: BossMove | null;
  /** 続けて出した回数 */
  strikeCount: number;
  struck?: number;
  risen?: number;
  leapStartX: number;
  leapStartY: number;
  /** 大灯にぶつかった回数 */
  bump: number;
  breathTime?: number;
}
