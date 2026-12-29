import { PLACES } from '../../stage/places';
import { game, random } from '../game_state';
import { GRAVITY, groundAt, deepWaterAt, moveBody } from '../physics';
import { angleDifference, lerp, clamp, clamp01, smoothstep, easeOut } from '../../math/numbers';
import { PLAYER_CONFIG } from '../player/player_config';
import { shakeScreen, burstParticles, addEffect, addRing, freezeTime, pushCamera } from '../effects';
import { canSee, directionToPlayer, stepsToPlayer } from '../paths';
import { gainSparks } from '../objects/items';
import { saveGame } from '../save';
import { breakPropsAround } from '../objects/breaking';
import { burningLanternNear } from '../objects/old_lanterns';
import { FOE_STATS, FOE_KINDS, FOE_ATTACKS } from './foe_config';
import { buryLantern, GRUDGE_SECONDS, isBurying, leaveLantern, seekLantern, walkToLantern } from './burying';
import {
  chaseSexton,
  followUp,
  hurlLantern,
  isOutOfReach,
  layToRest,
  meetSexton,
  stayInRoom,
  takeUpPack,
  unload,
} from './sexton';
import type { Point3, Vec3, Vec2 } from '../../math/vector';
import type { Player } from '../player/player';
import type { BirdPose } from './boss';
import type { Body, FoeState, Attack, FoeHit, SoftSpot, MoveResult, Boss } from '../types';
import type { FoeType, FoeDefinition, Flag, Prop } from '../../stage/types';
import type { FoeStats } from './foe_config';

// a body may have a second, softer part that sometimes comes down to where a sword reaches: the nearer of the two is what you hit
export const partOf = (foe: Foe, from: Point3) => (foe.soft && foe.soft(from)) || foe;

// a husk's lantern flies off, bounces once, glows out and stays for a while
const dropHead = (foe: Foe, dir: number, speed: number) => {
  if (foe.fly || ['golem', 'boss', 'angler'].includes(foe.type)) return;
  if (game.heads.length > 14) game.heads.shift();
  game.heads.push({
    x: foe.x,
    y: foe.y,
    z: foe.z + foe.height * 0.8,
    velocityX: Math.cos(dir) * speed * 0.55,
    velocityY: Math.sin(dir) * speed * 0.55,
    velocityZ: 4 + random(1.4),
    age: 0,
    angle: random(6),
    spinSpeed: (random() - 0.5) * 16,
    foeType: foe.type,
    still: 0,
  });
};
export const stepHeads = (dt: number) => {
  for (const head of game.heads) {
    head.age += dt;
    if (head.still) continue;
    head.velocityZ -= GRAVITY * 0.8 * dt;
    const nextX = head.x + head.velocityX * dt,
      nextY = head.y + head.velocityY * dt;
    if (game.geometry.isSolid(nextX, nextY, head.z + 0.1, head.z + 0.3)) {
      head.velocityX *= -0.4;
      head.velocityY *= -0.4;
    } else {
      head.x = nextX;
      head.y = nextY;
    }
    head.angle += head.spinSpeed * dt;
    const ground = groundAt(head.x, head.y, head.z + 0.3, 0.2);
    head.z += head.velocityZ * dt;
    if (head.z < ground) {
      head.z = ground;
      if (head.velocityZ < -2.4) {
        head.velocityZ *= -0.35;
        head.velocityX *= 0.5;
        head.velocityY *= 0.5;
        head.spinSpeed *= 0.4;
        game.sfx('headfall', head.x, head.y, head.z);
      } else {
        head.velocityZ = 0;
        head.still = 1;
        head.angle = (Math.round(head.angle / (Math.PI / 2)) * Math.PI) / 2;
      }
    }
  }
  game.heads = game.heads.filter((head) => head.age < 9 && head.z > PLACES.bottom - 4);
};

/** 近くで殴る敵。弓と壺を投げる敵、鳥は、攻撃をその場で作る */
export type Fighter = Exclude<FoeType, 'archer' | 'thrower' | 'boss'>;
/** 間合いを取って、順番に攻撃する敵 */
type Melee = 'soldier' | 'shield' | 'watch' | 'digger';
/** 横に払う攻撃は、half より両側へこれだけ広く当たる */
const SWING_MARGIN = 0.2;
/** 前へまっすぐ突く攻撃 */
const isStab = (blow: Attack) => blow.half! < 0.4;
const FOLLOW = 0.5; // how often the second blow comes although the first one landed (1 = as often as after a miss)
let uid = 1;
export class Foe implements Body {
  /** ステージに書かれた元の敵。記録では、これで見分ける */
  definition: FoeDefinition;
  type: FoeType;
  id: string;
  uid: number;
  // 強さ（表 FOE_STATS の値。二周目からは増える）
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
  /** poiseDamage が消えるまで */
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
  /** この攻撃に次の技を続けるかどうかを、もう決めた（墓守） */
  followUpDecided = 0;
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
  /** 墓の者が土をかけに行く灯籠と、殴られて灯籠のことを忘れている残り時間 */
  grave: Prop | null = null;
  grudge = 0;
  /** 墓守が灯籠に向かってから受けた傷。たまると、残りの土を一度にかけて振り向く */
  buryWounds = 0;
  /** 墓守が背負っている石灯籠の数と、背負子を捨てたか */
  packed = 0;
  unloaded = false;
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
  declare onHurt?: (hit: FoeHit) => void;
  declare soft?: (from: Point3) => SoftSpot | null;
  declare pose?: () => BirdPose;
  constructor(definition: FoeDefinition) {
    const base = FOE_STATS[definition.type],
      loop = game.loop || 0,
      stats: FoeStats = loop
        ? {
            ...base,
            health: Math.round(base.health * (1 + 0.55 * loop)),
            gain: Math.round(base.gain * (1 + 0.5 * loop)),
          }
        : base;
    this.health = this.maxHealth = stats.health;
    this.radius = stats.radius;
    this.height = stats.height;
    this.speed = stats.speed;
    this.sight = stats.sight;
    this.poise = stats.poise;
    this.mass = stats.mass;
    this.gain = stats.gain;
    if (stats.fly) this.fly = stats.fly;
    this.type = definition.type;
    this.definition = definition;
    this.id = definition.id || 'e' + uid;
    this.uid = uid++;
    this.x = definition.x;
    this.y = definition.y;
    this.z = this.fallStartZ = definition.z;
    this.dir = this.homeDir = definition.dir ?? 0;
    this.home = [definition.x, definition.y, definition.z];
    if (definition.lurk) this.state = 'lurk';
    if (definition.camp) this.state = 'camp';
    if (definition.roof) this.state = 'roof';
    if (definition.climb) {
      this.state = 'under';
      this.hidden = 1;
    }
    if (definition.bait) {
      this.state = 'bait';
      this.lying = 1;
      this.hide = 1;
    }
    if (this.type === 'sexton') takeUpPack(this);
    if (this.type === 'golem') {
      this.state = 'sit';
      this.rise = 0;
      this.fake = definition.dim ? 0 : 1;
      this.armor = 1;
    }
  }
  get kind() {
    return FOE_KINDS[this.type];
  }
  set(state: FoeState) {
    this.state = state;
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
    const player = game.player;
    if (player.dead || (player.mask && !this.alert && this.kind.husk)) return false;
    const deltaX = player.x - this.x,
      deltaY = player.y - this.y,
      distance = Math.hypot(deltaX, deltaY);
    const range = this.definition.range ? Math.max(this.baseSight(), this.definition.range) : this.baseSight();
    if (distance > range || Math.abs(player.z - this.z) > this.kind.sightHeight) return false;
    if (
      !this.alert &&
      game.region &&
      Math.abs(player.z - this.z) > 2 &&
      game.geometry.regionAt(this.x, this.y, this.z + 0.4) !== game.region
    )
      return false;
    /* nobody notices you from a floor that you do not see */ const near =
      distance < 1.7 || (distance < 3.4 && Math.hypot(player.velocityX, player.velocityY) > 4);
    if (!near && !this.alert && Math.abs(angleDifference(this.dir, Math.atan2(deltaY, deltaX))) > 1.45) return false;
    return canSee(this, player, this.fly ? 0 : 1.1);
  }
  baseSight() {
    return FOE_STATS[this.type].sight;
  }
  // 斬られた音に、近くの者が気づく
  wakeNeighbours() {
    const range = 5;
    for (const foe of game.foes)
      if (
        foe !== this &&
        foe.state === 'idle' &&
        !foe.alert &&
        !foe.dead &&
        !foe.hidden &&
        !foe.fly &&
        Math.abs(foe.z - this.z) < 2.2 &&
        Math.hypot(foe.x - this.x, foe.y - this.y) < range &&
        game.geometry.hasLineOfSight(foe.x, foe.y, foe.z + 1, this.x, this.y, this.z + 1)
      ) {
        foe.alert = 1;
        foe.set('notice');
        foe.stateTime = -0.25;
        game.sfx('notice', foe.x, foe.y, foe.z);
      }
  }

  // 斬られた所の火花と音
  showHit(dir: number, hit: FoeHit, part: Foe | SoftSpot, hitX: number, hitY: number, hitZ: number) {
    addEffect({
      kind: 'star',
      x: hitX,
      y: hitY,
      z: hitZ,
      color: hit.kind === 'shot' ? 0xffc35e : 0xffffff,
      radius: hit.big ? 13 : 9,
      life: 0.13,
      angle: dir,
    });
    if (hit.kind !== 'shot' && hit.kind !== 'boom')
      addEffect({
        kind: 'cut',
        x: part.x + Math.cos(dir) * 0.1,
        y: part.y + 0.1,
        z: hitZ + 0.1,
        angle: (this.cutSide = -this.cutSide) * 0.7 + (Math.cos(dir) < 0 ? Math.PI : 0),
        radius: hit.big ? 1.5 : 1,
        life: 0.12,
      });
    game.sfx(hit.big ? 'hitH' : hit.kind === 'shot' ? 'hitS' : 'hit', this.x, this.y, this.z);
    burstParticles(hitX, hitY, hitZ, hit.big ? 16 : 9, this.kind.blood, {
      speed: hit.big ? 8 : 6,
      upSpeed: 3,
      life: 0.45,
      dir,
      spread: 1.5,
      glow: 1,
      size: undefined,
    });
  }

  // 盾で受けるか。正面から来て、盾を構えている時だけ
  shielded(dir: number, hit: FoeHit) {
    return (
      this.type === 'shield' &&
      !hit.plunge &&
      hit.kind !== 'boom' &&
      !['broken', 'stun', 'hit', 'rec'].includes(this.state) &&
      !(this.state === 'wind' && this.blow && this.blow.index === 1) &&
      Math.abs(angleDifference(this.dir, dir + Math.PI)) < 1.15
    );
  }
  // 重い一撃で盾の構えが崩れる
  breakGuard(dir: number, hit: FoeHit) {
    const player = game.player;
    this.free();
    this.set('broken');
    this.stunLength = 1.5;
    if (hit.kind === 'heavy') {
      player.stamina = Math.min(player.maxStamina, player.stamina + PLAYER_CONFIG.stamina.guard);
      addRing(player.x, player.y, player.z + 0.5, 1.4, 0xdcfffb, 0.3, 3);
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
    const hitX = this.x - Math.cos(dir) * 0.5,
      hitY = this.y - Math.sin(dir) * 0.5;
    burstParticles(hitX, hitY, this.z + 0.8, 9, [0xffffff, 0xffc35e], {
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
  wearArmor(dir: number, hit: FoeHit, armor: number) {
    let scale = 1;
    if (hit.plunge) this.crack(dir);
    else if (hit.kind === 'boom') {
      this.armor = armor - 0.34;
      if (this.armor <= 0.02) this.crack(dir);
    } else if (hit.heavy) {
      this.armor = armor - 0.2;
      if (this.armor <= 0.02) this.crack(dir);
      else scale = 0.5;
    } else scale = 0.32;
    if (this.armor) {
      game.sfx('clang', this.x, this.y, this.z);
      burstParticles(this.x - Math.cos(dir) * 0.8, this.y - Math.sin(dir) * 0.8, this.z + 1, 8, [0xb6b0c6, 0xffffff], {
        speed: 5,
        upSpeed: 3,
        life: 0.3,
      });
    }
    return scale;
  }
  // 続けて当たるとひるむ
  stagger(dir: number, hit: FoeHit, sneak: boolean) {
    // poise
    this.poiseDamage += hit.big ? 2.2 : hit.kind === 'shot' ? 0.6 : 1;
    this.poiseDamageTime = 1.1;
    const inHyper =
      this.state === 'hit' ||
      (this.state === 'wind' && this.stateTime > (this.blow.shoot || this.blow.lob ? this.windupTime * 0.42 : 0.2));
    const canStun =
      !['golem', 'sexton', 'boss'].includes(this.type) &&
      (this.poiseDamage >= this.poise || sneak || hit.heavy || hit.start) &&
      !(this.staggerImmunity > 0 && !hit.heavy) &&
      !(inHyper && !hit.heavy && this.type !== 'moth');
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
        this.stunLength = hit.heavy ? 0.62 : sneak ? 0.7 : 0.3;
      }
      this.push(dir, hit.push ?? 4, hit.heavy || hit.plunge || hit.kind === 'reflect');
    } else this.push(dir, (hit.push ?? 4) * 0.35);
  }

  hurt(damage: number, dir: number, hit: FoeHit = {}) {
    if (this.dead || this.hidden) return null;
    const sneak = !this.alert && !this.lying && !['golem', 'sexton', 'boss'].includes(this.type) && hit.kind !== 'boom';
    let result = 'hit';
    if (this.type === 'golem' && this.state === 'sit') {
      this.wakeGolem();
      this.armor = 0.55;
      game.sfx('crackhit', this.x, this.y, this.z);
    } // who strikes first has it half open already
    if (!sneak && this.shielded(dir, hit)) {
      if (!hit.heavy) {
        this.parry(dir);
        return 'block';
      }
      this.breakGuard(dir, hit);
      damage *= 0.5;
    }
    if (this.type === 'golem' && this.armor) {
      damage *= this.wearArmor(dir, hit, this.armor);
      if (this.armor) result = 'block';
    }
    if (sneak) {
      damage *= 2.6;
      game.sfx('sneak', this.x, this.y, this.z);
      addEffect({ kind: 'star', x: this.x, y: this.y, z: this.z + 1, color: 0xffc35e, radius: 15, life: 0.22 });
      game.stats.sneak = (game.stats.sneak || 0) + 1;
    }
    if (['broken', 'stag', 'bury'].includes(this.state) && !sneak) damage *= 1.35;
    if (this.lying) {
      this.wake();
      damage *= 1.6;
    }
    this.health -= damage;
    this.flash = 0.075;
    this.squashTime = 0.12;
    if (this.type !== 'moth') {
      this.wakeNeighbours();
    }
    this.alert = 1;
    if (this.canFollow()) this.lostTime = 0;
    if (isBurying(this)) this.buryWounds += damage;
    if (this.type === 'digger') {
      this.grudge = GRUDGE_SECONDS;
      if (isBurying(this)) leaveLantern(this);
    }
    this.healthBarTime = 2.6;
    const part = hit.spot || this,
      hitX = part.x - Math.cos(dir) * part.radius * 0.7,
      hitY = part.y - Math.sin(dir) * part.radius * 0.7,
      hitZ = hit.spot ? part.z + 0.2 : this.z + (this.fly ? 0 : Math.min(this.height * 0.55, 1.2));
    if (result !== 'block') {
      this.showHit(dir, hit, part, hitX, hitY, hitZ);
    }
    if (this.health <= 0) {
      if (this.type === 'sexton') layToRest(this);
      else this.kill(dir, hit);
      return 'kill';
    }
    this.stagger(dir, hit, sneak);
    if (this.type === 'boss' && this.onHurt) this.onHurt(hit);
    return result;
  }
  push(dir: number, strength: number, edge?: Flag) {
    const speed = strength / this.mass;
    this.velocityX = Math.cos(dir) * speed;
    this.velocityY = Math.sin(dir) * speed;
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
  kill(dir: number, hit: FoeHit) {
    this.health = 0;
    this.dead = 1;
    this.deadTime = 0;
    this.free();
    {
      const speed = (hit && (hit.big || hit.heavy || hit.plunge) ? 9 : 6) / Math.sqrt(Math.max(1, this.mass));
      this.velocityX = Math.cos(dir) * speed;
      this.velocityY = Math.sin(dir) * speed;
      this.knockback = 0;
      dropHead(this, dir, speed);
      if (
        !this.fly &&
        this.type !== 'boss' &&
        !game.foes.some(
          (foe) =>
            foe !== this && foe.alert && !foe.dead && !foe.hidden && Math.hypot(foe.x - this.x, foe.y - this.y) < 10,
        )
      ) {
        game.slow = Math.max(game.slow, 0.18);
      }
    }
    if (this.type !== 'boss') {
      const index = game.level.enemies.indexOf(this.definition);
      if (index >= 0) game.slain[index] = 1;
    }
    game.stats.kills++;
    const gain = this.type === 'boss' ? FOE_STATS.boss.gain : this.gain;
    gainSparks(gain, this.x, this.y, this.z + 0.8);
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
      if (this.kind.beaten) game.pop(this.kind.beaten, '+' + gain, 'spark');
      saveGame();
    }
    if (hit && hit.plunge) game.stats.plunge = (game.stats.plunge || 0) + 1;
  }
  // somebody has sat down in front of it
  bite() {
    const player = game.player,
      angle = Math.atan2(player.y - this.y, player.x - this.x);
    this.wakeGolem();
    this.rise = 1;
    this.dir = angle;
    this.blow = FOE_ATTACKS.golem[0];
    this.set('rec');
    this.chain = 1;
    const x = player.x,
      y = player.y;
    shakeScreen(9, 0.5);
    freezeTime(0.12);
    game.sfx('slam', x, y, this.z);
    addRing(x, y, this.z + 0.06, 3, 0xd9cdd2, 0.34, 6);
    burstParticles(x, y, this.z + 0.1, 30, [0x8c87a4, 0x6b6686, 0xd9cdd2], {
      speed: 8,
      upSpeed: 4,
      life: 0.7,
      size: 2,
    });
    addEffect({
      kind: 'eslash',
      source: this,
      weapon: 'stoneArm',
      dir: angle,
      radius: 3,
      half: 1.5,
      life: 0.7,
      side: 1,
    });
    game.seen.mimic = (game.seen.mimic || 0) + 1;
    player.hurt(56, angle, { push: 13, attacker: this, pierce: 1 });
  }
  wakeGolem() {
    this.set('rising');
    this.alert = 1;
    this.fake = 0;
    game.sfx('golemUp', this.x, this.y, this.z);
    shakeScreen(3, 0.9);
  }
  begin(blow: Attack) {
    this.blow = blow;
    const melee = !blow.shoot && !blow.lob,
      strikeTime = game.time + blow.windup;
    if (melee && game.lastStrike > game.time && Math.abs(strikeTime - game.lastStrike) < 0.34)
      this.windupScale = Math.max(this.windupScale || 1, (game.lastStrike + 0.34 - game.time) / blow.windup);
    this.set('wind');
    this.windupTime = Math.max(0.45, blow.windup * (this.windupScale || 1));
    this.windupScale = 0;
    if (melee) game.lastStrike = Math.max(game.lastStrike, game.time + this.windupTime);
    this.hitDone = 0;
    this.glintDone = 0;
    this.followUpDecided = 0;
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
  walk(directionX: number, directionY: number, speed: number, dt: number) {
    const blend = 1 - Math.exp(-12 * dt);
    this.velocityX = lerp(this.velocityX, directionX * speed, blend);
    this.velocityY = lerp(this.velocityY, directionY * speed, blend);
  }
  turn(angle: number, rate: number, dt: number) {
    const difference = angleDifference(this.dir, angle);
    this.dir += clamp(difference, -rate * dt, rate * dt);
  }
  toPlayer(speed: number, dt: number, distance: number) {
    const player = game.player;
    let direction = null;
    if (distance > 2.4 || Math.abs(player.z - this.z) > 0.8) direction = directionToPlayer(this);
    if (!direction && distance < 9 && Math.abs(player.z - this.z) < 0.8)
      direction = [(player.x - this.x) / distance, (player.y - this.y) / distance];
    if (direction) {
      this.walk(direction[0], direction[1], speed, dt);
      this.turn(Math.atan2(direction[1], direction[0]), 9, dt);
      return true;
    }
    this.walk(0, 0, 0, dt);
    this.turn(Math.atan2(player.y - this.y, player.x - this.x), 7, dt);
    return false;
  }
  // まだ気づいていない。立っているか、決まった道を回る
  inIdle(player: Player, distance: number, angle: number, heightGap: number, dt: number) {
    this.walk(0, 0, 0, dt);
    const stare = player.mask && distance < 2.6 && Math.abs(heightGap) < 1 && this.kind.husk,
      patrol = this.definition.patrol;
    if (stare)
      this.turn(
        angle,
        2.4,
        dt,
      ); /* a guard looks to the left and right now and then, and back to where he was told to look */
    else if (!patrol) {
      const sweep = Math.sin(game.time * 0.5 + this.seed * 9);
      this.turn(this.homeDir + (!this.definition.still && Math.abs(sweep) > 0.8 ? Math.sign(sweep) * 0.7 : 0), 1.5, dt);
    }
    if (patrol) {
      this.patrolIndex ??= 0;
      const waypoint = patrol[this.patrolIndex],
        deltaX = waypoint[0] - this.x,
        deltaY = waypoint[1] - this.y,
        remaining = Math.hypot(deltaX, deltaY);
      if (remaining < 0.25) {
        this.patrolWait = this.patrolWait + dt;
        if (this.patrolWait > 1.6) {
          this.patrolWait = 0;
          this.patrolIndex = (this.patrolIndex + 1) % patrol.length;
        }
      } else {
        this.walk(deltaX / remaining, deltaY / remaining, 1.35, dt);
        this.turn(Math.atan2(deltaY, deltaX), 4, dt);
      }
    }
    if (this.spot()) {
      this.notice += dt * (distance < 3 ? 3.2 : 1.6);
      if (this.notice > 0.32) this.noticePlayer();
    } else this.notice = Math.max(0, this.notice - dt);
  }

  noticePlayer() {
    this.alert = 1;
    this.set('notice');
    game.sfx('notice', this.x, this.y, this.z);
  }

  // 物陰で待ち伏せる
  inLurk(player: Player, distance: number, angle: number, heightGap: number, dt: number) {
    this.walk(0, 0, 0, dt);
    if (!player.dead && !player.mask && distance < 2.7 && Math.abs(heightGap) < 1.6 && canSee(this, player)) {
      this.alert = 1;
      this.dir = angle;
      game.sfx('ambush', this.x, this.y, this.z);
      this.set('chase');
      this.cooldown = 0;
    }
  }

  // 足場の下に隠れていて、上を通ると登ってくる
  inUnder(player: Player) {
    const [minX, minY, maxX, maxY] = this.definition.trigger!,
      top = this.definition.climb![2];
    if (
      !player.dead &&
      !player.mask &&
      player.x > minX &&
      player.x < maxX + 1 &&
      player.y > minY &&
      player.y < maxY + 1 &&
      Math.abs(player.z - top) < 1
    ) {
      this.hidden = 0;
      this.set('climbUp');
      game.sfx('ambush', this.x, this.y, top);
    }
  }

  inClimbUp(dt: number) {
    const climb = this.definition.climb!,
      progress = clamp01(this.stateTime / 0.8);
    this.alert = 1;
    this.x = lerp(this.home[0], climb[0], smoothstep(0.6, 1, progress));
    this.y = lerp(this.home[1], climb[1], smoothstep(0.6, 1, progress));
    this.z = lerp(this.home[2], climb[2], easeOut(progress));
    this.velocityX = this.velocityY = 0;
    if (progress >= 1) {
      this.home = [climb[0], climb[1], climb[2]];
      this.set('chase');
    }
    this.moveAmount = 1;
    this.stridePhase += dt * 9;
  }

  // 死んだふり
  inBait(player: Player, distance: number, heightGap: number, dt: number) {
    this.walk(0, 0, 0, dt);
    if (!player.dead && distance < 1.75 && Math.abs(heightGap) < 1) {
      this.wake();
    }
  }

  inRoar(angle: number, dt: number) {
    this.walk(0, 0, 0, dt);
    this.turn(angle, 12, dt);
    this.hide = Math.max(0, 1 - this.stateTime / 0.25);
    if (this.stateTime > 0.42) {
      this.set('chase');
      this.cooldown = 0;
    }
  }

  // 屋根の上で、灯を消して下を通る者を待つ
  inRoof(player: Player, dt: number) {
    this.walk(0, 0, 0, dt);
    this.dir = this.homeDir;
    const [minX, minY, maxX, maxY, z] = this.definition.trigger!;
    if (
      !player.dead &&
      !player.mask &&
      player.x > minX &&
      player.x < maxX &&
      player.y > minY &&
      player.y < maxY &&
      Math.abs(player.z - z) < 1.6
    ) {
      this.alert = 1;
      game.sfx('ambush', this.x, this.y, this.z);
      const jumpSpeed = 4.4,
        height = Math.max(0.3, this.z - player.z),
        flightTime = (jumpSpeed + Math.sqrt(jumpSpeed * jumpSpeed + 60 * height)) / 30,
        targetX = clamp(player.x + player.velocityX * flightTime * 0.75, minX + 0.3, maxX - 0.3),
        targetY = clamp(player.y + player.velocityY * flightTime * 0.75, minY + 0.3, maxY - 0.3);
      this.targetX = targetX;
      this.targetY = targetY;
      this.targetZ = player.z;
      this.flightTime = flightTime;
      this.set('drop');
      this.air = 1;
      this.fallStartZ = this.z;
      this.velocityZ = jumpSpeed;
      this.velocityX = (targetX - this.x) / flightTime;
      this.velocityY = (targetY - this.y) / flightTime;
      this.dir = Math.atan2(this.velocityY, this.velocityX);
    }
  }

  // 屋根から飛び降りる
  inDrop(player: Player) {
    if (this.air) {
      this.velocityX = (this.targetX - this.x) / Math.max(0.05, this.flightTime - this.stateTime);
      this.velocityY = (this.targetY - this.y) / Math.max(0.05, this.flightTime - this.stateTime);
      if (this.stateTime > this.flightTime + 0.5) {
        this.air = 0;
      }
    } else {
      shakeScreen(4, 0.25);
      game.sfx('stomp', this.x, this.y, this.z);
      addEffect({ kind: 'impact', x: this.x, y: this.y, z: this.z, radius: 1.15, weapon: 'body', life: 0.5 });
      burstParticles(this.x, this.y, this.z + 0.1, 14, [0x9a92b0, 0x6b6686], { speed: 5, upSpeed: 2, life: 0.5 });
      if (Math.hypot(player.x - this.x, player.y - this.y) < 1.15 + player.radius && Math.abs(player.z - this.z) < 1.1)
        player.hurt(26, Math.atan2(player.y - this.y, player.x - this.x), { push: 7, attacker: this });
      this.blow = FOE_ATTACKS.soldier[0];
      this.set('rec');
      this.chain = 1;
    }
  }

  // 角のむこうで、腕を上げて灯を消して待つ。いつも同じ角、同じ一歩で動く
  inCamp(player: Player, deltaX: number, deltaY: number, angle: number, heightGap: number, dt: number) {
    this.walk(0, 0, 0, dt);
    const [minX, minY, maxX, maxY] = this.definition.trigger!;
    if (
      (this.breathTime = (this.breathTime ?? this.seed * 2) - dt) < 0 &&
      Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 11
    ) {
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
    if (
      !player.dead &&
      !player.mask &&
      player.x > minX &&
      player.x < maxX &&
      player.y > minY &&
      player.y < maxY &&
      Math.abs(heightGap) < 1.2
    ) {
      this.alert = 1;
      this.dir = angle;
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

  inRising(angle: number, dt: number) {
    this.rise = easeOut(clamp01(this.stateTime / 1.3));
    this.turn(angle, 1.6, dt);
    if (this.stateTime > 1.5) {
      this.set('chase');
      this.cooldown = 0.2;
    }
  }

  inNotice(distance: number, angle: number, dt: number) {
    this.walk(0, 0, 0, dt);
    this.turn(angle, 10, dt);
    if (this.stateTime > (distance < 5 ? 0.2 : 0.34)) {
      this.set('chase');
      this.cooldown = distance < 6 ? 0 : Math.min(this.cooldown, 0.1 + random(0.3));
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
  inReturn(player: Player, distance: number, stats: FoeStats, dt: number) {
    const homeX = this.home[0] - this.x,
      homeY = this.home[1] - this.y,
      homeDistance = Math.hypot(homeX, homeY);
    if (homeDistance < 0.5 || this.stateTime > 9) {
      if (homeDistance > 3) {
        this.x = this.home[0];
        this.y = this.home[1];
        this.z = this.home[2];
      }
      this.alert = 0;
      this.notice = 0;
      this.dir = this.homeDir;
      if (this.type !== 'golem' || distance > 16 || player.dead) this.health = this.maxHealth;
      if (this.type === 'sexton') takeUpPack(this);
      this.set('idle');
      return;
    }
    this.walk(homeX / homeDistance, homeY / homeDistance, stats.speed * 0.8, dt);
    this.turn(Math.atan2(homeY, homeX), 6, dt);
    if (!this.spot() || !this.canFollow()) return;
    if (this.alert) this.set('chase');
    else this.noticePlayer(); // 主人公に気づかないまま、土をかけに行っていた
  }

  inHop(angle: number, dt: number) {
    const speed = 11 * (1 - this.stateTime / 0.26);
    this.velocityX = Math.cos(this.hopAngle) * speed;
    this.velocityY = Math.sin(this.hopAngle) * speed;
    this.turn(angle, 14, dt);
    if (this.stateTime > 0.22) {
      this.set('chase');
      this.cooldown = random(0.18);
    }
  }

  footsteps(distance: number, dt: number) {
    const speed = Math.hypot(this.velocityX, this.velocityY);
    const targetAmount = this.reeling || this.isAttacking ? 0 : clamp01(speed / 2.2);
    this.moveAmount = lerp(this.moveAmount, targetAmount, 1 - Math.exp(-14 * dt));
    this.stridePhase += speed * dt * this.kind.strideRate;
    if (this.moveAmount > 0.5 && this.alert) {
      this.strideDistance = this.strideDistance + speed * dt;
      if (this.strideDistance > this.kind.stride) {
        this.strideDistance = 0;
        game.sfx(this.kind.foot, this.x, this.y, this.z);
        if (this.type === 'golem') shakeScreen(clamp(3 - distance * 0.3, 0, 2), 0.12);
      }
    }
  }

  // 墓守は部屋から出ないので、通路の奥の主人公は追えない
  canFollow() {
    return this.type !== 'sexton' || !isOutOfReach();
  }

  // 長く見失うか、持ち場から離れすぎると帰る
  loseSight(player: Player, distance: number, heightGap: number, dt: number) {
    if (this.alert && !this.isAttacking && !isBurying(this) && this.state !== 'return') {
      this.lostTime =
        this.canFollow() && (this.spot() || (distance < 4 && Math.abs(heightGap) < 1.5)) ? 0 : this.lostTime + dt;
      const homeDistance = Math.hypot(this.x - this.home[0], this.y - this.home[1]);
      if (player.dead || this.lostTime > 5.5 || homeDistance > this.kind.keep) {
        if (this.type === 'golem' && homeDistance <= this.kind.keep && !player.dead) this.lostTime = 0;
        else {
          this.free();
          this.set('return');
        }
      }
    }
  }

  // 額の灯の明るさ
  stepLantern(dt: number) {
    const targetLight =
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
    this.lit = targetLight === 2 ? 2 : lerp(Math.min(this.lit, 1.15), targetLight, 1 - Math.exp(-10 * dt));
  }

  // 高い所や水へ落ちる
  fallHarm(move: MoveResult) {
    if (move.land > 3.4 && this.state !== 'drop') {
      this.health -= (move.land - 3) * 17;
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
    if (this.z < PLACES.bottom || deepWaterAt(this.x, this.y, this.z) !== null) {
      if (this.z > PLACES.bottom) {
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
    const player = game.player,
      deltaX = player.x - this.x,
      deltaY = player.y - this.y,
      distance = Math.hypot(deltaX, deltaY) || 0.01,
      angle = Math.atan2(deltaY, deltaX),
      heightGap = player.z - this.z;
    const stats = FOE_STATS[this.type];
    if (this.reeling) {
      this.knockback! -= dt;
      const damping = Math.exp(-7 * dt);
      this.velocityX *= damping;
      this.velocityY *= damping;
    } else this.offEdge = 0;
    this.grudge = Math.max(0, this.grudge - dt);
    // 持ち場の墓守は、先に登場の場面を見せる
    if (['notice', 'chase', 'return'].includes(this.state) || (this.state === 'idle' && this.type !== 'sexton'))
      seekLantern(this);
    switch (this.state) {
      case 'toGrave':
        walkToLantern(this, stats.speed * (this.type === 'sexton' ? 1.5 : 1.15), dt);
        break;
      case 'bury':
        buryLantern(this, dt);
        break;
      case 'unload':
        unload(this, dt);
        break;
      case 'idle':
        if (this.type === 'sexton') {
          this.walk(0, 0, 0, dt);
          meetSexton(this, distance);
        } else this.inIdle(player, distance, angle, heightGap, dt);
        break;
      case 'lurk':
        this.inLurk(player, distance, angle, heightGap, dt);
        break;
      case 'under':
        this.inUnder(player);
        return;
      case 'climbUp':
        this.inClimbUp(dt);
        return;
      case 'bait':
        this.inBait(player, distance, heightGap, dt);
        break;
      case 'roar':
        this.inRoar(angle, dt);
        break;
      case 'sit':
        return; // it does not move until somebody sits down beside it, or strikes it
      // up on a roof, lantern out, waiting for somebody to pass below
      case 'roof':
        this.inRoof(player, dt);
        break;
      case 'drop':
        this.inDrop(player);
        break;
      // round the corner, arm raised, lantern out. Always the same corner, always the same step that sets it off
      case 'camp':
        this.inCamp(player, deltaX, deltaY, angle, heightGap, dt);
        break;
      case 'rising':
        this.inRising(angle, dt);
        break;
      case 'notice':
        this.inNotice(distance, angle, dt);
        break;
      case 'stun':
      case 'broken':
      case 'stag':
        this.inStun(dt);
        break;
      case 'return':
        this.inReturn(player, distance, stats, dt);
        break;
      case 'hop':
        this.inHop(angle, dt);
        break;
      case 'chase':
        this.chase(player, distance, angle, heightGap, dt, stats);
        break;
      case 'wind':
      case 'hit':
      case 'rec':
        this.attack(player, distance, angle, heightGap, dt);
        break;
    }
    this.footsteps(distance, dt);
    this.loseSight(player, distance, heightGap, dt);
    this.stepLantern(dt);
    this.guard = !(this.offEdge && this.reeling);
    const move = moveBody(this, dt);
    if (this.type === 'sexton') stayInRoom(this);
    this.fallHarm(move);
  }
  chaseArcher(
    distance: number,
    angle: number,
    stats: FoeStats,
    canSeePlayer: boolean,
    onScreen: boolean,
    calm: boolean,
    dt: number,
  ) {
    const range = this.definition.range || 11,
      big = this.definition.big;
    if (canSeePlayer && onScreen && calm && distance < range && distance > 1.6 && this.cooldown <= 0) {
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
    if (canSeePlayer && distance < 3.4 && !big) {
      const backX = this.x - Math.cos(angle) * 0.9,
        backY = this.y - Math.sin(angle) * 0.9;
      if (
        groundAt(backX, backY, this.z) > this.z - 0.6 &&
        !game.geometry.isSolid(backX, backY, this.z + 0.5, this.z + 1.4)
      )
        this.walk(-Math.cos(angle), -Math.sin(angle), stats.speed, dt);
      else this.walk(-Math.sin(angle) * this.side, Math.cos(angle) * this.side, stats.speed * 0.8, dt);
      this.turn(angle, 8, dt);
    } else if (!canSeePlayer && !big && stepsToPlayer(this) < 26) this.toPlayer(stats.speed * 0.8, dt, distance);
    else {
      this.walk(0, 0, 0, dt);
      this.turn(angle, 7, dt);
    }
    return;
  }

  chaseThrower(
    player: Player,
    distance: number,
    angle: number,
    heightGap: number,
    stats: FoeStats,
    canSeePlayer: boolean,
    onScreen: boolean,
    calm: boolean,
    dt: number,
  ) {
    const range = this.definition.range || 8.5;
    if (canSeePlayer && Math.abs(heightGap) < 0.8 && distance < 1.8 && this.cooldown <= 0.35 && this.token()) {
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
        weapon: 'shove',
      });
      return;
    }
    /* who comes too close is kicked away like a barrel */ if (
      canSeePlayer &&
      onScreen &&
      calm &&
      distance < range &&
      distance > 2.2 &&
      this.cooldown <= 0 &&
      !(this.definition.roll && player.y > PLACES.rollers.roller[2] && distance > 4)
    ) {
      this.begin({ index: 0, windup: 0.68, active: 0.14, recovery: 0.6, damage: 28, lob: 1 });
      return;
    }
    if (this.definition.roll && distance > 4) {
      this.walk(0, 0, 0, dt);
      this.turn(angle, 6, dt);
      return;
    }
    if (canSeePlayer && distance < 3.6) {
      const backX = this.x - Math.cos(angle) * 0.9,
        backY = this.y - Math.sin(angle) * 0.9;
      if (
        groundAt(backX, backY, this.z) > this.z - 0.6 &&
        !game.geometry.isSolid(backX, backY, this.z + 0.5, this.z + 1.3)
      )
        this.walk(-Math.cos(angle), -Math.sin(angle), stats.speed, dt);
      else {
        this.walk(-Math.sin(angle) * this.side, Math.cos(angle) * this.side, stats.speed * 0.7, dt);
      }
      this.turn(angle, 8, dt);
    } else if (!canSeePlayer && stepsToPlayer(this) < 22) this.toPlayer(stats.speed * 0.7, dt, distance);
    else {
      this.walk(0, 0, 0, dt);
      this.turn(angle, 7, dt);
    }
    return;
  }

  chaseAngler(distance: number, angle: number, stats: FoeStats, sameLevel: boolean, canSeePlayer: boolean, dt: number) {
    if (sameLevel && canSeePlayer && distance < 3.7 && distance > 1 && this.cooldown <= 0 && this.token()) {
      this.begin(FOE_ATTACKS.angler[0]);
      return;
    }
    if (sameLevel && canSeePlayer && distance < 5) {
      const want = 3.1,
        approach = (distance - want) * 0.8,
        directionX = Math.cos(angle) * approach - Math.sin(angle) * this.side * 1.0,
        directionY = Math.sin(angle) * approach + Math.cos(angle) * this.side,
        length = Math.hypot(directionX, directionY) || 1;
      this.walk(directionX / length, directionY / length, stats.speed * 0.78, dt);
      this.turn(angle, 7, dt);
    } else this.toPlayer(stats.speed, dt, distance);
    return;
  }

  chaseGolem(distance: number, angle: number, stats: FoeStats, sameLevel: boolean, dt: number) {
    if (this.cooldown <= 0 && sameLevel) {
      const back = Math.abs(angleDifference(this.dir, angle)) > 1.9;
      if (distance < 2.6 && back) {
        this.begin(FOE_ATTACKS.golem[2]);
        return;
      }
      if (distance < 3.1) {
        this.begin(random() < 0.55 ? FOE_ATTACKS.golem[0] : FOE_ATTACKS.golem[1]);
        return;
      }
    }
    this.toPlayer(stats.speed * (this.armor ? 1 : 1.35), dt, distance);
    return;
  }

  // 今出せる攻撃を選ぶ。なければ null
  pickBlow(player: Player, distance: number, sameLevel: boolean, canSeePlayer: boolean, type: Melee) {
    const closingSpeed =
      -(
        (player.velocityX - this.velocityX) * (player.x - this.x) +
        (player.velocityY - this.velocityY) * (player.y - this.y)
      ) / distance;
    const list = FOE_ATTACKS[type];
    let pick = null;
    if (sameLevel && canSeePlayer && this.cooldown <= 0 && closingSpeed > 3 && distance < 3.9 && distance > 2.2)
      pick = type === 'shield' ? list[1] : list[0];
    else if (sameLevel && canSeePlayer && this.cooldown <= 0) {
      if (type === 'digger') {
        if (distance < 2.6) pick = random() < 0.65 ? list[0] : list[1];
      } else if (type === 'watch') {
        if (distance < 2.9) pick = list[0];
        else if (distance < 5.6 && distance > 3.4 && random() < 0.035) pick = list[2];
      } else if (type === 'shield') {
        if (distance < 2.2) pick = random() < 0.55 ? list[0] : list[1];
        else if (distance < 2.85) pick = list[1];
      } else if (distance < 2.85) pick = distance > 2.3 || random() < 0.6 ? list[0] : list[1];
    }
    return pick;
  }

  // 間合いを取って回るか、詰める
  circle(
    player: Player,
    distance: number,
    angle: number,
    stats: FoeStats,
    sameLevel: boolean,
    canSeePlayer: boolean,
    type: Melee,
    dt: number,
  ) {
    const hold = this.kind.hold;
    const flow = stepsToPlayer(this);
    if (!sameLevel && flow > 60) {
      this.walk(0, 0, 0, dt);
      this.turn(angle, 6, dt);
      return;
    }
    if (distance < hold + 0.8 && sameLevel && canSeePlayer && (game.tokens >= 2 || this.cooldown > 0)) {
      const approach = (distance - hold) * 1.2,
        directionX = Math.cos(angle) * approach - Math.sin(angle) * this.side * 0.8,
        directionY = Math.sin(angle) * approach + Math.cos(angle) * this.side * 0.8,
        length = Math.max(1, Math.hypot(directionX, directionY));
      this.walk(directionX / length, directionY / length, stats.speed * 0.55, dt);
      this.turn(angle, 7, dt);
    } else
      this.toPlayer(
        stats.speed *
          (distance > 3.2 && Math.hypot(player.velocityX, player.velocityY) > 4.5
            ? this.kind.rush
            : distance > 4.5
              ? 1.25
              : 1),
        dt,
        distance,
      );
  }

  chaseMelee(
    player: Player,
    distance: number,
    angle: number,
    stats: FoeStats,
    sameLevel: boolean,
    canSeePlayer: boolean,
    type: Melee,
    dt: number,
  ) {
    // melee
    const pick = this.pickBlow(player, distance, sameLevel, canSeePlayer, type);
    const playerAttacking = ['attack', 'thrust', 'heavy'].includes(player.action);
    if (
      playerAttacking &&
      !pick &&
      sameLevel &&
      canSeePlayer &&
      distance < 2.7 &&
      this.cooldown > 0 &&
      player.actionTime > 0.2 &&
      !(player.hitSet && player.hitSet.size) &&
      random() < (type === 'watch' ? 0.16 : 0.07)
    ) {
      this.cooldown = 0;
      this.windupScale = 0.82;
    }
    if (
      playerAttacking &&
      player.actionTime < 0.06 &&
      sameLevel &&
      distance < 2.6 &&
      (type === 'soldier' || type === 'watch') &&
      random() < (type === 'watch' ? 0.22 : 0.075)
    ) {
      const backX = this.x - Math.cos(angle) * 1.7,
        backY = this.y - Math.sin(angle) * 1.7;
      if (
        groundAt(backX, backY, this.z) > this.z - 0.6 &&
        !game.geometry.isSolid(backX, backY, this.z + 0.5, this.z + 1.4)
      ) {
        this.set('hop');
        this.hopAngle = angle + (type === 'watch' ? Math.PI * 0.72 * this.side : Math.PI);
        game.sfx('hop', this.x, this.y, this.z);
        return;
      }
    }
    if (pick && this.token()) {
      const held =
        pick.index === 0 && !this.windupScale && random() < (type === 'soldier' ? 0.28 : type === 'watch' ? 0.35 : 0);
      if (held) this.windupScale = 1.65;
      this.begin(held ? { ...pick, damage: pick.damage + 6, recovery: pick.recovery + 0.25 } : pick);
      this.chain = held ? 1 : 0;
      return;
    } // held: the arm stays up, the glint tells the moment
    return this.circle(player, distance, angle, stats, sameLevel, canSeePlayer, type, dt);
  }

  chase(player: Player, distance: number, angle: number, heightGap: number, dt: number, stats: FoeStats) {
    const sameLevel = Math.abs(heightGap) < 1.1,
      canSeePlayer = distance < Math.max(13, this.definition.range || 0) && canSee(this, player, 1.1);
    const onScreen =
        !game.view ||
        (Math.abs(this.x - game.view[0]) < game.view[2] + (this.definition.big ? 13 : 1.6) &&
          Math.abs(this.y - this.z - game.view[1]) < game.view[3] + 1.6),
      calm = game.tokens < 2 || distance > 8;
    const type = this.type;
    this.sideTime -= dt;
    if (this.sideTime <= 0) {
      this.sideTime = 0.8 + random(1.2);
      if (random() < 0.5) this.side *= -1;
    }
    if (type === 'archer') {
      return this.chaseArcher(distance, angle, stats, canSeePlayer, onScreen, calm, dt);
    }
    if (type === 'thrower') {
      return this.chaseThrower(player, distance, angle, heightGap, stats, canSeePlayer, onScreen, calm, dt);
    }
    if (type === 'angler') {
      return this.chaseAngler(distance, angle, stats, sameLevel, canSeePlayer, dt);
    }
    if (type === 'golem') {
      return this.chaseGolem(distance, angle, stats, sameLevel, dt);
    }
    if (type === 'sexton') {
      return chaseSexton(this, distance, sameLevel, canSeePlayer, dt);
    }
    return this.chaseMelee(player, distance, angle, stats, sameLevel, canSeePlayer, type as Melee, dt);
  }
  // 構えの途中まで狙いを主人公に合わせ、そこから先は変えない
  aim(player: Player, distance: number, blow: Attack, progress: number) {
    if (blow.shoot) {
      this.aimZ = this.aimZ ?? 0;
      if (progress < 0.72) this.aimZ = clamp((player.z + 0.7 - this.z - 0.85) / Math.max(0.6, distance), -1.6, 1.6);
    }
    if (blow.leap) {
      this.leapOffset = this.leapOffset || [0, 0];
      if (progress < 0.7) {
        const length = Math.min(3.9, distance + 0.6);
        this.leapOffset = [Math.cos(this.dir) * length, Math.sin(this.dir) * length];
      }
    }
  }

  // 構えから攻撃へ移る瞬間
  release(player: Player, distance: number, blow: Attack) {
    this.set('hit');
    if (blow.shove) this.kick = 0.32;
    if (blow.shoot) this.fire(blow, player, distance);
    else if (blow.lob) this.lob(blow, player);
    else if (blow.hurl) hurlLantern(this, blow);
    else {
      game.sfx(this.kind.swing, this.x, this.y, this.z);
      if (blow.leap) {
        this.air = 1;
        this.fallStartZ = this.z;
        this.velocityZ = 4.4;
      } else if (!blow.slam)
        addEffect({
          kind: 'eslash',
          source: this,
          weapon: blow.weapon!,
          dir: this.dir,
          radius: blow.reach!,
          half: isStab(blow) ? 0 : blow.half! + SWING_MARGIN,
          life: blow.weapon === 'stoneArm' ? 0.7 : 0.32,
          side: blow.index === 1 ? -1 : 1,
          from: [this.x, this.y],
        });
    }
  }

  windUp(player: Player, distance: number, angle: number, blow: Attack, dt: number) {
    const progress = this.stateTime / this.windupTime;
    this.walk(-Math.cos(angle), -Math.sin(angle), progress < 0.5 ? (blow.stepBack ?? 0) : 0, dt);
    if (progress < 0.7) this.turn(angle, blow.shoot ? 5 : this.kind.turn, dt);
    if ((blow.shoot || blow.lob ? progress > 0.74 : this.windupTime - this.stateTime < 0.24) && !this.glintDone) {
      this.glintDone = 1;
      game.sfx(blow.shoot ? 'lock' : 'glint', this.x, this.y, this.z);
      addEffect({ kind: 'glint', source: this, life: 0.16 });
    }
    this.aim(player, distance, blow, progress);
    if (progress >= 1) {
      this.release(player, distance, blow);
    }
    return;
  }

  // 縁へ突き飛ばす攻撃が当たった時の効果
  showShove(player: Player, angle: number) {
    const cos = Math.cos(angle),
      sin = Math.sin(angle),
      hitX = this.x + cos * 0.85,
      hitY = this.y + sin * 0.85;
    freezeTime(0.1);
    shakeScreen(5.5, 0.3);
    pushCamera(angle, 8);
    game.sfx('stomp', hitX, hitY, this.z);
    addEffect({ kind: 'star', x: hitX, y: hitY, z: this.z + 0.85, color: 0xffffff, radius: 17, life: 0.2 });
    addRing(player.x, player.y, player.z + 0.05, 2.3, 0xe3d3d8, 0.3, 4);
    burstParticles(player.x - cos * 0.3, player.y - sin * 0.3, player.z + 0.1, 16, [0x9a92b0, 0xd9cdd2, 0x6b6686], {
      speed: 6.5,
      upSpeed: 2.2,
      life: 0.5,
      size: 2,
      dir: angle,
      spread: 1.3,
    });
  }

  hitting(player: Player, distance: number, angle: number, heightGap: number, blow: Attack) {
    const progress = this.stateTime / blow.active;
    if (blow.leap) {
      this.velocityX = this.leapOffset![0] / blow.active;
      this.velocityY = this.leapOffset![1] / blow.active;
    } else {
      const speed = (blow.lunge || 0) / blow.active;
      this.velocityX = Math.cos(this.dir) * speed;
      this.velocityY = Math.sin(this.dir) * speed;
    }
    if (!this.hitDone && !blow.shoot && !blow.lob && !blow.hurl) {
      let isHit = false;
      if (blow.slam) {
        if (progress > 0.5) {
          this.hitDone = 1;
          const centerX = this.x + Math.cos(this.dir) * blow.offset!,
            centerY = this.y + Math.sin(this.dir) * blow.offset!;
          shakeScreen(6, 0.35);
          game.sfx('slam', centerX, centerY, this.z);
          addEffect({
            kind: 'impact',
            x: centerX,
            y: centerY,
            z: this.z,
            radius: blow.slam,
            weapon: blow.impact ?? 'stoneFist',
            life: 1,
          });
          burstParticles(centerX, centerY, this.z + 0.1, 24, [0x8c87a4, 0x6b6686, 0xd9cdd2], {
            speed: 7,
            upSpeed: 4,
            life: 0.6,
            size: 2,
          });
          breakPropsAround(centerX, centerY, this.z, blow.slam);
          const centerDistance = Math.hypot(player.x - centerX, player.y - centerY);
          if (centerDistance < blow.slam + player.radius && Math.abs(heightGap) < 1.2)
            player.hurt(blow.damage, Math.atan2(player.y - this.y, player.x - this.x), {
              push: blow.push,
              attacker: this,
              edge: 1,
            });
        }
      } else if (blow.leap) isHit = distance < this.radius + player.radius + 0.28 && Math.abs(heightGap) < 1.1;
      else if (isStab(blow)) {
        const cos = Math.cos(this.dir),
          sin = Math.sin(this.dir),
          forward = (player.x - this.x) * cos + (player.y - this.y) * sin,
          sideways = Math.abs(-(player.x - this.x) * sin + (player.y - this.y) * cos);
        isHit =
          forward > -0.3 &&
          forward < blow.reach! + player.radius &&
          sideways < 0.45 + player.radius &&
          Math.abs(heightGap) < 1.25 &&
          game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.8, player.x, player.y, player.z + 0.7);
      } else
        isHit =
          distance < blow.reach! + player.radius &&
          distance > (blow.inner ?? 0) &&
          Math.abs(heightGap) < 1.25 &&
          (Math.abs(angleDifference(this.dir, angle)) < blow.half! + SWING_MARGIN || distance < 0.6) &&
          game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.8, player.x, player.y, player.z + 0.7);
      if (isHit && player.hurt(blow.damage, angle, { push: blow.push, edge: blow.edge, attacker: this })) {
        this.hitDone = 1;
        if (blow.edge) {
          this.showShove(player, angle);
        }
      }
    }
    if (this.stateTime >= blow.active) {
      this.set('rec');
      this.velocityX *= 0.2;
      this.velocityY *= 0.2;
    }
    return;
  }

  recover(distance: number, blow: Attack, dt: number) {
    // recovery
    this.walk(0, 0, 0, dt);
    const chance = this.kind.second * (this.hitDone ? FOLLOW : 1);
    if (blow.index === 0 && this.stateTime > 0.1 && !this.chain && random() < chance * dt * 14 && distance < 3.2) {
      this.chain = 1;
      this.begin(FOE_ATTACKS[this.type as Fighter][1]);
      return;
    }
    if (this.type === 'sexton' && followUp(this, distance)) return;
    if (this.stateTime >= blow.recovery) {
      this.free();
      this.set('chase');
      this.cooldown = this.kind.rest(this);
    }
  }

  attack(player: Player, distance: number, angle: number, heightGap: number, dt: number) {
    const blow = this.blow;
    if (this.state === 'wind') {
      return this.windUp(player, distance, angle, blow, dt);
    }
    if (this.state === 'hit') {
      return this.hitting(player, distance, angle, heightGap, blow);
    }
    return this.recover(distance, blow, dt);
  }
  fire(blow: Attack, player: Player, distance: number) {
    const cos = Math.cos(this.dir),
      sin = Math.sin(this.dir),
      shotSpeed = blow.shotSpeed!,
      length = Math.hypot(1, this.aimZ || 0);
    game.shots.push({
      kind: 'arrow',
      x: this.x + cos * 0.7,
      y: this.y + sin * 0.7,
      z: this.z + 0.85,
      velocityX: (cos * shotSpeed) / length,
      velocityY: (sin * shotSpeed) / length,
      velocityZ: ((this.aimZ || 0) * shotSpeed) / length,
      radius: 0.12,
      life: 1.9,
      damage: blow.damage,
      attacker: this,
      age: 0,
      push: this.definition.big ? 7 : 5,
    });
    game.sfx('arrow', this.x, this.y, this.z);
  }
  lob(blow: Attack, player: Player) {
    const flightTime = 0.8;
    let targetX = player.x + player.velocityX * 0.32,
      targetY = player.y + player.velocityY * 0.32;
    const targetDistance = Math.hypot(targetX - this.x, targetY - this.y),
      maxDistance = 9.5;
    if (targetDistance > maxDistance) {
      targetX = this.x + ((targetX - this.x) / targetDistance) * maxDistance;
      targetY = this.y + ((targetY - this.y) / targetDistance) * maxDistance;
    }
    const ground = groundAt(targetX, targetY, player.z + 0.6, 0.3);
    const targetZ = ground > PLACES.bottom ? ground : player.z;
    const startZ = this.z + 1.5;
    game.shots.push({
      kind: 'pot',
      x: this.x,
      y: this.y,
      z: startZ,
      velocityX: (targetX - this.x) / flightTime,
      velocityY: (targetY - this.y) / flightTime,
      velocityZ: (targetZ - startZ + 15 * flightTime * flightTime) / flightTime,
      radius: 0.22,
      life: 3,
      damage: blow.damage,
      attacker: this,
      age: 0,
      targetX,
      targetY,
      targetZ,
      flightTime,
    });
    game.sfx('throw', this.x, this.y, this.z);
  }
  // 主人公か巣のまわりを飛ぶ
  mothFly(player: Player, deltaX: number, deltaY: number, distance: number, time: number, damp: number, dt: number) {
    let targetX, targetY, targetZ;
    const seesPlayer =
      !player.dead && distance < 7 && Math.abs(player.z - this.z) < 5 && (this.alert || canSee(this, player, 0));
    if (seesPlayer) {
      if (!this.alert) {
        this.alert = 1;
        this.cooldown = 0.8 + random(1.2);
        game.sfx('moth', this.x, this.y, this.z);
      }
      const radius = 2.1 + Math.sin(time * 0.7) * 0.7;
      targetX = player.x + Math.cos(time) * radius;
      targetY = player.y + Math.sin(time) * radius;
      targetZ = player.z + 1.3 + Math.sin(time * 1.9) * 0.5;
      if (this.cooldown <= 0 && distance < 3.2) {
        this.begin(FOE_ATTACKS.moth[0]);
        return true;
      }
    } else {
      if (distance > 11) this.alert = 0;
      // 火の入った灯籠があれば、そのまわりに集まる
      const lantern = burningLanternNear(this, 8),
        [centerX, centerY, centerZ] = lantern ? [lantern.x, lantern.y, lantern.z + 1.6] : this.home;
      targetX = centerX + Math.cos(time * 0.6) * 1.1;
      targetY = centerY + Math.sin(time * 0.8) * 1.1;
      targetZ = centerZ + Math.sin(time) * 0.5;
    }
    const acceleration = 9 * dt;
    this.velocityX = (this.velocityX + clamp(targetX - this.x, -2, 2) * acceleration) * damp;
    this.velocityY = (this.velocityY + clamp(targetY - this.y, -2, 2) * acceleration) * damp;
    this.velocityZ = (this.velocityZ + clamp(targetZ - this.z, -2, 2) * acceleration * 1.3) * damp;
    this.dir = Math.atan2(deltaY, deltaX);
    return false;
  }

  moth(dt: number) {
    const player = game.player,
      deltaX = player.x - this.x,
      deltaY = player.y - this.y,
      distance = Math.hypot(deltaX, deltaY) || 0.01,
      heightGap = player.z + 0.9 - this.z;
    const time = game.time * 1.7 + this.seed * 40;
    const damp = Math.exp(-3.4 * dt);
    this.lit = this.alert ? 1 : 0;
    const bounceOffWalls = () => {
      const ground = game.geometry.ground(this.x, this.y, this.z + 0.2, 0.3);
      if (this.z < ground + 0.5) {
        this.z = ground + 0.5;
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
      this.dir = Math.atan2(deltaY, deltaX);
      if (this.stateTime > FOE_ATTACKS.moth[0].windup) {
        const length = Math.hypot(deltaX, deltaY, heightGap) || 1;
        this.velocityX = (deltaX / length) * 8.6;
        this.velocityY = (deltaY / length) * 8.6;
        this.velocityZ = (heightGap / length) * 8.6;
        this.set('hit');
        this.hitDone = 0;
        game.sfx('moth', this.x, this.y, this.z);
      }
    } else if (this.state === 'hit') {
      if (
        !this.hitDone &&
        distance < 0.62 &&
        Math.abs(heightGap) < 0.9 &&
        player.hurt(11, Math.atan2(deltaY, deltaX), { push: 3.4, attacker: this })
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
      if (this.mothFly(player, deltaX, deltaY, distance, time, damp, dt)) return;
    }
    this.x += this.velocityX * dt;
    this.y += this.velocityY * dt;
    this.z += this.velocityZ * dt;
    bounceOffWalls();
  }
}
/** 鳥（ボス）か。ほかの敵にない体の値を持つ */
export const isBoss = (foe: Foe): foe is Boss => foe.type === 'boss';
