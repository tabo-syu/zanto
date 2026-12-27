// 主人公。入力を受け取って、動きと攻撃を進める
import { angDiff, approach, TAU, angLerp, clamp, sat, lerp } from '../../math/numbers';
import { PLACES as PL } from '../../stage/places';
import { pullToLadder, findLadderTop, findLadderFoot } from '../objects/ladders';
import {
  surfaceUnder,
  isInMud,
  groundAt,
  mushroomAt,
  GRAV,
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
import { PC } from './player_config';
import { G, rnd } from '../game_state';
import { partOf } from '../foes/foe';
import { burstParticles, addEffect, freezeTime, addRing, shakeScreen, pushCamera } from '../effects';
import { launchFlame, deflectShot } from '../projectiles';
import type { Foe } from '../foes/foe';
import type {
  Body,
  PlayerAct,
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
  vx = 0;
  vy = 0;
  vz = 0;
  r = 0.3;
  h = 1.35;
  dir = 0;
  air = 0;
  fz = 0;
  guard: Flag = 1;
  float = 0;
  act: PlayerAct = 'idle';
  at = 0;
  ph = 0;
  combo = 0;
  hp = 100;
  st = 100;
  ammo = 4;
  drops = 3;
  inv = 0;
  stDelay = 0;
  edgeT = 0;
  edge: EdgeLook | null = null;
  chg = 0;
  chgOn = 0;
  buf: Button | null = null;
  bufT = 0;
  scarf: ScarfKnot[] = [];
  hem: Vec2 = [0, 0];
  blink = 0;
  stepD = 0;
  dead = 0;
  safe: Vec3 = [0, 0, 0];
  safeT = 0;
  sparks = 0;
  mudT = 0;
  lastHit = 0;
  combT = 0;
  flash = 0;
  lampK = 1;
  lv: Record<Growth, number> = { hp: 0, st: 0, at: 0 };
  dropMax = 3;
  ammoMax = 4;
  /** 拾った大事な物 */
  has: Partial<Record<ItemKind, number>> = {};
  doll = 0;
  // ここから下は、その動きを始める時に入る
  declare hitSet: HitSet | null;
  declare fired: number;
  declare mv: Blow;
  declare swung: number;
  declare full: boolean;
  declare dashDir: number;
  declare back: boolean;
  declare perf: number;
  declare lad: Ladder | null;
  declare slide: number;
  declare hang: number;
  declare landed: number;
  declare landT: number;
  declare fell: number;
  declare offEdge: Flag;
  declare dashEnd: number;
  declare healT: number;
  declare deadT: number;
  declare why: DeathCause;
  // 一度もその動きをしていなければ、まだない
  declare look?: EdgeLook | null;
  declare calm?: boolean;
  declare mask?: number;
  declare drown?: number;
  declare dn?: number;
  declare cap?: Prop;
  declare lowT?: number;
  declare wantAtk?: number;
  declare gapped?: number;
  declare ghosts?: number;
  declare shotCd: number;
  declare dashCd: number;
  declare held: number;
  declare sharp: number;
  declare aimed: number;
  // 伸び縮み。sqD: 長さ、sqT: 残り
  declare sqT: number;
  declare sqD: number;
  declare sx0: number;
  declare sy0: number;
  declare nx?: number;
  declare ny?: number;
  constructor() {
    for (let i = 0; i < 11; i++) this.scarf.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
  }
  get hpMax() {
    return 100 + this.lv.hp * 12;
  }
  get stMax() {
    return PC.sta.base + this.lv.st * PC.sta.lv;
  }
  get atk() {
    return 1 + this.lv.at * 0.08;
  }
  get busy() {
    return !['idle', 'run', 'charge'].includes(this.act);
  }
  set(act: PlayerAct) {
    this.act = act;
    this.at = 0;
    this.hitSet = null;
    this.fired = 0;
  }
  spend(c: number) {
    const S = PC.sta;
    this.st = Math.max(S.floor, this.st - c);
    this.stDelay = this.calm ? S.calmWait : this.st <= 0 ? S.out : S.wait;
  }
  place(x: number, y: number, z: number, d?: number) {
    this.x = x;
    this.y = y;
    this.z = z;
    if (d !== undefined) this.dir = d;
    this.vx = this.vy = this.vz = 0;
    this.air = 0;
    this.safe = [x, y, z];
    for (const s of this.scarf) {
      s.x = x;
      s.y = y;
      s.z = z + 0.8;
      s.vx = s.vy = s.vz = 0;
    }
  }
  // direction an attack should take: aim device > stick > facing, then bent towards a close target
  aimDir(I: Input, reach: number, cone: number) {
    let a = I.aim !== null ? I.aim : I.mag > 0.3 ? I.ang : this.dir;
    let best = null,
      bs = 1e9;
    for (const f of G.foes) {
      if (f.dead || f.hidden) continue;
      const b = partOf(f, this),
        dx = b.x - this.x,
        dy = b.y - this.y,
        d = Math.hypot(dx, dy) - b.r;
      if (d > reach || Math.abs(b.z - this.z) > 1.8) continue;
      const da = Math.abs(angDiff(a, Math.atan2(dy, dx)));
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
    this.buf = k;
    this.bufT = 0.25;
  }
  squash(sx: number, sy: number, t: number) {
    this.sx0 = sx;
    this.sy0 = sy;
    this.sqT = this.sqD = t;
  }
  can() {
    return this.st > 0;
  }
  // 回避を始められるか
  freeDash(go: Gait) {
    return this.buf === 'dash' && this.can() && !this.air && !go.mud && this.dashCd <= 0;
  }
  startDash(I: Input, go: Gait) {
    this.buf = null;
    this.set('dash');
    this.back =
      I.mag <= 0.25 &&
      G.foes.some(
        (f) =>
          f.alert &&
          !f.dead &&
          !f.hidden &&
          Math.abs(f.z - this.z) < 1.5 &&
          Math.hypot(f.x - this.x, f.y - this.y) < 3.4 &&
          Math.abs(angDiff(this.dir, Math.atan2(f.y - this.y, f.x - this.x))) < 1.2,
      );
    this.dashDir = I.mag > 0.25 ? I.ang : this.back ? this.dir + Math.PI : this.dir;
    if (!this.back) this.dir = this.dashDir;
    const V0 = PC.dashV * (this.back ? 0.76 : 1);
    this.vx = Math.cos(this.dashDir) * V0;
    this.vy = Math.sin(this.dashDir) * V0;
    go.steer = 0;
    this.float = this.back ? 0 : 1;
    this.guard = this.back ? 1 : 0;
    this.squash(0.82, 1.14, 0.06);
    this.inv = Math.max(this.inv, PC.dashI);
    this.spend(PC.dashC);
    this.chg = 0;
    this.wantAtk = 0;
    G.sfx('dash', this.x, this.y, this.z);
    burstParticles(this.x, this.y, this.z + 0.1, 7, [0xb9b0c8, 0x8d86a6], {
      sp: 3,
      up: 1.4,
      life: 0.35,
      dir: this.dashDir + Math.PI,
      spread: 1.4,
    });
    this.ghosts = 0;
    this.perf = 0;
    G.stats.dash = (G.stats.dash || 0) + 1;
  }
  // 持久力の増減
  breathe(dt: number) {
    if (this.act === 'charge') {
      this.st -= PC.sta.hold * dt;
      if (this.st <= 0) {
        this.st = 0;
        this.stDelay = PC.sta.out;
        this.set('idle');
        this.chg = 0;
        G.sfx('empty', this.x, this.y, this.z);
      }
    } else if (this.stDelay > 0) this.stDelay -= dt;
    else this.st = Math.min(this.stMax, this.st + (this.calm ? PC.sta.calm : PC.sta.rate) * dt);
  }

  // 押されたボタンを少しの間おぼえておき、動けるようになったら使う
  readButtons(I: Input, dt: number) {
    if ((I.atk || I.dash) && this.st <= 0) {
      G.show('breath');
      G.sfx('empty', this.x, this.y, this.z);
      if (!G.seen.breath && !G.lock) {
        G.seen.breath = 1;
        G.say('持久力が切れると 剣も回避も 出せない\n離れて 息を整える', 3.6);
      }
    }
    if (I.atk) this.buffer('atk');
    if (I.dash) this.buffer('dash');
    if (I.shoot) this.buffer('shoot');
    if (I.heal) this.buffer('heal');
    if (
      this.bufT > 0 &&
      !(this.act === 'hurt' && this.buf === 'dash') &&
      !(this.act === 'light' && this.buf === 'heal')
    ) {
      this.bufT -= dt;
      if (this.bufT <= 0) this.buf = null;
    }
  }

  inDash(I: Input, go: Gait) {
    const u = this.at / PC.dashT;
    if (this.buf === 'atk' && this.can()) {
      this.wantAtk = 1;
      this.buf = null;
    }
    if (this.z - groundAt(this.x, this.y, this.z, 0.3) > 0.8) this.gapped = 1;
    if (u >= 1) {
      if (this.gapped && this.z - groundAt(this.x, this.y, this.z, 0.3) < 0.3) G.stats.leap = 1;
      this.gapped = 0;
      this.float = 0;
      this.vx *= 0.25;
      this.vy *= 0.25;
      if (this.wantAtk) this.attack('thrust', I);
      else this.set(I.mag > 0.2 ? 'run' : 'idle');
      this.dashEnd = 1;
      this.dashCd = 0.066;
      this.squash(1.14, 0.88, 0.07);
      const g = groundAt(this.x, this.y, this.z);
      if (g < this.z - 0.6) this.catchLedge();
    } else {
      const v = PC.dashV * (this.back ? 0.76 : 1) * (1 - 0.55 * u * u);
      this.vx = Math.cos(this.dashDir) * v;
      this.vy = Math.sin(this.dashDir) * v;
      this.float = this.back ? 0 : 1;
      this.guard = this.back ? 1 : 0;
      go.steer = 0;
      if ((this.ghosts || 0) * 0.035 < this.at) {
        this.ghosts = (this.ghosts || 0) + 1;
        addEffect({ k: 'ghost', x: this.x, y: this.y, z: this.z, dir: this.dir, life: 0.26 });
      }
    }
  }

  // 刃が出る瞬間
  swing(A: BlowKind, m: Blow) {
    if (!this.swung) {
      this.swung = 1;
      addEffect({
        k: 'slash',
        src: this,
        dir: this.dir,
        act: A,
        combo: this.combo,
        r: m.reach,
        life: A === 'heavy' ? 0.26 : 0.17,
        sgn: A === 'atk' && this.combo === 1 ? -1 : 1,
        amber: A === 'heavy' ? this.full : this.sharp > 0,
      });
      if (A === 'heavy' && this.full && this.has.flint) launchFlame(this);
      G.sfx(
        A === 'heavy' ? 'swingH' : A === 'thrust' ? 'thrust' : this.combo === 2 ? 'swing3' : 'swing',
        this.x,
        this.y,
        this.z,
      );
    }
  }

  // 斬り、突き、溜め攻撃
  inBlow(I: Input, A: BlowKind, go: Gait, dt: number) {
    const m = this.mv,
      tot = m.s + m.a + m.r;
    go.steer = 0.12;
    go.spd *= 0.5;
    const active = this.at >= m.s && this.at < m.s + m.a;
    if (this.at < m.s + m.a) {
      const v =
        (m.lunge / (m.s + m.a)) *
        (G.foes.some(
          (f) =>
            !f.dead &&
            !f.hidden &&
            !f.fly &&
            Math.hypot(f.x - this.x, f.y - this.y) < f.r + 0.7 &&
            Math.abs(f.z - this.z) < 1.5 &&
            Math.abs(angDiff(this.dir, Math.atan2(f.y - this.y, f.x - this.x))) < 1,
        )
          ? 0.1
          : 1);
      this.vx = Math.cos(this.dir) * v;
      this.vy = Math.sin(this.dir) * v;
      go.steer = 0;
    } else {
      this.vx = approach(this.vx, 0, 40 * dt);
      this.vy = approach(this.vy, 0, 40 * dt);
    }
    if (active || (this.at >= m.s && !this.swung)) {
      this.swing(A, m);
      this.strike(m, A, this.hitSet!);
    }
    if (this.at >= m.s + m.a && this.freeDash(go)) this.startDash(I, go);
    else if (this.at > m.s + m.a && I.atkHeld && A !== 'heavy' && this.held > PC.chargeAt && this.can()) {
      if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
      this.set('charge');
      this.chg = 0;
    } else if (
      this.at > m.s + m.a + (A === 'atk' && this.combo === 2 ? 0.2 : 0.02) &&
      this.buf === 'atk' &&
      this.can() &&
      A !== 'heavy'
    )
      this.attack('atk', I);
    else if (this.at >= tot) {
      if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
      this.set(I.mag > 0.2 ? 'run' : 'idle');
      this.combT = 0.28;
    }
  }

  inCharge(I: Input, go: Gait) {
    go.spd *= 0.42;
    this.chg = Math.min(1, this.at / PC.chargeFull);
    if (this.chg >= 1 && !this.fired) {
      this.fired = 1;
      G.sfx('chargeOk', this.x, this.y, this.z);
      this.flash = 0.1;
      freezeTime(0.034);
      G.vib(12);
      addRing(this.x, this.y, this.z + 0.1, 1.7, 0xffc35e, 0.26, 3);
    }
    if ((G.frame & 3) === 0) {
      const a = rnd(TAU);
      G.part(
        this.x + Math.cos(a) * 1.1,
        this.y + Math.sin(a) * 1.1,
        this.z + 0.2,
        -Math.cos(a) * 4,
        -Math.sin(a) * 4,
        1.5,
        0.24,
        1,
        this.chg >= 1 ? 0xffc35e : 0x6ff0ec,
        { g: 0, em: 1, floor: 0 },
      );
    }
    if (this.freeDash(go)) this.startDash(I, go);
    else if (this.buf === 'shoot' && this.ammo >= 1 && this.shotCd <= 0) {
      this.buf = null;
      this.set('shoot');
      this.shotCd = PC.shotCd;
    } else if (this.buf === 'heal' && this.drops > 0 && this.hp < this.hpMax) {
      this.buf = null;
      this.set('heal');
      G.sfx('drink', this.x, this.y, this.z);
    } else if (!I.atkHeld) {
      this.full = this.chg >= 1;
      this.attack('heavy', I);
    }
  }

  inShoot(I: Input, go: Gait) {
    go.spd *= 0.55;
    if (this.at < 0.13) go.steer = 0.12;
    if (!this.fired && this.at > 0.05) {
      this.fired = 1;
      this.fire(I);
    }
    if (this.at > 0.1 && this.freeDash(go)) this.startDash(I, go);
    else if (this.at > 0.2) this.set('idle');
  }

  inHeal(I: Input, go: Gait) {
    go.spd *= 0.38;
    if (!this.fired && this.at > PC.healAt) {
      this.fired = 1;
      this.drops--;
      this.hp = Math.min(this.hpMax, this.hp + PC.healHp);
      G.sfx('heal', this.x, this.y, this.z);
      burstParticles(this.x, this.y, this.z + 0.6, 16, [0xffc35e, 0xfff2bf, 0xec8a32], {
        sp: 1.6,
        up: 4,
        life: 0.8,
        g: -0.12,
        em: 1,
        floor: 0,
      });
      G.stats.heals = (G.stats.heals || 0) + 1;
      this.flash = 0.055;
      this.healT = 0.34;
      addRing(this.x, this.y, this.z + 0.08, 2, 0xffc35e, 0.26, 4);
      G.vib(18);
    }
    if (this.at > PC.healAt + 0.08 && this.freeDash(go)) this.startDash(I, go);
    else if (this.at > PC.healT) this.set('idle');
  }

  inHurt(I: Input, go: Gait, dt: number) {
    const H = this.dn ? PC.down : PC.flinch;
    go.steer = 0;
    this.vx = approach(this.vx, 0, 26 * dt);
    this.vy = approach(this.vy, 0, 26 * dt);
    this.guard = !this.offEdge;
    if (this.at > H.dash && this.freeDash(go)) this.startDash(I, go);
    else if (this.at > H.t) {
      this.dn = 0;
      this.set('idle');
    }
  }

  inPlunge(I: Input, go: Gait, dt: number) {
    go.steer = 0;
    if (this.hang > 0) {
      this.hang -= dt;
      this.vz = Math.max(0.2, this.vz);
      if (this.hang <= 0) this.vz = -24;
    }
    this.vx *= 0.9;
    this.vy *= 0.9;
    this.guard = 0;
    if (!this.air && this.at > 0.02 && !this.landed) {
      this.landed = 1;
    }
    if (this.landed && this.at > this.landT + 0.26) this.set('idle');
    if (this.landed && this.freeDash(go)) this.startDash(I, go);
  }

  inFall(go: Gait) {
    go.steer = this.aimed > 0 ? 0.04 : 0.22;
    if (this.buf === 'atk' && this.air) {
      const g = groundAt(this.x, this.y, this.z, 0.1);
      if (this.z - g > 1.1) {
        this.buf = null;
        this.set('plunge');
        this.vz = 1.5;
        this.hang = 0.084;
        this.landed = 0;
        this.squash(0.86, 1.16, 0.1);
        G.sfx('plunge', this.x, this.y, this.z);
      }
    }
  }

  // 立っている時と走っている時
  inWalk(I: Input, go: Gait) {
    // idle / run
    if (this.buf === 'dash' && go.mud && this.can()) {
      this.buf = null;
      G.sfx('mud', this.x, this.y, this.z);
      this.squash(1.18, 0.82, 0.16);
      burstParticles(this.x, this.y + 0.1, this.z + 0.05, 9, [0x6a4a52, 0x4a3348, 0x8d6a62], {
        sp: 2.2,
        up: 2.6,
        life: 0.45,
        size: 2,
      });
      if (!G.seen.mud) {
        G.seen.mud = 1;
        G.say('ぬかるみでは 回避できない', 2.4);
      }
    }
    if (this.freeDash(go)) this.startDash(I, go);
    else if (this.buf === 'atk' && this.can()) this.attack('atk', I);
    else if (this.buf === 'shoot' && this.shotCd <= 0) {
      this.buf = null;
      if (this.ammo >= 1) {
        this.set('shoot');
        this.shotCd = PC.shotCd;
      } else {
        G.sfx('empty', this.x, this.y, this.z);
        if (!G.seen.ammo) {
          G.seen.ammo = 1;
          G.say('光弾は 剣を当てるたびに\n少しずつ 戻る', 3.2);
        }
      }
    } else if (this.buf === 'heal') {
      this.buf = null;
      if (this.drops > 0 && this.hp < this.hpMax) {
        this.set('heal');
        G.sfx('drink', this.x, this.y, this.z);
      } else G.sfx('empty', this.x, this.y, this.z);
    }
    if (this.act === 'idle' && I.mag > 0.15) this.set('run');
    if (this.act === 'run' && I.mag <= 0.15) this.set('idle');
  }

  // スティックの向きへ速度を変え、はしごの前へ寄せる
  steer(I: Input, go: Gait, dt: number) {
    // --- steering
    if (go.steer > 0) {
      const tx = Math.cos(I.ang || 0) * I.mag * go.spd,
        ty = Math.sin(I.ang || 0) * I.mag * go.spd;
      const rate = (I.mag > 0.1 ? PC.acc : PC.dec) * go.steer * dt;
      const dx = tx - this.vx,
        dy = ty - this.vy,
        d = Math.hypot(dx, dy);
      if (d <= rate) {
        this.vx = tx;
        this.vy = ty;
      } else {
        this.vx += (dx / d) * rate;
        this.vy += (dy / d) * rate;
      }
      if (I.mag > 0.15 && go.steer === 1) this.dir = angLerp(this.dir, I.ang, 1 - Math.exp(-26 * dt));
    }
    const pull = go.steer === 1 && I.mag > 0.4 && !this.air && this.act === 'run' ? pullToLadder(this, I) : null;
    if (pull) {
      const [dx, dy] = pull;
      this.vx = clamp(dx * 9, -4.4, 4.4);
      if (Math.abs(dx) > 0.6 && dy < 0.7) this.vy = Math.max(0, 0.1 - dy) * 6;
      else if (Math.abs(dx) > 0.3) this.vy *= 0.8; // beside its foot you slide in front of it first
    }
  }

  // きのこの上に落ちると跳ねる
  bounce(I: Input) {
    if (this.air && this.vz < -1) {
      const q = mushroomAt(this.x, this.y, this.z);
      if (q && this.z > q.z + 1.1 && this.z < q.z + 2.3) {
        const v = Math.min(10.2, -this.vz * 0.8),
          dx = this.x - q.x,
          dy = this.y - q.y,
          d = Math.hypot(dx, dy) || 1;
        q.boing = G.time;
        q.bk = 1;
        this.aimed = 0;
        this.z = q.z + 2;
        if (v > 5) {
          this.vz = v;
          this.set('fall');
          this.squash(1.3, 0.7, 0.12);
          shakeScreen(2, 0.15);
          G.vib(20);
        } else {
          this.vz = 3;
          this.vx += (I.mag > 0.2 ? Math.cos(I.ang) : dx / d) * 3;
          this.vy += (I.mag > 0.2 ? Math.sin(I.ang) : dy / d) * 3;
        }
        this.fz = this.z + (this.vz * this.vz) / (2 * GRAV);
        G.sfx('mush', this.x, this.y, this.z);
        burstParticles(this.x, this.y, this.z, 16, [0x9fb0fa, 0xd8e0ff, 0x7486e0], {
          sp: 3.4,
          up: 3,
          life: 0.9,
          g: 0.1,
          em: 1,
          sway: 2,
        });
      }
    }
  }

  nudgeMush(m: MoveResult) {
    if (m.solid && this.act === 'run' && G.L.mushes)
      for (const q of G.L.mushes)
        if (
          !(q.boing! > G.time - 0.7) &&
          Math.abs(q.z - this.z) < 0.5 &&
          Math.hypot(q.x - this.x, q.y - this.y) < 0.95
        ) {
          q.boing = G.time;
          q.bk = 0.4;
          G.sfx('hop', q.x, q.y, q.z);
        } // it gives when you walk into it: a hint what it is good for
  }

  leanOnEdge(I: Input, m: MoveResult, dt: number) {
    // --- edges: lean on one for a moment to hop down
    this.edge = null;
    if (m.edge && !this.air && I.mag > 0.5 && (this.act === 'run' || this.act === 'idle')) {
      const l = Math.hypot(...m.edge) || 1,
        nx = m.edge[0] / l,
        ny = m.edge[1] / l;
      const push = Math.cos(I.ang) * nx + Math.sin(I.ang) * ny;
      if (push > 0.55 && !G.geo.solid3(this.x + nx * 1.05, this.y + ny * 1.05, this.z + 0.35, this.z + 1)) {
        const cap = mushroomAhead(this, nx, ny),
          lx = cap ? cap.x : this.x + nx * 1.05,
          ly = cap ? cap.y : this.y + ny * 1.05,
          g = cap ? cap.z + 1.95 : groundAt(lx, ly, this.z - 0.5, 0.1),
          wet = cap ? null : g > -90 ? deepWaterAt(lx, ly, g + 0.01) : 0,
          h = this.z - g,
          loss = cap ? 0 : wet ? this.hp : fallDamage(h, lx, ly, g),
          dead = loss >= this.hp,
          veil = isHiddenByMist(this, g),
          need = dead || veil ? 0.85 : loss ? 0.42 : 0.24; // the worse the fall, the longer you must mean it
        this.edge = {
          nx,
          ny,
          x: lx,
          y: ly,
          z: wet ?? g,
          h,
          loss,
          dead,
          veil,
          wet: !!wet,
          cap: !!cap,
          k: sat(this.edgeT / need),
          leap:
            h > 0.7 &&
            [2.45, 2.75].some(
              (q) => Math.abs(groundAt(this.x + nx * q, this.y + ny * q, this.z, 0.5) - this.z) < 0.55,
            ) &&
            !G.objs.some((l) => l.t === 'ladder' && Math.hypot(l.x + 0.5 - this.x, l.y - this.y) < 2.4),
        };
        /* leap: there is ground at this height again behind a gap that a dash crosses */ if (
          loss &&
          !veil &&
          this.edgeT < 0.1 &&
          this.edgeT + dt >= 0.1
        ) {
          burstParticles(
            this.x + nx * 0.45,
            this.y + ny * 0.45,
            this.z + 0.05,
            dead ? 7 : 4,
            [0x8c87a4, 0x6b6686, 0xb6b0c6],
            {
              sp: 0.9,
              up: 0.5,
              life: 0.9,
            },
          );
          G.sfx('tick', this.x, this.y, this.z);
          if (dead) G.vib(10);
        }
        this.edgeT += dt;
        const lad = findLadderTop(this);
        if (lad) {
          this.edgeT = 0;
          this.edge = null;
          this.startClimb(lad, 1);
        } else if (this.edgeT > need) {
          this.edgeT = 0;
          this.vx = nx * 3.7;
          this.vy = ny * 3.7;
          if (cap) {
            const H = h + 0.17,
              T = (3.2 + Math.sqrt(2 * GRAV * H)) / GRAV;
            this.vx = (cap.x - this.x) / T;
            this.vy = (cap.y - this.y) / T;
            this.aimed = T + 0.15;
            this.cap = cap;
          }
          this.air = 1;
          this.fz = this.z;
          this.vz = 3.2;
          this.set('fall');
          G.sfx('hop', this.x, this.y, this.z);
        }
      } else this.edgeT = 0;
    } else if (!m.edge) this.edgeT = 0;
  }

  lookOverEdge() {
    // standing at an edge and looking over it: where you would land shows before you lean
    if (this.edge || this.air || G.ob.s4.mov || G.ob.well.mov) this.look = null;
    else if (G.frame % 5 === 0) {
      this.look = null;
      const c = Math.cos(this.dir),
        s = Math.sin(this.dir);
      if (
        (this.act === 'idle' || this.act === 'run') &&
        Math.hypot(this.vx, this.vy) < 1.6 &&
        groundAt(this.x + c * 0.66, this.y + s * 0.66, this.z) < this.z - 0.7 &&
        !G.geo.solid3(this.x + c * 0.66, this.y + s * 0.66, this.z + 0.35, this.z + 1) &&
        !G.geo.solid3(this.x + c * 1.05, this.y + s * 1.05, this.z + 0.35, this.z + 1) &&
        !findLadderTop(this)
      ) {
        const cap = mushroomAhead(this, c, s),
          x = cap ? cap.x : this.x + c * 1.05,
          y = cap ? cap.y : this.y + s * 1.05,
          g = cap ? cap.z + 1.95 : groundAt(x, y, this.z - 0.5, 0.1),
          wet = cap ? null : g > -90 ? deepWaterAt(x, y, g + 0.01) : 0,
          h = this.z - g,
          loss = cap ? 0 : wet ? this.hp : fallDamage(h, x, y, g);
        if (h > 0.7)
          this.look = {
            nx: c,
            ny: s,
            x,
            y,
            z: wet ?? g,
            h,
            loss,
            dead: loss >= this.hp,
            veil: isHiddenByMist(this, g),
            wet: !!wet,
            cap: !!cap,
            k: 0,
          };
      }
    }
  }

  // 水に落ちる、谷底へ落ちる
  hazards() {
    // --- hazards
    const dw = deepWaterAt(this.x, this.y, this.z);
    if (dw !== null && !this.dead) {
      burstParticles(this.x, this.y, dw, 24, [0xb9dcc8, 0x76a8a8, 0xffffff], { sp: 4, up: 6, life: 0.7 });
      G.sfx('splash', this.x, this.y, dw);
      this.drown = 1;
      this.die('water');
    }
    if (this.z < PL.bottom && !this.dead) {
      this.die('fall');
    }
  }

  footsteps(go: Gait, dt: number) {
    const sp = Math.hypot(this.vx, this.vy);
    if (this.act === 'run') {
      this.ph += sp * dt * 3.1;
      this.stepD += sp * dt;
      if (this.stepD > 1.02) {
        this.stepD = 0;
        G.sfx('step', this.x, this.y, this.z, surfaceUnder(this));
        if (go.wade > 0.02) {
          burstParticles(this.x, this.y, this.z + go.wade, 5, [0xb9dcc8, 0xffffff], { sp: 1.6, up: 2.4, life: 0.35 });
        } else if (go.mud)
          burstParticles(this.x, this.y + 0.1, this.z + 0.05, 4, [0x6a4a52, 0x4a3348, 0x8d6a62], {
            sp: 1.3,
            up: 2.1,
            life: 0.4,
            size: 2,
          });
        else if (rnd() < 0.6)
          burstParticles(this.x, this.y, this.z, 2, 0x9a92b0, { sp: 0.8, up: 0.8, life: 0.3, size: 1 });
      }
    }
  }

  // 落ちた時に戻す、足もとの確かな場所
  rememberFooting(dt: number) {
    if (!this.air && !this.float && this.act !== 'hurt') {
      this.safeT += dt;
      const b = G.geo.lastSpan;
      if (this.safeT > 0.3 && !(b && b.dyn) && !gearAt(this.x, this.y, this.z)) {
        this.safeT = 0;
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
    this.vx = this.vy = 0;
    if (G.frame % 2 === 0) {
      const a = this.at * 9 + G.frame,
        r = 1.5 * (1 - this.at / PC.ember.t) + 0.2;
      G.part(
        this.x + Math.cos(a) * r,
        this.y + Math.sin(a) * r * 0.7,
        this.z + 0.1,
        -Math.cos(a),
        -Math.sin(a),
        2.6 + this.at * 2,
        0.8,
        1,
        rnd() < 0.5 ? 0xffc35e : 0xfff2bf,
        { g: -0.04, em: 1, floor: 0 },
      );
    }
    if (I.mag > 0.6 && this.at < PC.ember.t * 0.6 && this.at > 0.25) {
      this.set('idle');
      return;
    }
    if (this.at > PC.ember.t) arriveHome();
    this.cloth(dt);
  }

  // 面を着けている間は体力が減っていく。何かしようとすると外れる。使える入力を返す
  wearMask(I: Input, dt: number) {
    if (I.atk || I.dash || I.shoot || I.heal) {
      wearMask(0);
      this.buf = null;
      I = { ...I, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0 };
    } else if (!G.lock) {
      this.hp -= PC.mask.drain * dt;
      if (this.hp <= 0) {
        this.die('mask');
        return I;
      }
      if (G.frame % 9 === 0)
        G.part(
          this.x + rnd(0.4) - 0.2,
          this.y,
          this.z + 1.9,
          rnd(0.6) - 0.3,
          0,
          1.6,
          0.9,
          1,
          rnd() < 0.5 ? 0xff2a6e : 0xffc35e,
          { g: -0.03, em: 1, floor: 0, sway: 3 },
        );
    }
    return I;
  }
  countDown(dt: number) {
    this.at += dt;
    this.inv = Math.max(0, this.inv - dt);
    this.flash = Math.max(0, this.flash - dt);
    this.combT = Math.max(0, this.combT - dt);
    this.shotCd = Math.max(0, (this.shotCd || 0) - dt);
    if (this.sharp > 0 && !(this.act === 'atk' || this.act === 'thrust' || this.act === 'heavy')) this.sharp -= dt;
    if (G.frame % 6 === 0)
      this.calm =
        !G.bossOn &&
        !G.foes.some(
          (f) => f.alert && !f.dead && !f.hidden && f.st !== 'return' && Math.hypot(f.x - this.x, f.y - this.y) < 14,
        ); // nobody is after you
  }
  step(I: Input, dt: number) {
    // I: {mag, ang, aim, atk, atkHeld, dash, shoot, heal, use}
    this.countDown(dt);
    this.breathe(dt);
    if (this.dead) {
      this.vx *= 0.86;
      this.vy *= 0.86;
      this.guard = 1;
      if (!this.drown) moveBody(this, dt);
      else this.z -= dt * 1.5;
      this.cloth(dt);
      return;
    }
    this.readButtons(I, dt);
    this.sqT = Math.max(0, (this.sqT || 0) - dt);
    this.dashCd = Math.max(0, (this.dashCd || 0) - dt);
    if (this.mask) {
      I = this.wearMask(I, dt);
      if (this.dead) return;
    }
    if (G.lock) {
      I = { mag: 0, ang: 0, aim: null };
      this.buf = null;
    }
    this.held = I.atkHeld ? (this.held || 0) + dt : 0;
    const A = this.act;
    const mud = isInMud(this.x, this.y, this.z),
      wade = wadingDepth(this.x, this.y, this.z);
    // この tick の歩き方。spd: 速さの上限、steer: 向きを変えられる度合い（0 なら動作が速度を決める）
    const go = { mud, wade, steer: 1, spd: (this.mask ? PC.mask.v : PC.run) * (mud ? 0.5 : wade > 0.1 ? 0.82 : 1) };
    this.float = 0;
    this.guard = 1;
    switch (A) {
      // 動けない間
      case 'climb':
        this.climb(this.lad!, I, dt);
        return;
      case 'rest':
        this.vx = this.vy = 0;
        this.cloth(dt);
        return;
      case 'home':
        this.inHome(I, dt);
        return;
      case 'light':
        this.vx = this.vy = 0;
        if (this.at > 1) this.set('idle');
        this.cloth(dt);
        return;
      case 'kick':
        if (this.at > 0.5) this.set('idle');
        this.vx = this.vy = 0;
        this.cloth(dt);
        return;
      // 動ける間。このあと歩き、落ち、周りの物に触れる
      case 'dash':
        this.inDash(I, go);
        break;
      case 'atk':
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
    if (this.air && !wasAir && this.act !== 'plunge' && this.act !== 'hurt') {
      this.set('fall');
    }
    if (this.aimed > 0) this.aimed -= dt;
    this.bounce(I);
    this.nudgeMush(m);
    if (m.land) this.land(m.land);
    this.leanOnEdge(I, m, dt);
    this.lookOverEdge();
    // a ladder below a deck has no wall behind it: there you take hold when you reach its plane
    if (I.mag > 0.4 && !this.air && !this.busy) {
      const lad = findLadderFoot(this, I);
      if (lad && (m.wall || this.y < lad.y + 0.5)) this.startClimb(lad, 0);
    }
    this.hazards();
    // --- bookkeeping
    this.footsteps(go, dt);
    this.rememberFooting(dt);
    if (this.hp < this.hpMax * 0.28) this.lowT = (this.lowT || 0) + dt;
    this.cloth(dt);
  }
  attack(kind: BlowKind, I: Input) {
    if (this.hitSet && this.hitSet.size) this.sharp = 0;
    this.buf = null;
    if (kind === 'atk') {
      this.combo = this.act === 'atk' || this.combT > 0 ? (this.combo + 1) % 3 : 0;
      if (this.act === 'thrust') this.combo = 1;
      this.mv = PC.light[this.combo];
    } else if (kind === 'thrust') {
      this.mv = PC.thrust;
    } else {
      this.mv = PC.heavy;
    }
    this.dir = this.aimDir(I, this.mv.reach + this.mv.lunge + 0.7, 1.15);
    this.set(kind);
    this.swung = 0;
    this.hitSet = new Set();
    this.spend(this.mv.c);
    this.chg = 0;
    G.stats.swings = (G.stats.swings || 0) + 1;
  }
  // 剣が届くか。b: 当たる所（ボスは頭か足）
  reaches(f: Foe, b: Foe | SoftSpot, m: Blow, kind: string) {
    const dx = b.x - this.x,
      dy = b.y - this.y,
      d = Math.hypot(dx, dy);
    if (d - b.r > m.reach || f.z - this.z > 1.9 + (f.fly || 0) || this.z - f.z > f.h + 0.3) return false;
    if (kind === 'thrust') {
      const u = dx * Math.cos(this.dir) + dy * Math.sin(this.dir),
        v = Math.abs(-dx * Math.sin(this.dir) + dy * Math.cos(this.dir));
      if (u < -0.3 || v > 0.5 + b.r) return false;
    } else if (d > b.r + 0.3 && Math.abs(angDiff(this.dir, Math.atan2(dy, dx))) > m.half + Math.atan2(b.r, d))
      return false;
    return G.geo.los(
      this.x,
      this.y,
      this.z + 0.7,
      b.x,
      b.y,
      Math.max(f.z + 0.3, Math.min(this.z + 0.7, f.z + f.h)),
      0.25,
    );
  }
  strike(m: Blow, kind: BlowKind, done: HitSet) {
    // called every active frame, each target once
    const dmg = (kind === 'heavy' ? (this.full ? m.full! : m.d) : m.d) * this.atk * (this.sharp > 0 ? PC.deep : 1),
      big = kind === 'heavy' || this.sharp > 0 || (kind === 'atk' && this.combo === 2);
    for (const f of G.foes) {
      if (f.dead || f.hidden || done.has(f)) continue;
      const b = partOf(f, this),
        soft = b !== f;
      if (!this.reaches(f, b, m, kind)) continue;
      done.add(f);
      const r = f.hurt(soft ? dmg * PC.soft : dmg, Math.atan2(b.y - this.y, b.x - this.x), {
        push: m.push,
        heavy: kind === 'heavy',
        big: big || soft,
        src: this,
        kind,
        at: soft ? b : null,
      });
      if (r) {
        this.ammo = Math.min(this.ammoMax, this.ammo + (r === 'block' ? 0.1 : 0.34));
        freezeTime(r === 'kill' ? 0.085 : big || soft ? 0.075 : 0.042);
        shakeScreen(r === 'kill' ? 2.4 : big ? 2 : 0.8, 0.16);
        pushCamera(this.dir, r === 'kill' ? 5 : big ? 4 : 2);
        G.vib(big ? 26 : 14);
        if (r === 'block') {
          this.vx -= Math.cos(this.dir) * 5;
          this.vy -= Math.sin(this.dir) * 5;
        }
      }
    }
    // arrows and pots can be batted back
    for (const s of G.shots) {
      if (s.mine || s.done || done.has(s)) continue;
      const dx = s.x - this.x,
        dy = s.y - this.y,
        d = Math.hypot(dx, dy);
      if (d > m.reach + 0.5 || Math.abs(s.z - this.z - 0.7) > 1.4) continue;
      if (Math.abs(angDiff(this.dir, Math.atan2(dy, dx))) > m.half + 0.35) continue;
      done.add(s);
      deflectShot(s, this);
    }
    strikeObjects(this, m, big, done);
  }
  fire(I: Input) {
    let a = I.aim !== null ? I.aim : I.mag > 0.3 ? I.ang : this.dir,
      best = null,
      bs = 1e9,
      bz = 0;
    const cone = I.aim !== null ? 0.12 : 0.42;
    const cand = [
      ...G.foes.filter((f) => !f.dead && !f.hidden),
      ...shootableObjects().filter((t) => t.obj.t !== 'plank' || G.seen.catch),
    ]; // nothing bends a shot towards the catch before one has read about it; a shot that is aimed there hits it all the same
    for (const f of cand) {
      const dx = f.x - this.x,
        dy = f.y - this.y,
        d = Math.hypot(dx, dy);
      if (d > 11) continue;
      const sa = Math.abs(angDiff(a, Math.atan2(dy - f.z + this.z, dx))),
        da = I.aim !== null ? sa : Math.min(sa, Math.abs(angDiff(a, Math.atan2(dy, dx))));
      if (da > cone + 0.35 / Math.max(d, 0.5) && !(I.aim === null && I.mag <= 0.3 && f.alert && !f.lying)) continue;
      const zt = (f.fly ? [0] : [0.7, 1.2])
        .map((h) => f.z + h)
        .find((z) => G.geo.los(this.x, this.y, this.z + 0.6, f.x, f.y, z - 0.06));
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
    G.stats.shots = (G.stats.shots || 0) + 1;
    this.ammo -= 1;
    const c = Math.cos(a),
      s = Math.sin(a);
    G.shots.push({
      k: 'bolt',
      mine: 1,
      x: this.x + c * 0.5,
      y: this.y + s * 0.5,
      z: this.z + 0.65,
      vx: c * V,
      vy: s * V,
      vz,
      r: 0.16,
      life: 0.62,
      dmg: PC.shotD * this.atk,
      t: 0,
    });
    this.vx -= c * 3.4;
    this.vy -= s * 3.4;
    pushCamera(a + Math.PI, 1.5);
    G.sfx('shot', this.x, this.y, this.z);
    shakeScreen(1, 0.08);
    burstParticles(this.x + c * 0.7, this.y + s * 0.7, this.z + 0.65, 6, [0xffc35e, 0xfff2bf], {
      sp: 4,
      up: 0.5,
      life: 0.2,
      dir: a,
      spread: 1,
      em: 1,
      g: 0,
    });
  }
  land(h: number) {
    const plunge = this.act === 'plunge';
    const w = wadingDepth(this.x, this.y, this.z);
    this.fell = h;
    let dmg = fallDamage(h, this.x, this.y, this.z);
    if (plunge) {
      this.landed = 1;
      this.landT = this.at;
      let hit = 0;
      const R = 1.7,
        D = clamp(42 + 13 * h, 50, 120) * this.atk;
      for (const f of G.foes) {
        if (f.dead || f.hidden) continue;
        const d = Math.hypot(f.x - this.x, f.y - this.y);
        if (
          d - f.r < R &&
          Math.abs(f.z - this.z) < 2.4 &&
          G.geo.los(this.x, this.y, this.z + 0.7, f.x, f.y, f.z + 0.7)
        ) {
          const r = f.hurt(D, Math.atan2(f.y - this.y, f.x - this.x), {
            push: 7,
            heavy: 1,
            big: 1,
            plunge: h,
            src: this,
            kind: 'plunge',
          });
          if (r) hit = 1;
        }
      }
      strikeObjects(this, { reach: R, half: 3.2 }, 1, new Set());
      if (hit) {
        dmg = 0;
        freezeTime(0.12);
        G.vib(50);
        pushCamera(Math.PI / 2, 5);
      } else dmg *= 0.7;
      addRing(this.x, this.y, this.z + 0.05, 1.9, 0xdcfffb, 0.28, 4);
      addEffect({ k: 'dust', x: this.x, y: this.y, z: this.z, r: 2.1, life: 0.5 });
      addEffect({ k: 'star', x: this.x, y: this.y, z: this.z + 0.3, c: 0xdcfffb, r: hit ? 22 : 14, life: 0.15 });
      shakeScreen(hit ? 6 : 3.6, 0.3);
      burstParticles(this.x, this.y, this.z + 0.1, 22, [0xdcfffb, 0x6ff0ec, 0x8c87a4], { sp: 6, up: 3.4, life: 0.5 });
      G.sfx('plungeHit', this.x, this.y, this.z);
    } else {
      G.sfx(h > 3.2 ? 'landH' : 'land', this.x, this.y, this.z, surfaceUnder(this));
      burstParticles(this.x, this.y, this.z, h > 2 ? 14 : 6, [0x9a92b0, 0xb6b0c6], {
        sp: h > 2 ? 3.4 : 2,
        up: 1.2,
        life: 0.4,
      });
      if (h > 2) shakeScreen(Math.min(5, h * 0.8), 0.2);
      if (w > 0.02) {
        G.sfx('splash', this.x, this.y, this.z);
        burstParticles(this.x, this.y, this.z + w, 18, [0xb9dcc8, 0xffffff], { sp: 3, up: 5, life: 0.6 });
      }
      this.set('idle');
      this.vx *= 0.4;
      this.vy *= 0.4;
      if (h > 1.2) this.squash(1.25, 0.75, 0.1);
    }
    if (dmg > 1) {
      this.hp -= Math.round(dmg);
      this.flash = 0.12;
      G.hurtFlash = clamp(dmg / 40, 0.3, 1);
      G.vib(60);
      G.stats.fall = (G.stats.fall || 0) + dmg;
      if (this.hp <= 0) this.die('fall');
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
          r + Math.abs(angDiff(a, this.dashDir)) * 0.12 < bd &&
          !G.geo.solid3(x, y, g + 0.5, g + 1.2)
        ) {
          bd = r + Math.abs(angDiff(a, this.dashDir)) * 0.12;
          b = [x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, g];
        }
      }
    }
    if (b) {
      this.x = b[0];
      this.y = b[1];
      this.z = b[2];
      this.air = 0;
      this.vx = this.vy = 0;
    }
  }
  hurt(d: number, dir: number, o: PlayerHit = {}) {
    // returns true if it connected
    d *= PC.blow * (1 + 0.3 * G.loop);
    if (this.dead || G.god || G.lock || G.grace > G.time) return false;
    if (this.inv > 0 && !o.pierce) {
      if (this.act === 'dash' && !this.perf) {
        this.perf = 1;
        G.stats.dodges = (G.stats.dodges || 0) + 1;
        if (this.at < 0.125) {
          // slipped it at the last moment: time thins out, breath comes back, the next cut bites deeper
          this.sharp = 0.9;
          this.st = Math.min(this.stMax, this.st + PC.sta.perfect);
          this.stDelay = 0;
          G.slow = Math.max(G.slow, 0.16);
          G.stats.perfect = (G.stats.perfect || 0) + 1;
          G.sfx('perfect', this.x, this.y, this.z);
          G.vib(20);
          addRing(this.x, this.y, this.z + 0.5, 1.5, 0xdcfffb, 0.3, 3);
          addEffect({ k: 'star', x: this.x, y: this.y, z: this.z + 0.8, c: 0xdcfffb, r: 12, life: 0.2 });
        }
      }
      return false;
    }
    if (this.act === 'climb') {
      this.leaveLadder();
      this.air = 1;
      this.fz = this.z;
    }
    this.hp -= Math.round(d);
    this.lastHit = G.time;
    G.stats.taken = (G.stats.taken || 0) + d;
    G.stats.hits = (G.stats.hits || 0) + 1;
    this.flash = 0.14;
    this.chg = 0;
    this.buf = null;
    if (this.mask) wearMask(0);
    const p = o.push ?? 6;
    this.offEdge = !!o.edge;
    this.vx = Math.cos(dir) * p;
    this.vy = Math.sin(dir) * p;
    if (!this.air) {
      this.set('hurt');
      this.dn = p >= PC.down.push ? 1 : 0;
    }
    this.inv = Math.max(0.55, this.act === 'hurt' && this.dn ? PC.down.t + 0.12 : PC.flinch.t + 0.1);
    this.dir = dir + Math.PI;
    G.hurtFlash = 1;
    freezeTime(0.09);
    shakeScreen(3.6, 0.26);
    pushCamera(dir, 5);
    G.vib(45);
    G.sfx('hurt', this.x, this.y, this.z);
    burstParticles(this.x, this.y, this.z + 0.8, 12, [0xff6a9c, 0xe0256e, 0xffffff], {
      sp: 6,
      up: 2.5,
      life: 0.4,
      dir,
      spread: 1.8,
      em: 1,
    });
    if (this.hp <= 0) this.die('hit', o.by);
    return true;
  }
  die(why: DeathCause, by?: Foe | null) {
    if (this.dead) return;
    this.hp = 0;
    this.dead = 1;
    this.deadT = 0;
    this.why = why;
    this.set('die');
    recordDeath(why, by);
  }
  startClimb(l: Ladder, top: number) {
    this.set('climb');
    this.edge = this.look = null;
    this.edgeT = 0;
    this.slide = 0;
    this.lad = l;
    this.vx = this.vy = this.vz = 0;
    this.air = 0;
    this.x = l.x + 0.5;
    this.y = l.y + 0.34;
    this.z = top ? l.z1 - 0.5 : l.z0 + 0.3;
    this.dir = -Math.PI / 2;
    G.sfx('grab', this.x, this.y, this.z);
  }
  leaveLadder() {
    this.lad = null;
    this.set('idle');
  }
  climb(l: Ladder, I: Input, dt: number) {
    if (this.buf === 'dash') {
      this.buf = null;
      this.slide = 1;
    }
    let v = 0;
    if (this.slide) {
      v = -11;
      if (I.mag > 0.4 && Math.sin(I.ang) < -0.4) this.slide = 0;
    } else if (I.mag > 0.25) v = -Math.sin(I.ang) * 4.6 * I.mag;
    this.z += v * dt;
    this.ph += Math.abs(v) * dt * 3.4;
    this.stepD += Math.abs(v) * dt;
    if (this.stepD > 0.55) {
      this.stepD = 0;
      G.sfx('rung', this.x, this.y, this.z);
    }
    this.x = l.x + 0.5;
    this.y = l.y + 0.34;
    this.vx = this.vy = 0;
    if (this.z >= l.z1 - 0.12) {
      this.slide = 0;
      this.y = l.y - 0.42;
      this.z = l.z1;
      this.leaveLadder();
      this.vy = -2;
    } else if (this.z <= l.z0 + 0.04) {
      this.slide = 0;
      this.z = l.z0;
      this.y = l.y + 0.5;
      this.leaveLadder();
      if (groundAt(this.x, this.y, this.z) > this.z - 0.5) G.sfx('land', this.x, this.y, this.z);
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
      hz = this.z + (this.act === 'rest' ? 0.55 : this.act === 'die' ? 0.3 : 0.92);
    S[0].x = hx;
    S[0].y = hy;
    S[0].z = hz;
    const seg = 0.15;
    const w = G.wind || 0.6;
    for (let i = 1; i < S.length; i++) {
      const s = S[i],
        p = S[i - 1];
      s.vx += (Math.sin(G.time * 5.2 + i * 0.75) * 2.2 * w + w * 2.4) * dt * 3;
      s.vy += Math.cos(G.time * 4.1 + i * 0.6) * 1.5 * w * dt * 3;
      s.vz -= 9 * dt;
      const k = Math.exp(-5.5 * dt);
      s.vx *= k;
      s.vy *= k;
      s.vz *= k;
      let nx = s.x + s.vx * dt,
        ny = s.y + s.vy * dt,
        nz = s.z + s.vz * dt;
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
      s.vx = ((nx - s.x) / dt) * 0.92;
      s.vy = ((ny - s.y) / dt) * 0.92;
      s.vz = ((nz - s.z) / dt) * 0.92;
      s.x = nx;
      s.y = ny;
      s.z = nz;
    }
    const sp = 1 - Math.exp(-14 * dt);
    this.hem[0] = lerp(this.hem[0], clamp(-this.vx * 0.42, -3, 3), sp);
    this.hem[1] = lerp(this.hem[1], clamp(-this.vy * 0.2, -1.4, 1.4), sp);
  }
}
