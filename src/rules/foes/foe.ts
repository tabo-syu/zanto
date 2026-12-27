import { PLACES as PL } from '../../stage/places';
import { game, random } from '../game_state';
import { GRAVITY, groundAt, deepWaterAt, moveBody } from '../physics';
import { angleDifference, lerp, clamp, clamp01, smoothstep, easeOut } from '../../math/numbers';
import { PLAYER_CONFIG } from '../player/player_config';
import { shakeScreen, burstParticles, addEffect, addRing, freezeTime, pushCamera } from '../effects';
import { canSee, directionToPlayer, stepsToPlayer } from '../paths';
import { gainSparks } from '../objects/items';
import { saveGame } from '../save';
import { breakPropsAround } from '../objects/breaking';
import { FOE_STATS, FOE_KINDS, FOE_ATTACKS } from './foe_config';
import type { Point3, Vec3, Vec2 } from '../../math/vector';
import type { Player } from '../player/player';
import type { BirdPose } from './boss';
import type { Body, FoeState, Attack, FoeHit, SoftSpot, MoveResult, Boss } from '../types';
import type { FoeType, FoeDefinition, Flag } from '../../stage/types';
import type { FoeStats } from './foe_config';

// a body may have a second, softer part that sometimes comes down to where a sword reaches: the nearer of the two is what you hit
export const partOf = (f: Foe, q: Point3) => (f.soft && f.soft(q)) || f;

// a husk's lantern flies off, bounces once, glows out and stays for a while
const dropHead = (f: Foe, dir: number, v: number) => {
  if (f.fly || ['golem', 'boss', 'angler'].includes(f.type)) return;
  if (game.heads.length > 14) game.heads.shift();
  game.heads.push({
    x: f.x,
    y: f.y,
    z: f.z + f.height * 0.8,
    velocityX: Math.cos(dir) * v * 0.55,
    velocityY: Math.sin(dir) * v * 0.55,
    velocityZ: 4 + random(1.4),
    age: 0,
    angle: random(6),
    spinSpeed: (random() - 0.5) * 16,
    foeType: f.type,
    still: 0,
  });
};
export const stepHeads = (dt: number) => {
  for (const h of game.heads) {
    h.age += dt;
    if (h.still) continue;
    h.velocityZ -= GRAVITY * 0.8 * dt;
    const nx = h.x + h.velocityX * dt,
      ny = h.y + h.velocityY * dt;
    if (game.geometry.isSolid(nx, ny, h.z + 0.1, h.z + 0.3)) {
      h.velocityX *= -0.4;
      h.velocityY *= -0.4;
    } else {
      h.x = nx;
      h.y = ny;
    }
    h.angle += h.spinSpeed * dt;
    const g = groundAt(h.x, h.y, h.z + 0.3, 0.2);
    h.z += h.velocityZ * dt;
    if (h.z < g) {
      h.z = g;
      if (h.velocityZ < -2.4) {
        h.velocityZ *= -0.35;
        h.velocityX *= 0.5;
        h.velocityY *= 0.5;
        h.spinSpeed *= 0.4;
        game.sfx('headfall', h.x, h.y, h.z);
      } else {
        h.velocityZ = 0;
        h.still = 1;
        h.angle = (Math.round(h.angle / (Math.PI / 2)) * Math.PI) / 2;
      }
    }
  }
  game.heads = game.heads.filter((h) => h.age < 9 && h.z > PL.bottom - 4);
};

/** 近くで殴る敵。弓と壺を投げる敵、鳥は、攻撃をその場で作る */
export type Fighter = Exclude<FoeType, 'archer' | 'thrower' | 'boss'>;
/** 間合いを取って、順番に攻撃する敵 */
type Melee = 'soldier' | 'shield' | 'watch';
const FOLLOW = 0.5; // how often the second blow comes although the first one landed (1 = as often as after a miss)
let uid = 1;
export class Foe implements Body {
  /** ステージに書かれた元の敵。記録では、これで見分ける */
  definition: FoeDefinition;
  type: FoeType;
  id: string;
  uid: number;
  // 強さ（表 T の値。二周目からは増える）
  health: number;
  maxHealth: number;
  radius: number;
  height: number;
  speed: number;
  sight: number;
  poise: number;
  mass: number;
  gain: number;
  /** 飛ぶ */
  declare fly?: number;
  x: number;
  y: number;
  z: number;
  velocityX = 0;
  velocityY = 0;
  velocityZ = 0;
  dir: number;
  homeDir: number;
  home: Vec3;
  state: FoeState = 'idle';
  stateTime = 0;
  alert = 0;
  notice = 0;
  lit = 0;
  stridePhase = random(6);
  moveAmount = 0;
  seed = random(1);
  /** 次に攻撃できるまで */
  cooldown = 0.3 + random(0.6);
  /** たまった衝撃。poise を超えるとひるむ */
  poiseDamage = 0;
  /** ひるみに耐える残り時間 */
  staggerImmunity = 0;
  chain = 0;
  guard: Flag = 1;
  air = 0;
  fallStartZ: number;
  flash = 0;
  dead = 0;
  side = random() < 0.5 ? -1 : 1;
  sideTime = 0;
  /** 盾で続けて受けた回数 */
  blockCount = 0;
  /** のけぞりの残り時間。一度もこの敵を殴っていなければ、まだない */
  declare knockback?: number;
  /** pd が消えるまで */
  poiseDamageTime = 0;
  /** 続けてひるんだ回数 */
  chainHit = 0;
  /** 1: 押された勢いで、縁から落ちる */
  offEdge = 0;
  /** 攻撃の順番を持っている（同時に攻撃できる数は game.tokens で数える） */
  hasToken = 0;
  /** 次の構えの長さの倍率。0 なら 1 倍 */
  windupScale = 0;
  /** 今の攻撃が、もう当たった */
  hitDone = 0;
  /** 構えの光を、もう出した */
  glintDone = 0;
  /** ひるんでいる長さ。0 なら決まった長さ */
  stunLength = 0;
  /** 見失ってからの時間 */
  lostTime = 0;
  hopAngle = 0;
  /** 見回りの行き先の番号と、そこで待った時間 */
  patrolIndex = 0;
  patrolWait = 0;
  /** 前の足音から進んだ距離 */
  strideDistance = 0;
  /** 死んだふりで寝ている */
  lying = 0;
  // 絵に使う
  squashTime = 0;
  healthBarTime = 0;
  kick = 0;
  cutSide = 1;
  hide = 0;
  eye = 0;
  fake = 0;
  /** 隠れている（いるのに見えない） */
  declare hidden?: number;
  /** 大きい像が起き上がった割合と、残っている石の鎧 */
  declare rise?: number;
  declare armor?: number;
  declare breathTime?: number;
  declare keep?: number;
  /** 跳ぶ攻撃の向きと長さ */
  leapOffset: Vec2 | null = null;
  // 攻撃を始める時に入る
  declare blow: Attack;
  /** 構えの長さ */
  declare windupTime: number;
  declare aimZ: number;
  // 飛びかかる虫の行き先
  declare targetX: number;
  declare targetY: number;
  declare targetZ: number;
  declare flightTime: number;
  /** 倒れてからの時間 */
  declare deadTime: number;
  // 鳥だけの動き。同じフォルダの boss.ts が入れる
  declare bossStep?: (dt: number) => void;
  declare onHurt?: (o: FoeHit) => void;
  declare soft?: (q: Point3) => SoftSpot | null;
  declare pose?: () => BirdPose;
  constructor(d: FoeDefinition) {
    const t0 = FOE_STATS[d.type],
      lp = game.loop || 0,
      t: FoeStats = lp
        ? { ...t0, health: Math.round(t0.health * (1 + 0.55 * lp)), gain: Math.round(t0.gain * (1 + 0.5 * lp)) }
        : t0;
    this.health = this.maxHealth = t.health;
    this.radius = t.radius;
    this.height = t.height;
    this.speed = t.speed;
    this.sight = t.sight;
    this.poise = t.poise;
    this.mass = t.mass;
    this.gain = t.gain;
    if (t.fly) this.fly = t.fly;
    this.type = d.type;
    this.definition = d;
    this.id = d.id || 'e' + uid;
    this.uid = uid++;
    this.x = d.x;
    this.y = d.y;
    this.z = this.fallStartZ = d.z;
    this.dir = this.homeDir = d.dir ?? 0;
    this.home = [d.x, d.y, d.z];
    if (d.lurk) this.state = 'lurk';
    if (d.camp) this.state = 'camp';
    if (d.roof) this.state = 'roof';
    if (d.climb) {
      this.state = 'under';
      this.hidden = 1;
    }
    if (d.bait) {
      this.state = 'bait';
      this.lying = 1;
      this.hide = 1;
    }
    if (this.type === 'golem') {
      this.state = 'sit';
      this.rise = 0;
      this.fake = 1;
      this.armor = 1;
    }
  }
  get kind() {
    return FOE_KINDS[this.type];
  }
  set(s: FoeState) {
    this.state = s;
    this.stateTime = 0;
  }
  /** 殴られて、のけぞっている */
  get reeling() {
    return this.knockback !== undefined && this.knockback > 0;
  }
  get isAttacking() {
    return this.state === 'wind' || this.state === 'hit' || this.state === 'rec';
  }
  free() {
    if (this.hasToken) {
      this.hasToken = 0;
      game.tokens = Math.max(0, game.tokens - 1);
    }
  }
  token() {
    if (this.hasToken) return true;
    if (game.tokens >= (game.crowd > 3 ? 3 : 2)) return false;
    game.tokens++;
    this.hasToken = 1;
    return true;
  }
  wake() {
    if (this.lying) {
      this.lying = 0;
      this.hide = 0;
      this.alert = 1;
      this.lit = 1;
      this.set('roar');
      game.sfx('angler', this.x, this.y, this.z);
      shakeScreen(2, 0.2);
      burstParticles(this.x, this.y, this.z + 0.2, 14, [0x283058, 0x6a80ac], { speed: 4, upSpeed: 3, life: 0.5 });
    }
  }
  spot() {
    const p = game.player;
    if (p.dead || (p.mask && !this.alert && this.kind.husk)) return false;
    const dx = p.x - this.x,
      dy = p.y - this.y,
      d = Math.hypot(dx, dy);
    const R = this.definition.range ? Math.max(this.baseSight(), this.definition.range) : this.baseSight();
    if (d > R || Math.abs(p.z - this.z) > this.kind.sightHeight) return false;
    if (
      !this.alert &&
      game.region &&
      Math.abs(p.z - this.z) > 2 &&
      game.geometry.regionAt(this.x, this.y, this.z + 0.4) !== game.region
    )
      return false;
    /* nobody notices you from a floor that you do not see */ const near =
      d < 1.7 || (d < 3.4 && Math.hypot(p.velocityX, p.velocityY) > 4);
    if (!near && !this.alert && Math.abs(angleDifference(this.dir, Math.atan2(dy, dx))) > 1.45) return false;
    return canSee(this, p, this.fly ? 0 : 1.1);
  }
  baseSight() {
    return FOE_STATS[this.type].sight;
  }
  // 斬られた音に、近くの者が気づく
  wakeNeighbours() {
    const R = 5;
    for (const q of game.foes)
      if (
        q !== this &&
        q.state === 'idle' &&
        !q.alert &&
        !q.dead &&
        !q.hidden &&
        !q.fly &&
        Math.abs(q.z - this.z) < 2.2 &&
        Math.hypot(q.x - this.x, q.y - this.y) < R &&
        game.geometry.hasLineOfSight(q.x, q.y, q.z + 1, this.x, this.y, this.z + 1)
      ) {
        q.alert = 1;
        q.set('notice');
        q.stateTime = -0.25;
        game.sfx('notice', q.x, q.y, q.z);
      }
  }

  // 斬られた所の火花と音
  showHit(dir: number, o: FoeHit, q: Foe | SoftSpot, hx: number, hy: number, hz: number) {
    addEffect({
      kind: 'star',
      x: hx,
      y: hy,
      z: hz,
      color: o.kind === 'shot' ? 0xffc35e : 0xffffff,
      radius: o.big ? 13 : 9,
      life: 0.13,
      angle: dir,
    });
    if (o.kind !== 'shot' && o.kind !== 'boom')
      addEffect({
        kind: 'cut',
        x: q.x + Math.cos(dir) * 0.1,
        y: q.y + 0.1,
        z: hz + 0.1,
        angle: (this.cutSide = -this.cutSide) * 0.7 + (Math.cos(dir) < 0 ? Math.PI : 0),
        radius: o.big ? 1.5 : 1,
        life: 0.12,
      });
    game.sfx(o.big ? 'hitH' : o.kind === 'shot' ? 'hitS' : 'hit', this.x, this.y, this.z);
    burstParticles(hx, hy, hz, o.big ? 16 : 9, this.kind.blood, {
      speed: o.big ? 8 : 6,
      upSpeed: 3,
      life: 0.45,
      dir,
      spread: 1.5,
      glow: 1,
      size: undefined,
    });
  }

  // 盾で受けるか。正面から来て、盾を構えている時だけ
  shielded(dir: number, o: FoeHit) {
    return (
      this.type === 'shield' &&
      !o.plunge &&
      o.kind !== 'boom' &&
      !['broken', 'stun', 'hit', 'rec'].includes(this.state) &&
      !(this.state === 'wind' && this.blow && this.blow.index === 1) &&
      Math.abs(angleDifference(this.dir, dir + Math.PI)) < 1.15
    );
  }
  // 重い一撃で盾の構えが崩れる
  breakGuard(dir: number, o: FoeHit) {
    const p = game.player;
    this.free();
    this.set('broken');
    this.stunLength = 1.5;
    if (o.kind === 'heavy') {
      p.stamina = Math.min(p.maxStamina, p.stamina + PLAYER_CONFIG.stamina.guard);
      addRing(p.x, p.y, p.z + 0.5, 1.4, 0xdcfffb, 0.3, 3);
    }
    game.sfx('guardbreak', this.x, this.y, this.z);
    burstParticles(
      this.x + Math.cos(this.dir) * 0.5,
      this.y + Math.sin(this.dir) * 0.5,
      this.z + 0.8,
      18,
      [0x906e68, 0xba9884, 0xffffff],
      { speed: 6, upSpeed: 4, life: 0.6, size: 2 },
    );
    addEffect({ kind: 'star', x: this.x, y: this.y, z: this.z + 1, color: 0xffffff, radius: 13, life: 0.2 });
    this.push(dir, 7, 1);
  }
  // 盾で弾く。3 回続くと打ち返す
  parry(dir: number) {
    game.sfx('clang', this.x, this.y, this.z);
    const hx = this.x - Math.cos(dir) * 0.5,
      hy = this.y - Math.sin(dir) * 0.5;
    burstParticles(hx, hy, this.z + 0.8, 9, [0xffffff, 0xffc35e], {
      speed: 6,
      upSpeed: 2,
      life: 0.25,
      dir: dir + Math.PI,
      spread: 1.6,
      glow: 1,
    });
    this.push(dir, 2.4);
    this.blockCount++;
    this.alert = 1;
    if (this.blockCount >= 3 && this.state !== 'wind' && this.token()) {
      this.blockCount = 0;
      this.windupScale = 0.8;
      this.begin(FOE_ATTACKS.shield[0]);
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
      game.sfx('clang', this.x, this.y, this.z);
      burstParticles(this.x - Math.cos(dir) * 0.8, this.y - Math.sin(dir) * 0.8, this.z + 1, 8, [0xb6b0c6, 0xffffff], {
        speed: 5,
        upSpeed: 3,
        life: 0.3,
      });
    }
    return k;
  }
  // 続けて当たるとひるむ
  stagger(dir: number, o: FoeHit, sneak: boolean) {
    // poise
    this.poiseDamage += o.big ? 2.2 : o.kind === 'shot' ? 0.6 : 1;
    this.poiseDamageTime = 1.1;
    const inHyper =
      this.state === 'hit' ||
      (this.state === 'wind' && this.stateTime > (this.blow.shoot || this.blow.lob ? this.windupTime * 0.42 : 0.2));
    const canStun =
      this.type !== 'boss' &&
      this.type !== 'golem' &&
      (this.poiseDamage >= this.poise || sneak || o.heavy || o.start) &&
      !(this.staggerImmunity > 0 && !o.heavy) &&
      !(inHyper && !o.heavy && this.type !== 'moth');
    if (canStun) {
      this.free();
      this.poiseDamage = 0;
      this.chainHit = this.chainHit + 1;
      if (this.chainHit >= 2 && this.type !== 'moth') {
        this.staggerImmunity = 1.2;
        this.chainHit = 0;
      }
      if (this.state !== 'broken') {
        this.set('stun');
        this.stunLength = o.heavy ? 0.62 : sneak ? 0.7 : 0.3;
      }
      this.push(dir, o.push ?? 4, o.heavy || o.plunge || o.kind === 'reflect');
    } else this.push(dir, (o.push ?? 4) * 0.35);
  }

  hurt(dmg: number, dir: number, o: FoeHit = {}) {
    if (this.dead || this.hidden) return null;
    const sneak = !this.alert && !this.lying && this.type !== 'golem' && this.type !== 'boss' && o.kind !== 'boom';
    let r = 'hit';
    if (this.type === 'golem' && this.state === 'sit') {
      this.wakeGolem();
      this.armor = 0.55;
      game.sfx('crackhit', this.x, this.y, this.z);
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
      game.sfx('sneak', this.x, this.y, this.z);
      addEffect({ kind: 'star', x: this.x, y: this.y, z: this.z + 1, color: 0xffc35e, radius: 15, life: 0.22 });
      game.stats.sneak = (game.stats.sneak || 0) + 1;
    }
    if (this.state === 'broken' || this.state === 'stag') dmg *= 1.35;
    if (this.lying) {
      this.wake();
      dmg *= 1.6;
    }
    this.health -= dmg;
    this.flash = 0.075;
    this.squashTime = 0.12;
    if (this.type !== 'moth') {
      this.wakeNeighbours();
    }
    this.alert = 1;
    this.lostTime = 0;
    this.healthBarTime = 2.6;
    const q = o.spot || this,
      hx = q.x - Math.cos(dir) * q.radius * 0.7,
      hy = q.y - Math.sin(dir) * q.radius * 0.7,
      hz = o.spot ? q.z + 0.2 : this.z + (this.fly ? 0 : Math.min(this.height * 0.55, 1.2));
    if (r !== 'block') {
      this.showHit(dir, o, q, hx, hy, hz);
    }
    if (this.health <= 0) {
      this.kill(dir, o);
      return 'kill';
    }
    this.stagger(dir, o, sneak);
    if (this.type === 'boss' && this.onHurt) this.onHurt(o);
    return r;
  }
  push(dir: number, v: number, edge?: Flag) {
    const k = v / this.mass;
    this.velocityX = Math.cos(dir) * k;
    this.velocityY = Math.sin(dir) * k;
    this.knockback = 0.22;
    this.offEdge = edge ? 1 : 0;
  }
  crack(dir: number) {
    this.armor = 0;
    this.free();
    this.set('stag');
    this.stunLength = 2.6;
    game.sfx('crack', this.x, this.y, this.z);
    shakeScreen(7, 0.5);
    freezeTime(0.12);
    for (let i = 0; i < 3; i++)
      burstParticles(this.x, this.y, this.z + 1 + i * 0.6, 16, [0x8c87a4, 0x6b6686, 0xff6a9c], {
        speed: 6,
        upSpeed: 5,
        life: 1,
        size: 3,
      });
  }
  kill(dir: number, o: FoeHit) {
    this.health = 0;
    this.dead = 1;
    this.deadTime = 0;
    this.free();
    {
      const v = (o && (o.big || o.heavy || o.plunge) ? 9 : 6) / Math.sqrt(Math.max(1, this.mass));
      this.velocityX = Math.cos(dir) * v;
      this.velocityY = Math.sin(dir) * v;
      this.knockback = 0;
      dropHead(this, dir, v);
      if (
        !this.fly &&
        this.type !== 'boss' &&
        !game.foes.some(
          (f) => f !== this && f.alert && !f.dead && !f.hidden && Math.hypot(f.x - this.x, f.y - this.y) < 10,
        )
      ) {
        game.slow = Math.max(game.slow, 0.18);
      }
    }
    if (this.type !== 'boss') {
      const k = game.level.enemies.indexOf(this.definition);
      if (k >= 0) game.slain[k] = 1;
    }
    game.stats.kills++;
    const g = this.type === 'boss' ? FOE_STATS.boss.gain : this.gain;
    gainSparks(g, this.x, this.y, this.z + 0.8);
    game.sfx(this.kind.die, this.x, this.y, this.z);
    burstParticles(this.x, this.y, this.z + 0.9, this.fly ? 8 : 22, this.kind.shards, {
      speed: 5,
      upSpeed: 5,
      life: 0.9,
      size: 2,
    });
    if (!this.fly)
      for (let i = 0; i < 7; i++)
        game.addParticle(
          this.x + random(0.4) - 0.2,
          this.y + random(0.4) - 0.2,
          this.z + 0.8 + random(0.5),
          random(1) - 0.5,
          random(1) - 0.5,
          1.2 + random(1.4),
          1.1 + random(0.7),
          1,
          [0xffc35e, 0xff6a9c][i & 1],
          { gravity: -0.08, glow: 1, floor: 0, sway: 5 },
        );
    if (this.definition.once) {
      game.flags['dead_' + this.definition.id] = 1;
      if (this.type !== 'boss') {
        game.slow = 0.5;
        freezeTime(0.14);
        shakeScreen(6, 0.45);
      }
      if (this.kind.beaten) game.pop(this.kind.beaten, '+' + g, 'spark');
      saveGame();
    }
    if (o && o.plunge) game.stats.plunge = (game.stats.plunge || 0) + 1;
  }
  // somebody has sat down in front of it
  bite() {
    const p = game.player,
      a = Math.atan2(p.y - this.y, p.x - this.x);
    this.wakeGolem();
    this.rise = 1;
    this.dir = a;
    this.blow = FOE_ATTACKS.golem[0];
    this.set('rec');
    this.chain = 1;
    const x = p.x,
      y = p.y;
    shakeScreen(9, 0.5);
    freezeTime(0.12);
    game.sfx('slam', x, y, this.z);
    addRing(x, y, this.z + 0.06, 3, 0xff6a9c, 0.34, 6);
    burstParticles(x, y, this.z + 0.1, 30, [0x8c87a4, 0x6b6686, 0xff6a9c], {
      speed: 8,
      upSpeed: 4,
      life: 0.7,
      size: 2,
    });
    addEffect({ kind: 'eslash', source: this, dir: a, radius: 3, half: 1.5, life: 0.2, side: 1 });
    game.seen.mimic = (game.seen.mimic || 0) + 1;
    p.hurt(56, a, { push: 13, attacker: this, pierce: 1 });
  }
  wakeGolem() {
    this.set('rising');
    this.alert = 1;
    this.fake = 0;
    game.sfx('golemUp', this.x, this.y, this.z);
    shakeScreen(3, 0.9);
  }
  begin(a: Attack) {
    this.blow = a;
    const melee = !a.shoot && !a.lob,
      T0 = game.time + a.windup;
    if (melee && game.lastStrike > game.time && Math.abs(T0 - game.lastStrike) < 0.34)
      this.windupScale = Math.max(this.windupScale || 1, (game.lastStrike + 0.34 - game.time) / a.windup);
    this.set('wind');
    this.windupTime = Math.max(0.45, a.windup * (this.windupScale || 1));
    this.windupScale = 0;
    if (melee) game.lastStrike = Math.max(game.lastStrike, game.time + this.windupTime);
    this.hitDone = 0;
    this.glintDone = 0;
    this.leapOffset = null;
    game.sfx('ewind', this.x, this.y, this.z, this.type);
    if (!this.fly && melee)
      burstParticles(this.x - Math.cos(this.dir) * 0.4, this.y - Math.sin(this.dir) * 0.3, this.z, 3, 0x9a92b0, {
        speed: 1.4,
        upSpeed: 0.8,
        life: 0.3,
        dir: this.dir + Math.PI,
        spread: 1,
      });
  }
  walk(ax: number, ay: number, sp: number, dt: number) {
    const k = 1 - Math.exp(-12 * dt);
    this.velocityX = lerp(this.velocityX, ax * sp, k);
    this.velocityY = lerp(this.velocityY, ay * sp, k);
  }
  turn(a: number, r: number, dt: number) {
    const d = angleDifference(this.dir, a);
    this.dir += clamp(d, -r * dt, r * dt);
  }
  toPlayer(sp: number, dt: number, d: number) {
    const p = game.player;
    let v = null;
    if (d > 2.4 || Math.abs(p.z - this.z) > 0.8) v = directionToPlayer(this);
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
      P = this.definition.patrol;
    if (stare)
      this.turn(
        a,
        2.4,
        dt,
      ); /* a guard looks to the left and right now and then, and back to where he was told to look */
    else if (!P) {
      const w = Math.sin(game.time * 0.5 + this.seed * 9);
      this.turn(this.homeDir + (!this.definition.still && Math.abs(w) > 0.8 ? Math.sign(w) * 0.7 : 0), 1.5, dt);
    }
    if (P) {
      this.patrolIndex ??= 0;
      const t = P[this.patrolIndex],
        qx = t[0] - this.x,
        qy = t[1] - this.y,
        q = Math.hypot(qx, qy);
      if (q < 0.25) {
        this.patrolWait = this.patrolWait + dt;
        if (this.patrolWait > 1.6) {
          this.patrolWait = 0;
          this.patrolIndex = (this.patrolIndex + 1) % P.length;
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
        game.sfx('notice', this.x, this.y, this.z);
      }
    } else this.notice = Math.max(0, this.notice - dt);
  }

  // 物陰で待ち伏せる
  inLurk(p: Player, d: number, a: number, dz: number, dt: number) {
    this.walk(0, 0, 0, dt);
    if (!p.dead && !p.mask && d < 2.7 && Math.abs(dz) < 1.6 && canSee(this, p)) {
      this.alert = 1;
      this.dir = a;
      game.sfx('ambush', this.x, this.y, this.z);
      this.set('chase');
      this.cooldown = 0;
    }
  }

  // 足場の下に隠れていて、上を通ると登ってくる
  inUnder(p: Player) {
    const [x0, y0, x1, y1] = this.definition.trigger!,
      top = this.definition.climb![2];
    if (!p.dead && !p.mask && p.x > x0 && p.x < x1 + 1 && p.y > y0 && p.y < y1 + 1 && Math.abs(p.z - top) < 1) {
      this.hidden = 0;
      this.set('climbUp');
      game.sfx('ambush', this.x, this.y, top);
    }
  }

  inClimbUp(dt: number) {
    const c = this.definition.climb!,
      u = clamp01(this.stateTime / 0.8);
    this.alert = 1;
    this.x = lerp(this.home[0], c[0], smoothstep(0.6, 1, u));
    this.y = lerp(this.home[1], c[1], smoothstep(0.6, 1, u));
    this.z = lerp(this.home[2], c[2], easeOut(u));
    this.velocityX = this.velocityY = 0;
    if (u >= 1) {
      this.home = [c[0], c[1], c[2]];
      this.set('chase');
    }
    this.moveAmount = 1;
    this.stridePhase += dt * 9;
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
    this.hide = Math.max(0, 1 - this.stateTime / 0.25);
    if (this.stateTime > 0.42) {
      this.set('chase');
      this.cooldown = 0;
    }
  }

  // 屋根の上で、灯を消して下を通る者を待つ
  inRoof(p: Player, dt: number) {
    this.walk(0, 0, 0, dt);
    this.dir = this.homeDir;
    const [x0, y0, x1, y1, z] = this.definition.trigger!;
    if (!p.dead && !p.mask && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && Math.abs(p.z - z) < 1.6) {
      this.alert = 1;
      game.sfx('ambush', this.x, this.y, this.z);
      const v = 4.4,
        g = Math.max(0.3, this.z - p.z),
        T = (v + Math.sqrt(v * v + 60 * g)) / 30,
        tx = clamp(p.x + p.velocityX * T * 0.75, x0 + 0.3, x1 - 0.3),
        ty = clamp(p.y + p.velocityY * T * 0.75, y0 + 0.3, y1 - 0.3);
      this.targetX = tx;
      this.targetY = ty;
      this.targetZ = p.z;
      this.flightTime = T;
      this.set('drop');
      this.air = 1;
      this.fallStartZ = this.z;
      this.velocityZ = v;
      this.velocityX = (tx - this.x) / T;
      this.velocityY = (ty - this.y) / T;
      this.dir = Math.atan2(this.velocityY, this.velocityX);
    }
  }

  // 屋根から飛び降りる
  inDrop(p: Player) {
    if (this.air) {
      this.velocityX = (this.targetX - this.x) / Math.max(0.05, this.flightTime - this.stateTime);
      this.velocityY = (this.targetY - this.y) / Math.max(0.05, this.flightTime - this.stateTime);
      if (this.stateTime > this.flightTime + 0.5) {
        this.air = 0;
      }
      game.telegraphs.push({
        kind: 'disc',
        x: this.targetX,
        y: this.targetY,
        z: this.targetZ,
        radius: 1.15,
        progress: Math.min(1, this.stateTime / this.flightTime),
      });
    } else {
      shakeScreen(4, 0.25);
      game.sfx('stomp', this.x, this.y, this.z);
      addRing(this.x, this.y, this.z + 0.06, 1.6, 0xff6a9c, 0.3, 4);
      burstParticles(this.x, this.y, this.z + 0.1, 14, [0x9a92b0, 0x6b6686], { speed: 5, upSpeed: 2, life: 0.5 });
      if (Math.hypot(p.x - this.x, p.y - this.y) < 1.15 + p.radius && Math.abs(p.z - this.z) < 1.1)
        p.hurt(26, Math.atan2(p.y - this.y, p.x - this.x), { push: 7, attacker: this });
      this.blow = FOE_ATTACKS.soldier[0];
      this.set('rec');
      this.chain = 1;
    }
  }

  // 角のむこうで、腕を上げて灯を消して待つ。いつも同じ角、同じ一歩で動く
  inCamp(p: Player, dx: number, dy: number, a: number, dz: number, dt: number) {
    this.walk(0, 0, 0, dt);
    const [x0, y0, x1, y1] = this.definition.trigger!;
    if ((this.breathTime = (this.breathTime ?? this.seed * 2) - dt) < 0 && Math.max(Math.abs(dx), Math.abs(dy)) < 11) {
      this.breathTime = 1.7;
      game.sfx('breathe', this.x, this.y, this.z);
      for (let i = 0; i < 3; i++)
        game.addParticle(
          this.x + random(0.4) - 0.2,
          this.y,
          this.z + 1.5,
          random(0.5) - 0.25,
          0,
          0.8 + random(0.4),
          1.1,
          1,
          0xb6b0c6,
          {
            gravity: -0.03,
            floor: 0,
            drag: 0.8,
          },
        );
    }
    if (!p.dead && !p.mask && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && Math.abs(dz) < 1.2) {
      this.alert = 1;
      this.dir = a;
      game.tokens++;
      this.hasToken = 1;
      game.sfx('ambush', this.x, this.y, this.z);
      this.begin({
        ...FOE_ATTACKS.soldier[0],
        lunge: 2,
        range: 9,
      });
      this.windupTime = 0.36;
      this.chain = 1;
    }
  }

  inRising(a: number, dt: number) {
    this.rise = easeOut(clamp01(this.stateTime / 1.3));
    this.turn(a, 1.6, dt);
    if (this.stateTime > 1.5) {
      this.set('chase');
      this.cooldown = 0.2;
    }
  }

  inNotice(d: number, a: number, dt: number) {
    this.walk(0, 0, 0, dt);
    this.turn(a, 10, dt);
    if (this.stateTime > (d < 5 ? 0.2 : 0.34)) {
      this.set('chase');
      this.cooldown = d < 6 ? 0 : Math.min(this.cooldown, 0.1 + random(0.3));
    }
  }

  inStun(dt: number) {
    if (this.type === 'golem') this.rise = Math.min(1, this.rise! + dt * 2);
    if (this.knockback !== undefined && this.knockback <= 0) this.walk(0, 0, 0, dt);
    if (this.stateTime > (this.stunLength || 0.3)) {
      this.set('chase');
      this.cooldown = this.kind.afterStun();
    }
  }

  // 見失って、持ち場へ帰る
  inReturn(p: Player, d: number, TT: FoeStats, dt: number) {
    const hx = this.home[0] - this.x,
      hy = this.home[1] - this.y,
      h = Math.hypot(hx, hy);
    if (h < 0.5 || this.stateTime > 9) {
      if (h > 3) {
        this.x = this.home[0];
        this.y = this.home[1];
        this.z = this.home[2];
      }
      this.alert = 0;
      this.notice = 0;
      this.dir = this.homeDir;
      if (this.type !== 'golem' || d > 16 || p.dead) this.health = this.maxHealth;
      this.set('idle');
      return;
    }
    this.walk(hx / h, hy / h, TT.speed * 0.8, dt);
    this.turn(Math.atan2(hy, hx), 6, dt);
    if (this.spot()) this.set('chase');
  }

  inHop(a: number, dt: number) {
    const v = 11 * (1 - this.stateTime / 0.26);
    this.velocityX = Math.cos(this.hopAngle) * v;
    this.velocityY = Math.sin(this.hopAngle) * v;
    this.turn(a, 14, dt);
    if (this.stateTime > 0.22) {
      this.set('chase');
      this.cooldown = random(0.18);
    }
  }

  footsteps(d: number, dt: number) {
    const sp = Math.hypot(this.velocityX, this.velocityY);
    const mvT = this.reeling || this.isAttacking ? 0 : clamp01(sp / 2.2);
    this.moveAmount = lerp(this.moveAmount, mvT, 1 - Math.exp(-14 * dt));
    this.stridePhase += sp * dt * this.kind.strideRate;
    if (this.moveAmount > 0.5 && this.alert) {
      this.strideDistance = this.strideDistance + sp * dt;
      if (this.strideDistance > this.kind.stride) {
        this.strideDistance = 0;
        game.sfx(this.kind.foot, this.x, this.y, this.z);
        if (this.type === 'golem') shakeScreen(clamp(3 - d * 0.3, 0, 2), 0.12);
      }
    }
  }

  // 長く見失うか、持ち場から離れすぎると帰る
  loseSight(p: Player, d: number, dz: number, dt: number) {
    if (this.alert && !this.isAttacking && this.state !== 'return') {
      this.lostTime = this.spot() || (d < 4 && Math.abs(dz) < 1.5) ? 0 : this.lostTime + dt;
      const hd = Math.hypot(this.x - this.home[0], this.y - this.home[1]);
      if (p.dead || this.lostTime > 5.5 || hd > this.kind.keep) {
        if (this.type === 'golem' && hd <= this.kind.keep && !p.dead) this.lostTime = 0;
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
          : this.state === 'wind'
            ? this.stateTime < 0.1 || (this.glintDone && this.windupTime - this.stateTime > 0.09)
              ? 2
              : 1.12
            : this.state === 'stun' || this.state === 'broken'
              ? 0.35
              : 0.74 + Math.sin(game.time * 9 + this.seed * 30) * 0.06;
    this.lit = lt === 2 ? 2 : lerp(Math.min(this.lit, 1.15), lt, 1 - Math.exp(-10 * dt));
  }

  // 高い所や水へ落ちる
  fallHarm(m: MoveResult) {
    if (m.land > 3.4 && this.state !== 'drop') {
      this.health -= (m.land - 3) * 17;
      game.sfx('landH', this.x, this.y, this.z);
      this.flash = 0.1;
      if (this.health <= 0) {
        this.kill(this.dir, {});
        game.stats.pushed = (game.stats.pushed || 0) + 1;
      } else {
        this.set('stun');
        this.stunLength = 0.8;
      }
    }
    if (this.z < PL.bottom || deepWaterAt(this.x, this.y, this.z) !== null) {
      if (this.z > PL.bottom) {
        game.sfx('splash', this.x, this.y, this.z);
      }
      this.kill(this.dir, {});
      this.deadTime = 0.5;
      game.stats.pushed = (game.stats.pushed || 0) + 1;
    }
  }

  step(dt: number) {
    this.stateTime += dt;
    this.squashTime = Math.max(0, this.squashTime - dt);
    this.flash = Math.max(0, this.flash - dt);
    this.staggerImmunity = Math.max(0, this.staggerImmunity - dt);
    this.healthBarTime = Math.max(0, this.healthBarTime - dt);
    if (this.poiseDamageTime > 0) {
      this.poiseDamageTime -= dt;
      if (this.poiseDamageTime <= 0) {
        this.poiseDamage = 0;
        this.chainHit = 0;
      }
    }
    this.cooldown -= dt;
    if (this.kick > 0) this.kick -= dt;
    if (this.dead) {
      this.deadTime += dt;
      this.velocityX *= 0.9;
      this.velocityY *= 0.9;
      if (!this.fly) {
        this.guard = 0;
        moveBody(this, dt);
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
    const p = game.player,
      dx = p.x - this.x,
      dy = p.y - this.y,
      d = Math.hypot(dx, dy) || 0.01,
      a = Math.atan2(dy, dx),
      dz = p.z - this.z;
    const TT = FOE_STATS[this.type];
    if (this.reeling) {
      this.knockback! -= dt;
      const k = Math.exp(-7 * dt);
      this.velocityX *= k;
      this.velocityY *= k;
    } else this.offEdge = 0;
    switch (this.state) {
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
    this.guard = !(this.offEdge && this.reeling);
    const m = moveBody(this, dt);
    this.fallHarm(m);
  }
  chaseArcher(d: number, a: number, TT: FoeStats, los: boolean, seen: boolean, calm: boolean, dt: number) {
    const R = this.definition.range || 11,
      big = this.definition.big;
    if (los && seen && calm && d < R && d > 1.6 && this.cooldown <= 0) {
      this.begin({
        index: 0,
        windup: big ? 1.2 : 0.92,
        active: 0.1,
        recovery: 0.5,
        damage: big ? 34 : 26,
        shoot: 1,
        shotSpeed: big ? 24 : 18.5,
      });
      return;
    }
    if (los && d < 3.4 && !big) {
      const gx = this.x - Math.cos(a) * 0.9,
        gy = this.y - Math.sin(a) * 0.9;
      if (groundAt(gx, gy, this.z) > this.z - 0.6 && !game.geometry.isSolid(gx, gy, this.z + 0.5, this.z + 1.4))
        this.walk(-Math.cos(a), -Math.sin(a), TT.speed, dt);
      else this.walk(-Math.sin(a) * this.side, Math.cos(a) * this.side, TT.speed * 0.8, dt);
      this.turn(a, 8, dt);
    } else if (!los && !big && stepsToPlayer(this) < 26) this.toPlayer(TT.speed * 0.8, dt, d);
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
    const R = this.definition.range || 8.5;
    if (los && Math.abs(dz) < 0.8 && d < 1.8 && this.cooldown <= 0.35 && this.token()) {
      this.begin({
        index: 1,
        windup: 0.46,
        active: 0.12,
        recovery: 0.8,
        damage: 13,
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
      this.cooldown <= 0 &&
      !(this.definition.roll && p.y > PL.rollers.roller[2] && d > 4)
    ) {
      this.begin({ index: 0, windup: 0.68, active: 0.14, recovery: 0.6, damage: 28, lob: 1 });
      return;
    }
    if (this.definition.roll && d > 4) {
      this.walk(0, 0, 0, dt);
      this.turn(a, 6, dt);
      return;
    }
    if (los && d < 3.6) {
      const gx = this.x - Math.cos(a) * 0.9,
        gy = this.y - Math.sin(a) * 0.9;
      if (groundAt(gx, gy, this.z) > this.z - 0.6 && !game.geometry.isSolid(gx, gy, this.z + 0.5, this.z + 1.3))
        this.walk(-Math.cos(a), -Math.sin(a), TT.speed, dt);
      else {
        this.walk(-Math.sin(a) * this.side, Math.cos(a) * this.side, TT.speed * 0.7, dt);
      }
      this.turn(a, 8, dt);
    } else if (!los && stepsToPlayer(this) < 22) this.toPlayer(TT.speed * 0.7, dt, d);
    else {
      this.walk(0, 0, 0, dt);
      this.turn(a, 7, dt);
    }
    return;
  }

  chaseAngler(d: number, a: number, TT: FoeStats, same: boolean, los: boolean, dt: number) {
    if (same && los && d < 3.7 && d > 1 && this.cooldown <= 0 && this.token()) {
      this.begin(FOE_ATTACKS.angler[0]);
      return;
    }
    if (same && los && d < 5) {
      const want = 3.1,
        r = (d - want) * 0.8,
        vx = Math.cos(a) * r - Math.sin(a) * this.side * 1.0,
        vy = Math.sin(a) * r + Math.cos(a) * this.side,
        q = Math.hypot(vx, vy) || 1;
      this.walk(vx / q, vy / q, TT.speed * 0.78, dt);
      this.turn(a, 7, dt);
    } else this.toPlayer(TT.speed, dt, d);
    return;
  }

  chaseGolem(d: number, a: number, TT: FoeStats, same: boolean, dt: number) {
    if (this.cooldown <= 0 && same) {
      const back = Math.abs(angleDifference(this.dir, a)) > 1.9;
      if (d < 2.6 && back) {
        this.begin(FOE_ATTACKS.golem[2]);
        return;
      }
      if (d < 3.1) {
        this.begin(random() < 0.55 ? FOE_ATTACKS.golem[0] : FOE_ATTACKS.golem[1]);
        return;
      }
    }
    this.toPlayer(TT.speed * (this.armor ? 1 : 1.35), dt, d);
    return;
  }

  // 今出せる攻撃を選ぶ。なければ null
  pickBlow(p: Player, d: number, same: boolean, los: boolean, ty: Melee) {
    const clo =
      -((p.velocityX - this.velocityX) * (p.x - this.x) + (p.velocityY - this.velocityY) * (p.y - this.y)) / d;
    const list = FOE_ATTACKS[ty];
    let pick = null;
    if (same && los && this.cooldown <= 0 && clo > 3 && d < 3.9 && d > 2.2) pick = ty === 'shield' ? list[1] : list[0];
    else if (same && los && this.cooldown <= 0) {
      if (ty === 'watch') {
        if (d < 2.9) pick = list[0];
        else if (d < 5.6 && d > 3.4 && random() < 0.035) pick = list[2];
      } else if (ty === 'shield') {
        if (d < 2.2) pick = random() < 0.55 ? list[0] : list[1];
        else if (d < 2.85) pick = list[1];
      } else if (d < 2.85) pick = d > 2.3 || random() < 0.6 ? list[0] : list[1];
    }
    return pick;
  }

  // 間合いを取って回るか、詰める
  circle(p: Player, d: number, a: number, TT: FoeStats, same: boolean, los: boolean, ty: Melee, dt: number) {
    const hold = this.kind.hold;
    const flow = stepsToPlayer(this);
    if (!same && flow > 60) {
      this.walk(0, 0, 0, dt);
      this.turn(a, 6, dt);
      return;
    }
    if (d < hold + 0.8 && same && los && (game.tokens >= 2 || this.cooldown > 0)) {
      const r = (d - hold) * 1.2,
        vx = Math.cos(a) * r - Math.sin(a) * this.side * 0.8,
        vy = Math.sin(a) * r + Math.cos(a) * this.side * 0.8,
        q = Math.max(1, Math.hypot(vx, vy));
      this.walk(vx / q, vy / q, TT.speed * 0.55, dt);
      this.turn(a, 7, dt);
    } else
      this.toPlayer(
        TT.speed * (d > 3.2 && Math.hypot(p.velocityX, p.velocityY) > 4.5 ? this.kind.rush : d > 4.5 ? 1.25 : 1),
        dt,
        d,
      );
  }

  chaseMelee(p: Player, d: number, a: number, TT: FoeStats, same: boolean, los: boolean, ty: Melee, dt: number) {
    // melee
    const pick = this.pickBlow(p, d, same, los, ty);
    const pa = ['attack', 'thrust', 'heavy'].includes(p.action);
    if (
      pa &&
      !pick &&
      same &&
      los &&
      d < 2.7 &&
      this.cooldown > 0 &&
      p.actionTime > 0.2 &&
      !(p.hitSet && p.hitSet.size) &&
      random() < (ty === 'watch' ? 0.16 : 0.07)
    ) {
      this.cooldown = 0;
      this.windupScale = 0.82;
    }
    if (
      pa &&
      p.actionTime < 0.06 &&
      same &&
      d < 2.6 &&
      (ty === 'soldier' || ty === 'watch') &&
      random() < (ty === 'watch' ? 0.22 : 0.075)
    ) {
      const bx = this.x - Math.cos(a) * 1.7,
        by = this.y - Math.sin(a) * 1.7;
      if (groundAt(bx, by, this.z) > this.z - 0.6 && !game.geometry.isSolid(bx, by, this.z + 0.5, this.z + 1.4)) {
        this.set('hop');
        this.hopAngle = a + (ty === 'watch' ? Math.PI * 0.72 * this.side : Math.PI);
        game.sfx('hop', this.x, this.y, this.z);
        return;
      }
    }
    if (pick && this.token()) {
      const held =
        pick.index === 0 && !this.windupScale && random() < (ty === 'soldier' ? 0.28 : ty === 'watch' ? 0.35 : 0);
      if (held) this.windupScale = 1.65;
      this.begin(held ? { ...pick, damage: pick.damage + 6, recovery: pick.recovery + 0.25 } : pick);
      this.chain = held ? 1 : 0;
      return;
    } // held: the arm stays up, the glint tells the moment
    return this.circle(p, d, a, TT, same, los, ty, dt);
  }

  chase(p: Player, d: number, a: number, dz: number, dt: number, TT: FoeStats) {
    const same = Math.abs(dz) < 1.1,
      los = d < Math.max(13, this.definition.range || 0) && canSee(this, p, 1.1);
    const seen =
        !game.view ||
        (Math.abs(this.x - game.view[0]) < game.view[2] + (this.definition.big ? 13 : 1.6) &&
          Math.abs(this.y - this.z - game.view[1]) < game.view[3] + 1.6),
      calm = game.tokens < 2 || d > 8;
    const ty = this.type;
    this.sideTime -= dt;
    if (this.sideTime <= 0) {
      this.sideTime = 0.8 + random(1.2);
      if (random() < 0.5) this.side *= -1;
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
      game.telegraphs.push({
        kind: 'laser',
        x: this.x,
        y: this.y,
        z: this.z + 0.85,
        dir: this.dir,
        slope: this.aimZ,
        opacity: u < 0.72 ? 0.35 + u * 0.5 : 1,
        hot: u > 0.74,
      });
    }
    if (k.slam) {
      const f = [this.x + Math.cos(this.dir) * k.offset!, this.y + Math.sin(this.dir) * k.offset!];
      game.telegraphs.push({ kind: 'disc', x: f[0], y: f[1], z: this.z, radius: k.slam, progress: u });
    }
    if (k.leap) {
      this.leapOffset = this.leapOffset || [0, 0];
      if (u < 0.7) {
        const L = Math.min(3.9, d + 0.6);
        this.leapOffset = [Math.cos(this.dir) * L, Math.sin(this.dir) * L];
      }
      game.telegraphs.push({
        kind: 'line',
        x: this.x,
        y: this.y,
        z: this.z,
        dir: this.dir,
        length: Math.hypot(...this.leapOffset) + 0.7,
        width: 0.72,
        progress: u,
      });
    }
    if (this.type === 'watch' && k.index === 2)
      game.telegraphs.push({
        kind: 'line',
        x: this.x,
        y: this.y,
        z: this.z,
        dir: this.dir,
        length: k.lunge! + k.reach! - 0.1,
        width: 0.55,
        progress: u,
      });
  }

  // 構えから攻撃へ移る瞬間
  release(p: Player, d: number, k: Attack) {
    this.set('hit');
    if (k.shove) this.kick = 0.32;
    if (k.shoot) this.fire(k, p, d);
    else if (k.lob) this.lob(k, p);
    else {
      game.sfx(this.kind.swing, this.x, this.y, this.z);
      if (k.leap) {
        this.air = 1;
        this.fallStartZ = this.z;
        this.velocityZ = 4.4;
      } else if (!k.slam)
        addEffect({
          kind: 'eslash',
          source: this,
          dir: this.dir,
          radius: k.reach!,
          half: k.half!,
          life: 0.16,
          side: k.index === 1 ? -1 : 1,
        });
    }
  }

  windUp(p: Player, d: number, a: number, k: Attack, dt: number) {
    const u = this.stateTime / this.windupTime;
    this.walk(0, 0, 0, dt);
    if (u < 0.7) this.turn(a, k.shoot ? 5 : this.kind.turn, dt);
    if ((k.shoot || k.lob ? u > 0.74 : this.windupTime - this.stateTime < 0.24) && !this.glintDone) {
      this.glintDone = 1;
      game.sfx(k.shoot ? 'lock' : 'glint', this.x, this.y, this.z);
      addEffect({ kind: 'glint', source: this, life: 0.16 });
    }
    this.telegraph(p, d, k, u);
    if (u >= 1) {
      this.release(p, d, k);
    }
    return;
  }

  // 縁へ突き飛ばす攻撃が当たった時の効果
  showShove(p: Player, a: number) {
    const c = Math.cos(a),
      s = Math.sin(a),
      bx = this.x + c * 0.85,
      by = this.y + s * 0.85;
    freezeTime(0.1);
    shakeScreen(5.5, 0.3);
    pushCamera(a, 8);
    game.sfx('stomp', bx, by, this.z);
    addEffect({ kind: 'star', x: bx, y: by, z: this.z + 0.85, color: 0xffffff, radius: 17, life: 0.2 });
    addRing(p.x, p.y, p.z + 0.05, 2.3, 0xe3d3d8, 0.3, 4);
    burstParticles(p.x - c * 0.3, p.y - s * 0.3, p.z + 0.1, 16, [0x9a92b0, 0xd9cdd2, 0x6b6686], {
      speed: 6.5,
      upSpeed: 2.2,
      life: 0.5,
      size: 2,
      dir: a,
      spread: 1.3,
    });
  }

  hitting(p: Player, d: number, a: number, dz: number, k: Attack) {
    const u = this.stateTime / k.active;
    if (k.leap) {
      this.velocityX = this.leapOffset![0] / k.active;
      this.velocityY = this.leapOffset![1] / k.active;
    } else {
      const v = (k.lunge || 0) / k.active;
      this.velocityX = Math.cos(this.dir) * v;
      this.velocityY = Math.sin(this.dir) * v;
    }
    if (!this.hitDone && !k.shoot && !k.lob) {
      let ok = false;
      if (k.slam) {
        if (u > 0.5) {
          this.hitDone = 1;
          const fx = this.x + Math.cos(this.dir) * k.offset!,
            fy = this.y + Math.sin(this.dir) * k.offset!;
          shakeScreen(6, 0.35);
          game.sfx('slam', fx, fy, this.z);
          addRing(fx, fy, this.z + 0.06, k.slam * 1.1, 0xff6a9c, 0.3, 5);
          burstParticles(fx, fy, this.z + 0.1, 24, [0x8c87a4, 0x6b6686, 0xff6a9c], {
            speed: 7,
            upSpeed: 4,
            life: 0.6,
            size: 2,
          });
          breakPropsAround(fx, fy, this.z, k.slam);
          const q = Math.hypot(p.x - fx, p.y - fy);
          if (q < k.slam + p.radius && Math.abs(dz) < 1.2)
            p.hurt(k.damage, Math.atan2(p.y - this.y, p.x - this.x), { push: k.push, attacker: this, edge: 1 });
        }
      } else if (k.leap) ok = d < this.radius + p.radius + 0.28 && Math.abs(dz) < 1.1;
      else if (k.half! < 0.4) {
        const c = Math.cos(this.dir),
          s = Math.sin(this.dir),
          u = (p.x - this.x) * c + (p.y - this.y) * s,
          v = Math.abs(-(p.x - this.x) * s + (p.y - this.y) * c);
        ok =
          u > -0.3 &&
          u < k.reach! + p.radius &&
          v < 0.45 + p.radius &&
          Math.abs(dz) < 1.25 &&
          game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.8, p.x, p.y, p.z + 0.7);
      } else
        ok =
          d < k.reach! + p.radius &&
          Math.abs(dz) < 1.25 &&
          (Math.abs(angleDifference(this.dir, a)) < k.half! + 0.2 || d < 0.6) &&
          game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.8, p.x, p.y, p.z + 0.7);
      if (ok && p.hurt(k.damage, a, { push: k.push, edge: k.edge, attacker: this })) {
        this.hitDone = 1;
        if (k.edge) {
          this.showShove(p, a);
        }
      }
    }
    if (this.stateTime >= k.active) {
      this.set('rec');
      this.velocityX *= 0.2;
      this.velocityY *= 0.2;
    }
    return;
  }

  recover(d: number, k: Attack, dt: number) {
    // recovery
    this.walk(0, 0, 0, dt);
    const ch = this.kind.second * (this.hitDone ? FOLLOW : 1);
    if (k.index === 0 && this.stateTime > 0.1 && !this.chain && random() < ch * dt * 14 && d < 3.2) {
      this.chain = 1;
      this.begin(FOE_ATTACKS[this.type as Fighter][1]);
      return;
    }
    if (this.stateTime >= k.recovery) {
      this.free();
      this.set('chase');
      this.cooldown = this.kind.rest(this);
    }
  }

  attack(p: Player, d: number, a: number, dz: number, dt: number) {
    const k = this.blow;
    if (this.state === 'wind') {
      return this.windUp(p, d, a, k, dt);
    }
    if (this.state === 'hit') {
      return this.hitting(p, d, a, dz, k);
    }
    return this.recover(d, k, dt);
  }
  fire(k: Attack, p: Player, d: number) {
    const c = Math.cos(this.dir),
      s = Math.sin(this.dir),
      V = k.shotSpeed!,
      m = Math.hypot(1, this.aimZ || 0);
    game.shots.push({
      kind: 'arrow',
      x: this.x + c * 0.7,
      y: this.y + s * 0.7,
      z: this.z + 0.85,
      velocityX: (c * V) / m,
      velocityY: (s * V) / m,
      velocityZ: ((this.aimZ || 0) * V) / m,
      radius: 0.12,
      life: 1.9,
      damage: k.damage,
      attacker: this,
      age: 0,
      push: this.definition.big ? 7 : 5,
    });
    game.sfx('arrow', this.x, this.y, this.z);
  }
  lob(k: Attack, p: Player) {
    const T0 = 0.8;
    let tx = p.x + p.velocityX * 0.32,
      ty = p.y + p.velocityY * 0.32;
    const dd = Math.hypot(tx - this.x, ty - this.y),
      R = 9.5;
    if (dd > R) {
      tx = this.x + ((tx - this.x) / dd) * R;
      ty = this.y + ((ty - this.y) / dd) * R;
    }
    const g = groundAt(tx, ty, p.z + 0.6, 0.3);
    const tz = g > -30 ? g : p.z;
    const z0 = this.z + 1.5;
    game.shots.push({
      kind: 'pot',
      x: this.x,
      y: this.y,
      z: z0,
      velocityX: (tx - this.x) / T0,
      velocityY: (ty - this.y) / T0,
      velocityZ: (tz - z0 + 15 * T0 * T0) / T0,
      radius: 0.22,
      life: 3,
      damage: k.damage,
      attacker: this,
      age: 0,
      targetX: tx,
      targetY: ty,
      targetZ: tz,
      flightTime: T0,
    });
    game.sfx('throw', this.x, this.y, this.z);
  }
  // 主人公か巣のまわりを飛ぶ
  mothFly(p: Player, dx: number, dy: number, d: number, t: number, damp: number, dt: number) {
    let tx, ty, tz;
    const see = !p.dead && d < 7 && Math.abs(p.z - this.z) < 5 && (this.alert || canSee(this, p, 0));
    if (see) {
      if (!this.alert) {
        this.alert = 1;
        this.cooldown = 0.8 + random(1.2);
        game.sfx('moth', this.x, this.y, this.z);
      }
      const r = 2.1 + Math.sin(t * 0.7) * 0.7;
      tx = p.x + Math.cos(t) * r;
      ty = p.y + Math.sin(t) * r;
      tz = p.z + 1.3 + Math.sin(t * 1.9) * 0.5;
      if (this.cooldown <= 0 && d < 3.2) {
        this.begin(FOE_ATTACKS.moth[0]);
        return true;
      }
    } else {
      if (d > 11) this.alert = 0;
      tx = this.home[0] + Math.cos(t * 0.6) * 1.1;
      ty = this.home[1] + Math.sin(t * 0.8) * 1.1;
      tz = this.home[2] + Math.sin(t) * 0.5;
    }
    const k = 9 * dt;
    this.velocityX = (this.velocityX + clamp(tx - this.x, -2, 2) * k) * damp;
    this.velocityY = (this.velocityY + clamp(ty - this.y, -2, 2) * k) * damp;
    this.velocityZ = (this.velocityZ + clamp(tz - this.z, -2, 2) * k * 1.3) * damp;
    this.dir = Math.atan2(dy, dx);
    return false;
  }

  moth(dt: number) {
    const p = game.player,
      dx = p.x - this.x,
      dy = p.y - this.y,
      d = Math.hypot(dx, dy) || 0.01,
      dz = p.z + 0.9 - this.z;
    const t = game.time * 1.7 + this.seed * 40;
    const damp = Math.exp(-3.4 * dt);
    this.lit = this.alert ? 1 : 0;
    const solid = () => {
      const g = game.geometry.ground(this.x, this.y, this.z + 0.2, 0.3);
      if (this.z < g + 0.5) {
        this.z = g + 0.5;
        this.velocityZ = Math.abs(this.velocityZ) * 0.4;
      }
      if (game.geometry.collide(this, 0)) {
        this.velocityX *= 0.5;
        this.velocityY *= 0.5;
      }
    };
    if (this.state === 'wind') {
      this.velocityX *= damp;
      this.velocityY *= damp;
      this.velocityZ *= damp;
      this.dir = Math.atan2(dy, dx);
      if (this.stateTime > FOE_ATTACKS.moth[0].windup) {
        const m = Math.hypot(dx, dy, dz) || 1;
        this.velocityX = (dx / m) * 8.6;
        this.velocityY = (dy / m) * 8.6;
        this.velocityZ = (dz / m) * 8.6;
        this.set('hit');
        this.hitDone = 0;
        game.sfx('moth', this.x, this.y, this.z);
      }
    } else if (this.state === 'hit') {
      if (
        !this.hitDone &&
        d < 0.62 &&
        Math.abs(dz) < 0.9 &&
        p.hurt(11, Math.atan2(dy, dx), { push: 3.4, attacker: this })
      )
        this.hitDone = 1;
      if (this.stateTime > 0.44) {
        this.set('chase');
        this.cooldown = 1 + random(1.4);
      }
    } else if (this.state === 'stun') {
      this.velocityX *= damp;
      this.velocityY *= damp;
      if (this.stateTime > 0.3) this.set('chase');
    } else {
      if (this.mothFly(p, dx, dy, d, t, damp, dt)) return;
    }
    this.x += this.velocityX * dt;
    this.y += this.velocityY * dt;
    this.z += this.velocityZ * dt;
    solid();
  }
}
/** 鳥（ボス）か。ほかの敵にない体の値を持つ */
export const isBoss = (f: Foe): f is Boss => f.type === 'boss';
