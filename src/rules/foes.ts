// The husks. One class, one table of attacks; the lantern head is dark while unaware and burns magenta when hostile.
import { clamp, lerp, sat, angDiff, smooth, easeOut } from '../math/numbers';
import { rnd, G, PC } from './game';
import { PLACES as PL } from '../stage/places';
import type { Player } from './game';
import type { BirdPose } from './boss';
import type { Attack, Body, Boss, FoeHit, FoeState, MoveResult, SoftSpot } from './types';
import type { Flag, FoeDef, FoeType } from '../stage/types';
import type { Vec2, Vec3, XYZ } from '../math/vector';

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
const T: Record<FoeType, FoeStats> = {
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
/** 近くで殴る敵。弓と壺を投げる敵、鳥は、攻撃をその場で作る */
type Fighter = Exclude<FoeType, 'archer' | 'thrower' | 'boss'>;
/** 間合いを取って、順番に攻撃する敵 */
type Melee = 'soldier' | 'shield' | 'watch';
const A: Record<Fighter, Attack[]> = {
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
const FOLLOW = 0.5; // how often the second blow comes although the first one landed (1 = as often as after a miss)
// 種類ごとの、強さ以外の違い。書いていない項目は BASE の値になる（絵の違いは view.ts の LOOK）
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
const kindTable = {} as Record<FoeType, FoeKind>;
for (const k of Object.keys(DIFF) as FoeType[]) kindTable[k] = { ...BASE, ...DIFF[k] };
const KIND: Readonly<Record<FoeType, FoeKind>> = kindTable;
let uid = 1;
export class Foe implements Body {
  /** ステージに書かれた元の敵。記録では、これで見分ける */
  d: FoeDef;
  type: FoeType;
  id: string;
  uid: number;
  // 強さ（表 T の値。二周目からは増える）
  hp: number;
  hpMax: number;
  r: number;
  h: number;
  spd: number;
  see: number;
  poise: number;
  mass: number;
  gain: number;
  /** 飛ぶ */
  declare fly?: number;
  x: number;
  y: number;
  z: number;
  vx = 0;
  vy = 0;
  vz = 0;
  dir: number;
  dir0: number;
  home: Vec3;
  st: FoeState = 'idle';
  t = 0;
  alert = 0;
  notice = 0;
  lit = 0;
  ph = rnd(6);
  mv = 0;
  seed = rnd(1);
  /** 次に攻撃できるまで */
  cd = 0.3 + rnd(0.6);
  /** たまった衝撃。poise を超えるとひるむ */
  pd = 0;
  /** ひるみに耐える残り時間 */
  res = 0;
  chain = 0;
  guard: Flag = 1;
  air = 0;
  fz: number;
  flash = 0;
  dead = 0;
  side = rnd() < 0.5 ? -1 : 1;
  sideT = 0;
  /** 盾で続けて受けた回数 */
  blk = 0;
  /** のけぞりの残り時間。一度もこの敵を殴っていなければ、まだない */
  declare kn?: number;
  /** pd が消えるまで */
  pdT = 0;
  /** 続けてひるんだ回数 */
  chainHit = 0;
  /** 1: 押された勢いで、縁から落ちる */
  offE = 0;
  /** 攻撃の順番を持っている（同時に攻撃できる数は G.tokens で数える） */
  tok = 0;
  /** 次の構えの長さの倍率。0 なら 1 倍 */
  windK = 0;
  /** 今の攻撃が、もう当たった */
  hitDone = 0;
  /** 構えの光を、もう出した */
  gl = 0;
  /** ひるんでいる長さ。0 なら決まった長さ */
  stunL = 0;
  /** 見失ってからの時間 */
  lostT = 0;
  hopA = 0;
  /** 見回りの行き先の番号と、そこで待った時間 */
  pi = 0;
  pw = 0;
  /** 前の足音から進んだ距離 */
  sd = 0;
  /** 死んだふりで寝ている */
  lying = 0;
  // 絵に使う
  sqT = 0;
  hpShow = 0;
  kick = 0;
  cutS = 1;
  hide = 0;
  eye = 0;
  fake = 0;
  /** 隠れている（いるのに見えない） */
  declare hidden?: number;
  /** 大きい像が起き上がった割合と、残っている石の鎧 */
  declare rise?: number;
  declare armor?: number;
  declare br?: number;
  declare keep?: number;
  /** 跳ぶ攻撃の向きと長さ */
  lp: Vec2 | null = null;
  // 攻撃を始める時に入る
  declare atk: Attack;
  /** 構えの長さ */
  declare wt: number;
  declare aimZ: number;
  // 飛びかかる虫の行き先
  declare tx: number;
  declare ty: number;
  declare tz: number;
  declare T: number;
  /** 倒れてからの時間 */
  declare deadT: number;
  // 鳥だけの動き。boss.ts が入れる
  declare bossStep?: (dt: number) => void;
  declare onHurt?: (o: FoeHit) => void;
  declare soft?: (q: XYZ) => SoftSpot | null;
  declare pose?: () => BirdPose;
  constructor(d: FoeDef) {
    const t0 = T[d.type],
      lp = G.loop || 0,
      t = lp ? { ...t0, hp: Math.round(t0.hp * (1 + 0.55 * lp)), gain: Math.round(t0.gain * (1 + 0.5 * lp)) } : t0;
    this.hp = this.hpMax = t.hp;
    this.r = t.r;
    this.h = t.h;
    this.spd = t.spd;
    this.see = t.see;
    this.poise = t.poise;
    this.mass = t.mass;
    this.gain = t.gain;
    if (t.fly) this.fly = t.fly;
    this.type = d.type;
    this.d = d;
    this.id = d.id || 'e' + uid;
    this.uid = uid++;
    this.x = d.x;
    this.y = d.y;
    this.z = this.fz = d.z;
    this.dir = this.dir0 = d.dir ?? 0;
    this.home = [d.x, d.y, d.z];
    if (d.lurk) this.st = 'lurk';
    if (d.camp) this.st = 'camp';
    if (d.roof) this.st = 'roof';
    if (d.climb) {
      this.st = 'under';
      this.hidden = 1;
    }
    if (d.bait) {
      this.st = 'bait';
      this.lying = 1;
      this.hide = 1;
    }
    if (this.type === 'golem') {
      this.st = 'sit';
      this.rise = 0;
      this.fake = 1;
      this.armor = 1;
    }
  }
  get kind() {
    return KIND[this.type];
  }
  set(s: FoeState) {
    this.st = s;
    this.t = 0;
  }
  /** 殴られて、のけぞっている */
  get reeling() {
    return this.kn !== undefined && this.kn > 0;
  }
  get inAtk() {
    return this.st === 'wind' || this.st === 'hit' || this.st === 'rec';
  }
  free() {
    if (this.tok) {
      this.tok = 0;
      G.tokens = Math.max(0, G.tokens - 1);
    }
  }
  token() {
    if (this.tok) return true;
    if (G.tokens >= (G.crowd > 3 ? 3 : 2)) return false;
    G.tokens++;
    this.tok = 1;
    return true;
  }
  wake() {
    if (this.lying) {
      this.lying = 0;
      this.hide = 0;
      this.alert = 1;
      this.lit = 1;
      this.set('roar');
      G.sfx('angler', this.x, this.y, this.z);
      G.quake(2, 0.2);
      G.burst(this.x, this.y, this.z + 0.2, 14, [0x283058, 0x6a80ac], { sp: 4, up: 3, life: 0.5 });
    }
  }
  spot() {
    const p = G.player;
    if (p.dead || (p.mask && !this.alert && this.kind.husk)) return false;
    const dx = p.x - this.x,
      dy = p.y - this.y,
      d = Math.hypot(dx, dy);
    const R = this.d.range ? Math.max(this.see0(), this.d.range) : this.see0();
    if (d > R || Math.abs(p.z - this.z) > this.kind.seeZ) return false;
    if (
      !this.alert &&
      G.region &&
      Math.abs(p.z - this.z) > 2 &&
      G.geo.regionAt(this.x, this.y, this.z + 0.4) !== G.region
    )
      return false;
    /* nobody notices you from a floor that you do not see */ const near =
      d < 1.7 || (d < 3.4 && Math.hypot(p.vx, p.vy) > 4);
    if (!near && !this.alert && Math.abs(angDiff(this.dir, Math.atan2(dy, dx))) > 1.45) return false;
    return G.see(this, p, this.fly ? 0 : 1.1);
  }
  see0() {
    return T[this.type].see;
  }
  // ---------------------------------------------------------------- being hit
  // 斬られた音に、近くの者が気づく
  wakeNeighbours() {
    const R = 5;
    for (const q of G.foes)
      if (
        q !== this &&
        q.st === 'idle' &&
        !q.alert &&
        !q.dead &&
        !q.hidden &&
        !q.fly &&
        Math.abs(q.z - this.z) < 2.2 &&
        Math.hypot(q.x - this.x, q.y - this.y) < R &&
        G.geo.los(q.x, q.y, q.z + 1, this.x, this.y, this.z + 1)
      ) {
        q.alert = 1;
        q.set('notice');
        q.t = -0.25;
        G.sfx('notice', q.x, q.y, q.z);
      }
  }

  // 斬られた所の火花と音
  hitFx(dir: number, o: FoeHit, q: Foe | SoftSpot, hx: number, hy: number, hz: number) {
    G.addFx({
      k: 'star',
      x: hx,
      y: hy,
      z: hz,
      c: o.kind === 'shot' ? 0xffc35e : 0xffffff,
      r: o.big ? 13 : 9,
      life: 0.13,
      a: dir,
    });
    if (o.kind !== 'shot' && o.kind !== 'boom')
      G.addFx({
        k: 'cut',
        x: q.x + Math.cos(dir) * 0.1,
        y: q.y + 0.1,
        z: hz + 0.1,
        a: (this.cutS = -this.cutS) * 0.7 + (Math.cos(dir) < 0 ? Math.PI : 0),
        r: o.big ? 1.5 : 1,
        life: 0.12,
      });
    G.sfx(o.big ? 'hitH' : o.kind === 'shot' ? 'hitS' : 'hit', this.x, this.y, this.z);
    G.burst(hx, hy, hz, o.big ? 16 : 9, this.kind.blood, {
      sp: o.big ? 8 : 6,
      up: 3,
      life: 0.45,
      dir,
      spread: 1.5,
      em: 1,
      size: undefined,
    });
  }

  // 盾で受けるか。正面から来て、盾を構えている時だけ
  shielded(dir: number, o: FoeHit) {
    return (
      this.type === 'shield' &&
      !o.plunge &&
      o.kind !== 'boom' &&
      !['broken', 'stun', 'hit', 'rec'].includes(this.st) &&
      !(this.st === 'wind' && this.atk && this.atk.k === 1) &&
      Math.abs(angDiff(this.dir, dir + Math.PI)) < 1.15
    );
  }
  // 重い一撃で盾の構えが崩れる
  breakGuard(dir: number, o: FoeHit) {
    const p = G.player;
    this.free();
    this.set('broken');
    this.stunL = 1.5;
    if (o.kind === 'heavy') {
      p.st = Math.min(p.stMax, p.st + PC.sta.guard);
      G.ring(p.x, p.y, p.z + 0.5, 1.4, 0xdcfffb, 0.3, 3);
    }
    G.sfx('guardbreak', this.x, this.y, this.z);
    G.burst(
      this.x + Math.cos(this.dir) * 0.5,
      this.y + Math.sin(this.dir) * 0.5,
      this.z + 0.8,
      18,
      [0x906e68, 0xba9884, 0xffffff],
      { sp: 6, up: 4, life: 0.6, size: 2 },
    );
    G.addFx({ k: 'star', x: this.x, y: this.y, z: this.z + 1, c: 0xffffff, r: 13, life: 0.2 });
    this.push(dir, 7, 1);
  }
  // 盾で弾く。3 回続くと打ち返す
  parry(dir: number) {
    G.sfx('clang', this.x, this.y, this.z);
    const hx = this.x - Math.cos(dir) * 0.5,
      hy = this.y - Math.sin(dir) * 0.5;
    G.burst(hx, hy, this.z + 0.8, 9, [0xffffff, 0xffc35e], {
      sp: 6,
      up: 2,
      life: 0.25,
      dir: dir + Math.PI,
      spread: 1.6,
      em: 1,
    });
    this.push(dir, 2.4);
    this.blk++;
    this.alert = 1;
    if (this.blk >= 3 && this.st !== 'wind' && this.token()) {
      this.blk = 0;
      this.windK = 0.8;
      this.begin(A.shield[0]);
    }
  }
  // 石の殻。はがれるまで、傷の大半を受けない。傷に掛ける倍率を返す
  wearArmor(dir: number, o: FoeHit, armor: number) {
    let k = 1;
    if (o.plunge) this.crack(dir);
    else if (o.kind === 'boom') {
      this.armor = armor - 0.34;
      if (this.armor <= 0.02) this.crack(dir);
    } else if (o.heavy) {
      this.armor = armor - 0.2;
      if (this.armor <= 0.02) this.crack(dir);
      else k = 0.5;
    } else k = 0.32;
    if (this.armor) {
      G.sfx('clang', this.x, this.y, this.z);
      G.burst(this.x - Math.cos(dir) * 0.8, this.y - Math.sin(dir) * 0.8, this.z + 1, 8, [0xb6b0c6, 0xffffff], {
        sp: 5,
        up: 3,
        life: 0.3,
      });
    }
    return k;
  }
  // 続けて当たるとひるむ
  stagger(dir: number, o: FoeHit, sneak: boolean) {
    // poise
    this.pd += o.big ? 2.2 : o.kind === 'shot' ? 0.6 : 1;
    this.pdT = 1.1;
    const inHyper =
      this.st === 'hit' || (this.st === 'wind' && this.t > (this.atk.shoot || this.atk.lob ? this.wt * 0.42 : 0.2));
    const canStun =
      this.type !== 'boss' &&
      this.type !== 'golem' &&
      (this.pd >= this.poise || sneak || o.heavy || o.start) &&
      !(this.res > 0 && !o.heavy) &&
      !(inHyper && !o.heavy && this.type !== 'moth');
    if (canStun) {
      this.free();
      this.pd = 0;
      this.chainHit = this.chainHit + 1;
      if (this.chainHit >= 2 && this.type !== 'moth') {
        this.res = 1.2;
        this.chainHit = 0;
      }
      if (this.st !== 'broken') {
        this.set('stun');
        this.stunL = o.heavy ? 0.62 : sneak ? 0.7 : 0.3;
      }
      this.push(dir, o.push ?? 4, o.heavy || o.plunge || o.kind === 'reflect');
    } else this.push(dir, (o.push ?? 4) * 0.35);
  }

  hurt(dmg: number, dir: number, o: FoeHit = {}) {
    if (this.dead || this.hidden) return null;
    const sneak = !this.alert && !this.lying && this.type !== 'golem' && this.type !== 'boss' && o.kind !== 'boom';
    let r = 'hit';
    if (this.type === 'golem' && this.st === 'sit') {
      this.wakeGolem();
      this.armor = 0.55;
      G.sfx('crackhit', this.x, this.y, this.z);
    } // who strikes first has it half open already
    if (!sneak && this.shielded(dir, o)) {
      if (!o.heavy) {
        this.parry(dir);
        return 'block';
      }
      this.breakGuard(dir, o);
      dmg *= 0.5;
    }
    if (this.type === 'golem' && this.armor) {
      dmg *= this.wearArmor(dir, o, this.armor);
      if (this.armor) r = 'block';
    }
    if (sneak) {
      dmg *= 2.6;
      G.sfx('sneak', this.x, this.y, this.z);
      G.addFx({ k: 'star', x: this.x, y: this.y, z: this.z + 1, c: 0xffc35e, r: 15, life: 0.22 });
      G.stats.sneak = (G.stats.sneak || 0) + 1;
    }
    if (this.st === 'broken' || this.st === 'stag') dmg *= 1.35;
    if (this.lying) {
      this.wake();
      dmg *= 1.6;
    }
    this.hp -= dmg;
    this.flash = 0.075;
    this.sqT = 0.12;
    if (this.type !== 'moth') {
      this.wakeNeighbours();
    }
    this.alert = 1;
    this.lostT = 0;
    this.hpShow = 2.6;
    const q = o.at || this,
      hx = q.x - Math.cos(dir) * q.r * 0.7,
      hy = q.y - Math.sin(dir) * q.r * 0.7,
      hz = o.at ? q.z + 0.2 : this.z + (this.fly ? 0 : Math.min(this.h * 0.55, 1.2));
    if (r !== 'block') {
      this.hitFx(dir, o, q, hx, hy, hz);
    }
    if (this.hp <= 0) {
      this.kill(dir, o);
      return 'kill';
    }
    this.stagger(dir, o, sneak);
    if (this.type === 'boss' && this.onHurt) this.onHurt(o);
    return r;
  }
  push(dir: number, v: number, edge?: Flag) {
    const k = v / this.mass;
    this.vx = Math.cos(dir) * k;
    this.vy = Math.sin(dir) * k;
    this.kn = 0.22;
    this.offE = edge ? 1 : 0;
  }
  crack(dir: number) {
    this.armor = 0;
    this.free();
    this.set('stag');
    this.stunL = 2.6;
    G.sfx('crack', this.x, this.y, this.z);
    G.quake(7, 0.5);
    G.freeze(0.12);
    for (let i = 0; i < 3; i++)
      G.burst(this.x, this.y, this.z + 1 + i * 0.6, 16, [0x8c87a4, 0x6b6686, 0xff6a9c], {
        sp: 6,
        up: 5,
        life: 1,
        size: 3,
      });
  }
  kill(dir: number, o: FoeHit) {
    this.hp = 0;
    this.dead = 1;
    this.deadT = 0;
    this.free();
    {
      const v = (o && (o.big || o.heavy || o.plunge) ? 9 : 6) / Math.sqrt(Math.max(1, this.mass));
      this.vx = Math.cos(dir) * v;
      this.vy = Math.sin(dir) * v;
      this.kn = 0;
      G.dropHead(this, dir, v);
      if (
        !this.fly &&
        this.type !== 'boss' &&
        !G.foes.some(
          (f) => f !== this && f.alert && !f.dead && !f.hidden && Math.hypot(f.x - this.x, f.y - this.y) < 10,
        )
      ) {
        G.slow = Math.max(G.slow, 0.18);
      }
    }
    if (this.type !== 'boss') {
      const k = G.L.enemies.indexOf(this.d);
      if (k >= 0) G.slain[k] = 1;
    }
    G.stats.kills++;
    const g = this.type === 'boss' ? T.boss.gain : this.gain;
    G.gain(g, this.x, this.y, this.z + 0.8);
    G.sfx(this.kind.die, this.x, this.y, this.z);
    G.burst(this.x, this.y, this.z + 0.9, this.fly ? 8 : 22, this.kind.shards, { sp: 5, up: 5, life: 0.9, size: 2 });
    if (!this.fly)
      for (let i = 0; i < 7; i++)
        G.part(
          this.x + rnd(0.4) - 0.2,
          this.y + rnd(0.4) - 0.2,
          this.z + 0.8 + rnd(0.5),
          rnd(1) - 0.5,
          rnd(1) - 0.5,
          1.2 + rnd(1.4),
          1.1 + rnd(0.7),
          1,
          [0xffc35e, 0xff6a9c][i & 1],
          { g: -0.08, em: 1, floor: 0, sway: 5 },
        );
    if (this.d.once) {
      G.flag('dead_' + this.d.id);
      if (this.type !== 'boss') {
        G.slow = 0.5;
        G.freeze(0.14);
        G.quake(6, 0.45);
      }
      if (this.kind.beaten) G.pop(this.kind.beaten, '+' + g, 'spark');
      G.save();
    }
    if (o && o.plunge) G.stats.plunge = (G.stats.plunge || 0) + 1;
  }
  // somebody has sat down in front of it
  bite() {
    const p = G.player,
      a = Math.atan2(p.y - this.y, p.x - this.x);
    this.wakeGolem();
    this.rise = 1;
    this.dir = a;
    this.atk = A.golem[0];
    this.set('rec');
    this.chain = 1;
    const x = p.x,
      y = p.y;
    G.quake(9, 0.5);
    G.freeze(0.12);
    G.sfx('slam', x, y, this.z);
    G.ring(x, y, this.z + 0.06, 3, 0xff6a9c, 0.34, 6);
    G.burst(x, y, this.z + 0.1, 30, [0x8c87a4, 0x6b6686, 0xff6a9c], { sp: 8, up: 4, life: 0.7, size: 2 });
    G.addFx({ k: 'eslash', src: this, dir: a, r: 3, half: 1.5, life: 0.2, sgn: 1 });
    G.seen.mimic = (G.seen.mimic || 0) + 1;
    p.hurt(56, a, { push: 13, by: this, pierce: 1 });
  }
  wakeGolem() {
    this.set('rising');
    this.alert = 1;
    this.fake = 0;
    G.sfx('golemUp', this.x, this.y, this.z);
    G.quake(3, 0.9);
  }
  begin(a: Attack) {
    this.atk = a;
    const melee = !a.shoot && !a.lob,
      T0 = G.time + a.wind;
    if (melee && G.lastStrike > G.time && Math.abs(T0 - G.lastStrike) < 0.34)
      this.windK = Math.max(this.windK || 1, (G.lastStrike + 0.34 - G.time) / a.wind);
    this.set('wind');
    this.wt = Math.max(0.45, a.wind * (this.windK || 1));
    this.windK = 0;
    if (melee) G.lastStrike = Math.max(G.lastStrike, G.time + this.wt);
    this.hitDone = 0;
    this.gl = 0;
    this.lp = null;
    G.sfx('ewind', this.x, this.y, this.z, this.type);
    if (!this.fly && melee)
      G.burst(this.x - Math.cos(this.dir) * 0.4, this.y - Math.sin(this.dir) * 0.3, this.z, 3, 0x9a92b0, {
        sp: 1.4,
        up: 0.8,
        life: 0.3,
        dir: this.dir + Math.PI,
        spread: 1,
      });
  }
  // ---------------------------------------------------------------- movement helpers
  walk(ax: number, ay: number, sp: number, dt: number) {
    const k = 1 - Math.exp(-12 * dt);
    this.vx = lerp(this.vx, ax * sp, k);
    this.vy = lerp(this.vy, ay * sp, k);
  }
  turn(a: number, r: number, dt: number) {
    const d = angDiff(this.dir, a);
    this.dir += clamp(d, -r * dt, r * dt);
  }
  toPlayer(sp: number, dt: number, d: number) {
    const p = G.player;
    let v = null;
    if (d > 2.4 || Math.abs(p.z - this.z) > 0.8) v = G.flowDir(this);
    if (!v && d < 9 && Math.abs(p.z - this.z) < 0.8) v = [(p.x - this.x) / d, (p.y - this.y) / d];
    if (v) {
      this.walk(v[0], v[1], sp, dt);
      this.turn(Math.atan2(v[1], v[0]), 9, dt);
      return true;
    }
    this.walk(0, 0, 0, dt);
    this.turn(Math.atan2(p.y - this.y, p.x - this.x), 7, dt);
    return false;
  }
  // まだ気づいていない。立っているか、決まった道を回る
  inIdle(p: Player, d: number, a: number, dz: number, dt: number) {
    this.walk(0, 0, 0, dt);
    const stare = p.mask && d < 2.6 && Math.abs(dz) < 1 && this.kind.husk,
      P = this.d.patrol;
    if (stare)
      this.turn(
        a,
        2.4,
        dt,
      ); /* a guard looks to the left and right now and then, and back to where he was told to look */
    else if (!P) {
      const w = Math.sin(G.time * 0.5 + this.seed * 9);
      this.turn(this.dir0 + (!this.d.still && Math.abs(w) > 0.8 ? Math.sign(w) * 0.7 : 0), 1.5, dt);
    }
    if (P) {
      this.pi ??= 0;
      const t = P[this.pi],
        qx = t[0] - this.x,
        qy = t[1] - this.y,
        q = Math.hypot(qx, qy);
      if (q < 0.25) {
        this.pw = this.pw + dt;
        if (this.pw > 1.6) {
          this.pw = 0;
          this.pi = (this.pi + 1) % P.length;
        }
      } else {
        this.walk(qx / q, qy / q, 1.35, dt);
        this.turn(Math.atan2(qy, qx), 4, dt);
      }
    }
    if (this.spot()) {
      this.notice += dt * (d < 3 ? 3.2 : 1.6);
      if (this.notice > 0.32) {
        this.alert = 1;
        this.set('notice');
        G.sfx('notice', this.x, this.y, this.z);
      }
    } else this.notice = Math.max(0, this.notice - dt);
  }

  // 物陰で待ち伏せる
  inLurk(p: Player, d: number, a: number, dz: number, dt: number) {
    this.walk(0, 0, 0, dt);
    if (!p.dead && !p.mask && d < 2.7 && Math.abs(dz) < 1.6 && G.see(this, p)) {
      this.alert = 1;
      this.dir = a;
      G.sfx('ambush', this.x, this.y, this.z);
      this.set('chase');
      this.cd = 0;
    }
  }

  // 足場の下に隠れていて、上を通ると登ってくる
  inUnder(p: Player) {
    const [x0, y0, x1, y1] = this.d.trig!,
      top = this.d.climb![2];
    if (!p.dead && !p.mask && p.x > x0 && p.x < x1 + 1 && p.y > y0 && p.y < y1 + 1 && Math.abs(p.z - top) < 1) {
      this.hidden = 0;
      this.set('climbUp');
      G.sfx('ambush', this.x, this.y, top);
    }
  }

  inClimbUp(dt: number) {
    const c = this.d.climb!,
      u = sat(this.t / 0.8);
    this.alert = 1;
    this.x = lerp(this.home[0], c[0], smooth(0.6, 1, u));
    this.y = lerp(this.home[1], c[1], smooth(0.6, 1, u));
    this.z = lerp(this.home[2], c[2], easeOut(u));
    this.vx = this.vy = 0;
    if (u >= 1) {
      this.home = [c[0], c[1], c[2]];
      this.set('chase');
    }
    this.mv = 1;
    this.ph += dt * 9;
  }

  // 死んだふり
  inBait(p: Player, d: number, dz: number, dt: number) {
    this.walk(0, 0, 0, dt);
    if (!p.dead && d < 1.75 && Math.abs(dz) < 1) {
      this.wake();
    }
  }

  inRoar(a: number, dt: number) {
    this.walk(0, 0, 0, dt);
    this.turn(a, 12, dt);
    this.hide = Math.max(0, 1 - this.t / 0.25);
    if (this.t > 0.42) {
      this.set('chase');
      this.cd = 0;
    }
  }

  // 屋根の上で、灯を消して下を通る者を待つ
  inRoof(p: Player, dt: number) {
    this.walk(0, 0, 0, dt);
    this.dir = this.dir0;
    const [x0, y0, x1, y1, z] = this.d.trig!;
    if (!p.dead && !p.mask && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && Math.abs(p.z - z) < 1.6) {
      this.alert = 1;
      G.sfx('ambush', this.x, this.y, this.z);
      const v = 4.4,
        g = Math.max(0.3, this.z - p.z),
        T = (v + Math.sqrt(v * v + 60 * g)) / 30,
        tx = clamp(p.x + p.vx * T * 0.75, x0 + 0.3, x1 - 0.3),
        ty = clamp(p.y + p.vy * T * 0.75, y0 + 0.3, y1 - 0.3);
      this.tx = tx;
      this.ty = ty;
      this.tz = p.z;
      this.T = T;
      this.set('drop');
      this.air = 1;
      this.fz = this.z;
      this.vz = v;
      this.vx = (tx - this.x) / T;
      this.vy = (ty - this.y) / T;
      this.dir = Math.atan2(this.vy, this.vx);
    }
  }

  // 屋根から飛び降りる
  inDrop(p: Player) {
    if (this.air) {
      this.vx = (this.tx - this.x) / Math.max(0.05, this.T - this.t);
      this.vy = (this.ty - this.y) / Math.max(0.05, this.T - this.t);
      if (this.t > this.T + 0.5) {
        this.air = 0;
      }
      G.tele.push({ k: 'disc', x: this.tx, y: this.ty, z: this.tz, r: 1.15, u: Math.min(1, this.t / this.T) });
    } else {
      G.quake(4, 0.25);
      G.sfx('stomp', this.x, this.y, this.z);
      G.ring(this.x, this.y, this.z + 0.06, 1.6, 0xff6a9c, 0.3, 4);
      G.burst(this.x, this.y, this.z + 0.1, 14, [0x9a92b0, 0x6b6686], { sp: 5, up: 2, life: 0.5 });
      if (Math.hypot(p.x - this.x, p.y - this.y) < 1.15 + p.r && Math.abs(p.z - this.z) < 1.1)
        p.hurt(26, Math.atan2(p.y - this.y, p.x - this.x), { push: 7, by: this });
      this.atk = A.soldier[0];
      this.set('rec');
      this.chain = 1;
    }
  }

  // 角のむこうで、腕を上げて灯を消して待つ。いつも同じ角、同じ一歩で動く
  inCamp(p: Player, dx: number, dy: number, a: number, dz: number, dt: number) {
    this.walk(0, 0, 0, dt);
    const [x0, y0, x1, y1] = this.d.trig!;
    if ((this.br = (this.br ?? this.seed * 2) - dt) < 0 && Math.max(Math.abs(dx), Math.abs(dy)) < 11) {
      this.br = 1.7;
      G.sfx('breathe', this.x, this.y, this.z);
      for (let i = 0; i < 3; i++)
        G.part(this.x + rnd(0.4) - 0.2, this.y, this.z + 1.5, rnd(0.5) - 0.25, 0, 0.8 + rnd(0.4), 1.1, 1, 0xb6b0c6, {
          g: -0.03,
          floor: 0,
          drag: 0.8,
        });
    }
    if (!p.dead && !p.mask && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && Math.abs(dz) < 1.2) {
      this.alert = 1;
      this.dir = a;
      G.tokens++;
      this.tok = 1;
      G.sfx('ambush', this.x, this.y, this.z);
      this.begin({
        ...A.soldier[0],
        lunge: 2,
        range: 9,
      });
      this.wt = 0.36;
      this.chain = 1;
    }
  }

  inRising(a: number, dt: number) {
    this.rise = easeOut(sat(this.t / 1.3));
    this.turn(a, 1.6, dt);
    if (this.t > 1.5) {
      this.set('chase');
      this.cd = 0.2;
    }
  }

  inNotice(d: number, a: number, dt: number) {
    this.walk(0, 0, 0, dt);
    this.turn(a, 10, dt);
    if (this.t > (d < 5 ? 0.2 : 0.34)) {
      this.set('chase');
      this.cd = d < 6 ? 0 : Math.min(this.cd, 0.1 + rnd(0.3));
    }
  }

  inStun(dt: number) {
    if (this.type === 'golem') this.rise = Math.min(1, this.rise! + dt * 2);
    if (this.kn !== undefined && this.kn <= 0) this.walk(0, 0, 0, dt);
    if (this.t > (this.stunL || 0.3)) {
      this.set('chase');
      this.cd = this.kind.afterStun();
    }
  }

  // 見失って、持ち場へ帰る
  inReturn(p: Player, d: number, TT: FoeStats, dt: number) {
    const hx = this.home[0] - this.x,
      hy = this.home[1] - this.y,
      h = Math.hypot(hx, hy);
    if (h < 0.5 || this.t > 9) {
      if (h > 3) {
        this.x = this.home[0];
        this.y = this.home[1];
        this.z = this.home[2];
      }
      this.alert = 0;
      this.notice = 0;
      this.dir = this.dir0;
      if (this.type !== 'golem' || d > 16 || p.dead) this.hp = this.hpMax;
      this.set('idle');
      return;
    }
    this.walk(hx / h, hy / h, TT.spd * 0.8, dt);
    this.turn(Math.atan2(hy, hx), 6, dt);
    if (this.spot()) this.set('chase');
  }

  inHop(a: number, dt: number) {
    const v = 11 * (1 - this.t / 0.26);
    this.vx = Math.cos(this.hopA) * v;
    this.vy = Math.sin(this.hopA) * v;
    this.turn(a, 14, dt);
    if (this.t > 0.22) {
      this.set('chase');
      this.cd = rnd(0.18);
    }
  }

  footsteps(d: number, dt: number) {
    const sp = Math.hypot(this.vx, this.vy);
    const mvT = this.reeling || this.inAtk ? 0 : sat(sp / 2.2);
    this.mv = lerp(this.mv, mvT, 1 - Math.exp(-14 * dt));
    this.ph += sp * dt * this.kind.ph;
    if (this.mv > 0.5 && this.alert) {
      this.sd = this.sd + sp * dt;
      if (this.sd > this.kind.stride) {
        this.sd = 0;
        G.sfx(this.kind.foot, this.x, this.y, this.z);
        if (this.type === 'golem') G.quake(clamp(3 - d * 0.3, 0, 2), 0.12);
      }
    }
  }

  // 長く見失うか、持ち場から離れすぎると帰る
  loseSight(p: Player, d: number, dz: number, dt: number) {
    if (this.alert && !this.inAtk && this.st !== 'return') {
      this.lostT = this.spot() || (d < 4 && Math.abs(dz) < 1.5) ? 0 : this.lostT + dt;
      const hd = Math.hypot(this.x - this.home[0], this.y - this.home[1]);
      if (p.dead || this.lostT > 5.5 || hd > this.kind.keep) {
        if (this.type === 'golem' && hd <= this.kind.keep && !p.dead) this.lostT = 0;
        else {
          this.free();
          this.set('return');
        }
      }
    }
  }

  // 額の灯の明るさ
  stepLantern(dt: number) {
    const lt =
      this.type === 'golem'
        ? this.rise! > 0.5
          ? 1
          : 0
        : !this.alert
          ? 0
          : this.st === 'wind'
            ? this.t < 0.1 || (this.gl && this.wt - this.t > 0.09)
              ? 2
              : 1.12
            : this.st === 'stun' || this.st === 'broken'
              ? 0.35
              : 0.74 + Math.sin(G.time * 9 + this.seed * 30) * 0.06;
    this.lit = lt === 2 ? 2 : lerp(Math.min(this.lit, 1.15), lt, 1 - Math.exp(-10 * dt));
  }

  // 高い所や水へ落ちる
  fallHarm(m: MoveResult) {
    if (m.land > 3.4 && this.st !== 'drop') {
      this.hp -= (m.land - 3) * 17;
      G.sfx('landH', this.x, this.y, this.z);
      this.flash = 0.1;
      if (this.hp <= 0) {
        this.kill(this.dir, {});
        G.stats.pushed = (G.stats.pushed || 0) + 1;
      } else {
        this.set('stun');
        this.stunL = 0.8;
      }
    }
    if (this.z < PL.bottom || G.deepWater(this.x, this.y, this.z) !== null) {
      if (this.z > PL.bottom) {
        G.sfx('splash', this.x, this.y, this.z);
      }
      this.kill(this.dir, {});
      this.deadT = 0.5;
      G.stats.pushed = (G.stats.pushed || 0) + 1;
    }
  }

  step(dt: number) {
    this.t += dt;
    this.sqT = Math.max(0, this.sqT - dt);
    this.flash = Math.max(0, this.flash - dt);
    this.res = Math.max(0, this.res - dt);
    this.hpShow = Math.max(0, this.hpShow - dt);
    if (this.pdT > 0) {
      this.pdT -= dt;
      if (this.pdT <= 0) {
        this.pd = 0;
        this.chainHit = 0;
      }
    }
    this.cd -= dt;
    if (this.kick > 0) this.kick -= dt;
    if (this.dead) {
      this.deadT += dt;
      this.vx *= 0.9;
      this.vy *= 0.9;
      if (!this.fly) {
        this.guard = 0;
        G.move(this, dt);
      }
      return;
    }
    if (this.type === 'boss') {
      this.bossStep!(dt);
      return;
    }
    if (this.fly) {
      this.moth(dt);
      return;
    }
    const p = G.player,
      dx = p.x - this.x,
      dy = p.y - this.y,
      d = Math.hypot(dx, dy) || 0.01,
      a = Math.atan2(dy, dx),
      dz = p.z - this.z;
    const TT = T[this.type];
    if (this.reeling) {
      this.kn! -= dt;
      const k = Math.exp(-7 * dt);
      this.vx *= k;
      this.vy *= k;
    } else this.offE = 0;
    switch (this.st) {
      case 'idle':
        this.inIdle(p, d, a, dz, dt);
        break;
      case 'lurk':
        this.inLurk(p, d, a, dz, dt);
        break;
      case 'under':
        this.inUnder(p);
        return;
      case 'climbUp':
        this.inClimbUp(dt);
        return;
      case 'bait':
        this.inBait(p, d, dz, dt);
        break;
      case 'roar':
        this.inRoar(a, dt);
        break;
      case 'sit':
        return; // it does not move until somebody sits down beside it, or strikes it
      // up on a roof, lantern out, waiting for somebody to pass below
      case 'roof':
        this.inRoof(p, dt);
        break;
      case 'drop':
        this.inDrop(p);
        break;
      // round the corner, arm raised, lantern out. Always the same corner, always the same step that sets it off
      case 'camp':
        this.inCamp(p, dx, dy, a, dz, dt);
        break;
      case 'rising':
        this.inRising(a, dt);
        break;
      case 'notice':
        this.inNotice(d, a, dt);
        break;
      case 'stun':
      case 'broken':
      case 'stag':
        this.inStun(dt);
        break;
      case 'return':
        this.inReturn(p, d, TT, dt);
        break;
      case 'hop':
        this.inHop(a, dt);
        break;
      case 'chase':
        this.chase(p, d, a, dz, dt, TT);
        break;
      case 'wind':
      case 'hit':
      case 'rec':
        this.attack(p, d, a, dz, dt);
        break;
    }
    this.footsteps(d, dt);
    this.loseSight(p, d, dz, dt);
    this.stepLantern(dt);
    this.guard = !(this.offE && this.reeling);
    const m = G.move(this, dt);
    this.fallHarm(m);
  }
  chaseArcher(d: number, a: number, TT: FoeStats, los: boolean, seen: boolean, calm: boolean, dt: number) {
    const R = this.d.range || 11,
      big = this.d.big;
    if (los && seen && calm && d < R && d > 1.6 && this.cd <= 0) {
      this.begin({
        k: 0,
        wind: big ? 1.2 : 0.92,
        hit: 0.1,
        rec: 0.5,
        dmg: big ? 34 : 26,
        shoot: 1,
        V: big ? 24 : 18.5,
      });
      return;
    }
    if (los && d < 3.4 && !big) {
      const gx = this.x - Math.cos(a) * 0.9,
        gy = this.y - Math.sin(a) * 0.9;
      if (G.groundAt(gx, gy, this.z) > this.z - 0.6 && !G.geo.solid3(gx, gy, this.z + 0.5, this.z + 1.4))
        this.walk(-Math.cos(a), -Math.sin(a), TT.spd, dt);
      else this.walk(-Math.sin(a) * this.side, Math.cos(a) * this.side, TT.spd * 0.8, dt);
      this.turn(a, 8, dt);
    } else if (!los && !big && G.flowAt(this) < 26) this.toPlayer(TT.spd * 0.8, dt, d);
    else {
      this.walk(0, 0, 0, dt);
      this.turn(a, 7, dt);
    }
    return;
  }

  chaseThrower(
    p: Player,
    d: number,
    a: number,
    dz: number,
    TT: FoeStats,
    los: boolean,
    seen: boolean,
    calm: boolean,
    dt: number,
  ) {
    const R = this.d.range || 8.5;
    if (los && Math.abs(dz) < 0.8 && d < 1.8 && this.cd <= 0.35 && this.token()) {
      this.begin({
        k: 1,
        wind: 0.46,
        hit: 0.12,
        rec: 0.8,
        dmg: 13,
        reach: 1.15,
        half: 0.85,
        lunge: 0.9,
        push: 10,
        edge: 1,
        shove: 1,
      });
      return;
    }
    /* who comes too close is kicked away like a barrel */ if (
      los &&
      seen &&
      calm &&
      d < R &&
      d > 2.2 &&
      this.cd <= 0 &&
      !(this.d.roll && p.y > PL.rollers.roller[2] && d > 4)
    ) {
      this.begin({ k: 0, wind: 0.68, hit: 0.14, rec: 0.6, dmg: 28, lob: 1 });
      return;
    }
    if (this.d.roll && d > 4) {
      this.walk(0, 0, 0, dt);
      this.turn(a, 6, dt);
      return;
    }
    if (los && d < 3.6) {
      const gx = this.x - Math.cos(a) * 0.9,
        gy = this.y - Math.sin(a) * 0.9;
      if (G.groundAt(gx, gy, this.z) > this.z - 0.6 && !G.geo.solid3(gx, gy, this.z + 0.5, this.z + 1.3))
        this.walk(-Math.cos(a), -Math.sin(a), TT.spd, dt);
      else {
        this.walk(-Math.sin(a) * this.side, Math.cos(a) * this.side, TT.spd * 0.7, dt);
      }
      this.turn(a, 8, dt);
    } else if (!los && G.flowAt(this) < 22) this.toPlayer(TT.spd * 0.7, dt, d);
    else {
      this.walk(0, 0, 0, dt);
      this.turn(a, 7, dt);
    }
    return;
  }

  chaseAngler(d: number, a: number, TT: FoeStats, same: boolean, los: boolean, dt: number) {
    if (same && los && d < 3.7 && d > 1 && this.cd <= 0 && this.token()) {
      this.begin(A.angler[0]);
      return;
    }
    if (same && los && d < 5) {
      const want = 3.1,
        r = (d - want) * 0.8,
        vx = Math.cos(a) * r - Math.sin(a) * this.side * 1.0,
        vy = Math.sin(a) * r + Math.cos(a) * this.side,
        q = Math.hypot(vx, vy) || 1;
      this.walk(vx / q, vy / q, TT.spd * 0.78, dt);
      this.turn(a, 7, dt);
    } else this.toPlayer(TT.spd, dt, d);
    return;
  }

  chaseGolem(d: number, a: number, TT: FoeStats, same: boolean, dt: number) {
    if (this.cd <= 0 && same) {
      const back = Math.abs(angDiff(this.dir, a)) > 1.9;
      if (d < 2.6 && back) {
        this.begin(A.golem[2]);
        return;
      }
      if (d < 3.1) {
        this.begin(rnd() < 0.55 ? A.golem[0] : A.golem[1]);
        return;
      }
    }
    this.toPlayer(TT.spd * (this.armor ? 1 : 1.35), dt, d);
    return;
  }

  // 今出せる攻撃を選ぶ。なければ null
  pickBlow(p: Player, d: number, same: boolean, los: boolean, ty: Melee) {
    const clo = -((p.vx - this.vx) * (p.x - this.x) + (p.vy - this.vy) * (p.y - this.y)) / d;
    const list = A[ty];
    let pick = null;
    if (same && los && this.cd <= 0 && clo > 3 && d < 3.9 && d > 2.2) pick = ty === 'shield' ? list[1] : list[0];
    else if (same && los && this.cd <= 0) {
      if (ty === 'watch') {
        if (d < 2.9) pick = list[0];
        else if (d < 5.6 && d > 3.4 && rnd() < 0.035) pick = list[2];
      } else if (ty === 'shield') {
        if (d < 2.2) pick = rnd() < 0.55 ? list[0] : list[1];
        else if (d < 2.85) pick = list[1];
      } else if (d < 2.85) pick = d > 2.3 || rnd() < 0.6 ? list[0] : list[1];
    }
    return pick;
  }

  // 間合いを取って回るか、詰める
  circle(p: Player, d: number, a: number, TT: FoeStats, same: boolean, los: boolean, ty: Melee, dt: number) {
    const hold = this.kind.hold;
    const flow = G.flowAt(this);
    if (!same && flow > 60) {
      this.walk(0, 0, 0, dt);
      this.turn(a, 6, dt);
      return;
    }
    if (d < hold + 0.8 && same && los && (G.tokens >= 2 || this.cd > 0)) {
      const r = (d - hold) * 1.2,
        vx = Math.cos(a) * r - Math.sin(a) * this.side * 0.8,
        vy = Math.sin(a) * r + Math.cos(a) * this.side * 0.8,
        q = Math.max(1, Math.hypot(vx, vy));
      this.walk(vx / q, vy / q, TT.spd * 0.55, dt);
      this.turn(a, 7, dt);
    } else
      this.toPlayer(TT.spd * (d > 3.2 && Math.hypot(p.vx, p.vy) > 4.5 ? this.kind.rush : d > 4.5 ? 1.25 : 1), dt, d);
  }

  chaseMelee(p: Player, d: number, a: number, TT: FoeStats, same: boolean, los: boolean, ty: Melee, dt: number) {
    // melee
    const pick = this.pickBlow(p, d, same, los, ty);
    const pa = ['atk', 'thrust', 'heavy'].includes(p.act);
    if (
      pa &&
      !pick &&
      same &&
      los &&
      d < 2.7 &&
      this.cd > 0 &&
      p.at > 0.2 &&
      !(p.hitSet && p.hitSet.size) &&
      rnd() < (ty === 'watch' ? 0.16 : 0.07)
    ) {
      this.cd = 0;
      this.windK = 0.82;
    }
    if (
      pa &&
      p.at < 0.06 &&
      same &&
      d < 2.6 &&
      (ty === 'soldier' || ty === 'watch') &&
      rnd() < (ty === 'watch' ? 0.22 : 0.075)
    ) {
      const bx = this.x - Math.cos(a) * 1.7,
        by = this.y - Math.sin(a) * 1.7;
      if (G.groundAt(bx, by, this.z) > this.z - 0.6 && !G.geo.solid3(bx, by, this.z + 0.5, this.z + 1.4)) {
        this.set('hop');
        this.hopA = a + (ty === 'watch' ? Math.PI * 0.72 * this.side : Math.PI);
        G.sfx('hop', this.x, this.y, this.z);
        return;
      }
    }
    if (pick && this.token()) {
      const held = pick.k === 0 && !this.windK && rnd() < (ty === 'soldier' ? 0.28 : ty === 'watch' ? 0.35 : 0);
      if (held) this.windK = 1.65;
      this.begin(held ? { ...pick, dmg: pick.dmg + 6, rec: pick.rec + 0.25 } : pick);
      this.chain = held ? 1 : 0;
      return;
    } // held: the arm stays up, the glint tells the moment
    return this.circle(p, d, a, TT, same, los, ty, dt);
  }

  chase(p: Player, d: number, a: number, dz: number, dt: number, TT: FoeStats) {
    const same = Math.abs(dz) < 1.1,
      los = d < Math.max(13, this.d.range || 0) && G.see(this, p, 1.1);
    const seen =
        !G.view ||
        (Math.abs(this.x - G.view[0]) < G.view[2] + (this.d.big ? 13 : 1.6) &&
          Math.abs(this.y - this.z - G.view[1]) < G.view[3] + 1.6),
      calm = G.tokens < 2 || d > 8;
    const ty = this.type;
    this.sideT -= dt;
    if (this.sideT <= 0) {
      this.sideT = 0.8 + rnd(1.2);
      if (rnd() < 0.5) this.side *= -1;
    }
    if (ty === 'archer') {
      return this.chaseArcher(d, a, TT, los, seen, calm, dt);
    }
    if (ty === 'thrower') {
      return this.chaseThrower(p, d, a, dz, TT, los, seen, calm, dt);
    }
    if (ty === 'angler') {
      return this.chaseAngler(d, a, TT, same, los, dt);
    }
    if (ty === 'golem') {
      return this.chaseGolem(d, a, TT, same, dt);
    }
    return this.chaseMelee(p, d, a, TT, same, los, ty as Melee, dt);
  }
  // どこへ来るかを地面に描く
  telegraph(p: Player, d: number, k: Attack, u: number) {
    if (k.shoot) {
      this.aimZ = this.aimZ ?? 0;
      if (u < 0.72) this.aimZ = clamp((p.z + 0.7 - this.z - 0.85) / Math.max(0.6, d), -1.6, 1.6);
      G.tele.push({
        k: 'laser',
        x: this.x,
        y: this.y,
        z: this.z + 0.85,
        dir: this.dir,
        s: this.aimZ,
        a: u < 0.72 ? 0.35 + u * 0.5 : 1,
        hot: u > 0.74,
      });
    }
    if (k.slam) {
      const f = [this.x + Math.cos(this.dir) * k.off!, this.y + Math.sin(this.dir) * k.off!];
      G.tele.push({ k: 'disc', x: f[0], y: f[1], z: this.z, r: k.slam, u });
    }
    if (k.leap) {
      this.lp = this.lp || [0, 0];
      if (u < 0.7) {
        const L = Math.min(3.9, d + 0.6);
        this.lp = [Math.cos(this.dir) * L, Math.sin(this.dir) * L];
      }
      G.tele.push({
        k: 'line',
        x: this.x,
        y: this.y,
        z: this.z,
        dir: this.dir,
        len: Math.hypot(...this.lp) + 0.7,
        w: 0.72,
        u,
      });
    }
    if (this.type === 'watch' && k.k === 2)
      G.tele.push({
        k: 'line',
        x: this.x,
        y: this.y,
        z: this.z,
        dir: this.dir,
        len: k.lunge! + k.reach! - 0.1,
        w: 0.55,
        u,
      });
  }

  // 構えから攻撃へ移る瞬間
  release(p: Player, d: number, k: Attack) {
    this.set('hit');
    if (k.shove) this.kick = 0.32;
    if (k.shoot) this.fire(k, p, d);
    else if (k.lob) this.lob(k, p);
    else {
      G.sfx(this.kind.swing, this.x, this.y, this.z);
      if (k.leap) {
        this.air = 1;
        this.fz = this.z;
        this.vz = 4.4;
      } else if (!k.slam)
        G.addFx({
          k: 'eslash',
          src: this,
          dir: this.dir,
          r: k.reach!,
          half: k.half!,
          life: 0.16,
          sgn: k.k === 1 ? -1 : 1,
        });
    }
  }

  windUp(p: Player, d: number, a: number, k: Attack, dt: number) {
    const u = this.t / this.wt;
    this.walk(0, 0, 0, dt);
    if (u < 0.7) this.turn(a, k.shoot ? 5 : this.kind.turn, dt);
    if ((k.shoot || k.lob ? u > 0.74 : this.wt - this.t < 0.24) && !this.gl) {
      this.gl = 1;
      G.sfx(k.shoot ? 'lock' : 'glint', this.x, this.y, this.z);
      G.addFx({ k: 'glint', src: this, life: 0.16 });
    }
    this.telegraph(p, d, k, u);
    if (u >= 1) {
      this.release(p, d, k);
    }
    return;
  }

  // 縁へ突き飛ばす攻撃が当たった時の効果
  shoveFx(p: Player, a: number) {
    const c = Math.cos(a),
      s = Math.sin(a),
      bx = this.x + c * 0.85,
      by = this.y + s * 0.85;
    G.freeze(0.1);
    G.quake(5.5, 0.3);
    G.kick(a, 8);
    G.sfx('stomp', bx, by, this.z);
    G.addFx({ k: 'star', x: bx, y: by, z: this.z + 0.85, c: 0xffffff, r: 17, life: 0.2 });
    G.ring(p.x, p.y, p.z + 0.05, 2.3, 0xe3d3d8, 0.3, 4);
    G.burst(p.x - c * 0.3, p.y - s * 0.3, p.z + 0.1, 16, [0x9a92b0, 0xd9cdd2, 0x6b6686], {
      sp: 6.5,
      up: 2.2,
      life: 0.5,
      size: 2,
      dir: a,
      spread: 1.3,
    });
  }

  hitting(p: Player, d: number, a: number, dz: number, k: Attack) {
    const u = this.t / k.hit;
    if (k.leap) {
      this.vx = this.lp![0] / k.hit;
      this.vy = this.lp![1] / k.hit;
    } else {
      const v = (k.lunge || 0) / k.hit;
      this.vx = Math.cos(this.dir) * v;
      this.vy = Math.sin(this.dir) * v;
    }
    if (!this.hitDone && !k.shoot && !k.lob) {
      let ok = false;
      if (k.slam) {
        if (u > 0.5) {
          this.hitDone = 1;
          const fx = this.x + Math.cos(this.dir) * k.off!,
            fy = this.y + Math.sin(this.dir) * k.off!;
          G.quake(6, 0.35);
          G.sfx('slam', fx, fy, this.z);
          G.ring(fx, fy, this.z + 0.06, k.slam * 1.1, 0xff6a9c, 0.3, 5);
          G.burst(fx, fy, this.z + 0.1, 24, [0x8c87a4, 0x6b6686, 0xff6a9c], { sp: 7, up: 4, life: 0.6, size: 2 });
          G.breakAround(fx, fy, this.z, k.slam);
          const q = Math.hypot(p.x - fx, p.y - fy);
          if (q < k.slam + p.r && Math.abs(dz) < 1.2)
            p.hurt(k.dmg, Math.atan2(p.y - this.y, p.x - this.x), { push: k.push, by: this, edge: 1 });
        }
      } else if (k.leap) ok = d < this.r + p.r + 0.28 && Math.abs(dz) < 1.1;
      else if (k.half! < 0.4) {
        const c = Math.cos(this.dir),
          s = Math.sin(this.dir),
          u = (p.x - this.x) * c + (p.y - this.y) * s,
          v = Math.abs(-(p.x - this.x) * s + (p.y - this.y) * c);
        ok =
          u > -0.3 &&
          u < k.reach! + p.r &&
          v < 0.45 + p.r &&
          Math.abs(dz) < 1.25 &&
          G.geo.los(this.x, this.y, this.z + 0.8, p.x, p.y, p.z + 0.7);
      } else
        ok =
          d < k.reach! + p.r &&
          Math.abs(dz) < 1.25 &&
          (Math.abs(angDiff(this.dir, a)) < k.half! + 0.2 || d < 0.6) &&
          G.geo.los(this.x, this.y, this.z + 0.8, p.x, p.y, p.z + 0.7);
      if (ok && p.hurt(k.dmg, a, { push: k.push, edge: k.edge, by: this })) {
        this.hitDone = 1;
        if (k.edge) {
          this.shoveFx(p, a);
        }
      }
    }
    if (this.t >= k.hit) {
      this.set('rec');
      this.vx *= 0.2;
      this.vy *= 0.2;
    }
    return;
  }

  recover(d: number, k: Attack, dt: number) {
    // recovery
    this.walk(0, 0, 0, dt);
    const ch = this.kind.second * (this.hitDone ? FOLLOW : 1);
    if (k.k === 0 && this.t > 0.1 && !this.chain && rnd() < ch * dt * 14 && d < 3.2) {
      this.chain = 1;
      this.begin(A[this.type as Fighter][1]);
      return;
    }
    if (this.t >= k.rec) {
      this.free();
      this.set('chase');
      this.cd = this.kind.rest(this);
    }
  }

  attack(p: Player, d: number, a: number, dz: number, dt: number) {
    const k = this.atk;
    if (this.st === 'wind') {
      return this.windUp(p, d, a, k, dt);
    }
    if (this.st === 'hit') {
      return this.hitting(p, d, a, dz, k);
    }
    return this.recover(d, k, dt);
  }
  fire(k: Attack, p: Player, d: number) {
    const c = Math.cos(this.dir),
      s = Math.sin(this.dir),
      V = k.V!,
      m = Math.hypot(1, this.aimZ || 0);
    G.shots.push({
      k: 'arrow',
      x: this.x + c * 0.7,
      y: this.y + s * 0.7,
      z: this.z + 0.85,
      vx: (c * V) / m,
      vy: (s * V) / m,
      vz: ((this.aimZ || 0) * V) / m,
      r: 0.12,
      life: 1.9,
      dmg: k.dmg,
      by: this,
      t: 0,
      push: this.d.big ? 7 : 5,
    });
    G.sfx('arrow', this.x, this.y, this.z);
  }
  lob(k: Attack, p: Player) {
    const T0 = 0.8;
    let tx = p.x + p.vx * 0.32,
      ty = p.y + p.vy * 0.32;
    const dd = Math.hypot(tx - this.x, ty - this.y),
      R = 9.5;
    if (dd > R) {
      tx = this.x + ((tx - this.x) / dd) * R;
      ty = this.y + ((ty - this.y) / dd) * R;
    }
    const g = G.groundAt(tx, ty, p.z + 0.6, 0.3);
    const tz = g > -30 ? g : p.z;
    const z0 = this.z + 1.5;
    G.shots.push({
      k: 'pot',
      x: this.x,
      y: this.y,
      z: z0,
      vx: (tx - this.x) / T0,
      vy: (ty - this.y) / T0,
      vz: (tz - z0 + 15 * T0 * T0) / T0,
      r: 0.22,
      life: 3,
      dmg: k.dmg,
      by: this,
      t: 0,
      tx,
      ty,
      tz,
      T: T0,
    });
    G.sfx('throw', this.x, this.y, this.z);
  }
  // 主人公か巣のまわりを飛ぶ
  mothFly(p: Player, dx: number, dy: number, d: number, t: number, damp: number, dt: number) {
    let tx, ty, tz;
    const see = !p.dead && d < 7 && Math.abs(p.z - this.z) < 5 && (this.alert || G.see(this, p, 0));
    if (see) {
      if (!this.alert) {
        this.alert = 1;
        this.cd = 0.8 + rnd(1.2);
        G.sfx('moth', this.x, this.y, this.z);
      }
      const r = 2.1 + Math.sin(t * 0.7) * 0.7;
      tx = p.x + Math.cos(t) * r;
      ty = p.y + Math.sin(t) * r;
      tz = p.z + 1.3 + Math.sin(t * 1.9) * 0.5;
      if (this.cd <= 0 && d < 3.2) {
        this.begin(A.moth[0]);
        return true;
      }
    } else {
      if (d > 11) this.alert = 0;
      tx = this.home[0] + Math.cos(t * 0.6) * 1.1;
      ty = this.home[1] + Math.sin(t * 0.8) * 1.1;
      tz = this.home[2] + Math.sin(t) * 0.5;
    }
    const k = 9 * dt;
    this.vx = (this.vx + clamp(tx - this.x, -2, 2) * k) * damp;
    this.vy = (this.vy + clamp(ty - this.y, -2, 2) * k) * damp;
    this.vz = (this.vz + clamp(tz - this.z, -2, 2) * k * 1.3) * damp;
    this.dir = Math.atan2(dy, dx);
    return false;
  }

  moth(dt: number) {
    const p = G.player,
      dx = p.x - this.x,
      dy = p.y - this.y,
      d = Math.hypot(dx, dy) || 0.01,
      dz = p.z + 0.9 - this.z;
    const t = G.time * 1.7 + this.seed * 40;
    const damp = Math.exp(-3.4 * dt);
    this.lit = this.alert ? 1 : 0;
    const solid = () => {
      const g = G.geo.ground(this.x, this.y, this.z + 0.2, 0.3);
      if (this.z < g + 0.5) {
        this.z = g + 0.5;
        this.vz = Math.abs(this.vz) * 0.4;
      }
      if (G.geo.collide(this, 0)) {
        this.vx *= 0.5;
        this.vy *= 0.5;
      }
    };
    if (this.st === 'wind') {
      this.vx *= damp;
      this.vy *= damp;
      this.vz *= damp;
      this.dir = Math.atan2(dy, dx);
      if (this.t > A.moth[0].wind) {
        const m = Math.hypot(dx, dy, dz) || 1;
        this.vx = (dx / m) * 8.6;
        this.vy = (dy / m) * 8.6;
        this.vz = (dz / m) * 8.6;
        this.set('hit');
        this.hitDone = 0;
        G.sfx('moth', this.x, this.y, this.z);
      }
    } else if (this.st === 'hit') {
      if (!this.hitDone && d < 0.62 && Math.abs(dz) < 0.9 && p.hurt(11, Math.atan2(dy, dx), { push: 3.4, by: this }))
        this.hitDone = 1;
      if (this.t > 0.44) {
        this.set('chase');
        this.cd = 1 + rnd(1.4);
      }
    } else if (this.st === 'stun') {
      this.vx *= damp;
      this.vy *= damp;
      if (this.t > 0.3) this.set('chase');
    } else {
      if (this.mothFly(p, dx, dy, d, t, damp, dt)) return;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;
    solid();
  }
}

export const makeFoe = (d: FoeDef) => {
  const f = new Foe(d);
  if (d.type === 'boss') G.initBoss(f);
  return f;
};
G.dropItem = (kind, x, y, z, id) => {
  if (G.items.some((i) => i.id === id)) return;
  let q = [x, y];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      r = 0.6 + i * 0.05,
      u = x + Math.cos(a) * r,
      v = y + Math.sin(a) * r;
    if (Math.abs(G.groundAt(u, v, z, 0.4) - z) < 0.3 && !G.geo.solid3(u, v, z + 0.2, z + 1)) {
      q = [u, v];
      break;
    }
  }
  G.items.push({ kind, x: q[0], y: q[1], z: G.groundAt(q[0], q[1], z, 0.4), id, drop: 1 });
};

// 体が重ならないように離す
const keepApart = (p: Player, F: Foe[], dt: number) => {
  // keep bodies apart
  for (let i = 0; i < F.length; i++) {
    const a = F[i];
    if (a.dead || a.hidden || a.fly || Math.abs(a.x - p.x) > 24 || Math.abs(a.y - p.y) > 24) continue;
    const q = Math.hypot(p.x - a.x, p.y - a.y),
      m = a.r + p.r;
    if (q < m && q > 0.001 && Math.abs(p.z - a.z) < 1.2 && p.act !== 'dash' && !p.dead) {
      const k = (m - q) * 0.5,
        ux = (p.x - a.x) / q,
        uy = (p.y - a.y) / q;
      const big = a.mass > 5;
      if (!G.lock) {
        p.vx += ux * k * 20;
        p.vy += uy * k * 20;
      }
      if (!big && !a.air) {
        a.vx -= ux * k * 14;
        a.vy -= uy * k * 14;
      }
    }
    for (let j = i + 1; j < F.length; j++) {
      const b = F[j];
      if (b.dead || b.hidden || b.fly) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      if (dx > 3 || dx < -3 || dy > 3 || dy < -3) continue;
      const d = Math.hypot(dx, dy),
        r = a.r + b.r + 0.1;
      if (d < r && d > 0.001 && Math.abs(a.z - b.z) < 1) {
        const k = (r - d) * 9 * dt;
        if (a.mass < 5) {
          a.vx -= (dx / d) * k * 8;
          a.vy -= (dy / d) * k * 8;
        }
        if (b.mass < 5) {
          b.vx += (dx / d) * k * 8;
          b.vy += (dy / d) * k * 8;
        }
      }
    }
  }
};

G.stepFoes = (dt) => {
  if (G.lock && G.seq && !G.bossOn) dt = 0; // while a lever shows what it has moved nobody creeps up on the one who pulled it
  const p = G.player,
    F = G.foes;
  G.crowd = F.filter((f) => f.alert && !f.dead && !f.fly && Math.hypot(f.x - p.x, f.y - p.y) < 8).length;
  for (const f of F) {
    const far = Math.max(Math.abs(f.x - p.x), Math.abs(f.y - p.y));
    if (far > 30 && !f.alert && f.type !== 'boss') continue;
    f.step(dt);
  }
  keepApart(p, F, dt);
  if (F.some((f) => f.dead && f.deadT > 1.2)) G.foes = F.filter((f) => !(f.dead && f.deadT > 1.2 && f.type !== 'boss'));
};
/** 鳥（ボス）か。ほかの敵にない体の値を持つ */
export const isBoss = (f: Foe): f is Boss => f.type === 'boss';
export { T as FT, A as FA };
