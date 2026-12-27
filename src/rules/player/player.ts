// 主人公。入力を受け取って、動きと攻撃を進める
import { angleDifference, approach, TAU, lerpAngle, clamp, clamp01, lerp } from '../../math/numbers';
import { PLACES as PL } from '../../stage/places';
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
  set(act: PlayerAction) {
    this.action = act;
    this.actionTime = 0;
    this.hitSet = null;
    this.fired = 0;
  }
  spend(c: number) {
    const S = PLAYER_CONFIG.stamina;
    this.stamina = Math.max(S.floor, this.stamina - c);
    this.staminaDelay = this.calm ? S.calmWait : this.stamina <= 0 ? S.out : S.wait;
  }
  place(x: number, y: number, z: number, d?: number) {
    this.x = x;
    this.y = y;
    this.z = z;
    if (d !== undefined) this.dir = d;
    this.velocityX = this.velocityY = this.velocityZ = 0;
    this.air = 0;
    this.safe = [x, y, z];
    for (const s of this.scarf) {
      s.x = x;
      s.y = y;
      s.z = z + 0.8;
      s.velocityX = s.velocityY = s.velocityZ = 0;
    }
  }
  // direction an attack should take: aim device > stick > facing, then bent towards a close target
  aimDir(I: Input, reach: number, cone: number) {
    let a = I.aim !== null ? I.aim : I.tilt > 0.3 ? I.angle : this.dir;
    let best = null,
      bs = 1e9;
    for (const f of game.foes) {
      if (f.dead || f.hidden) continue;
      const b = partOf(f, this),
        dx = b.x - this.x,
        dy = b.y - this.y,
        d = Math.hypot(dx, dy) - b.radius;
      if (d > reach || Math.abs(b.z - this.z) > 1.8) continue;
      const da = Math.abs(angleDifference(a, Math.atan2(dy, dx)));
      const c = I.aim !== null ? cone * 0.45 : cone;
      if (da > c && d > 0.5 && !(I.touch && f.alert && d < 1.9)) continue;
      const s = d + da * (I.touch && f.alert ? 0.7 : 1.6);
      if (s < bs) {
        bs = s;
        best = b;
      }
    }
    if (best) a = Math.atan2(best.y - this.y, best.x - this.x);
    return a;
  }
  buffer(k: Button) {
    this.bufferedButton = k;
    this.bufferTime = 0.25;
  }
  squash(sx: number, sy: number, t: number) {
    this.squashX = sx;
    this.squashY = sy;
    this.squashTime = this.squashDuration = t;
  }
  can() {
    return this.stamina > 0;
  }
  // 回避を始められるか
  freeDash(go: Gait) {
    return this.bufferedButton === 'dash' && this.can() && !this.air && !go.mud && this.dashCooldown <= 0;
  }
  startDash(I: Input, go: Gait) {
    this.bufferedButton = null;
    this.set('dash');
    this.back =
      I.tilt <= 0.25 &&
      game.foes.some(
        (f) =>
          f.alert &&
          !f.dead &&
          !f.hidden &&
          Math.abs(f.z - this.z) < 1.5 &&
          Math.hypot(f.x - this.x, f.y - this.y) < 3.4 &&
          Math.abs(angleDifference(this.dir, Math.atan2(f.y - this.y, f.x - this.x))) < 1.2,
      );
    this.dashDir = I.tilt > 0.25 ? I.angle : this.back ? this.dir + Math.PI : this.dir;
    if (!this.back) this.dir = this.dashDir;
    const V0 = PLAYER_CONFIG.dashSpeed * (this.back ? 0.76 : 1);
    this.velocityX = Math.cos(this.dashDir) * V0;
    this.velocityY = Math.sin(this.dashDir) * V0;
    go.steer = 0;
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
  readButtons(I: Input, dt: number) {
    if ((I.attack || I.dash) && this.stamina <= 0) {
      game.show('breath');
      game.sfx('empty', this.x, this.y, this.z);
      if (!game.seen.breath && !game.lock) {
        game.seen.breath = 1;
        game.say('持久力が切れると 剣も回避も 出せない\n離れて 息を整える', 3.6);
      }
    }
    if (I.attack) this.buffer('attack');
    if (I.dash) this.buffer('dash');
    if (I.shoot) this.buffer('shoot');
    if (I.heal) this.buffer('heal');
    if (
      this.bufferTime > 0 &&
      !(this.action === 'hurt' && this.bufferedButton === 'dash') &&
      !(this.action === 'light' && this.bufferedButton === 'heal')
    ) {
      this.bufferTime -= dt;
      if (this.bufferTime <= 0) this.bufferedButton = null;
    }
  }

  inDash(I: Input, go: Gait) {
    const u = this.actionTime / PLAYER_CONFIG.dashTime;
    if (this.bufferedButton === 'attack' && this.can()) {
      this.wantsAttack = 1;
      this.bufferedButton = null;
    }
    if (this.z - groundAt(this.x, this.y, this.z, 0.3) > 0.8) this.gapped = 1;
    if (u >= 1) {
      if (this.gapped && this.z - groundAt(this.x, this.y, this.z, 0.3) < 0.3) game.stats.leap = 1;
      this.gapped = 0;
      this.float = 0;
      this.velocityX *= 0.25;
      this.velocityY *= 0.25;
      if (this.wantsAttack) this.attack('thrust', I);
      else this.set(I.tilt > 0.2 ? 'run' : 'idle');
      this.dashEnd = 1;
      this.dashCooldown = 0.066;
      this.squash(1.14, 0.88, 0.07);
      const g = groundAt(this.x, this.y, this.z);
      if (g < this.z - 0.6) this.catchLedge();
    } else {
      const v = PLAYER_CONFIG.dashSpeed * (this.back ? 0.76 : 1) * (1 - 0.55 * u * u);
      this.velocityX = Math.cos(this.dashDir) * v;
      this.velocityY = Math.sin(this.dashDir) * v;
      this.float = this.back ? 0 : 1;
      this.guard = this.back ? 1 : 0;
      go.steer = 0;
      if ((this.ghosts || 0) * 0.035 < this.actionTime) {
        this.ghosts = (this.ghosts || 0) + 1;
        addEffect({ kind: 'ghost', x: this.x, y: this.y, z: this.z, dir: this.dir, life: 0.26 });
      }
    }
  }

  // 刃が出る瞬間
  swing(A: BlowKind, m: Blow) {
    if (!this.swung) {
      this.swung = 1;
      addEffect({
        kind: 'slash',
        source: this,
        dir: this.dir,
        action: A,
        combo: this.combo,
        radius: m.reach,
        life: A === 'heavy' ? 0.26 : 0.17,
        side: A === 'attack' && this.combo === 1 ? -1 : 1,
        amber: A === 'heavy' ? this.full : this.sharp > 0,
      });
      if (A === 'heavy' && this.full && this.has.flint) launchFlame(this);
      game.sfx(
        A === 'heavy' ? 'swingH' : A === 'thrust' ? 'thrust' : this.combo === 2 ? 'swing3' : 'swing',
        this.x,
        this.y,
        this.z,
      );
    }
  }

  // 斬り、突き、溜め攻撃
  inBlow(I: Input, A: BlowKind, go: Gait, dt: number) {
    const m = this.blow,
      tot = m.windup + m.active + m.recovery;
    go.steer = 0.12;
    go.speed *= 0.5;
    const active = this.actionTime >= m.windup && this.actionTime < m.windup + m.active;
    if (this.actionTime < m.windup + m.active) {
      const v =
        (m.lunge / (m.windup + m.active)) *
        (game.foes.some(
          (f) =>
            !f.dead &&
            !f.hidden &&
            !f.fly &&
            Math.hypot(f.x - this.x, f.y - this.y) < f.radius + 0.7 &&
            Math.abs(f.z - this.z) < 1.5 &&
            Math.abs(angleDifference(this.dir, Math.atan2(f.y - this.y, f.x - this.x))) < 1,
        )
          ? 0.1
          : 1);
      this.velocityX = Math.cos(this.dir) * v;
      this.velocityY = Math.sin(this.dir) * v;
      go.steer = 0;
    } else {
      this.velocityX = approach(this.velocityX, 0, 40 * dt);
      this.velocityY = approach(this.velocityY, 0, 40 * dt);
    }
    if (active || (this.actionTime >= m.windup && !this.swung)) {
      this.swing(A, m);
      this.strike(m, A, this.hitSet!);
    }
    if (this.actionTime >= m.windup + m.active && this.freeDash(go)) this.startDash(I, go);
    else if (
      this.actionTime > m.windup + m.active &&
      I.attackHeld &&
      A !== 'heavy' &&
      this.held > PLAYER_CONFIG.chargeAt &&
      this.can()
    ) {
      if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
      this.set('charge');
      this.charge = 0;
    } else if (
      this.actionTime > m.windup + m.active + (A === 'attack' && this.combo === 2 ? 0.2 : 0.02) &&
      this.bufferedButton === 'attack' &&
      this.can() &&
      A !== 'heavy'
    )
      this.attack('attack', I);
    else if (this.actionTime >= tot) {
      if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
      this.set(I.tilt > 0.2 ? 'run' : 'idle');
      this.comboTime = 0.28;
    }
  }

  inCharge(I: Input, go: Gait) {
    go.speed *= 0.42;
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
      const a = random(TAU);
      game.addParticle(
        this.x + Math.cos(a) * 1.1,
        this.y + Math.sin(a) * 1.1,
        this.z + 0.2,
        -Math.cos(a) * 4,
        -Math.sin(a) * 4,
        1.5,
        0.24,
        1,
        this.charge >= 1 ? 0xffc35e : 0x6ff0ec,
        { gravity: 0, glow: 1, floor: 0 },
      );
    }
    if (this.freeDash(go)) this.startDash(I, go);
    else if (this.bufferedButton === 'shoot' && this.ammo >= 1 && this.shotCooldown <= 0) {
      this.bufferedButton = null;
      this.set('shoot');
      this.shotCooldown = PLAYER_CONFIG.shotCooldown;
    } else if (this.bufferedButton === 'heal' && this.drops > 0 && this.health < this.maxHealth) {
      this.bufferedButton = null;
      this.set('heal');
      game.sfx('drink', this.x, this.y, this.z);
    } else if (!I.attackHeld) {
      this.full = this.charge >= 1;
      this.attack('heavy', I);
    }
  }

  inShoot(I: Input, go: Gait) {
    go.speed *= 0.55;
    if (this.actionTime < 0.13) go.steer = 0.12;
    if (!this.fired && this.actionTime > 0.05) {
      this.fired = 1;
      this.fire(I);
    }
    if (this.actionTime > 0.1 && this.freeDash(go)) this.startDash(I, go);
    else if (this.actionTime > 0.2) this.set('idle');
  }

  inHeal(I: Input, go: Gait) {
    go.speed *= 0.38;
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
    if (this.actionTime > PLAYER_CONFIG.healAt + 0.08 && this.freeDash(go)) this.startDash(I, go);
    else if (this.actionTime > PLAYER_CONFIG.healTime) this.set('idle');
  }

  inHurt(I: Input, go: Gait, dt: number) {
    const H = this.knockedDown ? PLAYER_CONFIG.down : PLAYER_CONFIG.flinch;
    go.steer = 0;
    this.velocityX = approach(this.velocityX, 0, 26 * dt);
    this.velocityY = approach(this.velocityY, 0, 26 * dt);
    this.guard = !this.offEdge;
    if (this.actionTime > H.dash && this.freeDash(go)) this.startDash(I, go);
    else if (this.actionTime > H.time) {
      this.knockedDown = 0;
      this.set('idle');
    }
  }

  inPlunge(I: Input, go: Gait, dt: number) {
    go.steer = 0;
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
    if (this.landed && this.freeDash(go)) this.startDash(I, go);
  }

  inFall(go: Gait) {
    go.steer = this.aimed > 0 ? 0.04 : 0.22;
    if (this.bufferedButton === 'attack' && this.air) {
      const g = groundAt(this.x, this.y, this.z, 0.1);
      if (this.z - g > 1.1) {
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
  inWalk(I: Input, go: Gait) {
    // idle / run
    if (this.bufferedButton === 'dash' && go.mud && this.can()) {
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
    if (this.freeDash(go)) this.startDash(I, go);
    else if (this.bufferedButton === 'attack' && this.can()) this.attack('attack', I);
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
    if (this.action === 'idle' && I.tilt > 0.15) this.set('run');
    if (this.action === 'run' && I.tilt <= 0.15) this.set('idle');
  }

  // スティックの向きへ速度を変え、はしごの前へ寄せる
  steer(I: Input, go: Gait, dt: number) {
    // --- steering
    if (go.steer > 0) {
      const tx = Math.cos(I.angle || 0) * I.tilt * go.speed,
        ty = Math.sin(I.angle || 0) * I.tilt * go.speed;
      const rate = (I.tilt > 0.1 ? PLAYER_CONFIG.acceleration : PLAYER_CONFIG.deceleration) * go.steer * dt;
      const dx = tx - this.velocityX,
        dy = ty - this.velocityY,
        d = Math.hypot(dx, dy);
      if (d <= rate) {
        this.velocityX = tx;
        this.velocityY = ty;
      } else {
        this.velocityX += (dx / d) * rate;
        this.velocityY += (dy / d) * rate;
      }
      if (I.tilt > 0.15 && go.steer === 1) this.dir = lerpAngle(this.dir, I.angle, 1 - Math.exp(-26 * dt));
    }
    const pull = go.steer === 1 && I.tilt > 0.4 && !this.air && this.action === 'run' ? pullToLadder(this, I) : null;
    if (pull) {
      const [dx, dy] = pull;
      this.velocityX = clamp(dx * 9, -4.4, 4.4);
      if (Math.abs(dx) > 0.6 && dy < 0.7) this.velocityY = Math.max(0, 0.1 - dy) * 6;
      else if (Math.abs(dx) > 0.3) this.velocityY *= 0.8; // beside its foot you slide in front of it first
    }
  }

  // きのこの上に落ちると跳ねる
  bounce(I: Input) {
    if (this.air && this.velocityZ < -1) {
      const q = mushroomAt(this.x, this.y, this.z);
      if (q && this.z > q.z + 1.1 && this.z < q.z + 2.3) {
        const v = Math.min(10.2, -this.velocityZ * 0.8),
          dx = this.x - q.x,
          dy = this.y - q.y,
          d = Math.hypot(dx, dy) || 1;
        q.shakenAt = game.time;
        q.shakeStrength = 1;
        this.aimed = 0;
        this.z = q.z + 2;
        if (v > 5) {
          this.velocityZ = v;
          this.set('fall');
          this.squash(1.3, 0.7, 0.12);
          shakeScreen(2, 0.15);
          game.vib(20);
        } else {
          this.velocityZ = 3;
          this.velocityX += (I.tilt > 0.2 ? Math.cos(I.angle) : dx / d) * 3;
          this.velocityY += (I.tilt > 0.2 ? Math.sin(I.angle) : dy / d) * 3;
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

  nudgeMush(m: MoveResult) {
    if (m.solid && this.action === 'run' && game.level.mushrooms)
      for (const q of game.level.mushrooms)
        if (
          !(q.shakenAt! > game.time - 0.7) &&
          Math.abs(q.z - this.z) < 0.5 &&
          Math.hypot(q.x - this.x, q.y - this.y) < 0.95
        ) {
          q.shakenAt = game.time;
          q.shakeStrength = 0.4;
          game.sfx('hop', q.x, q.y, q.z);
        } // it gives when you walk into it: a hint what it is good for
  }

  leanOnEdge(I: Input, m: MoveResult, dt: number) {
    // --- edges: lean on one for a moment to hop down
    this.edge = null;
    if (m.edge && !this.air && I.tilt > 0.5 && (this.action === 'run' || this.action === 'idle')) {
      const l = Math.hypot(...m.edge) || 1,
        nx = m.edge[0] / l,
        ny = m.edge[1] / l;
      const push = Math.cos(I.angle) * nx + Math.sin(I.angle) * ny;
      if (push > 0.55 && !game.geometry.isSolid(this.x + nx * 1.05, this.y + ny * 1.05, this.z + 0.35, this.z + 1)) {
        const cap = mushroomAhead(this, nx, ny),
          lx = cap ? cap.x : this.x + nx * 1.05,
          ly = cap ? cap.y : this.y + ny * 1.05,
          g = cap ? cap.z + 1.95 : groundAt(lx, ly, this.z - 0.5, 0.1),
          wet = cap ? null : g > -90 ? deepWaterAt(lx, ly, g + 0.01) : 0,
          h = this.z - g,
          loss = cap ? 0 : wet ? this.health : fallDamage(h, lx, ly, g),
          dead = loss >= this.health,
          veil = isHiddenByMist(this, g),
          need = dead || veil ? 0.85 : loss ? 0.42 : 0.24; // the worse the fall, the longer you must mean it
        this.edge = {
          normalX: nx,
          normalY: ny,
          x: lx,
          y: ly,
          z: wet ?? g,
          drop: h,
          loss,
          dead,
          veil,
          wet: !!wet,
          mushroom: !!cap,
          progress: clamp01(this.edgeTime / need),
          leap:
            h > 0.7 &&
            [2.45, 2.75].some(
              (q) => Math.abs(groundAt(this.x + nx * q, this.y + ny * q, this.z, 0.5) - this.z) < 0.55,
            ) &&
            !game.objects.some((l) => l.type === 'ladder' && Math.hypot(l.x + 0.5 - this.x, l.y - this.y) < 2.4),
        };
        /* leap: there is ground at this height again behind a gap that a dash crosses */ if (
          loss &&
          !veil &&
          this.edgeTime < 0.1 &&
          this.edgeTime + dt >= 0.1
        ) {
          burstParticles(
            this.x + nx * 0.45,
            this.y + ny * 0.45,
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
        const lad = findLadderTop(this);
        if (lad) {
          this.edgeTime = 0;
          this.edge = null;
          this.startClimb(lad, 1);
        } else if (this.edgeTime > need) {
          this.edgeTime = 0;
          this.velocityX = nx * 3.7;
          this.velocityY = ny * 3.7;
          if (cap) {
            const H = h + 0.17,
              T = (3.2 + Math.sqrt(2 * GRAVITY * H)) / GRAVITY;
            this.velocityX = (cap.x - this.x) / T;
            this.velocityY = (cap.y - this.y) / T;
            this.aimed = T + 0.15;
            this.mushroom = cap;
          }
          this.air = 1;
          this.fallStartZ = this.z;
          this.velocityZ = 3.2;
          this.set('fall');
          game.sfx('hop', this.x, this.y, this.z);
        }
      } else this.edgeTime = 0;
    } else if (!m.edge) this.edgeTime = 0;
  }

  lookOverEdge() {
    // standing at an edge and looking over it: where you would land shows before you lean
    if (this.edge || this.air || game.objectById.s4.moving || game.objectById.well.moving) this.look = null;
    else if (game.frame % 5 === 0) {
      this.look = null;
      const c = Math.cos(this.dir),
        s = Math.sin(this.dir);
      if (
        (this.action === 'idle' || this.action === 'run') &&
        Math.hypot(this.velocityX, this.velocityY) < 1.6 &&
        groundAt(this.x + c * 0.66, this.y + s * 0.66, this.z) < this.z - 0.7 &&
        !game.geometry.isSolid(this.x + c * 0.66, this.y + s * 0.66, this.z + 0.35, this.z + 1) &&
        !game.geometry.isSolid(this.x + c * 1.05, this.y + s * 1.05, this.z + 0.35, this.z + 1) &&
        !findLadderTop(this)
      ) {
        const cap = mushroomAhead(this, c, s),
          x = cap ? cap.x : this.x + c * 1.05,
          y = cap ? cap.y : this.y + s * 1.05,
          g = cap ? cap.z + 1.95 : groundAt(x, y, this.z - 0.5, 0.1),
          wet = cap ? null : g > -90 ? deepWaterAt(x, y, g + 0.01) : 0,
          h = this.z - g,
          loss = cap ? 0 : wet ? this.health : fallDamage(h, x, y, g);
        if (h > 0.7)
          this.look = {
            normalX: c,
            normalY: s,
            x,
            y,
            z: wet ?? g,
            drop: h,
            loss,
            dead: loss >= this.health,
            veil: isHiddenByMist(this, g),
            wet: !!wet,
            mushroom: !!cap,
            progress: 0,
          };
      }
    }
  }

  // 水に落ちる、谷底へ落ちる
  hazards() {
    // --- hazards
    const dw = deepWaterAt(this.x, this.y, this.z);
    if (dw !== null && !this.dead) {
      burstParticles(this.x, this.y, dw, 24, [0xb9dcc8, 0x76a8a8, 0xffffff], { speed: 4, upSpeed: 6, life: 0.7 });
      game.sfx('splash', this.x, this.y, dw);
      this.drown = 1;
      this.die('water');
    }
    if (this.z < PL.bottom && !this.dead) {
      this.die('fall');
    }
  }

  footsteps(go: Gait, dt: number) {
    const sp = Math.hypot(this.velocityX, this.velocityY);
    if (this.action === 'run') {
      this.stridePhase += sp * dt * 3.1;
      this.stepDistance += sp * dt;
      if (this.stepDistance > 1.02) {
        this.stepDistance = 0;
        game.sfx('step', this.x, this.y, this.z, surfaceUnder(this));
        if (go.wade > 0.02) {
          burstParticles(this.x, this.y, this.z + go.wade, 5, [0xb9dcc8, 0xffffff], {
            speed: 1.6,
            upSpeed: 2.4,
            life: 0.35,
          });
        } else if (go.mud)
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
      const b = game.geometry.lastSpan;
      if (this.safeTime > 0.3 && !(b && b.dynamic) && !gearAt(this.x, this.y, this.z)) {
        this.safeTime = 0;
        const ok = [
          [0.6, 0],
          [-0.6, 0],
          [0, 0.6],
          [0, -0.6],
        ].every(([a, c]) => groundAt(this.x + a, this.y + c, this.z) > this.z - 0.7);
        if (ok) this.safe = [this.x, this.y, this.z];
      }
    }
  }

  // 帰りの火種を使っている間
  inHome(I: Input, dt: number) {
    this.velocityX = this.velocityY = 0;
    if (game.frame % 2 === 0) {
      const a = this.actionTime * 9 + game.frame,
        r = 1.5 * (1 - this.actionTime / PLAYER_CONFIG.ember.time) + 0.2;
      game.addParticle(
        this.x + Math.cos(a) * r,
        this.y + Math.sin(a) * r * 0.7,
        this.z + 0.1,
        -Math.cos(a),
        -Math.sin(a),
        2.6 + this.actionTime * 2,
        0.8,
        1,
        random() < 0.5 ? 0xffc35e : 0xfff2bf,
        { gravity: -0.04, glow: 1, floor: 0 },
      );
    }
    if (I.tilt > 0.6 && this.actionTime < PLAYER_CONFIG.ember.time * 0.6 && this.actionTime > 0.25) {
      this.set('idle');
      return;
    }
    if (this.actionTime > PLAYER_CONFIG.ember.time) arriveHome();
    this.cloth(dt);
  }

  // 面を着けている間は体力が減っていく。何かしようとすると外れる。使える入力を返す
  wearMask(I: Input, dt: number) {
    if (I.attack || I.dash || I.shoot || I.heal) {
      wearMask(0);
      this.bufferedButton = null;
      I = { ...I, attack: 0, attackHeld: 0, dash: 0, shoot: 0, heal: 0 };
    } else if (!game.lock) {
      this.health -= PLAYER_CONFIG.mask.drain * dt;
      if (this.health <= 0) {
        this.die('mask');
        return I;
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
    return I;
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
          (f) => f.alert && !f.dead && !f.hidden && f.state !== 'return' && Math.hypot(f.x - this.x, f.y - this.y) < 14,
        ); // nobody is after you
  }
  step(I: Input, dt: number) {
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
    this.readButtons(I, dt);
    this.squashTime = Math.max(0, (this.squashTime || 0) - dt);
    this.dashCooldown = Math.max(0, (this.dashCooldown || 0) - dt);
    if (this.mask) {
      I = this.wearMask(I, dt);
      if (this.dead) return;
    }
    if (game.lock) {
      I = { tilt: 0, angle: 0, aim: null };
      this.bufferedButton = null;
    }
    this.held = I.attackHeld ? (this.held || 0) + dt : 0;
    const A = this.action;
    const mud = isInMud(this.x, this.y, this.z),
      wade = wadingDepth(this.x, this.y, this.z);
    // この tick の歩き方。speed: 速さの上限、steer: 向きを変えられる度合い（0 なら動作が速度を決める）
    const go = {
      mud,
      wade,
      steer: 1,
      speed: (this.mask ? PLAYER_CONFIG.mask.speed : PLAYER_CONFIG.run) * (mud ? 0.5 : wade > 0.1 ? 0.82 : 1),
    };
    this.float = 0;
    this.guard = 1;
    switch (A) {
      // 動けない間
      case 'climb':
        this.climb(this.ladder!, I, dt);
        return;
      case 'rest':
        this.velocityX = this.velocityY = 0;
        this.cloth(dt);
        return;
      case 'home':
        this.inHome(I, dt);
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
        this.inDash(I, go);
        break;
      case 'attack':
      case 'thrust':
      case 'heavy':
        this.inBlow(I, A, go, dt);
        break;
      case 'charge':
        this.inCharge(I, go);
        break;
      case 'shoot':
        this.inShoot(I, go);
        break;
      case 'heal':
        this.inHeal(I, go);
        break;
      case 'hurt':
        this.inHurt(I, go, dt);
        break;
      case 'plunge':
        this.inPlunge(I, go, dt);
        break;
      case 'fall':
        this.inFall(go);
        break;
      default:
        this.inWalk(I, go);
    }
    this.steer(I, go, dt);
    if (this.air) this.guard = 0;
    const wasAir = this.air,
      m = moveBody(this, dt);
    if (this.air && !wasAir && this.action !== 'plunge' && this.action !== 'hurt') {
      this.set('fall');
    }
    if (this.aimed > 0) this.aimed -= dt;
    this.bounce(I);
    this.nudgeMush(m);
    if (m.land) this.land(m.land);
    this.leanOnEdge(I, m, dt);
    this.lookOverEdge();
    // a ladder below a deck has no wall behind it: there you take hold when you reach its plane
    if (I.tilt > 0.4 && !this.air && !this.busy) {
      const lad = findLadderFoot(this, I);
      if (lad && (m.wall || this.y < lad.y + 0.5)) this.startClimb(lad, 0);
    }
    this.hazards();
    // --- bookkeeping
    this.footsteps(go, dt);
    this.rememberFooting(dt);
    if (this.health < this.maxHealth * 0.28) this.lowHealthTime = (this.lowHealthTime || 0) + dt;
    this.cloth(dt);
  }
  attack(kind: BlowKind, I: Input) {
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
    this.dir = this.aimDir(I, this.blow.reach + this.blow.lunge + 0.7, 1.15);
    this.set(kind);
    this.swung = 0;
    this.hitSet = new Set();
    this.spend(this.blow.cost);
    this.charge = 0;
    game.stats.swings = (game.stats.swings || 0) + 1;
  }
  // 剣が届くか。b: 当たる所（ボスは頭か足）
  reaches(f: Foe, b: Foe | SoftSpot, m: Blow, kind: string) {
    const dx = b.x - this.x,
      dy = b.y - this.y,
      d = Math.hypot(dx, dy);
    if (d - b.radius > m.reach || f.z - this.z > 1.9 + (f.fly || 0) || this.z - f.z > f.height + 0.3) return false;
    if (kind === 'thrust') {
      const u = dx * Math.cos(this.dir) + dy * Math.sin(this.dir),
        v = Math.abs(-dx * Math.sin(this.dir) + dy * Math.cos(this.dir));
      if (u < -0.3 || v > 0.5 + b.radius) return false;
    } else if (
      d > b.radius + 0.3 &&
      Math.abs(angleDifference(this.dir, Math.atan2(dy, dx))) > m.half + Math.atan2(b.radius, d)
    )
      return false;
    return game.geometry.hasLineOfSight(
      this.x,
      this.y,
      this.z + 0.7,
      b.x,
      b.y,
      Math.max(f.z + 0.3, Math.min(this.z + 0.7, f.z + f.height)),
      0.25,
    );
  }
  strike(m: Blow, kind: BlowKind, done: HitSet) {
    // called every active frame, each target once
    const dmg =
        (kind === 'heavy' ? (this.full ? m.fullDamage! : m.damage) : m.damage) *
        this.attackPower *
        (this.sharp > 0 ? PLAYER_CONFIG.deep : 1),
      big = kind === 'heavy' || this.sharp > 0 || (kind === 'attack' && this.combo === 2);
    for (const f of game.foes) {
      if (f.dead || f.hidden || done.has(f)) continue;
      const b = partOf(f, this),
        soft = b !== f;
      if (!this.reaches(f, b, m, kind)) continue;
      done.add(f);
      const r = f.hurt(soft ? dmg * PLAYER_CONFIG.soft : dmg, Math.atan2(b.y - this.y, b.x - this.x), {
        push: m.push,
        heavy: kind === 'heavy',
        big: big || soft,
        source: this,
        kind,
        spot: soft ? b : null,
      });
      if (r) {
        this.ammo = Math.min(this.ammoMax, this.ammo + (r === 'block' ? 0.1 : 0.34));
        freezeTime(r === 'kill' ? 0.085 : big || soft ? 0.075 : 0.042);
        shakeScreen(r === 'kill' ? 2.4 : big ? 2 : 0.8, 0.16);
        pushCamera(this.dir, r === 'kill' ? 5 : big ? 4 : 2);
        game.vib(big ? 26 : 14);
        if (r === 'block') {
          this.velocityX -= Math.cos(this.dir) * 5;
          this.velocityY -= Math.sin(this.dir) * 5;
        }
      }
    }
    // arrows and pots can be batted back
    for (const s of game.shots) {
      if (s.mine || s.done || done.has(s)) continue;
      const dx = s.x - this.x,
        dy = s.y - this.y,
        d = Math.hypot(dx, dy);
      if (d > m.reach + 0.5 || Math.abs(s.z - this.z - 0.7) > 1.4) continue;
      if (Math.abs(angleDifference(this.dir, Math.atan2(dy, dx))) > m.half + 0.35) continue;
      done.add(s);
      deflectShot(s, this);
    }
    strikeObjects(this, m, big, done);
  }
  fire(I: Input) {
    let a = I.aim !== null ? I.aim : I.tilt > 0.3 ? I.angle : this.dir,
      best = null,
      bs = 1e9,
      bz = 0;
    const cone = I.aim !== null ? 0.12 : 0.42;
    const cand = [
      ...game.foes.filter((f) => !f.dead && !f.hidden),
      ...shootableObjects().filter((t) => t.object.type !== 'plank' || game.seen.catch),
    ]; // nothing bends a shot towards the catch before one has read about it; a shot that is aimed there hits it all the same
    for (const f of cand) {
      const dx = f.x - this.x,
        dy = f.y - this.y,
        d = Math.hypot(dx, dy);
      if (d > 11) continue;
      const sa = Math.abs(angleDifference(a, Math.atan2(dy - f.z + this.z, dx))),
        da = I.aim !== null ? sa : Math.min(sa, Math.abs(angleDifference(a, Math.atan2(dy, dx))));
      if (da > cone + 0.35 / Math.max(d, 0.5) && !(I.aim === null && I.tilt <= 0.3 && f.alert && !f.lying)) continue;
      const zt = (f.fly ? [0] : [0.7, 1.2])
        .map((h) => f.z + h)
        .find((z) => game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.6, f.x, f.y, z - 0.06));
      if (zt === undefined) continue;
      const s = d * 0.25 + da * 6;
      if (s < bs) {
        bs = s;
        best = f;
        bz = zt;
      }
    }
    let vz = 0;
    const V = 19;
    if (best) {
      a = Math.atan2(best.y - this.y, best.x - this.x);
      const d = Math.hypot(best.y - this.y, best.x - this.x);
      vz = ((bz - (this.z + 0.65)) / Math.max(0.4, d)) * V;
    }
    this.dir = a;
    game.stats.shots = (game.stats.shots || 0) + 1;
    this.ammo -= 1;
    const c = Math.cos(a),
      s = Math.sin(a);
    game.shots.push({
      kind: 'bolt',
      mine: 1,
      x: this.x + c * 0.5,
      y: this.y + s * 0.5,
      z: this.z + 0.65,
      velocityX: c * V,
      velocityY: s * V,
      velocityZ: vz,
      radius: 0.16,
      life: 0.62,
      damage: PLAYER_CONFIG.shotDamage * this.attackPower,
      age: 0,
    });
    this.velocityX -= c * 3.4;
    this.velocityY -= s * 3.4;
    pushCamera(a + Math.PI, 1.5);
    game.sfx('shot', this.x, this.y, this.z);
    shakeScreen(1, 0.08);
    burstParticles(this.x + c * 0.7, this.y + s * 0.7, this.z + 0.65, 6, [0xffc35e, 0xfff2bf], {
      speed: 4,
      upSpeed: 0.5,
      life: 0.2,
      dir: a,
      spread: 1,
      glow: 1,
      gravity: 0,
    });
  }
  land(h: number) {
    const plunge = this.action === 'plunge';
    const w = wadingDepth(this.x, this.y, this.z);
    this.fell = h;
    let dmg = fallDamage(h, this.x, this.y, this.z);
    if (plunge) {
      this.landed = 1;
      this.landTime = this.actionTime;
      let hit = 0;
      const R = 1.7,
        D = clamp(42 + 13 * h, 50, 120) * this.attackPower;
      for (const f of game.foes) {
        if (f.dead || f.hidden) continue;
        const d = Math.hypot(f.x - this.x, f.y - this.y);
        if (
          d - f.radius < R &&
          Math.abs(f.z - this.z) < 2.4 &&
          game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.7, f.x, f.y, f.z + 0.7)
        ) {
          const r = f.hurt(D, Math.atan2(f.y - this.y, f.x - this.x), {
            push: 7,
            heavy: 1,
            big: 1,
            plunge: h,
            source: this,
            kind: 'plunge',
          });
          if (r) hit = 1;
        }
      }
      strikeObjects(this, { reach: R, half: 3.2 }, 1, new Set());
      if (hit) {
        dmg = 0;
        freezeTime(0.12);
        game.vib(50);
        pushCamera(Math.PI / 2, 5);
      } else dmg *= 0.7;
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
      game.sfx(h > 3.2 ? 'landH' : 'land', this.x, this.y, this.z, surfaceUnder(this));
      burstParticles(this.x, this.y, this.z, h > 2 ? 14 : 6, [0x9a92b0, 0xb6b0c6], {
        speed: h > 2 ? 3.4 : 2,
        upSpeed: 1.2,
        life: 0.4,
      });
      if (h > 2) shakeScreen(Math.min(5, h * 0.8), 0.2);
      if (w > 0.02) {
        game.sfx('splash', this.x, this.y, this.z);
        burstParticles(this.x, this.y, this.z + w, 18, [0xb9dcc8, 0xffffff], { speed: 3, upSpeed: 5, life: 0.6 });
      }
      this.set('idle');
      this.velocityX *= 0.4;
      this.velocityY *= 0.4;
      if (h > 1.2) this.squash(1.25, 0.75, 0.1);
    }
    if (dmg > 1) {
      this.health -= Math.round(dmg);
      this.flash = 0.12;
      game.hurtFlash = clamp(dmg / 40, 0.3, 1);
      game.vib(60);
      game.stats.fall = (game.stats.fall || 0) + dmg;
      if (this.health <= 0) this.die('fall');
      else if (!plunge && dmg > 9) {
        this.set('hurt');
        this.offEdge = 0;
      }
    }
  }
  catchLedge() {
    // a dash that ends just short still grabs on
    let b = null,
      bd = 9;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      for (const r of [0.25, 0.45, 0.62]) {
        const x = this.x + Math.cos(a) * r,
          y = this.y + Math.sin(a) * r,
          g = groundAt(x, y, this.z, 0.6);
        if (
          g > this.z - 0.5 &&
          r + Math.abs(angleDifference(a, this.dashDir)) * 0.12 < bd &&
          !game.geometry.isSolid(x, y, g + 0.5, g + 1.2)
        ) {
          bd = r + Math.abs(angleDifference(a, this.dashDir)) * 0.12;
          b = [x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, g];
        }
      }
    }
    if (b) {
      this.x = b[0];
      this.y = b[1];
      this.z = b[2];
      this.air = 0;
      this.velocityX = this.velocityY = 0;
    }
  }
  hurt(d: number, dir: number, o: PlayerHit = {}) {
    // returns true if it connected
    d *= PLAYER_CONFIG.blow * (1 + 0.3 * game.loop);
    if (this.dead || game.god || game.lock || game.grace > game.time) return false;
    if (this.invincible > 0 && !o.pierce) {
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
    this.health -= Math.round(d);
    this.lastHit = game.time;
    game.stats.taken = (game.stats.taken || 0) + d;
    game.stats.hits = (game.stats.hits || 0) + 1;
    this.flash = 0.14;
    this.charge = 0;
    this.bufferedButton = null;
    if (this.mask) wearMask(0);
    const p = o.push ?? 6;
    this.offEdge = !!o.edge;
    this.velocityX = Math.cos(dir) * p;
    this.velocityY = Math.sin(dir) * p;
    if (!this.air) {
      this.set('hurt');
      this.knockedDown = p >= PLAYER_CONFIG.down.push ? 1 : 0;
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
    if (this.health <= 0) this.die('hit', o.attacker);
    return true;
  }
  die(why: DeathCause, by?: Foe | null) {
    if (this.dead) return;
    this.health = 0;
    this.dead = 1;
    this.deadTime = 0;
    this.deathCause = why;
    this.set('die');
    recordDeath(why, by);
  }
  startClimb(l: Ladder, top: number) {
    this.set('climb');
    this.edge = this.look = null;
    this.edgeTime = 0;
    this.slide = 0;
    this.ladder = l;
    this.velocityX = this.velocityY = this.velocityZ = 0;
    this.air = 0;
    this.x = l.x + 0.5;
    this.y = l.y + 0.34;
    this.z = top ? l.topZ - 0.5 : l.bottomZ + 0.3;
    this.dir = -Math.PI / 2;
    game.sfx('grab', this.x, this.y, this.z);
  }
  leaveLadder() {
    this.ladder = null;
    this.set('idle');
  }
  climb(l: Ladder, I: Input, dt: number) {
    if (this.bufferedButton === 'dash') {
      this.bufferedButton = null;
      this.slide = 1;
    }
    let v = 0;
    if (this.slide) {
      v = -11;
      if (I.tilt > 0.4 && Math.sin(I.angle) < -0.4) this.slide = 0;
    } else if (I.tilt > 0.25) v = -Math.sin(I.angle) * 4.6 * I.tilt;
    this.z += v * dt;
    this.stridePhase += Math.abs(v) * dt * 3.4;
    this.stepDistance += Math.abs(v) * dt;
    if (this.stepDistance > 0.55) {
      this.stepDistance = 0;
      game.sfx('rung', this.x, this.y, this.z);
    }
    this.x = l.x + 0.5;
    this.y = l.y + 0.34;
    this.velocityX = this.velocityY = 0;
    if (this.z >= l.topZ - 0.12) {
      this.slide = 0;
      this.y = l.y - 0.42;
      this.z = l.topZ;
      this.leaveLadder();
      this.velocityY = -2;
    } else if (this.z <= l.bottomZ + 0.04) {
      this.slide = 0;
      this.z = l.bottomZ;
      this.y = l.y + 0.5;
      this.leaveLadder();
      if (groundAt(this.x, this.y, this.z) > this.z - 0.5) game.sfx('land', this.x, this.y, this.z);
    }
    this.cloth(dt);
  }
  cloth(dt: number) {
    // scarf: a short verlet-like chain in world space
    const S = this.scarf,
      fx = Math.cos(this.dir),
      fy = Math.sin(this.dir);
    const hx = this.x - fx * 0.12,
      hy = this.y - fy * 0.1,
      hz = this.z + (this.action === 'rest' ? 0.55 : this.action === 'die' ? 0.3 : 0.92);
    S[0].x = hx;
    S[0].y = hy;
    S[0].z = hz;
    const seg = 0.15;
    const w = game.wind || 0.6;
    for (let i = 1; i < S.length; i++) {
      const s = S[i],
        p = S[i - 1];
      s.velocityX += (Math.sin(game.time * 5.2 + i * 0.75) * 2.2 * w + w * 2.4) * dt * 3;
      s.velocityY += Math.cos(game.time * 4.1 + i * 0.6) * 1.5 * w * dt * 3;
      s.velocityZ -= 9 * dt;
      const k = Math.exp(-5.5 * dt);
      s.velocityX *= k;
      s.velocityY *= k;
      s.velocityZ *= k;
      let nx = s.x + s.velocityX * dt,
        ny = s.y + s.velocityY * dt,
        nz = s.z + s.velocityZ * dt;
      const dx = nx - p.x,
        dy = ny - p.y,
        dz = nz - p.z,
        d = Math.hypot(dx, dy, dz) || 1e-4;
      if (d > seg) {
        const q = seg / d;
        nx = p.x + dx * q;
        ny = p.y + dy * q;
        nz = p.z + dz * q;
      }
      if (nz < this.z + 0.08 && !this.air) nz = this.z + 0.08;
      if (i < 5 && Math.hypot(nx - this.x, ny - this.y) < 0.16) {
        nx -= fx * 0.03;
        ny -= fy * 0.03;
      }
      s.velocityX = ((nx - s.x) / dt) * 0.92;
      s.velocityY = ((ny - s.y) / dt) * 0.92;
      s.velocityZ = ((nz - s.z) / dt) * 0.92;
      s.x = nx;
      s.y = ny;
      s.z = nz;
    }
    const sp = 1 - Math.exp(-14 * dt);
    this.hem[0] = lerp(this.hem[0], clamp(-this.velocityX * 0.42, -3, 3), sp);
    this.hem[1] = lerp(this.hem[1], clamp(-this.velocityY * 0.2, -1.4, 1.4), sp);
  }
}
