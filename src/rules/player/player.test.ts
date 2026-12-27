import { describe, expect, test } from 'vitest';
import { G, PC } from '..';
import { EAST, placeChasingFoe, placeFoe, play, playWhile, SOUTH, startGame, tick, WEST } from '../testing';
import { groundAt } from '../physics';
import type { Arrow } from '../types';

describe('回復', () => {
  test('1 秒かけて、体力が 50 戻る', () => {
    const player = startGame();
    player.hp = 5;
    tick({ heal: 1 });
    playWhile(() => player.act !== 'heal');
    const seconds = playWhile(() => player.act === 'heal');
    expect(player.hp).toBe(55);
    expect(seconds).toBeCloseTo(1, 1);
  });
});

describe('一撃を受ける', () => {
  test.each([
    { name: '軽い一撃ではよろける', push: 6, seconds: PC.flinch.t },
    { name: '重い一撃では倒れる', push: 9, seconds: PC.down.t },
  ])('$name', ({ push, seconds }) => {
    const player = startGame();
    player.hurt(20, 0, { push });
    // 当たった瞬間に、動きが 0.1 秒ほど止まる
    expect(Math.abs(playWhile(() => player.act === 'hurt') - 0.1 - seconds)).toBeLessThan(0.05);
  });
});

describe('回避', () => {
  test('当たる直前の回避のあとは、次の一撃だけが強い', () => {
    const player = startGame();
    const foe = placeChasingFoe({ type: 'golem', x: 71.9, y: 75, z: 0, dir: WEST });
    foe.hp = foe.hpMax = 9999;
    foe.armor = 0;
    foe.step = () => {};
    const damages: number[] = [];
    const hurt = foe.hurt.bind(foe);
    foe.hurt = (damage, ...rest) => {
      damages.push(Math.round(damage));
      return hurt(damage, ...rest);
    };
    player.sharp = 0.9;
    player.st = 300;
    play(80, { atk: 1, aim: 0 });
    expect(damages.slice(0, 2)).toEqual([44, 20]);
  });

  test('当たる直前とみなすのは、回避を始めてから 8 tick', () => {
    const ticks = Array.from({ length: 11 }, (_, count) => count);
    const inTime = ticks.filter((count) => {
      const player = startGame();
      tick({ dash: 1, mag: 1 });
      play(count);
      player.hurt(10, 0, {});
      return player.sharp > 0;
    });
    expect(inTime).toHaveLength(8);
  });
});

describe('光弾', () => {
  test.each([
    { name: '気づいている敵へは、背を向けていても飛ぶ', noticed: true, damage: PC.shotD },
    { name: '気づいていない敵へは、向きを変えて飛ばない', noticed: false, damage: 0 },
  ])('$name', ({ noticed, damage }) => {
    startGame();
    const foe = placeChasingFoe({ type: 'soldier', x: 70, y: 70, z: 0, dir: 0, still: 1 });
    if (!noticed) {
      foe.alert = 0;
      foe.st = 'idle';
      foe.dir = -Math.PI / 2;
    }
    const before = foe.hp;
    tick({ shoot: 1 });
    play(30);
    expect(before - foe.hp).toBe(damage);
  });
});

describe('火打ち石', () => {
  test('溜め攻撃の炎が、離れた敵をひるませる。傷は浅い', () => {
    startGame({ at: [40, 66.8, 2], items: { flint: 1 } });
    const foe = placeFoe({ type: 'soldier', x: 45.4, y: 66.8, z: 2, dir: 0, still: 1 });
    const before = foe.hp;
    let staggered = false;
    play(120, (count) => {
      staggered ||= foe.st === 'stun';
      return { atk: count === 0, atkHeld: count < 62, aim: 0 };
    });
    expect(staggered).toBe(true);
    expect(before - foe.hp).toBeGreaterThan(0);
    expect(before - foe.hp).toBeLessThan(16);
  });
});

describe('銅の鏡', () => {
  test.each([
    { name: '持っていなければ、矢をはね返さない', items: {}, seconds: 0.03, deflected: false },
    { name: '回避の出だしなら、矢をはね返す', items: { mirror: 1 }, seconds: 0.03, deflected: true },
    { name: '出だしを過ぎると、矢をはね返さない', items: { mirror: 1 }, seconds: 0.12, deflected: false },
  ])('$name', ({ items, seconds, deflected }) => {
    const player = startGame({ at: [43, 66.8, 2], items });
    const archer = placeFoe({ type: 'archer', x: 52, y: 66.8, z: 2, dir: WEST });
    archer.cd = 99;
    tick({ dash: 1, mag: 1, ang: SOUTH });
    playWhile(() => player.at < seconds);
    const arrow: Arrow = {
      k: 'arrow',
      x: player.x + 0.3,
      y: player.y,
      z: player.z + 0.8,
      vx: -18,
      vy: 0,
      vz: 0,
      r: 0.12,
      life: 1.9,
      dmg: 26,
      by: archer,
      t: 0,
    };
    G.shots.push(arrow);
    tick();
    expect(!!arrow.refl).toBe(deflected);
    expect(player.hp).toBe(100);
  });

  test('投げられた壺も、投げた敵へはね返す', () => {
    const player = startGame({ at: [70, 70, 0], items: { mirror: 1 } });
    const thrower = placeFoe({ type: 'thrower', x: 76, y: 70, z: 0, dir: WEST });
    thrower.step = () => {};
    const before = thrower.hp;
    thrower.lob({ k: 0, wind: 0, hit: 0, rec: 0, dmg: 20 }, player);
    play(140, () => {
      const [pot] = G.shots;
      const isClose = pot && !pot.mine && Math.hypot(pot.x - player.x, pot.y - player.y) < 1.6;
      return isClose ? { mag: 1, ang: EAST, dash: 1 } : {};
    });
    expect(thrower.hp).toBeLessThan(before);
  });
});

test('壁のくぼみには床があり、回避で入って立てる', () => {
  const player = startGame({ at: [16.2, 46.8, 5.8], facing: WEST });
  for (const [x, y, z] of [
    [14.5, 46.5, 6],
    [14.5, 47.5, 5.8],
    [14.5, 54.5, 3.4],
    [14.5, 55.5, 3.1],
  ])
    expect(groundAt(x, y, z)).toBeGreaterThan(2);
  tick({ dash: 1, mag: 1, ang: WEST });
  play(40);
  expect(player.air).toBe(0);
  expect(player.z).toBeGreaterThan(5);
});
