// 火喰鳥 — the cassowary that swallowed the great lamp. Feet are planted with IK, the neck is a chain that chases a target.
import { angleDifference, clamp, lerp, easeOut, TAU, easeIn, smoothstep } from '../../math/numbers';
import { game, random } from '../game_state';
import { shakeScreen, addRing, addEffect, burstParticles, freezeTime } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { playSequence, runAfter } from '../sequence';
import { saveGame } from '../save';
import { setPathBlocked } from '../objects/walls';
import type { Boss, Foot, BossMove, BossState, FoeState } from '../types';
import type { Vec3 } from '../../math/vector';
import type { Foe } from './foe';

const AR = PL.arena;
const CX = PL.greatLamp.x,
  CY = PL.greatLamp.y,
  FL = PL.greatLamp.z;
/** 首の節の数 */
export const NECK_JOINTS = 9;

/** 絵に渡す体の形。点は体の足元からのドットで、[右, 下, 奥行き] */
export interface BirdPose {
  dir: number;
  bodyHeight: number;
  feet: Vec3[];
  neck: Vec3[];
  belly: number;
  beak: number;
  wing: number;
  time: number;
  velocityX: number;
  velocityY: number;
  secondPhase: number;
  staggered: boolean;
  leg: number;
}

export const setUpBoss = (foe: Foe) => {
  const f = foe as Boss;
  f.state = 'perch';
  const foot = (i: number): Foot => ({
    x: f.x,
    y: f.y + (i ? 0.6 : -0.6),
    z: FL,
    progress: 1,
    fromX: f.x,
    fromY: f.y,
    toX: f.x,
    toY: f.y,
  });
  f.feet = [foot(0), foot(1)];
  f.neck = Array.from({ length: NECK_JOINTS }, (_, i) => ({ x: f.x, y: f.y, z: f.z + 2.4 + i * 0.3 }));
  f.bodyHeight = 2.25;
  f.head = null;
  f.belly = 0.5;
  f.secondPhase = 0;
  f.lastMoves = [];
  f.roundDirection = 0;
  f.beak = 0;
  f.lean = 0;
  f.wing = 0;
  f.guard = 0;
  f.dir = Math.PI;
  [f.x, f.y] = AR.rim.start;
  f.jumpHeight = 0;
  f.trail = 0;
  f.once = 1;
  f.bump = 0;
  f.bossStep = (dt) => step(f, dt);
  f.onHurt = (o) => {
    f.belly = Math.min(1.6, f.belly + 0.25);
    f.lean = Math.min(1, f.lean + 0.15);
    if (o.plunge && f.state !== 'stag') {
      f.set('stag');
      f.stunLength = 1.3;
    }
  };
  // its head: within reach after a peck, after a landing, and while it is dazed
  f.soft = (q) => {
    const h = f.neck[NECK_JOINTS - 1];
    return h.z - FL < 1.7 &&
      f.jumpHeight < 0.5 &&
      Math.hypot(h.x - q.x, h.y - q.y) - 0.5 < Math.hypot(f.x - q.x, f.y - q.y) - f.radius
      ? { x: h.x, y: h.y, z: FL + 0.4, radius: 0.5 }
      : null;
  };
  f.pose = () => pose(f);
  game.boss = f;
};
export const startBossFight = () => {
  const f = game.foes.find((q): q is Boss => q.type === 'boss');
  if (!f) return;
  game.player.mask = 0;
  game.boss = f;
  f.state = 'intro';
  f.stateTime = 0;
  f.x = AR.bird.x;
  f.y = AR.bird.y;
  f.z = FL;
  f.dir = 0.8;
  for (const q of f.feet) {
    q.x = f.x;
    q.y = f.y;
    q.progress = 1;
  }
  game.cameraTarget = AR.intro;
  game.sfx('bossIntro', f.x, f.y, f.z);
  playSequence(
    3.1,
    (t) => {
      if (t > 1.1 && !f.screamed) {
        f.screamed = 1;
        game.sfx('bossScream', f.x, f.y, f.z);
        shakeScreen(6, 0.9);
        addRing(f.x, f.y, f.z + 2.8, 7, 0xffc35e, 0.6, 3);
        game.show('boss');
      }
    },
    () => {
      game.cameraTarget = null;
      f.set('stalk');
      f.alert = 1;
      f.cooldown = 0.5;
      f.wing = 0;
    },
  );
};

const lineHit = (f: Boss, len: number, w: number, dmg: number, push: number, edge?: number) => {
  const p = game.player,
    c = Math.cos(f.dir),
    s = Math.sin(f.dir),
    dx = p.x - f.x,
    dy = p.y - f.y,
    u = dx * c + dy * s,
    v = -dx * s + dy * c;
  if (
    u > -0.3 &&
    u < len + p.radius &&
    Math.abs(v) < w + p.radius &&
    Math.abs(p.z - f.z) < 1.4 &&
    game.geometry.hasLineOfSight(f.x, f.y, FL + 0.8, p.x, p.y, p.z + 0.7)
  )
    return p.hurt(dmg, f.dir, { push, edge, attacker: f });
  return false;
};
const arcHit = (f: Boss, r: number, h: number, dmg: number, push: number, edge?: number) => {
  const p = game.player,
    d = Math.hypot(p.x - f.x, p.y - f.y),
    a = Math.atan2(p.y - f.y, p.x - f.x);
  if (
    d < r + p.radius &&
    Math.abs(p.z - f.z) < 1.4 &&
    Math.abs(angleDifference(f.dir, a)) < h &&
    game.geometry.hasLineOfSight(f.x, f.y, FL + 0.8, p.x, p.y, p.z + 0.7)
  )
    return p.hurt(dmg, a, { push, edge, attacker: f });
  return false;
};
// how far a flame gets in this direction before the dead lamp stops it
const free = (x: number, y: number, a: number) => {
  let l = 0;
  while (l < 7 && !game.geometry.isSolid(x + Math.cos(a) * l, y + Math.sin(a) * l, FL + 0.6, FL + 1)) l += 0.4;
  return l;
};
// the dead lamp stands between the two: it stops flame, beak, claw and feathers. So he does not run into it either, he comes over it or round it
// twice he can be lured into the stone, each time it hurts him less; after that he has learnt, and from afar too he comes over it (`bump` counts; in his rage he forgets half of it)
const behind = (f: Boss) => {
  const p = game.player;
  return (
    !p.dead &&
    (f.bump > 1 || Math.hypot(p.x - CX, p.y - CY) < 5.5) &&
    !game.geometry.hasLineOfSight(f.x, f.y, FL + 0.8, p.x, p.y, FL + 0.7)
  );
};
const pickOver = (f: Boss): BossMove => {
  const all: [BossMove, number][] = [
    ['leap', 3],
    ['spit', 4],
    ['round', 3],
  ];
  const o = all.filter((q) => q[0] !== f.lastMoves[0]);
  let r = random() * o.reduce((t, q) => t + q[1], 0);
  for (const q of o) {
    r -= q[1];
    if (r <= 0) {
      f.lastMoves = [q[0], f.lastMoves[0]];
      return q[0];
    }
  }
  return 'leap';
};
const pick = (f: Boss, d: number, back: boolean): BossMove => {
  const o: [BossMove, number][] = [];
  const add = (n: BossMove, w: number) => {
    if (w > 0 && !(f.lastMoves[0] === n && f.lastMoves[1] === n)) o.push([n, f.lastMoves[0] === n ? w * 0.35 : w]);
  };
  if (back && d < 3.4) {
    add('spin', 5);
    add('leap', 2);
  } else {
    add('kick', d < 3 ? 5 : 0);
    add('peck', d < 5.2 ? 4 : 0);
    add('charge', d > 4.6 ? 4 : 1);
    add('leap', d > 3.6 ? 3 : 1);
    add('feather', d > 4 ? 3 : 0.6);
    if (f.secondPhase) add('breath', d < 7 ? 4.5 : 1.5);
  }
  let t = 0;
  for (const q of o) t += q[1];
  let r = random() * t;
  for (const q of o) {
    r -= q[1];
    if (r <= 0) {
      f.lastMoves = [q[0], f.lastMoves[0]];
      return q[0];
    }
  }
  return 'peck';
};
// 次の技を始める
const go = (f: Boss, n: BossState) => {
  f.set(n);
  f.strikeCount = 0;
  f.hitDone = 0;
  f.glintDone = 0;
  f.windupTime = 0;
  f.struck = 0;
  f.risen = 0;
  f.jumpHeight = 0;
  f.leg = 0;
  f.wing = 0;
  f.run = 0;
  f.rageWaveDone = 0;
  f.lampStun = 0;
};
const pause = (f: Boss, a: number, b: number) => (f.secondPhase ? 0.15 + random(0.25) : a + random(b));
const glint = (f: Boss) => {
  if (!f.glintDone) {
    f.glintDone = 1;
    game.sfx('glint', f.x, f.y, f.z);
    addEffect({ kind: 'glint', source: f, life: 0.18, offsetZ: 3.3 });
  }
};

// 状態ごとの動き。state の名前で選ぶ
/** 相手までの距離、向き、速さの倍率 */
interface Aim {
  d: number;
  a: number;
  sp: number;
}
const STATES: Partial<Record<FoeState, (f: Boss, s: Aim, dt: number) => void>> = {
  // 縁の上から見ている。戦う前
  perch(f, s, dt) {
    const p = game.player;
    // watches from the rim long before you meet
    f.x = AR.rim.x;
    f.y = clamp(p.y - p.z + 17, AR.rim.y0, AR.rim.y1);
    f.dir = Math.PI;
    const near = p.x > AR.rimSeenFrom[0] && p.x < AR.rimSeenFrom[1];
    f.head = near
      ? [f.x - 2.2, f.y + Math.sin(game.time * 0.8) * 0.3, FL + 2.0 + Math.sin(game.time * 1.3) * 0.2]
      : [f.x - 0.6, f.y + Math.sin(game.time * 0.5), FL + 4.2];
  },
  // 戦いの始まりの場面
  intro(f, s, dt) {
    f.head =
      f.stateTime < 1
        ? [f.x + 1.6, f.y + 1.5, FL + 0.9 + Math.sin(f.stateTime * 5) * 0.15]
        : [f.x + 0.75 + Math.sin(f.stateTime * 40) * 0.1, f.y + 0.5, FL + 4.7];
    if (f.stateTime > 1) {
      f.beak = 1;
      f.belly = 1.6;
      f.wing = Math.min(1, (f.stateTime - 1) * 6) * (f.stateTime < 2.6 ? 1 : Math.max(0, 1 - (f.stateTime - 2.6) * 3));
      if (f.stateTime < 2.4 && game.frame % 3 === 0)
        game.addParticle(
          f.x + 1.2,
          f.y + 0.9,
          FL + 5,
          random(4) - 1,
          random(4) - 1,
          2 + random(4),
          0.9,
          2,
          [0xffc35e, 0xec8a32, 0xfff2bf][((game.frame % 9) / 3) | 0],
          { gravity: -0.04, glow: 1, floor: 0, sway: 5 },
        );
    }
    f.dir = 0.8;
  },
  // 間合いを取って歩き、次の技を選ぶ
  stalk(f, { d, a, sp }, dt) {
    const p = game.player;
    f.cooldown -= dt;
    const back = Math.abs(angleDifference(f.dir, a)) > 1.9;
    f.turn(a, 3.1 * sp, dt);
    const want = 4.2,
      r = clamp((d - want) * 0.8, -1, 1);
    const sx = -Math.sin(a) * f.side,
      sy = Math.cos(a) * f.side;
    f.velocityX = Math.cos(a) * r + sx * 0.7;
    f.velocityY = Math.sin(a) * r + sy * 0.7;
    const q = Math.hypot(f.velocityX, f.velocityY) || 1;
    f.velocityX = (f.velocityX / q) * 3.1 * sp;
    f.velocityY = (f.velocityY / q) * 3.1 * sp;
    f.sideTime -= dt;
    if (f.sideTime <= 0) {
      f.sideTime = 1.4 + random(1.6);
      f.side *= -1;
    }
    f.head = [
      f.x + Math.cos(f.dir) * 1.7 + Math.cos(a) * 0.4,
      f.y + Math.sin(f.dir) * 1.7 + Math.sin(a) * 0.4,
      f.z + 3.7 + Math.sin(game.time * 5) * 0.12,
    ];
    if (p.dead) return;
    if (f.cooldown <= 0) {
      const n = f.next || (behind(f) ? pickOver(f) : pick(f, d, back));
      f.next = null;
      go(f, n);
    }
  },
  // くちばしで続けて突く
  peck(f, { a }, dt) {
    const p = game.player;
    const N = f.secondPhase ? 4 : 3,
      W = f.strikeCount === 0 ? 0.56 : f.secondPhase ? 0.34 : 0.42,
      H = 0.1,
      R = f.strikeCount === N - 1 ? 1.0 : 0.16;
    const L = 4.6;
    if (f.stateTime < W) {
      const u = f.stateTime / W;
      if (u < 0.72) f.turn(a, 7, dt);
      if (W - f.stateTime < 0.24) glint(f);
      f.head = [
        f.x + Math.cos(f.dir) * lerp(1.6, 0.2, easeOut(u)),
        f.y + Math.sin(f.dir) * lerp(1.6, 0.2, easeOut(u)),
        f.z + 3.9,
      ];
      f.beak = u;
      game.telegraphs.push({
        kind: 'line',
        x: f.x + Math.cos(f.dir) * 0.9,
        y: f.y + Math.sin(f.dir) * 0.9,
        z: f.z,
        dir: f.dir,
        length: L - 0.9,
        width: 0.5,
        progress: u,
      });
    } else if (f.stateTime < W + H) {
      const u = (f.stateTime - W) / H;
      f.head = [
        f.x + Math.cos(f.dir) * lerp(0.6, L, u),
        f.y + Math.sin(f.dir) * lerp(0.6, L, u),
        f.z + lerp(3.2, 0.5, u),
      ];
      f.snap = 1;
      if (!f.hitDone && u > 0.3 && lineHit(f, L, 0.42, 25, 7)) f.hitDone = 1;
      if (!f.struck) {
        f.struck = 1;
        game.sfx('peck', f.x, f.y, f.z);
        shakeScreen(3, 0.2);
        burstParticles(
          f.x + Math.cos(f.dir) * L,
          f.y + Math.sin(f.dir) * L,
          f.z + 0.1,
          12,
          [0x8c87a4, 0xffc35e, 0xffffff],
          {
            speed: 5,
            upSpeed: 4,
            life: 0.4,
          },
        );
      }
    } else if (f.stateTime < W + H + R) {
      f.head = [f.x + Math.cos(f.dir) * L * 0.96, f.y + Math.sin(f.dir) * L * 0.96, f.z + 0.45];
      f.targetBodyHeight = 1.9;
    } else {
      f.struck = 0;
      f.strikeCount++;
      f.hitDone = 0;
      f.glintDone = 0;
      if (f.strikeCount >= N || p.dead) {
        f.set('stalk');
        f.cooldown = pause(f, 0.5, 0.4);
      } else f.stateTime = 0;
    }
  },
  // 前へ蹴る
  kick(f, { d, a, sp }, dt) {
    const p = game.player;
    const W = 0.56 / sp,
      H = 0.16,
      R = 0.5;
    const n = f.secondPhase ? 2 : 1;
    if (f.stateTime < W) {
      const u = f.stateTime / W;
      if (u < 0.7) f.turn(a, 5, dt);
      if (W - f.stateTime < 0.24) glint(f);
      f.leg = u * 0.6;
      f.targetBodyHeight = 2.5;
      f.velocityX = -Math.cos(f.dir) * 0.7;
      f.velocityY = -Math.sin(f.dir) * 0.7;
      game.telegraphs.push({ kind: 'cone', x: f.x, y: f.y, z: f.z, dir: f.dir, half: 0.85, radius: 3.7, progress: u });
    } else if (f.stateTime < W + H) {
      f.leg = 1.6;
      f.velocityX = Math.cos(f.dir) * 4;
      f.velocityY = Math.sin(f.dir) * 4;
      if (!f.struck) {
        f.struck = 1;
        game.sfx('golemSwing', f.x, f.y, f.z);
        shakeScreen(4, 0.2);
        addEffect({ kind: 'eslash', source: f, dir: f.dir, radius: 3.6, half: 0.9, life: 0.2, side: 1 });
      }
      if (!f.hitDone && arcHit(f, 3.0, 0.9, 32, 13, 1)) f.hitDone = 1;
    } else if (f.stateTime < W + H + R) {
      f.leg = Math.max(0, 1.6 - (f.stateTime - W - H) * 5);
    } else {
      f.struck = 0;
      f.leg = 0;
      f.strikeCount++;
      f.hitDone = 0;
      f.glintDone = 0;
      if (f.strikeCount > n || (f.strikeCount >= n && d > 3.4) || p.dead) {
        f.set('stalk');
        f.cooldown = pause(f, 0.45, 0.4);
      } else f.stateTime = W * 0.35;
    }
  },
  // その場で回って周りを払う
  spin(f, { d, a, sp }, dt) {
    const p = game.player;
    const W = 0.58 / sp,
      H = 0.24,
      R = 0.55;
    if (f.stateTime < W) {
      const u = f.stateTime / W;
      if (W - f.stateTime < 0.24) glint(f);
      f.targetBodyHeight = 1.7;
      game.telegraphs.push({ kind: 'disc', x: f.x, y: f.y, z: f.z, radius: 3.1, progress: u });
    } else if (f.stateTime < W + H) {
      f.dir += ((dt * TAU) / H) * 0.9;
      f.wing = 1;
      if (!f.struck) {
        f.struck = 1;
        game.sfx('golemSwing', f.x, f.y, f.z);
        shakeScreen(4, 0.3);
        addEffect({ kind: 'eslash', source: f, dir: f.dir, radius: 3.2, half: 3.1, life: 0.28, side: 1 });
      }
      if (!f.hitDone && d < 3.1 + p.radius && p.hurt(26, a, { push: 13, edge: 1, attacker: f })) f.hitDone = 1;
    } else if (f.stateTime > W + H + R) {
      f.struck = 0;
      f.wing = 0;
      f.set('stalk');
      f.cooldown = pause(f, 0.4, 0.4);
    }
  },
  // 跳び上がり、上から落ちる
  leap(f, { d, a }, dt) {
    const p = game.player;
    const W = 0.5,
      U = 0.5,
      HANG = f.secondPhase ? 0.45 : 0.6,
      D = 0.2,
      R = 0.85;
    if (f.stateTime < W) {
      f.targetBodyHeight = 1.3;
      f.turn(a, 5, dt);
      if (f.stateTime > W * 0.5) glint(f);
    } else if (f.stateTime < W + U) {
      const u = (f.stateTime - W) / U;
      if (!f.risen) {
        f.risen = 1;
        game.sfx('leap', f.x, f.y, f.z);
        shakeScreen(4, 0.25);
        burstParticles(f.x, f.y, FL, 20, [0x8c87a4, 0x6b6686], { speed: 6, upSpeed: 2, life: 0.6 });
        f.leapStartX = f.x;
        f.leapStartY = f.y;
      }
      f.jumpHeight = easeOut(u) * 10;
      f.x = lerp(f.leapStartX, p.x, u * 0.55);
      f.y = lerp(f.leapStartY, p.y, u * 0.55);
    } else if (f.stateTime < W + U + HANG) {
      f.jumpHeight = 10;
      const u = (f.stateTime - W - U) / HANG;
      if (u < 0.72) {
        const k = 1 - Math.exp(-9 * dt);
        f.x = lerp(f.x, clamp(p.x + p.velocityX * 0.1, AR.leapAim[0], AR.leapAim[1]), k);
        f.y = lerp(f.y, clamp(p.y + p.velocityY * 0.1, AR.leapAim[2], AR.leapAim[3]), k);
      }
      game.telegraphs.push({ kind: 'disc', x: f.x, y: f.y, z: FL, radius: 2.3, progress: u });
    } else if (f.stateTime < W + U + HANG + D) {
      const u = (f.stateTime - W - U - HANG) / D;
      f.jumpHeight = 10 * (1 - easeIn(u));
      game.telegraphs.push({ kind: 'disc', x: f.x, y: f.y, z: FL, radius: 2.3, progress: 1 });
    } else {
      if (!f.struck) {
        f.struck = 1;
        f.jumpHeight = 0;
        game.sfx('slam', f.x, f.y, FL);
        shakeScreen(9, 0.5);
        game.vib(60);
        for (const q of f.feet) {
          q.x = f.x;
          q.y = f.y;
          q.progress = 1;
        }
        if (d < 2.3 + p.radius && Math.abs(p.z - FL) < 1.5) p.hurt(40, a, { push: 13, edge: 1, attacker: f });
        game.waves.push({ x: f.x, y: f.y, z: FL, radius: 1.2, speed: 7.2, maxRadius: 9.5, damage: 20 });
        burstParticles(f.x, f.y, FL, 34, [0x8c87a4, 0x6b6686, 0xffc35e], { speed: 9, upSpeed: 5, life: 0.7, size: 2 });
        if (f.secondPhase)
          for (let i = 0; i < 5; i++) {
            const q = (i / 5) * TAU + random();
            game.fires.push({
              x: f.x + Math.cos(q) * 2.4,
              y: f.y + Math.sin(q) * 2.4,
              z: FL,
              radius: 0.7,
              age: 0,
              life: 2.6,
            });
          }
      }
      f.targetBodyHeight = 1.5;
      f.head = [f.x + Math.cos(f.dir) * 2.2, f.y + Math.sin(f.dir) * 2.2, FL + 1.2];
      if (f.stateTime > W + U + HANG + D + R) {
        f.struck = 0;
        f.risen = 0;
        f.set('stalk');
        f.cooldown = pause(f, 0.4, 0.4);
      }
    }
  },
  // まっすぐ走る。大灯にぶつかると長くひるむ
  charge(f, { d, a, sp }, dt) {
    const p = game.player;
    const W = 0.92 / sp;
    if (f.stateTime < W) {
      const u = f.stateTime / W;
      if (u < 0.75) f.turn(a, 6, dt);
      else {
        if (!f.glintDone && behind(f)) {
          f.lastMoves = ['leap', 'charge'];
          go(f, 'leap');
          return;
        }
        /* gone behind the lamp before he had made up his mind */ glint(f);
      }
      f.targetBodyHeight = 1.7;
      f.head = [f.x + Math.cos(f.dir) * 2.1, f.y + Math.sin(f.dir) * 2.1, f.z + 1.7];
      f.velocityX = -Math.cos(f.dir) * 1.1;
      f.velocityY = -Math.sin(f.dir) * 1.1;
      if (game.frame % 9 === 0) {
        game.sfx('scrape', f.x, f.y, f.z);
        burstParticles(f.x - Math.cos(f.dir), f.y - Math.sin(f.dir), f.z, 5, 0x8c87a4, {
          speed: 4,
          upSpeed: 2,
          dir: f.dir + Math.PI,
          life: 0.4,
        });
      }
      game.telegraphs.push({ kind: 'line', x: f.x, y: f.y, z: f.z, dir: f.dir, length: 17, width: 1.4, progress: u });
    } else {
      const v = 13.5 * sp;
      f.velocityX = Math.cos(f.dir) * v;
      f.velocityY = Math.sin(f.dir) * v;
      f.run = 1;
      f.head = [f.x + Math.cos(f.dir) * 2.4, f.y + Math.sin(f.dir) * 2.4, f.z + 1.4];
      if (game.frame % 3 === 0) burstParticles(f.x, f.y, f.z, 3, 0x8c87a4, { speed: 3, upSpeed: 2, life: 0.4 });
      if (f.secondPhase && game.frame % 6 === 0)
        game.fires.push({ x: f.x, y: f.y, z: FL, radius: 0.75, age: 0, life: 2.8 });
      if (!f.hitDone && d < 1.7 && p.hurt(34, a, { push: 14, edge: 1, attacker: f })) f.hitDone = 1;
    }
  },
  // 羽根を扇の形に飛ばす
  feather(f, { a, sp }, dt) {
    const W = 0.7 / sp;
    const n = f.secondPhase ? 9 : 6;
    if (f.stateTime < W) {
      const u = f.stateTime / W;
      f.wing = u;
      if (u < 0.75) f.turn(a, 6, dt);
      if (W - f.stateTime < 0.24) glint(f);
      for (let i = 0; i < n; i++) {
        const q = f.dir + (i - (n - 1) / 2) * 0.2;
        if (u > 0.3)
          game.telegraphs.push({
            kind: 'laser',
            x: f.x,
            y: f.y,
            z: f.z + 1.1,
            dir: q,
            slope: -0.03,
            opacity: u * 0.5,
            hot: u > 0.75,
            length: 9,
          });
      }
    } else if (!f.struck) {
      f.struck = 1;
      game.sfx('feather', f.x, f.y, f.z);
      for (let i = 0; i < n; i++) {
        const q = f.dir + (i - (n - 1) / 2) * 0.2;
        game.shots.push({
          kind: 'arrow',
          feather: 1,
          x: f.x + Math.cos(q) * 1.4,
          y: f.y + Math.sin(q) * 1.4,
          z: f.z + 1.0,
          velocityX: Math.cos(q) * 14,
          velocityY: Math.sin(q) * 14,
          velocityZ: -0.4,
          radius: 0.14,
          life: 1.5,
          damage: 17,
          attacker: f,
          age: 0,
        });
      }
      f.wing = 0;
    } else if (f.stateTime > W + 0.55) {
      f.struck = 0;
      f.set('stalk');
      f.cooldown = pause(f, 0.35, 0.5);
    }
  },
  // 火を吐きながら向きを変える
  breath(f, { a }, dt) {
    const W = 0.85,
      H = 1.7;
    if (f.stateTime < W) {
      const u = f.stateTime / W;
      f.turn(a - 0.9 * f.side, 6, dt);
      if (u > 0.75) glint(f);
      f.beak = u;
      f.belly = 1 + u;
      f.head = [f.x + Math.cos(f.dir) * 1.2, f.y + Math.sin(f.dir) * 1.2, f.z + 3.6];
      game.telegraphs.push({ kind: 'cone', x: f.x, y: f.y, z: f.z, dir: f.dir, half: 0.3, radius: 6.6, progress: u });
      game.telegraphs.push({
        kind: 'cone',
        x: f.x,
        y: f.y,
        z: f.z,
        dir: f.dir + 0.9 * f.side,
        half: 1.2,
        radius: 6.6,
        progress: 0,
      });
    } else if (f.stateTime < W + H) {
      f.beak = 1;
      f.belly = 1.6;
      f.dir += f.side * dt * 1.15;
      const hx = f.x + Math.cos(f.dir) * 2.1,
        hy = f.y + Math.sin(f.dir) * 2.1;
      f.head = [hx, hy, f.z + 2];
      if (game.frame % 5 === 0) game.sfx('flame', hx, hy, f.z);
      for (let i = 0; i < 4; i++) {
        const q = f.dir + (random() - 0.5) * 0.5,
          v = 10 + random() * 5;
        game.addParticle(
          hx,
          hy,
          f.z + 1.7,
          Math.cos(q) * v,
          Math.sin(q) * v,
          -2.6 + random() * 1.5,
          Math.min(0.5 + random() * 0.2, (free(hx, hy, q) / v) * 1.2 + 0.03),
          2 + ((random() * 3) | 0),
          0xffd890,
          { gravity: 0, glow: 1, drag: 1.1, kind: 'fire' },
        );
      }
      f.breathTime = (f.breathTime || 0) - dt;
      if (f.breathTime <= 0 && arcHit(f, 6.5, 0.34, 15, 5)) f.breathTime = 0.5;
      if (game.frame % 13 === 0) {
        const r = 2.6 + random() * 3.6;
        if (r < 1.7 + free(hx, hy, f.dir))
          game.fires.push({
            x: f.x + Math.cos(f.dir) * r,
            y: f.y + Math.sin(f.dir) * r,
            z: FL,
            radius: 0.7,
            age: 0,
            life: 2.4,
          });
      }
    } else if (f.stateTime > W + H + 0.7) {
      f.set('stalk');
      f.cooldown = pause(f, 0.4, 0.4);
    }
  },
  // 火の玉を投げる
  spit(f, { a, sp }, dt) {
    const p = game.player;
    const W = 0.62 / sp,
      N = f.secondPhase ? 5 : 3,
      g = 0.19,
      T = 0.92,
      hx = f.x + Math.cos(f.dir) * 1.1,
      hy = f.y + Math.sin(f.dir) * 1.1;
    f.targetBodyHeight = 2.5;
    if (f.stateTime < W) {
      const u = f.stateTime / W;
      f.turn(a, 6, dt);
      if (W - f.stateTime < 0.24) glint(f);
      f.beak = u;
      f.belly = 1 + u;
      f.head = [hx, hy, f.z + lerp(3.7, 5.3, easeOut(u))];
    } else if (f.strikeCount < N) {
      f.beak = 1;
      f.belly = 1.6;
      f.head = [hx, hy, f.z + 5.3];
      if (f.stateTime > W + f.strikeCount * g) {
        const q = random() * TAU,
          r = f.strikeCount ? 1.1 + random(1.1) : 0;
        let tx = clamp(p.x + p.velocityX * 0.4 + Math.cos(q) * r, AR.spitAim[0], AR.spitAim[1]),
          ty = clamp(p.y + p.velocityY * 0.4 + Math.sin(q) * r, AR.spitAim[2], AR.spitAim[3]);
        const l = Math.hypot(tx - CX, ty - CY);
        if (l < 2.5) {
          tx = CX + ((tx - CX) / (l || 1)) * 2.5;
          ty = CY + ((ty - CY) / (l || 1)) * 2.5;
        }
        const z0 = f.z + 5;
        game.shots.push({
          kind: 'pot',
          fire: 1,
          x: hx,
          y: hy,
          z: z0,
          velocityX: (tx - hx) / T,
          velocityY: (ty - hy) / T,
          velocityZ: (FL - z0 + 15 * T * T) / T,
          radius: 0.22,
          life: 3,
          damage: 20,
          attacker: f,
          age: 0,
          targetX: tx,
          targetY: ty,
          targetZ: FL,
          flightTime: T,
        });
        game.sfx('flame', hx, hy, f.z);
        game.sfx('throw', hx, hy, f.z);
        burstParticles(hx, hy, f.z + 5, 8, [0xffc35e, 0xec8a32, 0xfff2bf], {
          speed: 4,
          upSpeed: 4,
          life: 0.5,
          glow: 1,
        });
        f.strikeCount++;
      }
    } else if (f.stateTime > W + N * g + 0.7) {
      f.set('stalk');
      f.cooldown = pause(f, 0.35, 0.4);
    }
  },
  // 大灯の陰に隠れた相手へ回り込む
  round(f, { d, sp }, dt) {
    const p = game.player;
    const q = Math.atan2(f.y - CY, f.x - CX),
      l = Math.hypot(f.x - CX, f.y - CY),
      v = 7.8 * sp;
    f.roundDirection ||= angleDifference(q, Math.atan2(p.y - CY, p.x - CX)) >= 0 ? 1 : -1;
    const k = clamp((4.3 - l) * 0.8, -1, 1),
      hid = behind(f);
    f.velocityX = (-Math.sin(q) * f.roundDirection + Math.cos(q) * k) * v;
    f.velocityY = (Math.cos(q) * f.roundDirection + Math.sin(q) * k) * v;
    f.turn(Math.atan2(f.velocityY, f.velocityX), 9, dt);
    f.targetBodyHeight = 1.9;
    f.head = [f.x + Math.cos(f.dir) * 2.3, f.y + Math.sin(f.dir) * 2.3, f.z + 2];
    if (f.stateTime > 0.25 && !hid) {
      f.roundDirection = 0;
      go(f, d < 3 ? 'kick' : 'peck');
    } else if (f.stateTime > 1.5) {
      f.roundDirection = 0;
      go(f, 'leap');
    }
  },
  // 体力が減って怒る
  rage(f, s, dt) {
    f.head = [f.x + Math.sin(f.stateTime * 40) * 0.12, f.y + 0.4, f.z + 5];
    f.beak = 1;
    f.belly = 1.6;
    f.wing = 1;
    if (game.frame % 2 === 0)
      burstParticles(f.x, f.y, f.z + 2, 3, [0xffc35e, 0xec8a32, 0xfff2bf], {
        speed: 6,
        upSpeed: 6,
        life: 0.8,
        glow: 1,
        gravity: -0.05,
      });
    if (f.stateTime > 1.3 && !f.rageWaveDone) {
      f.rageWaveDone = 1;
      game.waves.push({ x: f.x, y: f.y, z: FL, radius: 1, speed: 7, maxRadius: 8, damage: 16 });
      shakeScreen(6, 0.4);
      game.sfx('slam', f.x, f.y, FL);
    }
    if (f.stateTime > 1.9) {
      f.wing = 0;
      f.set('stalk');
      f.cooldown = 0.2;
    }
  },
  // ひるんでいる
  stag(f, s, dt) {
    f.targetBodyHeight = f.lampStun ? 0.85 : 1.15;
    if (f.lampStun) f.belly = 1.5 + Math.sin(f.stateTime * 9) * 0.15;
    f.head = [f.x + Math.cos(f.dir) * 2.3 + Math.sin(f.stateTime * 6) * 0.2, f.y + Math.sin(f.dir) * 2.3, f.z + 0.7];
    if (game.frame % 10 === 0)
      addEffect({
        kind: 'star',
        x: f.x + Math.cos(f.dir) * 1.8 + random(1) - 0.5,
        y: f.y + Math.sin(f.dir) * 1.8,
        z: f.z + 2 + random(0.6),
        color: 0xffc35e,
        radius: 5,
        life: 0.25,
      });
    if (f.stateTime > (f.stunLength || 2)) {
      f.lampStun = 0;
      f.set('stalk');
      f.cooldown = 0.1;
    }
  },
};

// 走っていて壁か大灯にぶつかる
const crash = (f: Boss) => {
  f.run = 0;
  const lamp = Math.hypot(f.x - CX, f.y - CY) < 3.6;
  game.sfx(lamp ? 'bell' : 'slam', f.x, f.y, f.z);
  shakeScreen(lamp ? 11 : 6, 0.6);
  burstParticles(
    f.x + Math.cos(f.dir) * 1.2,
    f.y + Math.sin(f.dir) * 1.2,
    f.z + 1,
    30,
    [0x8c87a4, 0xffffff, 0xffc35e],
    {
      speed: 8,
      upSpeed: 5,
      life: 0.7,
      size: 2,
    },
  );
  f.set('stag');
  if (lamp) f.bump++;
  f.stunLength = lamp ? [3.4, 2.7, 1.8][Math.min(2, f.bump - 1)] : 0.9;
  f.hitDone = 0;
  f.lampStun = lamp ? 1 : 0;
  if (lamp) {
    f.x -= Math.cos(f.dir) * 0.8;
    f.y -= Math.sin(f.dir) * 0.8;
    freezeTime(0.12);
    game.stats.bait = (game.stats.bait || 0) + 1;
  }
};

// 歩いて壁に当たる。走っている時に当たるとひるむ
const walk = (f: Boss, dt: number) => {
  if (f.state !== 'perch' && f.state !== 'intro' && !(f.state === 'leap' && f.jumpHeight > 0.5)) {
    const e = {
      x: f.x,
      y: f.y,
      z: FL,
      radius: f.radius,
      height: 3,
      velocityX: f.velocityX,
      velocityY: f.velocityY,
      velocityZ: 0,
      air: 0,
      guard: 0,
      float: 1,
    };
    const n = Math.ceil((Math.hypot(f.velocityX, f.velocityY) * dt) / 0.3) || 1;
    let wall = 0;
    for (let i = 0; i < n; i++) {
      e.x += (f.velocityX * dt) / n;
      e.y += (f.velocityY * dt) / n;
      if (game.geometry.collide(e)) wall = 1;
    }
    const cx = clamp(e.x, AR.walk[0], AR.walk[1]),
      cy = clamp(e.y, AR.walk[2], AR.walk[3]);
    if (cx !== e.x || cy !== e.y) wall = 1;
    f.x = cx;
    f.y = cy;
    if (f.state === 'charge' && f.run && wall) {
      crash(f);
    }
  }
};

// 跳んでいる間も、場の外と大灯の上には出ない
const keepInRing = (f: Boss) => {
  if (f.state === 'leap' && f.risen) {
    f.x = clamp(f.x, AR.leap[0], AR.leap[1]);
    f.y = clamp(f.y, AR.leap[2], AR.leap[3]);
    const q = Math.hypot(f.x - CX, f.y - CY);
    if (q < 2.7) {
      f.x = CX + ((f.x - CX) / (q || 1)) * 2.7;
      f.y = CY + ((f.y - CY) / (q || 1)) * 2.7;
    }
  } else if (f.state !== 'leap') f.jumpHeight = 0;
};

const step = (f: Boss, dt: number) => {
  const p = game.player,
    dx = p.x - f.x,
    dy = p.y - f.y,
    d = Math.hypot(dx, dy) || 0.01,
    a = Math.atan2(dy, dx),
    sp = f.secondPhase ? 1.22 : 1;
  f.lean *= Math.exp(-4 * dt);
  f.belly = lerp(f.belly, f.secondPhase ? 1 : 0.62, 1 - Math.exp(-3 * dt));
  f.head = null;
  f.velocityX = f.velocityY = 0;
  f.beak = Math.max(0, f.beak - dt * 3);
  f.targetBodyHeight = 2.25;
  f.lit = 1;
  if (
    !f.secondPhase &&
    f.health < f.maxHealth * 0.55 &&
    !['perch', 'intro', 'leap', 'stag'].includes(f.state) &&
    !(f.state === 'charge' && f.run)
  ) {
    f.secondPhase = 1;
    f.bump = Math.min(f.bump, 1);
    f.next = 'breath';
    go(f, 'rage');
    game.sfx('bossScream', f.x, f.y, f.z);
    shakeScreen(8, 1);
    f.free();
  }
  STATES[f.state]?.(f, { d, a, sp }, dt);
  if (f.reeling) f.knockback! -= dt;
  f.bodyHeight = lerp(f.bodyHeight, f.targetBodyHeight, 1 - Math.exp(-10 * dt));
  walk(f, dt);
  keepInRing(f);
  f.z = FL + f.jumpHeight;
  legs(f, dt);
  neck(f, dt);
};
const legs = (f: Boss, dt: number) => {
  const c = Math.cos(f.dir),
    s = Math.sin(f.dir),
    v = Math.hypot(f.velocityX, f.velocityY);
  f.feet.forEach((q, i) => {
    const sd = i ? 0.62 : -0.62;
    const hx = f.x - s * sd + f.velocityX * 0.16,
      hy = f.y + c * sd + f.velocityY * 0.16;
    if (f.jumpHeight > 0.3) {
      q.x = f.x - s * sd * 0.7 - c * 0.4;
      q.y = f.y + c * sd * 0.7 - s * 0.4;
      q.z = f.z + 0.55;
      q.progress = 1;
      return;
    }
    if (f.leg && i === 1) {
      q.x = f.x + c * (f.leg * 1.9) - s * sd * 0.5;
      q.y = f.y + s * (f.leg * 1.9) + c * sd * 0.5;
      q.z = FL + Math.min(1.5, f.leg * 1.3);
      q.progress = 1;
      return;
    }
    const o = f.feet[1 - i];
    const dd = Math.hypot(hx - q.x, hy - q.y);
    if (q.progress >= 1 && dd > (v > 8 ? 0.9 : 0.55) && o.progress > 0.5) {
      q.progress = 0;
      q.fromX = q.x;
      q.fromY = q.y;
    }
    if (q.progress < 1) {
      q.progress = Math.min(1, q.progress + dt * (v > 8 ? 9 : 5.2));
      const u = smoothstep(0, 1, q.progress);
      q.x = lerp(q.fromX, hx, u);
      q.y = lerp(q.fromY, hy, u);
      q.z = FL + Math.sin(u * Math.PI) * 0.7;
      if (q.progress >= 1) {
        game.sfx('stomp', q.x, q.y, FL);
        shakeScreen(v > 8 ? 2.4 : 1.1, 0.1);
        burstParticles(q.x, q.y, FL, 4, 0x8c87a4, { speed: 2, upSpeed: 1, life: 0.3 });
      }
    } else q.z = FL;
  });
};
const neck = (f: Boss, dt: number) => {
  const c = Math.cos(f.dir),
    s = Math.sin(f.dir),
    N = f.neck,
    bx = f.x + c * 0.95,
    by = f.y + s * 0.95,
    bz = f.z + f.bodyHeight + 0.45;
  const h = f.head || [f.x + c * 1.8, f.y + s * 1.8, f.z + 3.9];
  const e = N[NECK_JOINTS - 1],
    k = f.snap ? 1 : 1 - Math.exp(-(f.state === 'charge' ? 16 : 11) * dt);
  f.snap = 0;
  e.x = lerp(e.x, h[0], k);
  e.y = lerp(e.y, h[1], k);
  e.z = lerp(e.z, h[2], k); // bezier from chest to head, bowed upwards
  const mx = (bx + e.x) / 2 - c * 0.5,
    my = (by + e.y) / 2 - s * 0.5,
    mz = Math.max(bz, e.z) + 0.55;
  for (let i = 0; i < NECK_JOINTS - 1; i++) {
    const t = i / (NECK_JOINTS - 1),
      a = (1 - t) * (1 - t),
      b = 2 * t * (1 - t),
      d = t * t;
    N[i].x = bx * a + mx * b + e.x * d;
    N[i].y = by * a + my * b + e.y * d;
    N[i].z = bz * a + mz * b + e.z * d;
  }
};
const pose = (f: Boss): BirdPose => {
  const r = (x: number, y: number, z: number): Vec3 => [
    (x - f.x) * 16,
    (y - f.y - (z - f.z)) * 16,
    y - f.y + (z - f.z) * 0.6,
  ];
  return {
    dir: f.dir,
    bodyHeight: f.bodyHeight * 16,
    feet: f.feet.map((q) => r(q.x, q.y, q.z)),
    neck: f.neck.map((q, i) =>
      r(
        q.x,
        q.y,
        q.z +
          (i / 8) ** 1.5 *
            1.25 *
            clamp((Math.sin(f.dir) - 0.35) * 1.8, 0, 1) *
            smoothstep(1.6, 3, f.neck[NECK_JOINTS - 1].z - f.z),
      ),
    ),
    belly: f.belly,
    beak: f.beak,
    wing: f.wing,
    time: game.time,
    velocityX: f.velocityX,
    velocityY: f.velocityY,
    secondPhase: f.secondPhase,
    staggered: f.state === 'stag',
    leg: f.leg,
  };
};

// shock rings that must be dashed through
export const stepBossFight = (dt: number) => {
  const p = game.player;
  for (const w of game.waves) {
    w.radius += w.speed * dt;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    if (
      !w.done &&
      Math.abs(d - w.radius) < 0.34 &&
      Math.abs(p.z - w.z) < 0.7 &&
      game.geometry.hasLineOfSight(w.x, w.y, w.z + 0.5, p.x, p.y, p.z + 0.5)
    ) {
      if (p.hurt(w.damage, Math.atan2(p.y - w.y, p.x - w.x), { push: 7 })) w.done = 1;
    }
  }
  game.waves = game.waves.filter((w) => w.radius < w.maxRadius);
  const b = game.boss;
  if (b && b.dead && !game.flags.bossDead && b.deadTime > 0.02) bossDown(b);
};
const bossDown = (b: Boss) => {
  game.flags.bossDead = 1;
  game.bossOn = 0;
  game.waves = [];
  game.fires = [];
  game.shots = [];
  freezeTime(0.35);
  game.slow = 2.2;
  shakeScreen(12, 1.2);
  game.sfx('bossDie', b.x, b.y, b.z);
  game.show('bossWin');
  game.orb = { x: b.x, y: b.y, z: b.z + 2 };
  game.objectById.fog.span.ghost = 1;
  setPathBlocked(game.objectById.fog, 0);
  for (let i = 0; i < 5; i++)
    runAfter(0.25 + i * 0.28, () => {
      burstParticles(
        b.x + random(2) - 1,
        b.y + random(2) - 1,
        FL + 1 + random(1.5),
        26,
        [0x2a2150, 0x3f3474, 0xffc35e, 0xfff2bf],
        {
          speed: 7,
          upSpeed: 7,
          life: 1.4,
          size: 2,
          sway: 6,
          gravity: 0.3,
        },
      );
      shakeScreen(5, 0.3);
    });
  saveGame();
};
