// 縁から飛び降りた時に、どうなるか。船着き場の下は助からず、消した近道は通れない
import { describe, expect, test } from 'vitest';
import { game } from '../../src/rules';
import { wadingDepth } from '../../src/rules/physics';
import { EAST, NORTH, placeFoe, play, SOUTH, startGame, tick, WEST } from '../../src/rules/testing';
import type { Box } from '../../src/math/vector';

const DIRECTIONS = Array.from({ length: 16 }, (_, count) => (count * Math.PI) / 8);
/** 歩き始めてから何 tick 目に回避するか。-1 なら回避しない */
const DODGE_TICKS = [-1, 1, 8, 12];
const [FULL_HEALTH, GROWN_HEALTH] = [100, 112];

/** box の中の、隣に地面が続いていないマス */
const edgesIn = ([minX, maxX, minY, maxY, minZ = -99, maxZ = 99]: Box) =>
  game.geometry.navNodes.filter(
    ({ x, y, z, blocked, neighbours }) =>
      !blocked &&
      x >= minX &&
      x <= maxX &&
      y >= minY &&
      y <= maxY &&
      z >= minZ &&
      z <= maxZ &&
      neighbours.some((neighbour) => neighbour < 0),
  );

/** box の中のすべての縁から、16 の方向へ、歩いてと回避で飛び出す。飛び出した後のようすを、1 回ごとに onEnd で確かめる */
const leapFromEdges = (box: Box, health: number, onEnd: (from: string) => void) => {
  const player = startGame({ position: [70, 75, 0] });
  for (const { x, y, z } of edgesIn(box))
    for (const direction of DIRECTIONS)
      for (const dodgeTick of DODGE_TICKS) {
        Object.assign(player, { dead: 0, air: 0, drown: 0, stamina: player.maxStamina });
        Object.assign(player, { velocityX: 0, velocityY: 0, velocityZ: 0 });
        player.upgrades.health = health > FULL_HEALTH ? 1 : 0;
        player.health = health;
        player.set('idle');
        player.place(x + 0.5, y + 0.5, z, direction);
        let hasLeft = false;
        let ticksOnGround = 0; // 助からない縁では、51 tick 押し続けないと落ちない
        for (let count = 0; count < 500 && ticksOnGround < 70; count++) {
          hasLeft ||= player.z < z - 1;
          tick(hasLeft ? {} : { tilt: 1, angle: direction, dash: count === dodgeTick });
          ticksOnGround = player.air ? 0 : ticksOnGround + 1;
        }
        onEnd(
          `(${x}, ${y}, ${z}) から ${direction.toFixed(1)} の向きへ${dodgeTick < 0 ? '歩く' : `${dodgeTick} tick 目に回避`}`,
        );
      }
};

describe('船着き場', () => {
  const LANDING_STAGE: Box = [12, 19, 78, 90, -6.5, -5.5];

  test('体力を伸ばしていないと、どこから落ちても助からない', () => {
    let falls = 0;
    leapFromEdges(LANDING_STAGE, FULL_HEALTH, (from) => {
      const { player } = game;
      if (player.z > -11 && !player.dead) return;
      falls++;
      expect(player.dead, from).toBeTruthy();
    });
    expect(falls).toBeGreaterThan(60);
  });

  test('体力を 1 度でも伸ばしていれば、杭の上に落ちても生き残る', () => {
    let falls = 0;
    leapFromEdges(LANDING_STAGE, GROWN_HEALTH, (from) => {
      const { player } = game;
      if (player.z > -11) return;
      falls++;
      expect(player.health, from).toBe(GROWN_HEALTH - FULL_HEALTH);
    });
    expect(falls).toBeGreaterThan(60);
  });

  test.each([false, true])('下突きで飛び込んでも、被害は軽くならない（下に敵がいる: %s）', (hasFoe) => {
    const player = startGame({ position: [16.5, 90.4, -6], facing: SOUTH });
    if (hasFoe) placeFoe({ type: 'soldier', x: 16.5, y: 92.6, z: -12, dir: 0 });
    play(110, () => ({ tilt: player.z > -6.5 ? 1 : 0, angle: SOUTH, attack: player.z < -6.5 }));
    expect(player.dead).toBeTruthy();
  });
});

describe('庭の井戸', () => {
  const CURB: Box = [25, 28, 60, 63, 2, 3];

  test('体力をいくら伸ばしても、落ちたら助からない', () => {
    let falls = 0;
    leapFromEdges(CURB, 999, (from) => {
      const { player } = game;
      if (player.z > -11 && !player.dead) return;
      falls++;
      expect(player.dead, from).toBeTruthy();
    });
    expect(falls).toBeGreaterThanOrEqual(8); // 斜めに押すと、縁に沿って滑る。回避では穴を飛び越える
  });

  test.each([EAST, SOUTH, WEST, NORTH])('盾の敵に %s の向きへ突き飛ばされると、井戸に落ちて死ぬ', (direction) => {
    const player = startGame({ position: [27 - Math.cos(direction) * 2.6, 62 - Math.sin(direction) * 2.6, 2] });
    play(1, () => ({}));
    player.hurt(20, direction, { push: 10.5, edge: 1 });
    play(150, () => ({}));
    expect([player.z, player.deathCause]).toEqual([-12, 'fall']);
    expect(game.seen.cave, 'まだ着いていないので、場所の名前は次に来た時に出す').toBeFalsy();
  });

  test.each([
    [27, 58.8],
    [26, 59],
    [28, 58.8],
  ])('追いかけてくる盾の敵は、井戸に引っかからずに (%s, %s) の主人公へ攻撃する', (x, y) => {
    startGame({ position: [x, y, 2], facing: SOUTH });
    const foe = placeFoe({ type: 'shield', x: 31, y: 64.5, z: 2, dir: WEST });
    Object.assign(foe, { alert: 1, state: 'chase' });
    game.god = 1;
    let ticks = 0;
    while (foe.state !== 'wind' && ticks < 400) {
      tick();
      ticks++;
    }
    expect(ticks).toBeLessThan(400);
  });

  test('底の留め具を外すまで、縄は巻き上げられたまま。外すと桶が底まで落ちて、縄が下りる', () => {
    const player = startGame({ position: [26.6, 62.2, -12], facing: NORTH });
    const rope = game.objectById.wellrope;
    play(60, () => ({ tilt: 1, angle: NORTH }));
    expect([player.action, rope.rolled, rope.progress]).toEqual(['run', 1, 0]);
    player.place(26.6, 62.2, -12, NORTH);
    play(200, (count) => ({ use: count === 5 }));
    expect([game.flags.s5, rope.rolled, rope.progress]).toEqual([1, 0, 1]);
  });

  test.each([
    ['北', 27, 60.5, SOUTH],
    ['南', 27, 63.5, NORTH],
    ['西', 25.5, 61.5, EAST],
    ['西の奥', 25.5, 62.5, EAST],
    ['東', 28.5, 61.5, WEST],
    ['東の奥', 28.5, 62.5, WEST],
  ])('縄が下りた後は、%sの縁から井戸へ歩くと、縄をつかむ', (_, x, y, direction) => {
    const player = startGame({ position: [x, y, 2.4], facing: direction, flags: ['s1', 's5'] });
    play(70, () => (player.action === 'climb' ? {} : { tilt: 1, angle: direction }));
    expect([player.action, player.ladder?.id]).toEqual(['climb', 'wellrope']);
  });
});

test('石橋の下の岩棚から、手前のきのこへ飛び降りると、傷を受けずに谷底へ着く', () => {
  const player = startGame({ position: [38.3, 78.6, -4], facing: SOUTH });
  play(300, () => (player.z < -5 ? {} : { tilt: 1, angle: SOUTH }));
  expect(player.z).toBeLessThan(-11);
  expect(player.health).toBe(player.maxHealth);
});

test('滝つぼは胸までの深さがあり、下の足場から飛び込んでも傷を受けない', () => {
  const player = startGame({ position: [97.5, 84.5, -4], facing: WEST });
  play(150, () => (player.z < -5 ? {} : { tilt: 1, angle: WEST }));
  expect(wadingDepth(player.x, player.y, player.z)).toBeGreaterThan(0.5);
  expect(player.health).toBe(player.maxHealth);
});

test('通りの南の縁から、始まりの石橋へは降りられない', () => {
  leapFromEdges([14, 53, 57, 70, 1.5, 2.5], FULL_HEALTH, (from) => {
    const { x, y, z } = game.player;
    expect(y > 71 && x < 54 && z < 1, from).toBe(false);
  });
});

test('裏庭から、扉を開けずに通りへは出られない', () => {
  leapFromEdges([34, 49, 46, 57, 1.5, 2.8], FULL_HEALTH, (from) => {
    const { y, z } = game.player;
    expect(y > 60 && z < 4, from).toBe(false);
  });
});

test('土手の南の縁からは、滝つぼにも下の足場にも降りられない', () => {
  leapFromEdges([94, 99, 72, 80, 3.5, 4.5], FULL_HEALTH, (from) => {
    expect(game.player.y > 81, from).toBe(false);
  });
  const player = startGame({ position: [97.5, 79.4, 4], facing: WEST });
  play(200, (count) => ({ tilt: 1, angle: SOUTH, dash: count % 40 === 4 }));
  expect(player.z).toBeGreaterThan(3.5);
});

test('水道橋の欄干の切れ目では、盾の敵に突き飛ばされると落ちる', () => {
  const fallen: number[] = [];
  for (let x = 60.5; x < 92; x++) {
    const player = startGame({ position: [x, 78.4, 8] });
    play(1, () => ({}));
    player.hurt(20, SOUTH, { push: 10.5, edge: 1 });
    play(60, () => ({}));
    if (player.z < 7) fallen.push(x);
  }
  expect(fallen.length).toBeGreaterThan(0);
  expect(fallen.length).toBeLessThan(16);
});
