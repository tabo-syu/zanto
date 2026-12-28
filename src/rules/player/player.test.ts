import { describe, expect, test } from 'vitest';
import { game, PLAYER_CONFIG } from '..';
import { EAST, placeChasingFoe, placeFoe, play, playWhile, SOUTH, startGame, tick, WEST } from '../testing';
import { groundAt } from '../physics';
import type { Arrow } from '../types';
import type { Vec3 } from '../../math/vector';

describe('回復', () => {
  test('1 秒かけて、体力が 50 戻る', () => {
    const player = startGame();
    player.health = 5;
    tick({ heal: 1 });
    playWhile(() => player.action !== 'heal');
    const seconds = playWhile(() => player.action === 'heal');
    expect(player.health).toBe(55);
    expect(seconds).toBeCloseTo(1, 1);
  });
});

describe('一撃を受ける', () => {
  test.each([
    { name: '軽い一撃ではよろける', push: 6, seconds: PLAYER_CONFIG.flinch.time },
    { name: '重い一撃では倒れる', push: 9, seconds: PLAYER_CONFIG.down.time },
  ])('$name', ({ push, seconds }) => {
    const player = startGame();
    player.hurt(20, 0, { push });
    // 当たった瞬間に、動きが 0.1 秒ほど止まる
    expect(Math.abs(playWhile(() => player.action === 'hurt') - 0.1 - seconds)).toBeLessThan(0.05);
  });
});

describe('回避', () => {
  test('当たる直前の回避のあとは、次の一撃だけが強い', () => {
    const player = startGame();
    const foe = placeChasingFoe({ type: 'golem', x: 71.9, y: 75, z: 0, dir: WEST });
    foe.health = foe.maxHealth = 9999;
    foe.armor = 0;
    foe.step = () => {};
    const damages: number[] = [];
    const hurt = foe.hurt.bind(foe);
    foe.hurt = (damage, ...rest) => {
      damages.push(Math.round(damage));
      return hurt(damage, ...rest);
    };
    player.sharp = 0.9;
    player.stamina = 300;
    play(80, { attack: 1, aim: 0 });
    expect(damages.slice(0, 2)).toEqual([44, 20]);
  });

  test('当たる直前とみなすのは、回避を始めてから 8 tick', () => {
    const ticks = Array.from({ length: 11 }, (_, count) => count);
    const inTime = ticks.filter((count) => {
      const player = startGame();
      tick({ dash: 1, tilt: 1 });
      play(count);
      player.hurt(10, 0, {});
      return player.sharp > 0;
    });
    expect(inTime).toHaveLength(8);
  });
});

describe('光弾', () => {
  test.each([
    { name: '気づいている敵へは、背を向けていても飛ぶ', noticed: true, damage: PLAYER_CONFIG.shotDamage },
    { name: '気づいていない敵へは、向きを変えて飛ばない', noticed: false, damage: 0 },
  ])('$name', ({ noticed, damage }) => {
    startGame();
    const foe = placeChasingFoe({ type: 'soldier', x: 70, y: 70, z: 0, dir: 0, still: 1 });
    if (!noticed) {
      foe.alert = 0;
      foe.state = 'idle';
      foe.dir = -Math.PI / 2;
    }
    const before = foe.health;
    tick({ shoot: 1 });
    play(30);
    expect(before - foe.health).toBe(damage);
  });
});

describe('火打ち石', () => {
  test('溜め攻撃の炎が、離れた敵をひるませる。傷は浅い', () => {
    startGame({ position: [40, 66.8, 2], items: { flint: 1 } });
    const foe = placeFoe({ type: 'soldier', x: 45.4, y: 66.8, z: 2, dir: 0, still: 1 });
    const before = foe.health;
    let staggered = false;
    play(120, (count) => {
      staggered ||= foe.state === 'stun';
      return { attack: count === 0, attackHeld: count < 62, aim: 0 };
    });
    expect(staggered).toBe(true);
    expect(before - foe.health).toBeGreaterThan(0);
    expect(before - foe.health).toBeLessThan(16);
  });
});

describe('銅の鏡', () => {
  test.each([
    { name: '持っていなければ、矢をはね返さない', items: {}, seconds: 0.03, deflected: false },
    { name: '回避の出だしなら、矢をはね返す', items: { mirror: 1 }, seconds: 0.03, deflected: true },
    { name: '出だしを過ぎると、矢をはね返さない', items: { mirror: 1 }, seconds: 0.12, deflected: false },
  ])('$name', ({ items, seconds, deflected }) => {
    const player = startGame({ position: [43, 66.8, 2], items });
    const archer = placeFoe({ type: 'archer', x: 52, y: 66.8, z: 2, dir: WEST });
    archer.cooldown = 99;
    tick({ dash: 1, tilt: 1, angle: SOUTH });
    playWhile(() => player.actionTime < seconds);
    const arrow: Arrow = {
      kind: 'arrow',
      x: player.x + 0.3,
      y: player.y,
      z: player.z + 0.8,
      velocityX: -18,
      velocityY: 0,
      velocityZ: 0,
      radius: 0.12,
      life: 1.9,
      damage: 26,
      attacker: archer,
      age: 0,
    };
    game.shots.push(arrow);
    tick();
    expect(!!arrow.reflected).toBe(deflected);
    expect(player.health).toBe(100);
  });

  test('投げられた壺も、投げた敵へはね返す', () => {
    const player = startGame({ position: [70, 70, 0], items: { mirror: 1 } });
    const thrower = placeFoe({ type: 'thrower', x: 76, y: 70, z: 0, dir: WEST });
    thrower.step = () => {};
    const before = thrower.health;
    thrower.lob({ index: 0, windup: 0, active: 0, recovery: 0, damage: 20 }, player);
    play(140, () => {
      const [pot] = game.shots;
      const isClose = pot && !pot.mine && Math.hypot(pot.x - player.x, pot.y - player.y) < 1.6;
      return isClose ? { tilt: 1, angle: EAST, dash: 1 } : {};
    });
    expect(thrower.health).toBeLessThan(before);
  });
});

test('壁のくぼみには床があり、回避で入って立てる', () => {
  const player = startGame({ position: [16.2, 46.8, 5.8], facing: WEST });
  for (const [x, y, z] of [
    [14.5, 46.5, 6],
    [14.5, 47.5, 5.8],
    [14.5, 54.5, 3.4],
    [14.5, 55.5, 3.1],
  ])
    expect(groundAt(x, y, z)).toBeGreaterThan(2);
  tick({ dash: 1, tilt: 1, angle: WEST });
  play(40);
  expect(player.air).toBe(0);
  expect(player.z).toBeGreaterThan(5);
});

test('回避で飛び越せる隙間に歩いて落ちたことを、おぼえておく', () => {
  const walkOff = (position: Vec3, angle: number) => {
    const player = startGame({ position, facing: angle });
    playWhile(() => !player.air, { tilt: 1, angle }, 120);
    expect(player.air).toBe(1);
    return game.seen.gap;
  };
  expect(walkOff([66.5, 47.5, 12], EAST)).toBe(1);
  // 向こう側に足場のない所
  expect(walkOff([88, 82.5, -4], SOUTH)).toBeUndefined();
});

test('縁に立って隙間の方を向くだけで、回避で飛び越せる隙間だとわかる', () => {
  const player = startGame({ position: [66.85, 47.5, 12], facing: EAST });
  play(10);
  expect(player.look?.leap).toBe(true);
});

test('厚いこけの上に落ちると、どんな高さからでも無傷ですむ', () => {
  const healthAfterFall = (x: number, y: number, z: number) => {
    const player = startGame({ position: [x, y, z] });
    playWhile(() => !!player.air);
    return player.health;
  };
  expect(healthAfterFall(88, 82.4, 3)).toBe(100);
  expect(healthAfterFall(89.5, 77.5, 4)).toBe(100);
});
