// 主人公。入力を受け取って、動きと攻撃を進める
import { angleDifference, approach, TAU, lerpAngle, clamp, clamp01, lerp } from '../../math/numbers';
import { PLACES } from '../../stage/places';
import { pullToLadder, findLadderTop, findLadderFoot } from '../objects/ladders';
import {
  surfaceUnder,
  isInMud,
  groundAt,
  mushroomAt,
  GRAVITY,
  mushroomAhead,
  deepWaterAt,
  fallDamage,
  isOnSoftGround,
  isOnStakes,
  isHiddenByMist,
  gearAt,
  moveBody,
  wadingDepth,
} from '../physics';
import { arriveHome, wearMask } from './belongings';
import { strikeObjects, shootableObjects } from '../objects/breaking';
import { recordDeath } from './death';
import { PLAYER_CONFIG } from './player_config';
import { game, random } from '../game_state';
import { partOf } from '../foes/foe';
import { burstParticles, addEffect, freezeTime, addRing, shakeScreen, pushCamera } from '../effects';
import { launchFlame, deflectShot } from '../projectiles';
import type { Foe } from '../foes/foe';
import type {
  Body,
  PlayerAction,
  EdgeLook,
  Button,
  ScarfKnot,
  Growth,
  HitSet,
  Blow,
  DeathCause,
  Input,
  Gait,
  BlowKind,
  MoveResult,
  SoftSpot,
  PlayerHit,
} from '../types';
import type { Flag, ItemKind, Ladder, Prop } from '../../stage/types';
import type { Vec2, Vec3 } from '../../math/vector';

export class Player implements Body {
  x = 0;
  y = 0;
  z = 0;
  velocityX = 0;
  velocityY = 0;
  velocityZ = 0;
  radius = 0.3;
  height = 1.35;
  dir = 0;
  air = 0;
  fallStartZ = 0;
  guard: Flag = 1;
  float = 0;
  action: PlayerAction = 'idle';
  actionTime = 0;
  stridePhase = 0;
  combo = 0;
  health = 100;
  stamina = 100;
  ammo = 4;
  drops = 3;
  invincible = 0;
  staminaDelay = 0;
  edgeTime = 0;
  edge: EdgeLook | null = null;
  charge = 0;
  bufferedButton: Button | null = null;
  bufferTime = 0;
  scarf: ScarfKnot[] = [];
  hem: Vec2 = [0, 0];
  blink = 0;
  stepDistance = 0;
  dead = 0;
  safe: Vec3 = [0, 0, 0];
  safeTime = 0;
  sparks = 0;
  mudTime = 0;
  lastHit = 0;
  comboTime = 0;
  flash = 0;
  upgrades: Record<Growth, number> = { health: 0, stamina: 0, attack: 0 };
  dropMax = 3;
  ammoMax = 4;
  /** 拾った大事な物 */
  has: Partial<Record<ItemKind, number>> = {};
  doll = 0;
  // ここから下は、その動きを始める時に入る
  declare hitSet: HitSet | null;
  declare fired: number;
  declare blow: Blow;
  declare swung: number;
  declare full: boolean;
  declare dashDir: number;
  declare back: boolean;
  declare perfectDone: number;
  declare ladder: Ladder | null;
  declare slide: number;
  declare hang: number;
  declare landed: number;
  declare landTime: number;
  declare fell: number;
  declare offEdge: Flag;
  declare dashEnd: number;
  declare healTime: number;
  declare deadTime: number;
  declare deathCause: DeathCause;
  // 一度もその動きをしていなければ、まだない
  declare look?: EdgeLook | null;
  declare calm?: boolean;
  declare mask?: number;
  declare drown?: number;
  declare knockedDown?: number;
  declare mushroom?: Prop;
  declare lowHealthTime?: number;
  declare wantsAttack?: number;
  declare gapped?: number;
  declare ghosts?: number;
  declare shotCooldown: number;
  declare dashCooldown: number;
  declare held: number;
  declare sharp: number;
  declare aimed: number;
  // 伸び縮み。squashDuration: 長さ、squashTime: 残り
  declare squashTime: number;
  declare squashDuration: number;
  declare squashX: number;
  declare squashY: number;
  declare pushX?: number;
  declare pushY?: number;
  constructor() {
    for (let i = 0; i < 11; i++) this.scarf.push({ x: 0, y: 0, z: 0, velocityX: 0, velocityY: 0, velocityZ: 0 });
  }
  get maxHealth() {
    return 100 + this.upgrades.health * 12;
  }
  get maxStamina() {
    return PLAYER_CONFIG.stamina.base + this.upgrades.stamina * PLAYER_CONFIG.stamina.perUpgrade;
  }
  get attackPower() {
    return 1 + this.upgrades.attack * 0.08;
  }
  get busy() {
    return !['idle', 'run', 'charge'].includes(this.action);
  }
  set(action: PlayerAction) {
    this.action = action;
    this.actionTime = 0;
    this.hitSet = null;
    this.fired = 0;
  }
  spend(cost: number) {
    const limits = PLAYER_CONFIG.stamina;
    this.stamina = Math.max(limits.floor, this.stamina - cost);
    this.staminaDelay = this.calm ? limits.calmWait : this.stamina <= 0 ? limits.out : limits.wait;
  }
  place(x: number, y: number, z: number, dir?: number) {
    this.x = x;
    this.y = y;
    this.z = z;
    if (dir !== undefined) this.dir = dir;
    this.velocityX = this.velocityY = this.velocityZ = 0;
    this.air = 0;
    this.safe = [x, y, z];
    for (const knot of this.scarf) {
      knot.x = x;
      knot.y = y;
      knot.z = z + 0.8;
      knot.velocityX = knot.velocityY = knot.velocityZ = 0;
    }
  }
  // direction an attack should take: aim device > stick > facing, then bent towards a close target
  aimDir(input: Input, reach: number, cone: number) {
    let angle = input.aim !== null ? input.aim : input.tilt > 0.3 ? input.angle : this.dir;
    let best = null,
      bestScore = 1e9;
    for (const foe of game.foes) {
      if (foe.dead || foe.hidden) continue;
      const part = partOf(foe, this),
        deltaX = part.x - this.x,
        deltaY = part.y - this.y,
        distance = Math.hypot(deltaX, deltaY) - part.radius;
      if (distance > reach || Math.abs(part.z - this.z) > 1.8) continue;
      const turn = Math.abs(angleDifference(angle, Math.atan2(deltaY, deltaX)));
      const limit = input.aim !== null ? cone * 0.45 : cone;
      if (turn > limit && distance > 0.5 && !(input.touch && foe.alert && distance < 1.9)) continue;
      const score = distance + turn * (input.touch && foe.alert ? 0.7 : 1.6);
      if (score < bestScore) {
        bestScore = score;
        best = part;
      }
    }
    if (best) angle = Math.atan2(best.y - this.y, best.x - this.x);
    return angle;
  }
  buffer(button: Button) {
    this.bufferedButton = button;
    this.bufferTime = 0.25;
  }
  squash(scaleX: number, scaleY: number, duration: number) {
    this.squashX = scaleX;
    this.squashY = scaleY;
    this.squashTime = this.squashDuration = duration;
  }
  can() {
    return this.stamina > 0;
  }
  // 回避を始められるか
  freeDash(gait: Gait) {
    return this.bufferedButton === 'dash' && this.can() && !this.air && !gait.mud && this.dashCooldown <= 0;
  }
  startDash(input: Input, gait: Gait) {
    this.bufferedButton = null;
    this.set('dash');
    this.back =
      input.tilt <= 0.25 &&
      game.foes.some(
        (foe) =>
          foe.alert &&
          !foe.dead &&
          !foe.hidden &&
          Math.abs(foe.z - this.z) < 1.5 &&
          Math.hypot(foe.x - this.x, foe.y - this.y) < 3.4 &&
          Math.abs(angleDifference(this.dir, Math.atan2(foe.y - this.y, foe.x - this.x))) < 1.2,
      );
    this.dashDir = input.tilt > 0.25 ? input.angle : this.back ? this.dir + Math.PI : this.dir;
    if (!this.back) this.dir = this.dashDir;
    const speed = PLAYER_CONFIG.dashSpeed * (this.back ? 0.76 : 1);
    this.velocityX = Math.cos(this.dashDir) * speed;
    this.velocityY = Math.sin(this.dashDir) * speed;
    gait.steer = 0;
    this.float = this.back ? 0 : 1;
    this.guard = this.back ? 1 : 0;
    this.squash(0.82, 1.14, 0.06);
    this.invincible = Math.max(this.invincible, PLAYER_CONFIG.dashInvincible);
    this.spend(PLAYER_CONFIG.dashCost);
    this.charge = 0;
    this.wantsAttack = 0;
    game.sfx('dash', this.x, this.y, this.z);
    burstParticles(this.x, this.y, this.z + 0.1, 7, [0xb9b0c8, 0x8d86a6], {
      speed: 3,
      upSpeed: 1.4,
      life: 0.35,
      dir: this.dashDir + Math.PI,
      spread: 1.4,
    });
    this.ghosts = 0;
    this.perfectDone = 0;
    game.stats.dash = (game.stats.dash || 0) + 1;
  }
  // 持久力の増減
  breathe(dt: number) {
    if (this.action === 'charge') {
      this.stamina -= PLAYER_CONFIG.stamina.hold * dt;
      if (this.stamina <= 0) {
        this.stamina = 0;
        this.staminaDelay = PLAYER_CONFIG.stamina.out;
        this.set('idle');
        this.charge = 0;
        game.sfx('empty', this.x, this.y, this.z);
      }
    } else if (this.staminaDelay > 0) this.staminaDelay -= dt;
    else
      this.stamina = Math.min(
        this.maxStamina,
        this.stamina + (this.calm ? PLAYER_CONFIG.stamina.calm : PLAYER_CONFIG.stamina.rate) * dt,
      );
  }

  // 押されたボタンを少しの間おぼえておき、動けるようになったら使う
  readButtons(input: Input, dt: number) {
    if ((input.attack || input.dash) && this.stamina <= 0) {
      game.show('breath');
      game.sfx('empty', this.x, this.y, this.z);
      if (!game.seen.breath && !game.lock) {
        game.seen.breath = 1;
        game.say('持久力が切れると 剣も回避も 出せない\n離れて 息を整える', 3.6);
      }
    }
    if (input.attack) this.buffer('attack');
    if (input.dash) this.buffer('dash');
    if (input.shoot) this.buffer('shoot');
    if (input.heal) this.buffer('heal');
    if (
      this.bufferTime > 0 &&
      !(this.action === 'hurt' && this.bufferedButton === 'dash') &&
      !(this.action === 'light' && this.bufferedButton === 'heal')
    ) {
      this.bufferTime -= dt;
      if (this.bufferTime <= 0) this.bufferedButton = null;
    }
  }

  inDash(input: Input, gait: Gait) {
    const progress = this.actionTime / PLAYER_CONFIG.dashTime;
    if (this.bufferedButton === 'attack' && this.can()) {
      this.wantsAttack = 1;
      this.bufferedButton = null;
    }
    if (this.z - groundAt(this.x, this.y, this.z, 0.3) > 0.8) this.gapped = 1;
    if (progress >= 1) {
      if (this.gapped && this.z - groundAt(this.x, this.y, this.z, 0.3) < 0.3) game.stats.leap = 1;
      this.gapped = 0;
      this.float = 0;
      this.velocityX *= 0.25;
      this.velocityY *= 0.25;
      if (this.wantsAttack) this.attack('thrust', input);
      else this.set(input.tilt > 0.2 ? 'run' : 'idle');
      this.dashEnd = 1;
      this.dashCooldown = 0.066;
      this.squash(1.14, 0.88, 0.07);
      const ground = groundAt(this.x, this.y, this.z);
      if (ground < this.z - 0.6) this.catchLedge();
    } else {
      const speed = PLAYER_CONFIG.dashSpeed * (this.back ? 0.76 : 1) * (1 - 0.55 * progress * progress);
      this.velocityX = Math.cos(this.dashDir) * speed;
      this.velocityY = Math.sin(this.dashDir) * speed;
      this.float = this.back ? 0 : 1;
      this.guard = this.back ? 1 : 0;
      gait.steer = 0;
      if ((this.ghosts || 0) * 0.035 < this.actionTime) {
        this.ghosts = (this.ghosts || 0) + 1;
        addEffect({ kind: 'ghost', x: this.x, y: this.y, z: this.z, dir: this.dir, life: 0.26 });
      }
    }
  }

  // 刃が出る瞬間
  swing(kind: BlowKind, blow: Blow) {
    if (!this.swung) {
      this.swung = 1;
      addEffect({
        kind: 'slash',
        source: this,
        dir: this.dir,
        action: kind,
        combo: this.combo,
        radius: blow.reach,
        life: kind === 'heavy' ? 0.26 : 0.17,
        side: kind === 'attack' && this.combo === 1 ? -1 : 1,
        amber: kind === 'heavy' ? this.full : this.sharp > 0,
      });
      if (kind === 'heavy' && this.full && this.has.flint) launchFlame(this);
      game.sfx(
        kind === 'heavy' ? 'swingH' : kind === 'thrust' ? 'thrust' : this.combo === 2 ? 'swing3' : 'swing',
        this.x,
        this.y,
        this.z,
      );
    }
  }

  // 斬り、突き、溜め攻撃
  inBlow(input: Input, kind: BlowKind, gait: Gait, dt: number) {
    const blow = this.blow,
      total = blow.windup + blow.active + blow.recovery;
    gait.steer = 0.12;
    gait.speed *= 0.5;
    const active = this.actionTime >= blow.windup && this.actionTime < blow.windup + blow.active;
    if (this.actionTime < blow.windup + blow.active) {
      const speed =
        (blow.lunge / (blow.windup + blow.active)) *
        (game.foes.some(
          (foe) =>
            !foe.dead &&
            !foe.hidden &&
            !foe.fly &&
            Math.hypot(foe.x - this.x, foe.y - this.y) < foe.radius + 0.7 &&
            Math.abs(foe.z - this.z) < 1.5 &&
            Math.abs(angleDifference(this.dir, Math.atan2(foe.y - this.y, foe.x - this.x))) < 1,
        )
          ? 0.1
          : 1);
      this.velocityX = Math.cos(this.dir) * speed;
      this.velocityY = Math.sin(this.dir) * speed;
      gait.steer = 0;
    } else {
      this.velocityX = approach(this.velocityX, 0, 40 * dt);
      this.velocityY = approach(this.velocityY, 0, 40 * dt);
    }
    if (active || (this.actionTime >= blow.windup && !this.swung)) {
      this.swing(kind, blow);
      this.strike(blow, kind, this.hitSet!);
    }
    if (this.actionTime >= blow.windup + blow.active && this.freeDash(gait)) this.startDash(input, gait);
    else if (
      this.actionTime > blow.windup + blow.active &&
      input.attackHeld &&
      kind !== 'heavy' &&
      this.held > PLAYER_CONFIG.chargeAt &&
      this.can()
    ) {
      if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
      this.set('charge');
      this.charge = 0;
    } else if (
      this.actionTime > blow.windup + blow.active + (kind === 'attack' && this.combo === 2 ? 0.2 : 0.02) &&
      this.bufferedButton === 'attack' &&
      this.can() &&
      kind !== 'heavy'
    )
      this.attack('attack', input);
    else if (this.actionTime >= total) {
      if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
      this.set(input.tilt > 0.2 ? 'run' : 'idle');
      this.comboTime = 0.28;
    }
  }

  inCharge(input: Input, gait: Gait) {
    gait.speed *= 0.42;
    this.charge = Math.min(1, this.actionTime / PLAYER_CONFIG.chargeFull);
    if (this.charge >= 1 && !this.fired) {
      this.fired = 1;
      game.sfx('chargeOk', this.x, this.y, this.z);
      this.flash = 0.1;
      freezeTime(0.034);
      game.vib(12);
      addRing(this.x, this.y, this.z + 0.1, 1.7, 0xffc35e, 0.26, 3);
    }
    if ((game.frame & 3) === 0) {
      const angle = random(TAU);
      game.addParticle(
        this.x + Math.cos(angle) * 1.1,
        this.y + Math.sin(angle) * 1.1,
        this.z + 0.2,
        -Math.cos(angle) * 4,
        -Math.sin(angle) * 4,
        1.5,
        0.24,
        1,
        this.charge >= 1 ? 0xffc35e : 0x6ff0ec,
        { gravity: 0, glow: 1, floor: 0 },
      );
    }
    if (this.freeDash(gait)) this.startDash(input, gait);
    else if (this.bufferedButton === 'shoot' && this.ammo >= 1 && this.shotCooldown <= 0) {
      this.bufferedButton = null;
      this.set('shoot');
      this.shotCooldown = PLAYER_CONFIG.shotCooldown;
    } else if (this.bufferedButton === 'heal' && this.drops > 0 && this.health < this.maxHealth) {
      this.bufferedButton = null;
      this.set('heal');
      game.sfx('drink', this.x, this.y, this.z);
    } else if (!input.attackHeld) {
      this.full = this.charge >= 1;
      this.attack('heavy', input);
    }
  }

  inShoot(input: Input, gait: Gait) {
    gait.speed *= 0.55;
    if (this.actionTime < 0.13) gait.steer = 0.12;
    if (!this.fired && this.actionTime > 0.05) {
      this.fired = 1;
      this.fire(input);
    }
    if (this.actionTime > 0.1 && this.freeDash(gait)) this.startDash(input, gait);
    else if (this.actionTime > 0.2) this.set('idle');
  }

  inHeal(input: Input, gait: Gait) {
    gait.speed *= 0.38;
    if (!this.fired && this.actionTime > PLAYER_CONFIG.healAt) {
      this.fired = 1;
      this.drops--;
      this.health = Math.min(this.maxHealth, this.health + PLAYER_CONFIG.healAmount);
      game.sfx('heal', this.x, this.y, this.z);
      burstParticles(this.x, this.y, this.z + 0.6, 16, [0xffc35e, 0xfff2bf, 0xec8a32], {
        speed: 1.6,
        upSpeed: 4,
        life: 0.8,
        gravity: -0.12,
        glow: 1,
        floor: 0,
      });
      game.stats.heals = (game.stats.heals || 0) + 1;
      this.flash = 0.055;
      this.healTime = 0.34;
      addRing(this.x, this.y, this.z + 0.08, 2, 0xffc35e, 0.26, 4);
      game.vib(18);
    }
    if (this.actionTime > PLAYER_CONFIG.healAt + 0.08 && this.freeDash(gait)) this.startDash(input, gait);
    else if (this.actionTime > PLAYER_CONFIG.healTime) this.set('idle');
  }

  inHurt(input: Input, gait: Gait, dt: number) {
    const limits = this.knockedDown ? PLAYER_CONFIG.down : PLAYER_CONFIG.flinch;
    gait.steer = 0;
    this.velocityX = approach(this.velocityX, 0, 26 * dt);
    this.velocityY = approach(this.velocityY, 0, 26 * dt);
    this.guard = !this.offEdge;
    if (this.actionTime > limits.dash && this.freeDash(gait)) this.startDash(input, gait);
    else if (this.actionTime > limits.time) {
      this.knockedDown = 0;
      this.set('idle');
    }
  }

  inPlunge(input: Input, gait: Gait, dt: number) {
    gait.steer = 0;
    if (this.hang > 0) {
      this.hang -= dt;
      this.velocityZ = Math.max(0.2, this.velocityZ);
      if (this.hang <= 0) this.velocityZ = -24;
    }
    this.velocityX *= 0.9;
    this.velocityY *= 0.9;
    this.guard = 0;
    if (!this.air && this.actionTime > 0.02 && !this.landed) {
      this.landed = 1;
    }
    if (this.landed && this.actionTime > this.landTime + 0.26) this.set('idle');
    if (this.landed && this.freeDash(gait)) this.startDash(input, gait);
  }

  inFall(gait: Gait) {
    gait.steer = this.aimed > 0 ? 0.04 : 0.22;
    if (this.bufferedButton === 'attack' && this.air) {
      const ground = groundAt(this.x, this.y, this.z, 0.1);
      if (this.z - ground > 1.1) {
        this.bufferedButton = null;
        this.set('plunge');
        this.velocityZ = 1.5;
        this.hang = 0.084;
        this.landed = 0;
        this.squash(0.86, 1.16, 0.1);
        game.sfx('plunge', this.x, this.y, this.z);
      }
    }
  }

  // 立っている時と走っている時
  inWalk(input: Input, gait: Gait) {
    // idle / run
    if (this.bufferedButton === 'dash' && gait.mud && this.can()) {
      this.bufferedButton = null;
      game.sfx('mud', this.x, this.y, this.z);
      this.squash(1.18, 0.82, 0.16);
      burstParticles(this.x, this.y + 0.1, this.z + 0.05, 9, [0x6a4a52, 0x4a3348, 0x8d6a62], {
        speed: 2.2,
        upSpeed: 2.6,
        life: 0.45,
        size: 2,
      });
      if (!game.seen.mud) {
        game.seen.mud = 1;
        game.say('ぬかるみでは 回避できない', 2.4);
      }
    }
    if (this.freeDash(gait)) this.startDash(input, gait);
    else if (this.bufferedButton === 'attack' && this.can()) this.attack('attack', input);
    else if (this.bufferedButton === 'shoot' && this.shotCooldown <= 0) {
      this.bufferedButton = null;
      if (this.ammo >= 1) {
        this.set('shoot');
        this.shotCooldown = PLAYER_CONFIG.shotCooldown;
      } else {
        game.sfx('empty', this.x, this.y, this.z);
        if (!game.seen.ammo) {
          game.seen.ammo = 1;
          game.say('光弾は 剣を当てるたびに\n少しずつ 戻る', 3.2);
        }
      }
    } else if (this.bufferedButton === 'heal') {
      this.bufferedButton = null;
      if (this.drops > 0 && this.health < this.maxHealth) {
        this.set('heal');
        game.sfx('drink', this.x, this.y, this.z);
      } else game.sfx('empty', this.x, this.y, this.z);
    }
    if (this.action === 'idle' && input.tilt > 0.15) this.set('run');
    if (this.action === 'run' && input.tilt <= 0.15) this.set('idle');
  }

  // スティックの向きへ速度を変え、はしごの前へ寄せる
  steer(input: Input, gait: Gait, dt: number) {
    // --- steering
    if (gait.steer > 0) {
      const wantedX = Math.cos(input.angle || 0) * input.tilt * gait.speed,
        wantedY = Math.sin(input.angle || 0) * input.tilt * gait.speed;
      const rate = (input.tilt > 0.1 ? PLAYER_CONFIG.acceleration : PLAYER_CONFIG.deceleration) * gait.steer * dt;
      const deltaX = wantedX - this.velocityX,
        deltaY = wantedY - this.velocityY,
        difference = Math.hypot(deltaX, deltaY);
      if (difference <= rate) {
        this.velocityX = wantedX;
        this.velocityY = wantedY;
      } else {
        this.velocityX += (deltaX / difference) * rate;
        this.velocityY += (deltaY / difference) * rate;
      }
      if (input.tilt > 0.15 && gait.steer === 1) this.dir = lerpAngle(this.dir, input.angle, 1 - Math.exp(-26 * dt));
    }
    const pull =
      gait.steer === 1 && input.tilt > 0.4 && !this.air && this.action === 'run' ? pullToLadder(this, input) : null;
    if (pull) {
      const [deltaX, deltaY] = pull;
      this.velocityX = clamp(deltaX * 9, -4.4, 4.4);
      if (Math.abs(deltaX) > 0.6 && deltaY < 0.7) this.velocityY = Math.max(0, 0.1 - deltaY) * 6;
      else if (Math.abs(deltaX) > 0.3) this.velocityY *= 0.8; // beside its foot you slide in front of it first
    }
  }

  // きのこの上に落ちると跳ねる
  bounce(input: Input) {
    if (this.air && this.velocityZ < -1) {
      const mushroom = mushroomAt(this.x, this.y, this.z);
      if (mushroom && this.z > mushroom.z + 1.1 && this.z < mushroom.z + 2.3) {
        const speed = Math.min(10.2, -this.velocityZ * 0.8),
          deltaX = this.x - mushroom.x,
          deltaY = this.y - mushroom.y,
          distance = Math.hypot(deltaX, deltaY) || 1;
        mushroom.shakenAt = game.time;
        mushroom.shakeStrength = 1;
        this.aimed = 0;
        this.z = mushroom.z + 2;
        if (speed > 5) {
          this.velocityZ = speed;
          this.set('fall');
          this.squash(1.3, 0.7, 0.12);
          shakeScreen(2, 0.15);
          game.vib(20);
        } else {
          this.velocityZ = 3;
          this.velocityX += (input.tilt > 0.2 ? Math.cos(input.angle) : deltaX / distance) * 3;
          this.velocityY += (input.tilt > 0.2 ? Math.sin(input.angle) : deltaY / distance) * 3;
        }
        this.fallStartZ = this.z + (this.velocityZ * this.velocityZ) / (2 * GRAVITY);
        game.sfx('mush', this.x, this.y, this.z);
        burstParticles(this.x, this.y, this.z, 16, [0x9fb0fa, 0xd8e0ff, 0x7486e0], {
          speed: 3.4,
          upSpeed: 3,
          life: 0.9,
          gravity: 0.1,
          glow: 1,
          sway: 2,
        });
      }
    }
  }

  nudgeMushroom(move: MoveResult) {
    if (move.solid && this.action === 'run' && game.level.mushrooms)
      for (const mushroom of game.level.mushrooms)
        if (
          !(mushroom.shakenAt! > game.time - 0.7) &&
          Math.abs(mushroom.z - this.z) < 0.5 &&
          Math.hypot(mushroom.x - this.x, mushroom.y - this.y) < 0.95
        ) {
          mushroom.shakenAt = game.time;
          mushroom.shakeStrength = 0.4;
          game.sfx('hop', mushroom.x, mushroom.y, mushroom.z);
        } // it gives when you walk into it: a hint what it is good for
  }

  leanOnEdge(input: Input, move: MoveResult, dt: number) {
    // --- edges: lean on one for a moment to hop down
    this.edge = null;
    if (move.edge && !this.air && input.tilt > 0.5 && (this.action === 'run' || this.action === 'idle')) {
      const length = Math.hypot(...move.edge) || 1,
        normalX = move.edge[0] / length,
        normalY = move.edge[1] / length;
      const push = Math.cos(input.angle) * normalX + Math.sin(input.angle) * normalY;
      if (
        push > 0.55 &&
        !game.geometry.isSolid(this.x + normalX * 1.05, this.y + normalY * 1.05, this.z + 0.35, this.z + 1)
      ) {
        const mushroom = mushroomAhead(this, normalX, normalY),
          landX = mushroom ? mushroom.x : this.x + normalX * 1.05,
          landY = mushroom ? mushroom.y : this.y + normalY * 1.05,
          ground = mushroom ? mushroom.z + 1.95 : groundAt(landX, landY, this.z - 0.5, 0.1),
          wet = mushroom ? null : ground > -90 ? deepWaterAt(landX, landY, ground + 0.01) : 0,
          height = this.z - ground,
          loss = mushroom ? 0 : wet ? this.health : fallDamage(height, landX, landY, ground),
          dead = loss >= this.health,
          veil = isHiddenByMist(this, ground),
          need = dead || veil ? 0.85 : loss ? 0.42 : 0.24; // the worse the fall, the longer you must mean it
        this.edge = {
          normalX,
          normalY,
          x: landX,
          y: landY,
          z: wet ?? ground,
          drop: height,
          loss,
          dead,
          veil,
          wet: !!wet,
          mushroom: !!mushroom,
          progress: clamp01(this.edgeTime / need),
          leap: height > 0.7 && this.isGapToLeap(normalX, normalY),
        };
        if (loss && !veil && this.edgeTime < 0.1 && this.edgeTime + dt >= 0.1) {
          burstParticles(
            this.x + normalX * 0.45,
            this.y + normalY * 0.45,
            this.z + 0.05,
            dead ? 7 : 4,
            [0x8c87a4, 0x6b6686, 0xb6b0c6],
            {
              speed: 0.9,
              upSpeed: 0.5,
              life: 0.9,
            },
          );
          game.sfx('tick', this.x, this.y, this.z);
          if (dead) game.vib(10);
        }
        this.edgeTime += dt;
        const ladder = findLadderTop(this);
        if (ladder) {
          this.edgeTime = 0;
          this.edge = null;
          this.startClimb(ladder, 1);
        } else if (this.edgeTime > need) {
          this.edgeTime = 0;
          if (this.edge.leap) game.seen.gap = 1;
          this.velocityX = normalX * 3.7;
          this.velocityY = normalY * 3.7;
          if (mushroom) {
            const totalHeight = height + 0.17,
              flightTime = (3.2 + Math.sqrt(2 * GRAVITY * totalHeight)) / GRAVITY;
            this.velocityX = (mushroom.x - this.x) / flightTime;
            this.velocityY = (mushroom.y - this.y) / flightTime;
            this.aimed = flightTime + 0.15;
            this.mushroom = mushroom;
          }
          this.air = 1;
          this.fallStartZ = this.z;
          this.velocityZ = 3.2;
          this.set('fall');
          game.sfx('hop', this.x, this.y, this.z);
        }
      } else this.edgeTime = 0;
    } else if (!move.edge) this.edgeTime = 0;
  }

  /** この向きの隙間の先に、同じ高さの足場がまたあり、回避で飛び越せるか */
  isGapToLeap(normalX: number, normalY: number) {
    return (
      [2.45, 2.75].some(
        (gap) => Math.abs(groundAt(this.x + normalX * gap, this.y + normalY * gap, this.z, 0.5) - this.z) < 0.55,
      ) &&
      !game.objects.some(
        (object) => object.type === 'ladder' && Math.hypot(object.x + 0.5 - this.x, object.y - this.y) < 2.4,
      )
    );
  }

  lookOverEdge() {
    // standing at an edge and looking over it: where you would land shows before you lean
    if (this.edge || this.air || game.objectById.s4.moving || game.objectById.well.moving) this.look = null;
    else if (game.frame % 5 === 0) {
      this.look = null;
      const cos = Math.cos(this.dir),
        sin = Math.sin(this.dir);
      if (
        (this.action === 'idle' || this.action === 'run') &&
        Math.hypot(this.velocityX, this.velocityY) < 1.6 &&
        groundAt(this.x + cos * 0.66, this.y + sin * 0.66, this.z) < this.z - 0.7 &&
        !game.geometry.isSolid(this.x + cos * 0.66, this.y + sin * 0.66, this.z + 0.35, this.z + 1) &&
        !game.geometry.isSolid(this.x + cos * 1.05, this.y + sin * 1.05, this.z + 0.35, this.z + 1) &&
        !findLadderTop(this)
      ) {
        const mushroom = mushroomAhead(this, cos, sin),
          x = mushroom ? mushroom.x : this.x + cos * 1.05,
          y = mushroom ? mushroom.y : this.y + sin * 1.05,
          ground = mushroom ? mushroom.z + 1.95 : groundAt(x, y, this.z - 0.5, 0.1),
          wet = mushroom ? null : ground > -90 ? deepWaterAt(x, y, ground + 0.01) : 0,
          height = this.z - ground,
          loss = mushroom ? 0 : wet ? this.health : fallDamage(height, x, y, ground);
        if (height > 0.7)
          this.look = {
            normalX: cos,
            normalY: sin,
            x,
            y,
            z: wet ?? ground,
            drop: height,
            loss,
            dead: loss >= this.health,
            veil: isHiddenByMist(this, ground),
            wet: !!wet,
            mushroom: !!mushroom,
            progress: 0,
            leap: this.isGapToLeap(cos, sin),
          };
      }
    }
  }

  // 水に落ちる、谷底へ落ちる
  hazards() {
    // --- hazards
    const waterZ = deepWaterAt(this.x, this.y, this.z);
    if (waterZ !== null && !this.dead) {
      burstParticles(this.x, this.y, waterZ, 24, [0xb9dcc8, 0x76a8a8, 0xffffff], { speed: 4, upSpeed: 6, life: 0.7 });
      game.sfx('splash', this.x, this.y, waterZ);
      this.drown = 1;
      this.die('water');
    }
    if (this.z < PLACES.bottom && !this.dead) {
      this.die('fall');
    }
  }

  footsteps(gait: Gait, dt: number) {
    const speed = Math.hypot(this.velocityX, this.velocityY);
    if (this.action === 'run') {
      this.stridePhase += speed * dt * 3.1;
      this.stepDistance += speed * dt;
      if (this.stepDistance > 1.02) {
        this.stepDistance = 0;
        game.sfx('step', this.x, this.y, this.z, surfaceUnder(this));
        if (gait.wade > 0.02) {
          burstParticles(this.x, this.y, this.z + gait.wade, 5, [0xb9dcc8, 0xffffff], {
            speed: 1.6,
            upSpeed: 2.4,
            life: 0.35,
          });
        } else if (gait.mud)
          burstParticles(this.x, this.y + 0.1, this.z + 0.05, 4, [0x6a4a52, 0x4a3348, 0x8d6a62], {
            speed: 1.3,
            upSpeed: 2.1,
            life: 0.4,
            size: 2,
          });
        else if (random() < 0.6)
          burstParticles(this.x, this.y, this.z, 2, 0x9a92b0, { speed: 0.8, upSpeed: 0.8, life: 0.3, size: 1 });
      }
    }
  }

  // 落ちた時に戻す、足もとの確かな場所
  rememberFooting(dt: number) {
    if (!this.air && !this.float && this.action !== 'hurt') {
      this.safeTime += dt;
      const span = game.geometry.lastSpan;
      if (this.safeTime > 0.3 && !(span && span.dynamic) && !gearAt(this.x, this.y, this.z)) {
        this.safeTime = 0;
        const isSafe = [
          [0.6, 0],
          [-0.6, 0],
          [0, 0.6],
          [0, -0.6],
        ].every(([offsetX, offsetY]) => groundAt(this.x + offsetX, this.y + offsetY, this.z) > this.z - 0.7);
        if (isSafe) this.safe = [this.x, this.y, this.z];
      }
    }
  }

  // 帰りの火種を使っている間
  inHome(input: Input, dt: number) {
    this.velocityX = this.velocityY = 0;
    if (game.frame % 2 === 0) {
      const angle = this.actionTime * 9 + game.frame,
        radius = 1.5 * (1 - this.actionTime / PLAYER_CONFIG.ember.time) + 0.2;
      game.addParticle(
        this.x + Math.cos(angle) * radius,
        this.y + Math.sin(angle) * radius * 0.7,
        this.z + 0.1,
        -Math.cos(angle),
        -Math.sin(angle),
        2.6 + this.actionTime * 2,
        0.8,
        1,
        random() < 0.5 ? 0xffc35e : 0xfff2bf,
        { gravity: -0.04, glow: 1, floor: 0 },
      );
    }
    if (input.tilt > 0.6 && this.actionTime < PLAYER_CONFIG.ember.time * 0.6 && this.actionTime > 0.25) {
      this.set('idle');
      return;
    }
    if (this.actionTime > PLAYER_CONFIG.ember.time) arriveHome();
    this.cloth(dt);
  }

  // 面を着けている間は体力が減っていく。何かしようとすると外れる。使える入力を返す
  wearMask(input: Input, dt: number) {
    if (input.attack || input.dash || input.shoot || input.heal) {
      wearMask(0);
      this.bufferedButton = null;
      input = { ...input, attack: 0, attackHeld: 0, dash: 0, shoot: 0, heal: 0 };
    } else if (!game.lock) {
      this.health -= PLAYER_CONFIG.mask.drain * dt;
      if (this.health <= 0) {
        this.die('mask');
        return input;
      }
      if (game.frame % 9 === 0)
        game.addParticle(
          this.x + random(0.4) - 0.2,
          this.y,
          this.z + 1.9,
          random(0.6) - 0.3,
          0,
          1.6,
          0.9,
          1,
          random() < 0.5 ? 0xff2a6e : 0xffc35e,
          { gravity: -0.03, glow: 1, floor: 0, sway: 3 },
        );
    }
    return input;
  }
  countDown(dt: number) {
    this.actionTime += dt;
    this.invincible = Math.max(0, this.invincible - dt);
    this.flash = Math.max(0, this.flash - dt);
    this.comboTime = Math.max(0, this.comboTime - dt);
    this.shotCooldown = Math.max(0, (this.shotCooldown || 0) - dt);
    if (this.sharp > 0 && !(this.action === 'attack' || this.action === 'thrust' || this.action === 'heavy'))
      this.sharp -= dt;
    if (game.frame % 6 === 0)
      this.calm =
        !game.bossOn &&
        !game.foes.some(
          (foe) =>
            foe.alert &&
            !foe.dead &&
            !foe.hidden &&
            foe.state !== 'return' &&
            Math.hypot(foe.x - this.x, foe.y - this.y) < 14,
        ); // nobody is after you
  }
  step(input: Input, dt: number) {
    this.countDown(dt);
    this.breathe(dt);
    if (this.dead) {
      this.velocityX *= 0.86;
      this.velocityY *= 0.86;
      this.guard = 1;
      if (!this.drown) moveBody(this, dt);
      else this.z -= dt * 1.5;
      this.cloth(dt);
      return;
    }
    this.readButtons(input, dt);
    this.squashTime = Math.max(0, (this.squashTime || 0) - dt);
    this.dashCooldown = Math.max(0, (this.dashCooldown || 0) - dt);
    if (this.mask) {
      input = this.wearMask(input, dt);
      if (this.dead) return;
    }
    if (game.lock) {
      input = { tilt: 0, angle: 0, aim: null };
      this.bufferedButton = null;
    }
    this.held = input.attackHeld ? (this.held || 0) + dt : 0;
    const action = this.action;
    const mud = isInMud(this.x, this.y, this.z),
      wade = wadingDepth(this.x, this.y, this.z);
    // この tick の歩き方。speed: 速さの上限、steer: 向きを変えられる度合い（0 なら動作が速度を決める）
    const gait = {
      mud,
      wade,
      steer: 1,
      speed: (this.mask ? PLAYER_CONFIG.mask.speed : PLAYER_CONFIG.run) * (mud ? 0.5 : wade > 0.1 ? 0.82 : 1),
    };
    this.float = 0;
    this.guard = 1;
    switch (action) {
      // 動けない間
      case 'climb':
        this.climb(this.ladder!, input, dt);
        return;
      case 'rest':
        this.velocityX = this.velocityY = 0;
        this.cloth(dt);
        return;
      case 'home':
        this.inHome(input, dt);
        return;
      case 'light':
        this.velocityX = this.velocityY = 0;
        if (this.actionTime > 1) this.set('idle');
        this.cloth(dt);
        return;
      case 'kick':
        if (this.actionTime > 0.5) this.set('idle');
        this.velocityX = this.velocityY = 0;
        this.cloth(dt);
        return;
      // 動ける間。このあと歩き、落ち、周りの物に触れる
      case 'dash':
        this.inDash(input, gait);
        break;
      case 'attack':
      case 'thrust':
      case 'heavy':
        this.inBlow(input, action, gait, dt);
        break;
      case 'charge':
        this.inCharge(input, gait);
        break;
      case 'shoot':
        this.inShoot(input, gait);
        break;
      case 'heal':
        this.inHeal(input, gait);
        break;
      case 'hurt':
        this.inHurt(input, gait, dt);
        break;
      case 'plunge':
        this.inPlunge(input, gait, dt);
        break;
      case 'fall':
        this.inFall(gait);
        break;
      default:
        this.inWalk(input, gait);
    }
    this.steer(input, gait, dt);
    if (this.air) this.guard = 0;
    const wasAir = this.air,
      move = moveBody(this, dt);
    if (this.air && !wasAir && this.action !== 'plunge' && this.action !== 'hurt') {
      this.set('fall');
    }
    if (this.aimed > 0) this.aimed -= dt;
    this.bounce(input);
    this.nudgeMushroom(move);
    if (move.land) this.land(move.land);
    this.leanOnEdge(input, move, dt);
    this.lookOverEdge();
    // a ladder below a deck has no wall behind it: there you take hold when you reach its plane
    if (input.tilt > 0.4 && !this.air && !this.busy) {
      const ladder = findLadderFoot(this, input);
      if (ladder && (move.wall || this.y < ladder.y + 0.5)) this.startClimb(ladder, 0);
    }
    this.hazards();
    // --- bookkeeping
    this.footsteps(gait, dt);
    this.rememberFooting(dt);
    if (this.health < this.maxHealth * 0.28) this.lowHealthTime = (this.lowHealthTime || 0) + dt;
    this.cloth(dt);
  }
  attack(kind: BlowKind, input: Input) {
    if (this.hitSet && this.hitSet.size) this.sharp = 0;
    this.bufferedButton = null;
    if (kind === 'attack') {
      this.combo = this.action === 'attack' || this.comboTime > 0 ? (this.combo + 1) % 3 : 0;
      if (this.action === 'thrust') this.combo = 1;
      this.blow = PLAYER_CONFIG.light[this.combo];
    } else if (kind === 'thrust') {
      this.blow = PLAYER_CONFIG.thrust;
    } else {
      this.blow = PLAYER_CONFIG.heavy;
    }
    this.dir = this.aimDir(input, this.blow.reach + this.blow.lunge + 0.7, 1.15);
    this.set(kind);
    this.swung = 0;
    this.hitSet = new Set();
    this.spend(this.blow.cost);
    this.charge = 0;
    game.stats.swings = (game.stats.swings || 0) + 1;
  }
  // 剣が届くか。part: 当たる所（ボスは頭か足）
  reaches(foe: Foe, part: Foe | SoftSpot, blow: Blow, kind: string) {
    const deltaX = part.x - this.x,
      deltaY = part.y - this.y,
      distance = Math.hypot(deltaX, deltaY);
    if (
      distance - part.radius > blow.reach ||
      foe.z - this.z > 1.9 + (foe.fly || 0) ||
      this.z - foe.z > foe.height + 0.3
    )
      return false;
    if (kind === 'thrust') {
      const forward = deltaX * Math.cos(this.dir) + deltaY * Math.sin(this.dir),
        sideways = Math.abs(-deltaX * Math.sin(this.dir) + deltaY * Math.cos(this.dir));
      if (forward < -0.3 || sideways > 0.5 + part.radius) return false;
    } else if (
      distance > part.radius + 0.3 &&
      Math.abs(angleDifference(this.dir, Math.atan2(deltaY, deltaX))) > blow.half + Math.atan2(part.radius, distance)
    )
      return false;
    return game.geometry.hasLineOfSight(
      this.x,
      this.y,
      this.z + 0.7,
      part.x,
      part.y,
      Math.max(foe.z + 0.3, Math.min(this.z + 0.7, foe.z + foe.height)),
      0.25,
    );
  }
  strike(blow: Blow, kind: BlowKind, done: HitSet) {
    // called every active frame, each target once
    const damage =
        (kind === 'heavy' ? (this.full ? blow.fullDamage! : blow.damage) : blow.damage) *
        this.attackPower *
        (this.sharp > 0 ? PLAYER_CONFIG.deep : 1),
      big = kind === 'heavy' || this.sharp > 0 || (kind === 'attack' && this.combo === 2);
    for (const foe of game.foes) {
      if (foe.dead || foe.hidden || done.has(foe)) continue;
      const part = partOf(foe, this),
        soft = part !== foe;
      if (!this.reaches(foe, part, blow, kind)) continue;
      done.add(foe);
      const result = foe.hurt(
        soft ? damage * PLAYER_CONFIG.soft : damage,
        Math.atan2(part.y - this.y, part.x - this.x),
        {
          push: blow.push,
          heavy: kind === 'heavy',
          big: big || soft,
          source: this,
          kind,
          spot: soft ? part : null,
        },
      );
      if (result) {
        this.ammo = Math.min(this.ammoMax, this.ammo + (result === 'block' ? 0.1 : 0.34));
        freezeTime(result === 'kill' ? 0.085 : big || soft ? 0.075 : 0.042);
        shakeScreen(result === 'kill' ? 2.4 : big ? 2 : 0.8, 0.16);
        pushCamera(this.dir, result === 'kill' ? 5 : big ? 4 : 2);
        game.vib(big ? 26 : 14);
        if (result === 'block') {
          this.velocityX -= Math.cos(this.dir) * 5;
          this.velocityY -= Math.sin(this.dir) * 5;
        }
      }
    }
    // arrows and pots can be batted back
    for (const shot of game.shots) {
      if (shot.mine || shot.done || done.has(shot)) continue;
      const deltaX = shot.x - this.x,
        deltaY = shot.y - this.y,
        distance = Math.hypot(deltaX, deltaY);
      if (distance > blow.reach + 0.5 || Math.abs(shot.z - this.z - 0.7) > 1.4) continue;
      if (Math.abs(angleDifference(this.dir, Math.atan2(deltaY, deltaX))) > blow.half + 0.35) continue;
      done.add(shot);
      deflectShot(shot, this);
    }
    strikeObjects(this, blow, big, done);
  }
  fire(input: Input) {
    let angle = input.aim !== null ? input.aim : input.tilt > 0.3 ? input.angle : this.dir,
      best = null,
      bestScore = 1e9,
      bestZ = 0;
    const cone = input.aim !== null ? 0.12 : 0.42;
    const candidates = [
      ...game.foes.filter((target) => !target.dead && !target.hidden),
      ...shootableObjects().filter((target) => target.object.type !== 'plank' || game.seen.catch),
    ]; // nothing bends a shot towards the catch before one has read about it; a shot that is aimed there hits it all the same
    for (const target of candidates) {
      const deltaX = target.x - this.x,
        deltaY = target.y - this.y,
        distance = Math.hypot(deltaX, deltaY);
      if (distance > 11) continue;
      const angleError = Math.abs(angleDifference(angle, Math.atan2(deltaY - target.z + this.z, deltaX))),
        turn =
          input.aim !== null
            ? angleError
            : Math.min(angleError, Math.abs(angleDifference(angle, Math.atan2(deltaY, deltaX))));
      if (
        turn > cone + 0.35 / Math.max(distance, 0.5) &&
        !(input.aim === null && input.tilt <= 0.3 && target.alert && !target.lying)
      )
        continue;
      const targetZ = (target.fly ? [0] : [0.7, 1.2])
        .map((height) => target.z + height)
        .find((z) => game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.6, target.x, target.y, z - 0.06));
      if (targetZ === undefined) continue;
      const score = distance * 0.25 + turn * 6;
      if (score < bestScore) {
        bestScore = score;
        best = target;
        bestZ = targetZ;
      }
    }
    let velocityZ = 0;
    const speed = 19;
    if (best) {
      angle = Math.atan2(best.y - this.y, best.x - this.x);
      const distance = Math.hypot(best.y - this.y, best.x - this.x);
      velocityZ = ((bestZ - (this.z + 0.65)) / Math.max(0.4, distance)) * speed;
    }
    this.dir = angle;
    game.stats.shots = (game.stats.shots || 0) + 1;
    this.ammo -= 1;
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    game.shots.push({
      kind: 'bolt',
      mine: 1,
      x: this.x + cos * 0.5,
      y: this.y + sin * 0.5,
      z: this.z + 0.65,
      velocityX: cos * speed,
      velocityY: sin * speed,
      velocityZ,
      radius: 0.16,
      life: 0.62,
      damage: PLAYER_CONFIG.shotDamage * this.attackPower,
      age: 0,
    });
    this.velocityX -= cos * 3.4;
    this.velocityY -= sin * 3.4;
    pushCamera(angle + Math.PI, 1.5);
    game.sfx('shot', this.x, this.y, this.z);
    shakeScreen(1, 0.08);
    burstParticles(this.x + cos * 0.7, this.y + sin * 0.7, this.z + 0.65, 6, [0xffc35e, 0xfff2bf], {
      speed: 4,
      upSpeed: 0.5,
      life: 0.2,
      dir: angle,
      spread: 1,
      glow: 1,
      gravity: 0,
    });
  }
  land(height: number) {
    const plunge = this.action === 'plunge';
    const waterDepth = wadingDepth(this.x, this.y, this.z);
    this.fell = height;
    let damage = fallDamage(height, this.x, this.y, this.z);
    if (plunge) {
      this.landed = 1;
      this.landTime = this.actionTime;
      let hit = 0;
      const radius = 1.7,
        plungeDamage = clamp(42 + 13 * height, 50, 120) * this.attackPower,
        isRunThrough = isOnStakes(this.x, this.y, this.z); // the blow breaks no fall there
      for (const foe of game.foes) {
        if (foe.dead || foe.hidden) continue;
        const distance = Math.hypot(foe.x - this.x, foe.y - this.y);
        if (
          distance - foe.radius < radius &&
          Math.abs(foe.z - this.z) < 2.4 &&
          game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.7, foe.x, foe.y, foe.z + 0.7)
        ) {
          const result = foe.hurt(plungeDamage, Math.atan2(foe.y - this.y, foe.x - this.x), {
            push: 7,
            heavy: 1,
            big: 1,
            plunge: height,
            source: this,
            kind: 'plunge',
          });
          if (result) hit = 1;
        }
      }
      strikeObjects(this, { reach: radius, half: 3.2 }, 1, new Set());
      if (hit) {
        if (!isRunThrough) damage = 0;
        freezeTime(0.12);
        game.vib(50);
        pushCamera(Math.PI / 2, 5);
      } else if (!isRunThrough) damage *= 0.7;
      addRing(this.x, this.y, this.z + 0.05, 1.9, 0xdcfffb, 0.28, 4);
      addEffect({ kind: 'dust', x: this.x, y: this.y, z: this.z, radius: 2.1, life: 0.5 });
      addEffect({
        kind: 'star',
        x: this.x,
        y: this.y,
        z: this.z + 0.3,
        color: 0xdcfffb,
        radius: hit ? 22 : 14,
        life: 0.15,
      });
      shakeScreen(hit ? 6 : 3.6, 0.3);
      burstParticles(this.x, this.y, this.z + 0.1, 22, [0xdcfffb, 0x6ff0ec, 0x8c87a4], {
        speed: 6,
        upSpeed: 3.4,
        life: 0.5,
      });
      game.sfx('plungeHit', this.x, this.y, this.z);
    } else {
      game.sfx(height > 3.2 ? 'landH' : 'land', this.x, this.y, this.z, surfaceUnder(this));
      // こけに受け止められた時は、土ぼこりの代わりに、こけが舞い上がる
      const isOnMoss = waterDepth <= 0.02 && isOnSoftGround(this.x, this.y, this.z);
      burstParticles(
        this.x,
        this.y,
        this.z,
        height > 2 ? (isOnMoss ? 26 : 14) : 6,
        isOnMoss ? [0x2f877e, 0x62b697, 0xb6e6b9] : [0x9a92b0, 0xb6b0c6],
        { speed: height > 2 ? 3.4 : 2, upSpeed: isOnMoss ? 3 : 1.2, life: isOnMoss ? 0.8 : 0.4 },
      );
      if (height > 2) shakeScreen(Math.min(5, height * 0.8), 0.2);
      if (waterDepth > 0.02) {
        game.sfx('splash', this.x, this.y, this.z);
        burstParticles(this.x, this.y, this.z + waterDepth, 18, [0xb9dcc8, 0xffffff], {
          speed: 3,
          upSpeed: 5,
          life: 0.6,
        });
      }
      this.set('idle');
      this.velocityX *= 0.4;
      this.velocityY *= 0.4;
      if (height > 1.2) this.squash(1.25, 0.75, 0.1);
    }
    if (damage > 1) {
      this.health -= Math.round(damage);
      this.flash = 0.12;
      game.hurtFlash = clamp(damage / 40, 0.3, 1);
      game.vib(60);
      game.stats.fall = (game.stats.fall || 0) + damage;
      if (this.health <= 0) this.die('fall');
      else if (!plunge && damage > 9) {
        this.set('hurt');
        this.offEdge = 0;
      }
    }
  }
  catchLedge() {
    // a dash that ends just short still grabs on
    let best = null,
      bestDistance = 9;
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * TAU;
      for (const reach of [0.25, 0.45, 0.62]) {
        const x = this.x + Math.cos(angle) * reach,
          y = this.y + Math.sin(angle) * reach,
          ground = groundAt(x, y, this.z, 0.6);
        if (
          ground > this.z - 0.5 &&
          reach + Math.abs(angleDifference(angle, this.dashDir)) * 0.12 < bestDistance &&
          !game.geometry.isSolid(x, y, ground + 0.5, ground + 1.2)
        ) {
          bestDistance = reach + Math.abs(angleDifference(angle, this.dashDir)) * 0.12;
          best = [x + Math.cos(angle) * 0.12, y + Math.sin(angle) * 0.12, ground];
        }
      }
    }
    if (best) {
      this.x = best[0];
      this.y = best[1];
      this.z = best[2];
      this.air = 0;
      this.velocityX = this.velocityY = 0;
    }
  }
  hurt(damage: number, dir: number, hit: PlayerHit = {}) {
    // returns true if it connected
    damage *= PLAYER_CONFIG.blow * (1 + 0.3 * game.loop);
    if (this.dead || game.god || game.lock || game.grace > game.time) return false;
    if (this.invincible > 0 && !hit.pierce) {
      if (this.action === 'dash' && !this.perfectDone) {
        this.perfectDone = 1;
        game.stats.dodges = (game.stats.dodges || 0) + 1;
        if (this.actionTime < 0.125) {
          // slipped it at the last moment: time thins out, breath comes back, the next cut bites deeper
          this.sharp = 0.9;
          this.stamina = Math.min(this.maxStamina, this.stamina + PLAYER_CONFIG.stamina.perfect);
          this.staminaDelay = 0;
          game.slow = Math.max(game.slow, 0.16);
          game.stats.perfect = (game.stats.perfect || 0) + 1;
          game.sfx('perfect', this.x, this.y, this.z);
          game.vib(20);
          addRing(this.x, this.y, this.z + 0.5, 1.5, 0xdcfffb, 0.3, 3);
          addEffect({ kind: 'star', x: this.x, y: this.y, z: this.z + 0.8, color: 0xdcfffb, radius: 12, life: 0.2 });
        }
      }
      return false;
    }
    if (this.action === 'climb') {
      this.leaveLadder();
      this.air = 1;
      this.fallStartZ = this.z;
    }
    this.health -= Math.round(damage);
    this.lastHit = game.time;
    game.stats.taken = (game.stats.taken || 0) + damage;
    game.stats.hits = (game.stats.hits || 0) + 1;
    this.flash = 0.14;
    this.charge = 0;
    this.bufferedButton = null;
    if (this.mask) wearMask(0);
    const push = hit.push ?? 6;
    this.offEdge = !!hit.edge;
    this.velocityX = Math.cos(dir) * push;
    this.velocityY = Math.sin(dir) * push;
    if (!this.air) {
      this.set('hurt');
      this.knockedDown = push >= PLAYER_CONFIG.down.push ? 1 : 0;
    }
    this.invincible = Math.max(
      0.55,
      this.action === 'hurt' && this.knockedDown ? PLAYER_CONFIG.down.time + 0.12 : PLAYER_CONFIG.flinch.time + 0.1,
    );
    this.dir = dir + Math.PI;
    game.hurtFlash = 1;
    freezeTime(0.09);
    shakeScreen(3.6, 0.26);
    pushCamera(dir, 5);
    game.vib(45);
    game.sfx('hurt', this.x, this.y, this.z);
    burstParticles(this.x, this.y, this.z + 0.8, 12, [0xff6a9c, 0xe0256e, 0xffffff], {
      speed: 6,
      upSpeed: 2.5,
      life: 0.4,
      dir,
      spread: 1.8,
      glow: 1,
    });
    if (this.health <= 0) this.die('hit', hit.attacker);
    return true;
  }
  die(why: DeathCause, attacker?: Foe | null) {
    if (this.dead) return;
    this.health = 0;
    this.dead = 1;
    this.deadTime = 0;
    this.deathCause = why;
    this.set('die');
    recordDeath(why, attacker);
  }
  startClimb(ladder: Ladder, top: number) {
    this.set('climb');
    this.edge = this.look = null;
    this.edgeTime = 0;
    this.slide = 0;
    this.ladder = ladder;
    this.velocityX = this.velocityY = this.velocityZ = 0;
    this.air = 0;
    this.x = ladder.x + 0.5;
    this.y = ladder.y + 0.34;
    this.z = top ? ladder.topZ - 0.5 : ladder.bottomZ + 0.3;
    this.dir = -Math.PI / 2;
    game.sfx('grab', this.x, this.y, this.z);
  }
  leaveLadder() {
    this.ladder = null;
    this.set('idle');
  }
  climb(ladder: Ladder, input: Input, dt: number) {
    if (this.bufferedButton === 'dash') {
      this.bufferedButton = null;
      this.slide = 1;
    }
    let speed = 0;
    if (this.slide) {
      speed = -11;
      if (input.tilt > 0.4 && Math.sin(input.angle) < -0.4) this.slide = 0;
    } else if (input.tilt > 0.25) speed = -Math.sin(input.angle) * 4.6 * input.tilt;
    this.z += speed * dt;
    this.stridePhase += Math.abs(speed) * dt * 3.4;
    this.stepDistance += Math.abs(speed) * dt;
    if (this.stepDistance > 0.55) {
      this.stepDistance = 0;
      game.sfx('rung', this.x, this.y, this.z);
    }
    this.x = ladder.x + 0.5;
    this.y = ladder.y + 0.34;
    this.velocityX = this.velocityY = 0;
    if (this.z >= ladder.topZ - 0.12) {
      this.slide = 0;
      this.y = ladder.y - 0.42;
      this.z = ladder.topZ;
      this.leaveLadder();
      this.velocityY = -2;
    } else if (this.z <= ladder.bottomZ + 0.04) {
      this.slide = 0;
      this.z = ladder.bottomZ;
      this.y = ladder.y + 0.5;
      this.leaveLadder();
      if (groundAt(this.x, this.y, this.z) > this.z - 0.5) game.sfx('land', this.x, this.y, this.z);
    }
    this.cloth(dt);
  }
  cloth(dt: number) {
    // scarf: a short verlet-like chain in world space
    const knots = this.scarf,
      forwardX = Math.cos(this.dir),
      forwardY = Math.sin(this.dir);
    const neckX = this.x - forwardX * 0.12,
      neckY = this.y - forwardY * 0.1,
      neckZ = this.z + (this.action === 'rest' ? 0.55 : this.action === 'die' ? 0.3 : 0.92);
    knots[0].x = neckX;
    knots[0].y = neckY;
    knots[0].z = neckZ;
    const segment = 0.15;
    const wind = game.wind || 0.6;
    for (let i = 1; i < knots.length; i++) {
      const knot = knots[i],
        previous = knots[i - 1];
      knot.velocityX += (Math.sin(game.time * 5.2 + i * 0.75) * 2.2 * wind + wind * 2.4) * dt * 3;
      knot.velocityY += Math.cos(game.time * 4.1 + i * 0.6) * 1.5 * wind * dt * 3;
      knot.velocityZ -= 9 * dt;
      const damping = Math.exp(-5.5 * dt);
      knot.velocityX *= damping;
      knot.velocityY *= damping;
      knot.velocityZ *= damping;
      let nextX = knot.x + knot.velocityX * dt,
        nextY = knot.y + knot.velocityY * dt,
        nextZ = knot.z + knot.velocityZ * dt;
      const deltaX = nextX - previous.x,
        deltaY = nextY - previous.y,
        deltaZ = nextZ - previous.z,
        distance = Math.hypot(deltaX, deltaY, deltaZ) || 1e-4;
      if (distance > segment) {
        const scale = segment / distance;
        nextX = previous.x + deltaX * scale;
        nextY = previous.y + deltaY * scale;
        nextZ = previous.z + deltaZ * scale;
      }
      if (nextZ < this.z + 0.08 && !this.air) nextZ = this.z + 0.08;
      if (i < 5 && Math.hypot(nextX - this.x, nextY - this.y) < 0.16) {
        nextX -= forwardX * 0.03;
        nextY -= forwardY * 0.03;
      }
      knot.velocityX = ((nextX - knot.x) / dt) * 0.92;
      knot.velocityY = ((nextY - knot.y) / dt) * 0.92;
      knot.velocityZ = ((nextZ - knot.z) / dt) * 0.92;
      knot.x = nextX;
      knot.y = nextY;
      knot.z = nextZ;
    }
    const blend = 1 - Math.exp(-14 * dt);
    this.hem[0] = lerp(this.hem[0], clamp(-this.velocityX * 0.42, -3, 3), blend);
    this.hem[1] = lerp(this.hem[1], clamp(-this.velocityY * 0.2, -1.4, 1.4), blend);
  }
}
