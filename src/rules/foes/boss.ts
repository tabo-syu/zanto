// 火喰鳥 — the cassowary that swallowed the great lamp. Feet are planted with IK, the neck is a chain that chases a target.
import { angleDifference, clamp, lerp, lerpAngle, easeOut, TAU, easeIn, smoothstep } from '../../math/numbers';
import { game, random } from '../game_state';
import { shakeScreen, addRing, addEffect, burstParticles, freezeTime } from '../effects';
import { PLACES } from '../../stage/places';
import { playSequence, runAfter } from '../sequence';
import { saveGame } from '../save';
import { setPathBlocked } from '../objects/walls';
import type { Boss, Foot, BossMove, BossState, FoeState } from '../types';
import type { Vec3 } from '../../math/vector';
import type { Foe } from './foe';

const ARENA = PLACES.arena;
const LAMP_X = PLACES.greatLamp.x,
  LAMP_Y = PLACES.greatLamp.y,
  FLOOR_Z = PLACES.greatLamp.z;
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
  const boss = foe as Boss;
  boss.state = 'perch';
  const foot = (index: number): Foot => ({
    x: boss.x,
    y: boss.y + (index ? 0.6 : -0.6),
    z: FLOOR_Z,
    progress: 1,
    fromX: boss.x,
    fromY: boss.y,
    toX: boss.x,
    toY: boss.y,
  });
  boss.feet = [foot(0), foot(1)];
  boss.neck = Array.from({ length: NECK_JOINTS }, (_, index) => ({
    x: boss.x,
    y: boss.y,
    z: boss.z + 2.4 + index * 0.3,
  }));
  boss.bodyHeight = 2.25;
  boss.head = null;
  boss.belly = 0.5;
  boss.secondPhase = 0;
  boss.lastMoves = [];
  boss.roundDirection = 0;
  boss.beak = 0;
  boss.lean = 0;
  boss.wing = 0;
  boss.guard = 0;
  boss.dir = Math.PI;
  [boss.x, boss.y] = ARENA.rim.start;
  boss.jumpHeight = 0;
  boss.trail = 0;
  boss.once = 1;
  boss.bump = 0;
  boss.bossStep = (dt) => stepBoss(boss, dt);
  boss.onHurt = (hit) => {
    boss.belly = Math.min(1.6, boss.belly + 0.25);
    boss.lean = Math.min(1, boss.lean + 0.15);
    if (hit.plunge && boss.state !== 'stag') {
      boss.set('stag');
      boss.stunLength = 1.3;
    }
  };
  // its head: within reach after a peck, after a landing, and while it is dazed
  boss.soft = (from) => {
    const head = boss.neck[NECK_JOINTS - 1];
    return head.z - FLOOR_Z < 1.7 &&
      boss.jumpHeight < 0.5 &&
      Math.hypot(head.x - from.x, head.y - from.y) - 0.5 < Math.hypot(boss.x - from.x, boss.y - from.y) - boss.radius
      ? { x: head.x, y: head.y, z: FLOOR_Z + 0.4, radius: 0.5 }
      : null;
  };
  boss.pose = () => birdPose(boss);
  game.boss = boss;
};
export const startBossFight = () => {
  const boss = game.foes.find((foe): foe is Boss => foe.type === 'boss');
  if (!boss) return;
  game.player.mask = 0;
  game.boss = boss;
  boss.state = 'intro';
  boss.stateTime = 0;
  boss.x = ARENA.bird.x;
  boss.y = ARENA.bird.y;
  boss.z = FLOOR_Z;
  boss.dir = 0.8;
  for (const foot of boss.feet) {
    foot.x = boss.x;
    foot.y = boss.y;
    foot.progress = 1;
  }
  game.cameraTarget = ARENA.intro;
  game.sfx('bossIntro', boss.x, boss.y, boss.z);
  playSequence(
    3.1,
    (time) => {
      if (time > 1.1 && !boss.screamed) {
        boss.screamed = 1;
        game.sfx('bossScream', boss.x, boss.y, boss.z);
        shakeScreen(6, 0.9);
        addRing(boss.x, boss.y, boss.z + 2.8, 7, 0xffc35e, 0.6, 3);
        game.show('boss');
      }
    },
    () => {
      game.cameraTarget = null;
      boss.set('stalk');
      boss.alert = 1;
      boss.cooldown = 0.5;
      boss.wing = 0;
    },
  );
};

const lineHit = (boss: Boss, length: number, width: number, damage: number, push: number, edge?: number) => {
  const player = game.player,
    cos = Math.cos(boss.dir),
    sin = Math.sin(boss.dir),
    deltaX = player.x - boss.x,
    deltaY = player.y - boss.y,
    forward = deltaX * cos + deltaY * sin,
    sideways = -deltaX * sin + deltaY * cos;
  if (
    forward > -0.3 &&
    forward < length + player.radius &&
    Math.abs(sideways) < width + player.radius &&
    Math.abs(player.z - boss.z) < 1.4 &&
    game.geometry.hasLineOfSight(boss.x, boss.y, FLOOR_Z + 0.8, player.x, player.y, player.z + 0.7)
  )
    return player.hurt(damage, boss.dir, { push, edge, attacker: boss });
  return false;
};
const arcHit = (boss: Boss, radius: number, half: number, damage: number, push: number, edge?: number) => {
  const player = game.player,
    distance = Math.hypot(player.x - boss.x, player.y - boss.y),
    angle = Math.atan2(player.y - boss.y, player.x - boss.x);
  if (
    distance < radius + player.radius &&
    Math.abs(player.z - boss.z) < 1.4 &&
    Math.abs(angleDifference(boss.dir, angle)) < half &&
    game.geometry.hasLineOfSight(boss.x, boss.y, FLOOR_Z + 0.8, player.x, player.y, player.z + 0.7)
  )
    return player.hurt(damage, angle, { push, edge, attacker: boss });
  return false;
};
// how far a flame gets in this direction before the dead lamp stops it
const flameReach = (x: number, y: number, angle: number) => {
  let length = 0;
  while (
    length < 7 &&
    !game.geometry.isSolid(x + Math.cos(angle) * length, y + Math.sin(angle) * length, FLOOR_Z + 0.6, FLOOR_Z + 1)
  )
    length += 0.4;
  return length;
};
// the dead lamp stands between the two: it stops flame, beak, claw and feathers. So he does not run into it either, he comes over it or round it
// twice he can be lured into the stone, each time it hurts him less; after that he has learnt, and from afar too he comes over it (`bump` counts; in his rage he forgets half of it)
const isBehindLamp = (boss: Boss) => {
  const player = game.player;
  return (
    !player.dead &&
    (boss.bump > 1 || Math.hypot(player.x - LAMP_X, player.y - LAMP_Y) < 5.5) &&
    !game.geometry.hasLineOfSight(boss.x, boss.y, FLOOR_Z + 0.8, player.x, player.y, FLOOR_Z + 0.7)
  );
};
const pickMoveOverLamp = (boss: Boss): BossMove => {
  const all: [BossMove, number][] = [
    ['leap', 3],
    ['spit', 4],
    ['round', 3],
  ];
  const choices = all.filter((choice) => choice[0] !== boss.lastMoves[0]);
  let rest = random() * choices.reduce((total, choice) => total + choice[1], 0);
  for (const choice of choices) {
    rest -= choice[1];
    if (rest <= 0) {
      boss.lastMoves = [choice[0], boss.lastMoves[0]];
      return choice[0];
    }
  }
  return 'leap';
};
const pickMove = (boss: Boss, distance: number, back: boolean): BossMove => {
  const choices: [BossMove, number][] = [];
  const add = (move: BossMove, weight: number) => {
    if (weight > 0 && !(boss.lastMoves[0] === move && boss.lastMoves[1] === move))
      choices.push([move, boss.lastMoves[0] === move ? weight * 0.35 : weight]);
  };
  if (back && distance < 3.4) {
    add('spin', 5);
    add('leap', 2);
  } else {
    add('kick', distance < 3 ? 5 : 0);
    add('peck', distance < 5.2 ? 4 : 0);
    add('charge', distance > 4.6 ? 4 : 1);
    add('leap', distance > 3.6 ? 3 : 1);
    add('feather', distance > 4 ? 3 : 0.6);
    if (boss.secondPhase) add('breath', distance < 7 ? 4.5 : 1.5);
  }
  let total = 0;
  for (const choice of choices) total += choice[1];
  let rest = random() * total;
  for (const choice of choices) {
    rest -= choice[1];
    if (rest <= 0) {
      boss.lastMoves = [choice[0], boss.lastMoves[0]];
      return choice[0];
    }
  }
  return 'peck';
};
// 次の技を始める
const startMove = (boss: Boss, state: BossState) => {
  boss.set(state);
  boss.strikeCount = 0;
  boss.hitDone = 0;
  boss.glintDone = 0;
  boss.windupTime = 0;
  boss.struck = 0;
  boss.risen = 0;
  boss.jumpHeight = 0;
  boss.leg = 0;
  boss.wing = 0;
  boss.run = 0;
  boss.rageWaveDone = 0;
  boss.lampStun = 0;
};
const restTime = (boss: Boss, base: number, spread: number) =>
  boss.secondPhase ? 0.15 + random(0.25) : base + random(spread);
const glint = (boss: Boss) => {
  if (!boss.glintDone) {
    boss.glintDone = 1;
    game.sfx('glint', boss.x, boss.y, boss.z);
    addEffect({ kind: 'glint', source: boss, life: 0.18, offsetZ: 3.3 });
  }
};

// 状態ごとの動き。state の名前で選ぶ
/** 相手までの距離、向き、速さの倍率 */
interface Aim {
  distance: number;
  angle: number;
  speedScale: number;
}
const STATES: Partial<Record<FoeState, (boss: Boss, aim: Aim, dt: number) => void>> = {
  // 縁の上から見ている。戦う前
  perch(boss, aim, dt) {
    const player = game.player;
    // watches from the rim long before you meet
    boss.x = ARENA.rim.x;
    boss.y = clamp(player.y - player.z + 17, ARENA.rim.minY, ARENA.rim.maxY);
    boss.dir = Math.PI;
    const near = player.x > ARENA.rimSeenFrom[0] && player.x < ARENA.rimSeenFrom[1];
    boss.head = near
      ? [boss.x - 2.2, boss.y + Math.sin(game.time * 0.8) * 0.3, FLOOR_Z + 2.0 + Math.sin(game.time * 1.3) * 0.2]
      : [boss.x - 0.6, boss.y + Math.sin(game.time * 0.5), FLOOR_Z + 4.2];
  },
  // 戦いの始まりの場面
  intro(boss, aim, dt) {
    boss.head =
      boss.stateTime < 1
        ? [boss.x + 1.6, boss.y + 1.5, FLOOR_Z + 0.9 + Math.sin(boss.stateTime * 5) * 0.15]
        : [boss.x + 0.75 + Math.sin(boss.stateTime * 40) * 0.1, boss.y + 0.5, FLOOR_Z + 4.7];
    if (boss.stateTime > 1) {
      boss.beak = 1;
      boss.belly = 1.6;
      boss.wing =
        Math.min(1, (boss.stateTime - 1) * 6) *
        (boss.stateTime < 2.6 ? 1 : Math.max(0, 1 - (boss.stateTime - 2.6) * 3));
      if (boss.stateTime < 2.4 && game.frame % 3 === 0)
        game.addParticle(
          boss.x + 1.2,
          boss.y + 0.9,
          FLOOR_Z + 5,
          random(4) - 1,
          random(4) - 1,
          2 + random(4),
          0.9,
          2,
          [0xffc35e, 0xec8a32, 0xfff2bf][((game.frame % 9) / 3) | 0],
          { gravity: -0.04, glow: 1, floor: 0, sway: 5 },
        );
    }
    boss.dir = 0.8;
  },
  // 間合いを取って歩き、次の技を選ぶ
  stalk(boss, { distance, angle, speedScale }, dt) {
    const player = game.player;
    boss.cooldown -= dt;
    const back = Math.abs(angleDifference(boss.dir, angle)) > 1.9;
    boss.turn(angle, 3.1 * speedScale, dt);
    const want = 4.2,
      approach = clamp((distance - want) * 0.8, -1, 1);
    const sideX = -Math.sin(angle) * boss.side,
      sideY = Math.cos(angle) * boss.side;
    boss.velocityX = Math.cos(angle) * approach + sideX * 0.7;
    boss.velocityY = Math.sin(angle) * approach + sideY * 0.7;
    const length = Math.hypot(boss.velocityX, boss.velocityY) || 1;
    boss.velocityX = (boss.velocityX / length) * 3.1 * speedScale;
    boss.velocityY = (boss.velocityY / length) * 3.1 * speedScale;
    boss.sideTime -= dt;
    if (boss.sideTime <= 0) {
      boss.sideTime = 1.4 + random(1.6);
      boss.side *= -1;
    }
    boss.head = [
      boss.x + Math.cos(boss.dir) * 1.7 + Math.cos(angle) * 0.4,
      boss.y + Math.sin(boss.dir) * 1.7 + Math.sin(angle) * 0.4,
      boss.z + 3.7 + Math.sin(game.time * 5) * 0.12,
    ];
    if (player.dead) return;
    if (boss.cooldown <= 0) {
      const move = boss.next || (isBehindLamp(boss) ? pickMoveOverLamp(boss) : pickMove(boss, distance, back));
      boss.next = null;
      startMove(boss, move);
    }
  },
  // くちばしで続けて突く
  peck(boss, { angle }, dt) {
    const player = game.player;
    const count = boss.secondPhase ? 4 : 3,
      windup = boss.strikeCount === 0 ? 0.56 : boss.secondPhase ? 0.34 : 0.42,
      active = 0.1,
      recovery = boss.strikeCount === count - 1 ? 1.0 : 0.16;
    const reach = 4.6;
    if (boss.stateTime < windup) {
      const progress = boss.stateTime / windup;
      if (progress < 0.72) boss.turn(angle, 7, dt);
      if (windup - boss.stateTime < 0.24) glint(boss);
      boss.head = [
        boss.x + Math.cos(boss.dir) * lerp(1.6, 0.2, easeOut(progress)),
        boss.y + Math.sin(boss.dir) * lerp(1.6, 0.2, easeOut(progress)),
        boss.z + 3.9,
      ];
      boss.beak = progress;
      game.telegraphs.push({
        kind: 'line',
        x: boss.x + Math.cos(boss.dir) * 0.9,
        y: boss.y + Math.sin(boss.dir) * 0.9,
        z: boss.z,
        dir: boss.dir,
        length: reach - 0.9,
        width: 0.5,
        progress,
      });
    } else if (boss.stateTime < windup + active) {
      const progress = (boss.stateTime - windup) / active;
      boss.head = [
        boss.x + Math.cos(boss.dir) * lerp(0.6, reach, progress),
        boss.y + Math.sin(boss.dir) * lerp(0.6, reach, progress),
        boss.z + lerp(3.2, 0.5, progress),
      ];
      boss.snap = 1;
      if (!boss.hitDone && progress > 0.3 && lineHit(boss, reach, 0.42, 25, 7)) boss.hitDone = 1;
      if (!boss.struck) {
        boss.struck = 1;
        game.sfx('peck', boss.x, boss.y, boss.z);
        shakeScreen(3, 0.2);
        burstParticles(
          boss.x + Math.cos(boss.dir) * reach,
          boss.y + Math.sin(boss.dir) * reach,
          boss.z + 0.1,
          12,
          [0x8c87a4, 0xffc35e, 0xffffff],
          {
            speed: 5,
            upSpeed: 4,
            life: 0.4,
          },
        );
      }
    } else if (boss.stateTime < windup + active + recovery) {
      boss.head = [
        boss.x + Math.cos(boss.dir) * reach * 0.96,
        boss.y + Math.sin(boss.dir) * reach * 0.96,
        boss.z + 0.45,
      ];
      boss.targetBodyHeight = 1.9;
    } else {
      boss.struck = 0;
      boss.strikeCount++;
      boss.hitDone = 0;
      boss.glintDone = 0;
      if (boss.strikeCount >= count || player.dead) {
        boss.set('stalk');
        boss.cooldown = restTime(boss, 0.5, 0.4);
      } else boss.stateTime = 0;
    }
  },
  // 前へ蹴る
  kick(boss, { distance, angle, speedScale }, dt) {
    const player = game.player;
    const windup = 0.56 / speedScale,
      active = 0.16,
      recovery = 0.5;
    const count = boss.secondPhase ? 2 : 1;
    if (boss.stateTime < windup) {
      const progress = boss.stateTime / windup;
      if (progress < 0.7) boss.turn(angle, 5, dt);
      if (windup - boss.stateTime < 0.24) glint(boss);
      boss.leg = progress * 0.6;
      boss.targetBodyHeight = 2.5;
      boss.velocityX = -Math.cos(boss.dir) * 0.7;
      boss.velocityY = -Math.sin(boss.dir) * 0.7;
      game.telegraphs.push({
        kind: 'cone',
        x: boss.x,
        y: boss.y,
        z: boss.z,
        dir: boss.dir,
        half: 0.85,
        radius: 3.7,
        progress,
      });
    } else if (boss.stateTime < windup + active) {
      boss.leg = 1.6;
      boss.velocityX = Math.cos(boss.dir) * 4;
      boss.velocityY = Math.sin(boss.dir) * 4;
      if (!boss.struck) {
        boss.struck = 1;
        game.sfx('golemSwing', boss.x, boss.y, boss.z);
        shakeScreen(4, 0.2);
        addEffect({ kind: 'eslash', source: boss, dir: boss.dir, radius: 3.6, half: 0.9, life: 0.2, side: 1 });
      }
      if (!boss.hitDone && arcHit(boss, 3.0, 0.9, 32, 13, 1)) boss.hitDone = 1;
    } else if (boss.stateTime < windup + active + recovery) {
      boss.leg = Math.max(0, 1.6 - (boss.stateTime - windup - active) * 5);
    } else {
      boss.struck = 0;
      boss.leg = 0;
      boss.strikeCount++;
      boss.hitDone = 0;
      boss.glintDone = 0;
      if (boss.strikeCount > count || (boss.strikeCount >= count && distance > 3.4) || player.dead) {
        boss.set('stalk');
        boss.cooldown = restTime(boss, 0.45, 0.4);
      } else boss.stateTime = windup * 0.35;
    }
  },
  // その場で回って周りを払う
  spin(boss, { distance, angle, speedScale }, dt) {
    const player = game.player;
    const windup = 0.58 / speedScale,
      active = 0.24,
      recovery = 0.55;
    if (boss.stateTime < windup) {
      const progress = boss.stateTime / windup;
      if (windup - boss.stateTime < 0.24) glint(boss);
      boss.targetBodyHeight = 1.7;
      game.telegraphs.push({ kind: 'disc', x: boss.x, y: boss.y, z: boss.z, radius: 3.1, progress });
    } else if (boss.stateTime < windup + active) {
      boss.dir += ((dt * TAU) / active) * 0.9;
      boss.wing = 1;
      if (!boss.struck) {
        boss.struck = 1;
        game.sfx('golemSwing', boss.x, boss.y, boss.z);
        shakeScreen(4, 0.3);
        addEffect({ kind: 'eslash', source: boss, dir: boss.dir, radius: 3.2, half: 3.1, life: 0.28, side: 1 });
      }
      if (
        !boss.hitDone &&
        distance < 3.1 + player.radius &&
        player.hurt(26, angle, { push: 13, edge: 1, attacker: boss })
      )
        boss.hitDone = 1;
    } else if (boss.stateTime > windup + active + recovery) {
      boss.struck = 0;
      boss.wing = 0;
      boss.set('stalk');
      boss.cooldown = restTime(boss, 0.4, 0.4);
    }
  },
  // 跳び上がり、上から落ちる
  leap(boss, { distance, angle }, dt) {
    const player = game.player;
    const windup = 0.5,
      rise = 0.5,
      hang = boss.secondPhase ? 0.45 : 0.6,
      drop = 0.2,
      recovery = 0.85;
    if (boss.stateTime < windup) {
      boss.targetBodyHeight = 1.3;
      boss.turn(angle, 5, dt);
      if (boss.stateTime > windup * 0.5) glint(boss);
    } else if (boss.stateTime < windup + rise) {
      const progress = (boss.stateTime - windup) / rise;
      if (!boss.risen) {
        boss.risen = 1;
        game.sfx('leap', boss.x, boss.y, boss.z);
        shakeScreen(4, 0.25);
        burstParticles(boss.x, boss.y, FLOOR_Z, 20, [0x8c87a4, 0x6b6686], { speed: 6, upSpeed: 2, life: 0.6 });
        boss.leapStartX = boss.x;
        boss.leapStartY = boss.y;
      }
      boss.jumpHeight = easeOut(progress) * 10;
      boss.x = lerp(boss.leapStartX, player.x, progress * 0.55);
      boss.y = lerp(boss.leapStartY, player.y, progress * 0.55);
    } else if (boss.stateTime < windup + rise + hang) {
      boss.jumpHeight = 10;
      const progress = (boss.stateTime - windup - rise) / hang;
      if (progress < 0.72) {
        const blend = 1 - Math.exp(-9 * dt);
        boss.x = lerp(boss.x, clamp(player.x + player.velocityX * 0.1, ARENA.leapAim[0], ARENA.leapAim[1]), blend);
        boss.y = lerp(boss.y, clamp(player.y + player.velocityY * 0.1, ARENA.leapAim[2], ARENA.leapAim[3]), blend);
      }
      game.telegraphs.push({ kind: 'disc', x: boss.x, y: boss.y, z: FLOOR_Z, radius: 2.3, progress });
    } else if (boss.stateTime < windup + rise + hang + drop) {
      const progress = (boss.stateTime - windup - rise - hang) / drop;
      boss.jumpHeight = 10 * (1 - easeIn(progress));
      game.telegraphs.push({ kind: 'disc', x: boss.x, y: boss.y, z: FLOOR_Z, radius: 2.3, progress: 1 });
    } else {
      if (!boss.struck) {
        boss.struck = 1;
        boss.jumpHeight = 0;
        game.sfx('slam', boss.x, boss.y, FLOOR_Z);
        shakeScreen(9, 0.5);
        game.vib(60);
        for (const foot of boss.feet) {
          foot.x = boss.x;
          foot.y = boss.y;
          foot.progress = 1;
        }
        if (distance < 2.3 + player.radius && Math.abs(player.z - FLOOR_Z) < 1.5)
          player.hurt(40, angle, { push: 13, edge: 1, attacker: boss });
        game.waves.push({ x: boss.x, y: boss.y, z: FLOOR_Z, radius: 1.2, speed: 7.2, maxRadius: 9.5, damage: 20 });
        burstParticles(boss.x, boss.y, FLOOR_Z, 34, [0x8c87a4, 0x6b6686, 0xffc35e], {
          speed: 9,
          upSpeed: 5,
          life: 0.7,
          size: 2,
        });
        if (boss.secondPhase)
          for (let i = 0; i < 5; i++) {
            const direction = (i / 5) * TAU + random();
            game.fires.push({
              x: boss.x + Math.cos(direction) * 2.4,
              y: boss.y + Math.sin(direction) * 2.4,
              z: FLOOR_Z,
              radius: 0.7,
              age: 0,
              life: 2.6,
            });
          }
      }
      boss.targetBodyHeight = 1.5;
      boss.head = [boss.x + Math.cos(boss.dir) * 2.2, boss.y + Math.sin(boss.dir) * 2.2, FLOOR_Z + 1.2];
      if (boss.stateTime > windup + rise + hang + drop + recovery) {
        boss.struck = 0;
        boss.risen = 0;
        boss.set('stalk');
        boss.cooldown = restTime(boss, 0.4, 0.4);
      }
    }
  },
  // まっすぐ走る。大灯にぶつかると長くひるむ
  charge(boss, { distance, angle, speedScale }, dt) {
    const player = game.player;
    const windup = 0.92 / speedScale;
    if (boss.stateTime < windup) {
      const progress = boss.stateTime / windup;
      if (progress < 0.75) boss.turn(angle, 6, dt);
      else {
        if (!boss.glintDone && isBehindLamp(boss)) {
          boss.lastMoves = ['leap', 'charge'];
          startMove(boss, 'leap');
          return;
        }
        /* gone behind the lamp before he had made up his mind */ glint(boss);
      }
      boss.targetBodyHeight = 1.7;
      boss.head = [boss.x + Math.cos(boss.dir) * 2.1, boss.y + Math.sin(boss.dir) * 2.1, boss.z + 1.7];
      boss.velocityX = -Math.cos(boss.dir) * 1.1;
      boss.velocityY = -Math.sin(boss.dir) * 1.1;
      if (game.frame % 9 === 0) {
        game.sfx('scrape', boss.x, boss.y, boss.z);
        burstParticles(boss.x - Math.cos(boss.dir), boss.y - Math.sin(boss.dir), boss.z, 5, 0x8c87a4, {
          speed: 4,
          upSpeed: 2,
          dir: boss.dir + Math.PI,
          life: 0.4,
        });
      }
      game.telegraphs.push({
        kind: 'line',
        x: boss.x,
        y: boss.y,
        z: boss.z,
        dir: boss.dir,
        length: 17,
        width: 1.4,
        progress,
      });
    } else {
      const speed = 13.5 * speedScale;
      boss.velocityX = Math.cos(boss.dir) * speed;
      boss.velocityY = Math.sin(boss.dir) * speed;
      boss.run = 1;
      boss.head = [boss.x + Math.cos(boss.dir) * 2.4, boss.y + Math.sin(boss.dir) * 2.4, boss.z + 1.4];
      if (game.frame % 3 === 0)
        burstParticles(boss.x, boss.y, boss.z, 3, 0x8c87a4, { speed: 3, upSpeed: 2, life: 0.4 });
      if (boss.secondPhase && game.frame % 6 === 0)
        game.fires.push({ x: boss.x, y: boss.y, z: FLOOR_Z, radius: 0.75, age: 0, life: 2.8 });
      if (!boss.hitDone && distance < 1.7 && player.hurt(34, angle, { push: 14, edge: 1, attacker: boss }))
        boss.hitDone = 1;
    }
  },
  // 羽根を扇の形に飛ばす
  feather(boss, { angle, speedScale }, dt) {
    const windup = 0.7 / speedScale;
    const count = boss.secondPhase ? 9 : 6;
    if (boss.stateTime < windup) {
      const progress = boss.stateTime / windup;
      boss.wing = progress;
      if (progress < 0.75) boss.turn(angle, 6, dt);
      if (windup - boss.stateTime < 0.24) glint(boss);
      for (let i = 0; i < count; i++) {
        const direction = boss.dir + (i - (count - 1) / 2) * 0.2;
        if (progress > 0.3)
          game.telegraphs.push({
            kind: 'laser',
            x: boss.x,
            y: boss.y,
            z: boss.z + 1.1,
            dir: direction,
            slope: -0.03,
            opacity: progress * 0.5,
            hot: progress > 0.75,
            length: 9,
          });
      }
    } else if (!boss.struck) {
      boss.struck = 1;
      game.sfx('feather', boss.x, boss.y, boss.z);
      for (let i = 0; i < count; i++) {
        const direction = boss.dir + (i - (count - 1) / 2) * 0.2;
        game.shots.push({
          kind: 'arrow',
          feather: 1,
          x: boss.x + Math.cos(direction) * 1.4,
          y: boss.y + Math.sin(direction) * 1.4,
          z: boss.z + 1.0,
          velocityX: Math.cos(direction) * 14,
          velocityY: Math.sin(direction) * 14,
          velocityZ: -0.4,
          radius: 0.14,
          life: 1.5,
          damage: 17,
          attacker: boss,
          age: 0,
        });
      }
      boss.wing = 0;
    } else if (boss.stateTime > windup + 0.55) {
      boss.struck = 0;
      boss.set('stalk');
      boss.cooldown = restTime(boss, 0.35, 0.5);
    }
  },
  // 火を吐きながら向きを変える
  breath(boss, { angle }, dt) {
    const windup = 0.85,
      active = 1.7;
    if (boss.stateTime < windup) {
      const progress = boss.stateTime / windup;
      boss.turn(angle - 0.9 * boss.side, 6, dt);
      if (progress > 0.75) glint(boss);
      boss.beak = progress;
      boss.belly = 1 + progress;
      boss.head = [boss.x + Math.cos(boss.dir) * 1.2, boss.y + Math.sin(boss.dir) * 1.2, boss.z + 3.6];
      game.telegraphs.push({
        kind: 'cone',
        x: boss.x,
        y: boss.y,
        z: boss.z,
        dir: boss.dir,
        half: 0.3,
        radius: 6.6,
        progress,
      });
      game.telegraphs.push({
        kind: 'cone',
        x: boss.x,
        y: boss.y,
        z: boss.z,
        dir: boss.dir + 0.9 * boss.side,
        half: 1.2,
        radius: 6.6,
        progress: 0,
      });
    } else if (boss.stateTime < windup + active) {
      boss.beak = 1;
      boss.belly = 1.6;
      boss.dir += boss.side * dt * 1.15;
      const mouthX = boss.x + Math.cos(boss.dir) * 2.1,
        mouthY = boss.y + Math.sin(boss.dir) * 2.1;
      boss.head = [mouthX, mouthY, boss.z + 2];
      if (game.frame % 5 === 0) game.sfx('flame', mouthX, mouthY, boss.z);
      for (let i = 0; i < 4; i++) {
        const direction = boss.dir + (random() - 0.5) * 0.5,
          speed = 10 + random() * 5;
        game.addParticle(
          mouthX,
          mouthY,
          boss.z + 1.7,
          Math.cos(direction) * speed,
          Math.sin(direction) * speed,
          -2.6 + random() * 1.5,
          Math.min(0.5 + random() * 0.2, (flameReach(mouthX, mouthY, direction) / speed) * 1.2 + 0.03),
          2 + ((random() * 3) | 0),
          0xffd890,
          { gravity: 0, glow: 1, drag: 1.1, kind: 'fire' },
        );
      }
      boss.breathTime = (boss.breathTime || 0) - dt;
      if (boss.breathTime <= 0 && arcHit(boss, 6.5, 0.34, 15, 5)) boss.breathTime = 0.5;
      if (game.frame % 13 === 0) {
        const distance = 2.6 + random() * 3.6;
        if (distance < 1.7 + flameReach(mouthX, mouthY, boss.dir))
          game.fires.push({
            x: boss.x + Math.cos(boss.dir) * distance,
            y: boss.y + Math.sin(boss.dir) * distance,
            z: FLOOR_Z,
            radius: 0.7,
            age: 0,
            life: 2.4,
          });
      }
    } else if (boss.stateTime > windup + active + 0.7) {
      boss.set('stalk');
      boss.cooldown = restTime(boss, 0.4, 0.4);
    }
  },
  // 火の玉を投げる
  spit(boss, { angle, speedScale }, dt) {
    const player = game.player;
    const windup = 0.62 / speedScale,
      count = boss.secondPhase ? 5 : 3,
      interval = 0.19,
      flightTime = 0.92,
      mouthX = boss.x + Math.cos(boss.dir) * 1.1,
      mouthY = boss.y + Math.sin(boss.dir) * 1.1;
    boss.targetBodyHeight = 2.5;
    if (boss.stateTime < windup) {
      const progress = boss.stateTime / windup;
      boss.turn(angle, 6, dt);
      if (windup - boss.stateTime < 0.24) glint(boss);
      boss.beak = progress;
      boss.belly = 1 + progress;
      boss.head = [mouthX, mouthY, boss.z + lerp(3.7, 5.3, easeOut(progress))];
    } else if (boss.strikeCount < count) {
      boss.beak = 1;
      boss.belly = 1.6;
      boss.head = [mouthX, mouthY, boss.z + 5.3];
      if (boss.stateTime > windup + boss.strikeCount * interval) {
        const direction = random() * TAU,
          spread = boss.strikeCount ? 1.1 + random(1.1) : 0;
        let targetX = clamp(
            player.x + player.velocityX * 0.4 + Math.cos(direction) * spread,
            ARENA.spitAim[0],
            ARENA.spitAim[1],
          ),
          targetY = clamp(
            player.y + player.velocityY * 0.4 + Math.sin(direction) * spread,
            ARENA.spitAim[2],
            ARENA.spitAim[3],
          );
        const lampDistance = Math.hypot(targetX - LAMP_X, targetY - LAMP_Y);
        if (lampDistance < 2.5) {
          targetX = LAMP_X + ((targetX - LAMP_X) / (lampDistance || 1)) * 2.5;
          targetY = LAMP_Y + ((targetY - LAMP_Y) / (lampDistance || 1)) * 2.5;
        }
        const startZ = boss.z + 5;
        game.shots.push({
          kind: 'pot',
          fire: 1,
          x: mouthX,
          y: mouthY,
          z: startZ,
          velocityX: (targetX - mouthX) / flightTime,
          velocityY: (targetY - mouthY) / flightTime,
          velocityZ: (FLOOR_Z - startZ + 15 * flightTime * flightTime) / flightTime,
          radius: 0.22,
          life: 3,
          damage: 20,
          attacker: boss,
          age: 0,
          targetX,
          targetY,
          targetZ: FLOOR_Z,
          flightTime,
        });
        game.sfx('flame', mouthX, mouthY, boss.z);
        game.sfx('throw', mouthX, mouthY, boss.z);
        burstParticles(mouthX, mouthY, boss.z + 5, 8, [0xffc35e, 0xec8a32, 0xfff2bf], {
          speed: 4,
          upSpeed: 4,
          life: 0.5,
          glow: 1,
        });
        boss.strikeCount++;
      }
    } else if (boss.stateTime > windup + count * interval + 0.7) {
      boss.set('stalk');
      boss.cooldown = restTime(boss, 0.35, 0.4);
    }
  },
  // 大灯の陰に隠れた相手へ回り込む
  round(boss, { distance, speedScale }, dt) {
    const player = game.player;
    const lampAngle = Math.atan2(boss.y - LAMP_Y, boss.x - LAMP_X),
      lampDistance = Math.hypot(boss.x - LAMP_X, boss.y - LAMP_Y),
      speed = 7.8 * speedScale;
    boss.roundDirection ||= angleDifference(lampAngle, Math.atan2(player.y - LAMP_Y, player.x - LAMP_X)) >= 0 ? 1 : -1;
    const approach = clamp((4.3 - lampDistance) * 0.8, -1, 1),
      isHidden = isBehindLamp(boss);
    boss.velocityX = (-Math.sin(lampAngle) * boss.roundDirection + Math.cos(lampAngle) * approach) * speed;
    boss.velocityY = (Math.cos(lampAngle) * boss.roundDirection + Math.sin(lampAngle) * approach) * speed;
    boss.turn(Math.atan2(boss.velocityY, boss.velocityX), 9, dt);
    boss.targetBodyHeight = 1.9;
    boss.head = [boss.x + Math.cos(boss.dir) * 2.3, boss.y + Math.sin(boss.dir) * 2.3, boss.z + 2];
    if (boss.stateTime > 0.25 && !isHidden) {
      boss.roundDirection = 0;
      startMove(boss, distance < 3 ? 'kick' : 'peck');
    } else if (boss.stateTime > 1.5) {
      boss.roundDirection = 0;
      startMove(boss, 'leap');
    }
  },
  // 体力が減って怒る
  rage(boss, aim, dt) {
    boss.head = [boss.x + Math.sin(boss.stateTime * 40) * 0.12, boss.y + 0.4, boss.z + 5];
    boss.beak = 1;
    boss.belly = 1.6;
    boss.wing = 1;
    if (game.frame % 2 === 0)
      burstParticles(boss.x, boss.y, boss.z + 2, 3, [0xffc35e, 0xec8a32, 0xfff2bf], {
        speed: 6,
        upSpeed: 6,
        life: 0.8,
        glow: 1,
        gravity: -0.05,
      });
    if (boss.stateTime > 1.3 && !boss.rageWaveDone) {
      boss.rageWaveDone = 1;
      game.waves.push({ x: boss.x, y: boss.y, z: FLOOR_Z, radius: 1, speed: 7, maxRadius: 8, damage: 16 });
      shakeScreen(6, 0.4);
      game.sfx('slam', boss.x, boss.y, FLOOR_Z);
    }
    if (boss.stateTime > 1.9) {
      boss.wing = 0;
      boss.set('stalk');
      boss.cooldown = 0.2;
    }
  },
  // ひるんでいる
  stag(boss, aim, dt) {
    boss.targetBodyHeight = boss.lampStun ? 0.85 : 1.15;
    if (boss.lampStun) boss.belly = 1.5 + Math.sin(boss.stateTime * 9) * 0.15;
    boss.head = [
      boss.x + Math.cos(boss.dir) * 2.3 + Math.sin(boss.stateTime * 6) * 0.2,
      boss.y + Math.sin(boss.dir) * 2.3,
      boss.z + 0.7,
    ];
    if (game.frame % 10 === 0)
      addEffect({
        kind: 'star',
        x: boss.x + Math.cos(boss.dir) * 1.8 + random(1) - 0.5,
        y: boss.y + Math.sin(boss.dir) * 1.8,
        z: boss.z + 2 + random(0.6),
        color: 0xffc35e,
        radius: 5,
        life: 0.25,
      });
    if (boss.stateTime > (boss.stunLength || 2)) {
      boss.lampStun = 0;
      boss.set('stalk');
      boss.cooldown = 0.1;
    }
  },
};

// 走っていて壁か大灯にぶつかる
const crash = (boss: Boss) => {
  boss.run = 0;
  const lamp = Math.hypot(boss.x - LAMP_X, boss.y - LAMP_Y) < 3.6;
  game.sfx(lamp ? 'bell' : 'slam', boss.x, boss.y, boss.z);
  shakeScreen(lamp ? 11 : 6, 0.6);
  burstParticles(
    boss.x + Math.cos(boss.dir) * 1.2,
    boss.y + Math.sin(boss.dir) * 1.2,
    boss.z + 1,
    30,
    [0x8c87a4, 0xffffff, 0xffc35e],
    {
      speed: 8,
      upSpeed: 5,
      life: 0.7,
      size: 2,
    },
  );
  boss.set('stag');
  if (lamp) boss.bump++;
  boss.stunLength = lamp ? [3.4, 2.7, 1.8][Math.min(2, boss.bump - 1)] : 0.9;
  boss.hitDone = 0;
  boss.lampStun = lamp ? 1 : 0;
  if (lamp) {
    boss.x -= Math.cos(boss.dir) * 0.8;
    boss.y -= Math.sin(boss.dir) * 0.8;
    freezeTime(0.12);
    game.stats.bait = (game.stats.bait || 0) + 1;
  }
};

// 歩いて壁に当たる。走っている時に当たるとひるむ
const walk = (boss: Boss, dt: number) => {
  if (boss.state !== 'perch' && boss.state !== 'intro' && !(boss.state === 'leap' && boss.jumpHeight > 0.5)) {
    const body = { x: boss.x, y: boss.y, z: FLOOR_Z, radius: boss.radius, height: 3 };
    const steps = Math.ceil((Math.hypot(boss.velocityX, boss.velocityY) * dt) / 0.3) || 1;
    let wall = 0;
    for (let i = 0; i < steps; i++) {
      body.x += (boss.velocityX * dt) / steps;
      body.y += (boss.velocityY * dt) / steps;
      if (game.geometry.collide(body)) wall = 1;
    }
    const insideX = clamp(body.x, ARENA.walk[0], ARENA.walk[1]),
      insideY = clamp(body.y, ARENA.walk[2], ARENA.walk[3]);
    if (insideX !== body.x || insideY !== body.y) wall = 1;
    boss.x = insideX;
    boss.y = insideY;
    if (boss.state === 'charge' && boss.run && wall) {
      crash(boss);
    }
  }
};

// 跳んでいる間も、場の外と大灯の上には出ない
const keepInRing = (boss: Boss) => {
  if (boss.state === 'leap' && boss.risen) {
    boss.x = clamp(boss.x, ARENA.leap[0], ARENA.leap[1]);
    boss.y = clamp(boss.y, ARENA.leap[2], ARENA.leap[3]);
    const lampDistance = Math.hypot(boss.x - LAMP_X, boss.y - LAMP_Y);
    if (lampDistance < 2.7) {
      boss.x = LAMP_X + ((boss.x - LAMP_X) / (lampDistance || 1)) * 2.7;
      boss.y = LAMP_Y + ((boss.y - LAMP_Y) / (lampDistance || 1)) * 2.7;
    }
  } else if (boss.state !== 'leap') boss.jumpHeight = 0;
};

const stepBoss = (boss: Boss, dt: number) => {
  const player = game.player,
    deltaX = player.x - boss.x,
    deltaY = player.y - boss.y,
    distance = Math.hypot(deltaX, deltaY) || 0.01,
    angle = Math.atan2(deltaY, deltaX),
    speedScale = boss.secondPhase ? 1.22 : 1;
  boss.lean *= Math.exp(-4 * dt);
  boss.belly = lerp(boss.belly, boss.secondPhase ? 1 : 0.62, 1 - Math.exp(-3 * dt));
  boss.head = null;
  boss.velocityX = boss.velocityY = 0;
  boss.beak = Math.max(0, boss.beak - dt * 3);
  boss.targetBodyHeight = 2.25;
  boss.lit = 1;
  if (
    !boss.secondPhase &&
    boss.health < boss.maxHealth * 0.55 &&
    !['perch', 'intro', 'leap', 'stag'].includes(boss.state) &&
    !(boss.state === 'charge' && boss.run)
  ) {
    boss.secondPhase = 1;
    boss.bump = Math.min(boss.bump, 1);
    boss.next = 'breath';
    startMove(boss, 'rage');
    game.sfx('bossScream', boss.x, boss.y, boss.z);
    shakeScreen(8, 1);
    boss.free();
  }
  STATES[boss.state]?.(boss, { distance, angle, speedScale }, dt);
  if (boss.reeling) boss.knockback! -= dt;
  boss.bodyHeight = lerp(boss.bodyHeight, boss.targetBodyHeight, 1 - Math.exp(-10 * dt));
  walk(boss, dt);
  keepInRing(boss);
  boss.z = FLOOR_Z + boss.jumpHeight;
  stepLegs(boss, dt);
  stepNeck(boss, dt);
};
const stepLegs = (boss: Boss, dt: number) => {
  const cos = Math.cos(boss.dir),
    sin = Math.sin(boss.dir),
    speed = Math.hypot(boss.velocityX, boss.velocityY);
  boss.feet.forEach((foot, i) => {
    const side = i ? 0.62 : -0.62;
    const restX = boss.x - sin * side + boss.velocityX * 0.16,
      restY = boss.y + cos * side + boss.velocityY * 0.16;
    if (boss.jumpHeight > 0.3) {
      foot.x = boss.x - sin * side * 0.7 - cos * 0.4;
      foot.y = boss.y + cos * side * 0.7 - sin * 0.4;
      foot.z = boss.z + 0.55;
      foot.progress = 1;
      return;
    }
    if (boss.leg && i === 1) {
      foot.x = boss.x + cos * (boss.leg * 1.9) - sin * side * 0.5;
      foot.y = boss.y + sin * (boss.leg * 1.9) + cos * side * 0.5;
      foot.z = FLOOR_Z + Math.min(1.5, boss.leg * 1.3);
      foot.progress = 1;
      return;
    }
    const other = boss.feet[1 - i];
    const stride = Math.hypot(restX - foot.x, restY - foot.y);
    if (foot.progress >= 1 && stride > (speed > 8 ? 0.9 : 0.55) && other.progress > 0.5) {
      foot.progress = 0;
      foot.fromX = foot.x;
      foot.fromY = foot.y;
    }
    if (foot.progress < 1) {
      foot.progress = Math.min(1, foot.progress + dt * (speed > 8 ? 9 : 5.2));
      const progress = smoothstep(0, 1, foot.progress);
      foot.x = lerp(foot.fromX, restX, progress);
      foot.y = lerp(foot.fromY, restY, progress);
      foot.z = FLOOR_Z + Math.sin(progress * Math.PI) * 0.7;
      if (foot.progress >= 1) {
        game.sfx('stomp', foot.x, foot.y, FLOOR_Z);
        shakeScreen(speed > 8 ? 2.4 : 1.1, 0.1);
        burstParticles(foot.x, foot.y, FLOOR_Z, 4, 0x8c87a4, { speed: 2, upSpeed: 1, life: 0.3 });
      }
    } else foot.z = FLOOR_Z;
  });
};
const stepNeck = (boss: Boss, dt: number) => {
  const cos = Math.cos(boss.dir),
    sin = Math.sin(boss.dir),
    joints = boss.neck,
    baseX = boss.x + cos * 0.95,
    baseY = boss.y + sin * 0.95,
    baseZ = boss.z + boss.bodyHeight + 0.45;
  const target = boss.head || [boss.x + cos * 1.8, boss.y + sin * 1.8, boss.z + 3.9];
  const head = joints[NECK_JOINTS - 1],
    blend = boss.snap ? 1 : 1 - Math.exp(-(boss.state === 'charge' ? 16 : 11) * dt);
  boss.snap = 0;
  head.x = lerp(head.x, target[0], blend);
  head.y = lerp(head.y, target[1], blend);
  head.z = lerp(head.z, target[2], blend); // bezier from chest to head, bowed upwards
  const bendX = (baseX + head.x) / 2 - cos * 0.5,
    bendY = (baseY + head.y) / 2 - sin * 0.5,
    bendZ = Math.max(baseZ, head.z) + 0.55;
  for (let i = 0; i < NECK_JOINTS - 1; i++) {
    const progress = i / (NECK_JOINTS - 1),
      baseWeight = (1 - progress) * (1 - progress),
      bendWeight = 2 * progress * (1 - progress),
      headWeight = progress * progress;
    joints[i].x = baseX * baseWeight + bendX * bendWeight + head.x * headWeight;
    joints[i].y = baseY * baseWeight + bendY * bendWeight + head.y * headWeight;
    joints[i].z = baseZ * baseWeight + bendZ * bendWeight + head.z * headWeight;
  }
};
const birdPose = (boss: Boss): BirdPose => {
  const toScreen = (x: number, y: number, z: number): Vec3 => [
    (x - boss.x) * 16,
    (y - boss.y - (z - boss.z)) * 16,
    y - boss.y + (z - boss.z) * 0.6,
  ];
  return {
    dir: boss.dir,
    bodyHeight: boss.bodyHeight * 16,
    feet: boss.feet.map((foot) => toScreen(foot.x, foot.y, foot.z)),
    neck: boss.neck.map((joint, i) =>
      toScreen(
        joint.x,
        joint.y,
        joint.z +
          (i / 8) ** 1.5 *
            1.25 *
            clamp((Math.sin(boss.dir) - 0.35) * 1.8, 0, 1) *
            smoothstep(1.6, 3, boss.neck[NECK_JOINTS - 1].z - boss.z),
      ),
    ),
    belly: boss.belly,
    beak: boss.beak,
    wing: boss.wing,
    time: game.time,
    velocityX: boss.velocityX,
    velocityY: boss.velocityY,
    secondPhase: boss.secondPhase,
    staggered: boss.state === 'stag',
    leg: boss.leg,
  };
};

// shock rings that must be dashed through
export const stepBossFight = (dt: number) => {
  const player = game.player;
  for (const wave of game.waves) {
    wave.radius += wave.speed * dt;
    const distance = Math.hypot(player.x - wave.x, player.y - wave.y);
    if (
      !wave.done &&
      Math.abs(distance - wave.radius) < 0.34 &&
      Math.abs(player.z - wave.z) < 0.7 &&
      game.geometry.hasLineOfSight(wave.x, wave.y, wave.z + 0.5, player.x, player.y, player.z + 0.5)
    ) {
      if (player.hurt(wave.damage, Math.atan2(player.y - wave.y, player.x - wave.x), { push: 7 })) wave.done = 1;
    }
  }
  game.waves = game.waves.filter((wave) => wave.radius < wave.maxRadius);
  const boss = game.boss;
  if (boss && boss.dead && !game.flags.bossDead && boss.deadTime > 0.02) bossDown(boss);
  if (boss && boss.dead && boss.deadTime < RETURN_SECONDS) giveFireBack(boss, dt);
};
// beaten, it turns its head up to the great lamp and lets go of the fire that it has kept (memory 14)
const RETURN_SECONDS = 0.7;
const giveFireBack = (boss: Boss, dt: number) => {
  const approach = 1 - Math.exp(-9 * dt);
  boss.dir = lerpAngle(boss.dir, Math.atan2(LAMP_Y - boss.y, LAMP_X - boss.x), approach);
  boss.jumpHeight = Math.max(0, boss.jumpHeight - 14 * dt);
  boss.z = FLOOR_Z + boss.jumpHeight;
  boss.velocityX = boss.velocityY = 0;
  boss.leg = 0;
  boss.beak = 1;
  boss.wing = lerp(boss.wing, 0, approach);
  boss.belly = lerp(boss.belly, 0, approach * 0.6);
  boss.bodyHeight = lerp(boss.bodyHeight, 1.7, approach);
  boss.head = [boss.x + Math.cos(boss.dir) * 1.7, boss.y + Math.sin(boss.dir) * 1.7, boss.z + 4.2];
  stepLegs(boss, dt);
  stepNeck(boss, dt);
  if (!game.orb) return;
  const head = boss.neck[NECK_JOINTS - 1];
  game.orb.x = head.x + Math.cos(boss.dir) * 0.5;
  game.orb.y = head.y + Math.sin(boss.dir) * 0.5;
  game.orb.z = head.z + 0.3;
};
const bossDown = (boss: Boss) => {
  game.flags.bossDead = 1;
  game.bossOn = 0;
  game.waves = [];
  game.fires = [];
  game.shots = [];
  freezeTime(0.35);
  game.slow = 2.2;
  shakeScreen(12, 1.2);
  game.sfx('bossDie', boss.x, boss.y, boss.z);
  game.show('bossWin');
  game.orb = { x: boss.x, y: boss.y, z: boss.z + 2 };
  // the bird and the lamp, until the bird is gone and its fire well on the way. The hero may be out of sight, so he stands still
  game.lock = 1;
  game.cameraTarget = { x: (boss.x + LAMP_X) / 2, y: (boss.y + LAMP_Y) / 2, z: FLOOR_Z + 2.5, zoom: 1.15 };
  runAfter(2.6, () => {
    game.cameraTarget = null;
    game.lock = 0;
  });
  game.objectById.fog.span.ghost = 1;
  setPathBlocked(game.objectById.fog, 0);
  for (let i = 0; i < 5; i++)
    runAfter(RETURN_SECONDS + i * 0.28, () => {
      burstParticles(
        boss.x + random(2) - 1,
        boss.y + random(2) - 1,
        FLOOR_Z + 1 + random(1.5),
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
