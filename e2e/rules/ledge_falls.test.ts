// 縁から飛び降りた時に、どうなるか。船着き場の下は助からず、消した近道は通れない
import { describe, expect, test } from 'vitest';
import { game } from '../../src/rules';
import { wadingDepth } from '../../src/rules/physics';
import { placeFoe, play, SOUTH, startGame, tick, WEST } from '../../src/rules/testing';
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
        let ticksOnGround = 0;
        for (let count = 0; count < 500 && ticksOnGround < 40; count++) {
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
