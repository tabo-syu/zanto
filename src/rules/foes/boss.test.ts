import { describe, expect, test } from 'vitest';
import { DT, G, isBoss, PC } from '..';
import { NORTH, placeFoe, play, startGame, tick } from '../testing';
import type { Boss, BossState } from '../types';
import type { Vec3 } from '../../math/vector';

/** 塔の屋上に、決まった動きの途中のボスを置く */
const placeBoss = (state: BossState, x: number, y: number, dir: number, more: Partial<Boss> = {}) => {
  const definition = G.L.enemies.find((foe) => foe.type === 'boss');
  const boss = definition && placeFoe(definition);
  if (!boss || !isBoss(boss)) throw new Error('ステージにボスがいない');
  G.boss = boss;
  G.bossOn = 1;
  Object.assign(boss, { alert: 1, st: state, t: 0, sub: 0, x, y, z: 18, dir }, more);
  for (const foot of boss.feet) Object.assign(foot, { x, y, t: 1 });
  return boss;
};

describe('頭', () => {
  const swingAt = (boss: Boss, aim: number, ticks: number, swingAtTick: number) => {
    const before = boss.hp;
    play(ticks, (count) => ({ aim, atk: count === swingAtTick }));
    return before - boss.hp;
  };

  test('ついばんで地面に下りた頭を斬ると、傷が 1.25 倍になる', () => {
    const player = startGame({ at: [78.9, 40.6, 18], facing: NORTH });
    const boss = placeBoss('peck', 74.5, 39, 0, { sub: 2, t: 0.5, hitDone: 1 });
    player.inv = 9;
    expect(swingAt(boss, NORTH, 30, 14)).toBe(PC.light[0].d * PC.soft);
  });

  test('上がっている頭には、剣が届かない', () => {
    startGame({ at: [78.4, 43.2, 18], facing: NORTH });
    const boss = placeBoss('stalk', 74.5, 40, 1.2, { cd: 9 });
    expect(swingAt(boss, 2.6, 10, 2)).toBe(0);
  });
});

describe('消えた大灯のうしろに隠れる', () => {
  test('地面を広がる輪は、大灯のうしろまで届かない', () => {
    const hpAfterWave = ([x, y, z]: Vec3) => {
      const player = startGame({ at: [x, y, z] });
      placeBoss('stalk', 74.5, 40.6, 1.57, { cd: 9 });
      G.waves.push({ x: 74.5, y: 40.6, z: 18, r: 1.2, v: 7.2, max: 9.5, dmg: 20 });
      play(90, () => {
        Object.assign(player, { x, y });
        return {};
      });
      return player.hp;
    };
    expect(hpAfterWave([74.5, 48.2, 18])).toBe(100);
    expect(hpAfterWave([79.5, 41, 18])).toBe(100 - Math.round(20 * PC.blow));
  });

  test('炎の息は、大灯のうしろまで届かない', () => {
    const hpAfterBreath = ([x, y, z]: Vec3) => {
      const player = startGame({ at: [x, y, z] });
      const boss = placeBoss('breath', 74.5, 42.2, 1.2, { ph2: 1, side: 1, cd: 9 });
      play(150, () => {
        Object.assign(player, { x, y });
        Object.assign(boss, { x: 74.5, y: 42.2 });
        return {};
      });
      return player.hp;
    };
    expect(hpAfterBreath([74.5, 48, 18])).toBe(100);
    expect(hpAfterBreath([77.6, 45.4, 18])).toBeLessThan(100);
  });
});

test('体力が半分になって叫ぶ時、持久力が空でも、輪が届く前に回避できるようになる', () => {
  const player = startGame({ at: [74.5, 43, 18] });
  const boss = placeBoss('stalk', 74.5, 40.2, 1.57, { cd: 9 });
  boss.hp = boss.hpMax * 0.5;
  player.st = -15;
  player.stDelay = 0.9;
  let canDodgeAt = Infinity;
  let hitAt = Infinity;
  for (let ticks = 0; ticks < 120; ticks++) {
    tick();
    if (player.st > 0) canDodgeAt = Math.min(canDodgeAt, ticks * DT);
    if (player.hp < 100) hitAt = Math.min(hitAt, ticks * DT);
  }
  expect(hitAt).toBeLessThan(2);
  expect(canDodgeAt).toBeLessThan(hitAt - 0.25);
});
