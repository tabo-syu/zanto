import { describe, expect, test } from 'vitest';
import { TICK_SECONDS, game, isBoss, PLAYER_CONFIG } from '..';
import { startBossFight } from './boss';
import { NORTH, placeFoe, play, playWhile, startGame, tick } from '../testing';
import type { Boss, BossState } from '../types';
import type { Vec3 } from '../../math/vector';

/** 塔の屋上に、決まった動きの途中のボスを置く */
const placeBoss = (state: BossState, x: number, y: number, dir: number, more: Partial<Boss> = {}) => {
  const definition = game.level.enemies.find((foe) => foe.type === 'boss');
  const boss = definition && placeFoe(definition);
  if (!boss || !isBoss(boss)) throw new Error('ステージにボスがいない');
  game.boss = boss;
  game.bossOn = 1;
  Object.assign(boss, { alert: 1, state, stateTime: 0, strikeCount: 0, x, y, z: 18, dir }, more);
  for (const foot of boss.feet) Object.assign(foot, { x, y, progress: 1 });
  return boss;
};

test('登場の場面があるのは 1 回目の戦いだけで、2 回目からはすぐに戦う', () => {
  startGame({ position: [74.5, 55.5, 18] });
  const secondsToFight = () => {
    game.foes = [];
    const definition = game.level.enemies.find((foe) => foe.type === 'boss');
    const boss = definition && placeFoe(definition);
    startBossFight();
    const seconds = playWhile(() => boss?.state === 'intro');
    expect(game.sequence).toBeNull();
    expect(game.cameraTarget).toBeNull();
    return seconds;
  };
  expect(secondsToFight()).toBeCloseTo(3.1, 1);
  expect(secondsToFight()).toBe(0);
});

test('場面を流さずに戦いを始めても、首が止まり木の所に残らない', () => {
  startGame({ position: [74.5, 55.5, 18] });
  const definition = game.level.enemies.find((foe) => foe.type === 'boss');
  const boss = definition && placeFoe(definition);
  if (!boss || !isBoss(boss)) throw new Error('ステージにボスがいない');
  game.seen.birdFight = 1;
  startBossFight();
  tick();
  const head = boss.neck[boss.neck.length - 1];
  expect(Math.hypot(head.x - boss.x, head.y - boss.y)).toBeLessThan(2.5);
});

describe('頭', () => {
  const swingAt = (boss: Boss, aim: number, ticks: number, swingAtTick: number) => {
    const before = boss.health;
    play(ticks, (count) => ({ aim, attack: count === swingAtTick }));
    return before - boss.health;
  };

  test('ついばんで地面に下りた頭を斬ると、傷が 1.25 倍になる', () => {
    const player = startGame({ position: [78.9, 40.6, 18], facing: NORTH });
    const boss = placeBoss('peck', 74.5, 39, 0, { strikeCount: 2, stateTime: 0.5, hitDone: 1 });
    player.invincible = 9;
    expect(swingAt(boss, NORTH, 30, 14)).toBe(PLAYER_CONFIG.light[0].damage * PLAYER_CONFIG.soft);
  });

  test('上がっている頭には、剣が届かない', () => {
    startGame({ position: [78.4, 43.2, 18], facing: NORTH });
    const boss = placeBoss('stalk', 74.5, 40, 1.2, { cooldown: 9 });
    expect(swingAt(boss, 2.6, 10, 2)).toBe(0);
  });
});

describe('消えた大灯のうしろに隠れる', () => {
  test('地面を広がる輪は、大灯のうしろまで届かない', () => {
    const hpAfterWave = ([x, y, z]: Vec3) => {
      const player = startGame({ position: [x, y, z] });
      placeBoss('stalk', 74.5, 40.6, 1.57, { cooldown: 9 });
      game.waves.push({ x: 74.5, y: 40.6, z: 18, radius: 1.2, speed: 7.2, maxRadius: 9.5, damage: 20 });
      play(90, () => {
        Object.assign(player, { x, y });
        return {};
      });
      return player.health;
    };
    expect(hpAfterWave([74.5, 48.2, 18])).toBe(100);
    expect(hpAfterWave([79.5, 41, 18])).toBe(100 - Math.round(20 * PLAYER_CONFIG.blow));
  });

  test('炎の息は、大灯のうしろまで届かない', () => {
    const hpAfterBreath = ([x, y, z]: Vec3) => {
      const player = startGame({ position: [x, y, z] });
      const boss = placeBoss('breath', 74.5, 42.2, 1.2, { secondPhase: 1, side: 1, cooldown: 9 });
      play(150, () => {
        Object.assign(player, { x, y });
        Object.assign(boss, { x: 74.5, y: 42.2 });
        return {};
      });
      return player.health;
    };
    expect(hpAfterBreath([74.5, 48, 18])).toBe(100);
    expect(hpAfterBreath([77.6, 45.4, 18])).toBeLessThan(100);
  });
});

test('体力が半分になって叫ぶ時、持久力が空でも、輪が届く前に回避できるようになる', () => {
  const player = startGame({ position: [74.5, 43, 18] });
  const boss = placeBoss('stalk', 74.5, 40.2, 1.57, { cooldown: 9 });
  boss.health = boss.maxHealth * 0.5;
  player.stamina = -15;
  player.staminaDelay = 0.9;
  let canDodgeAt = Infinity;
  let hitAt = Infinity;
  for (let ticks = 0; ticks < 120; ticks++) {
    tick();
    if (player.stamina > 0) canDodgeAt = Math.min(canDodgeAt, ticks * TICK_SECONDS);
    if (player.health < 100) hitAt = Math.min(hitAt, ticks * TICK_SECONDS);
  }
  expect(hitAt).toBeLessThan(2);
  expect(canDodgeAt).toBeLessThan(hitAt - 0.25);
});
