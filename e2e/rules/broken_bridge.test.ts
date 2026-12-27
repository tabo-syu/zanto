import { describe, expect, test } from 'vitest';
import { game } from '../../src/rules';
import { EAST, NORTH, play, SOUTH, startGame, tick, WEST } from '../../src/rules/testing';

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.ceil((to - from) / step) }, (_, count) => from + step * count);

/** 橋の幅の中の y */
const acrossBridge = (step: number) => range(76.2, 78.95, step);
const isUnhurt = () => !game.player.dead && game.player.health === game.player.maxHealth;
const placeOnBridge = (x: number, y: number, direction: number) => {
  const { player } = game;
  Object.assign(player, { dead: 0, air: 0, health: player.maxHealth, stamina: player.maxStamina });
  player.set('idle');
  player.place(x, y, 8, direction);
};

describe('橋が下りる前', () => {
  /** 縁を越えて落ちるまで direction へ歩き、着地するのを待つ。落ちなければ false */
  const walkOff = (direction: number) => {
    let hasFallen = false;
    play(260, () => {
      hasFallen ||= game.player.z < 7;
      return hasFallen ? {} : { tilt: 1, angle: direction };
    });
    return hasFallen;
  };

  test('壊れた端のどこから歩いて落ちても、下の足場に傷を受けずに着く', () => {
    startGame();
    let falls = 0;
    for (const y of acrossBridge(0.3))
      for (const direction of range(-1.1, 1.11, 0.2)) {
        placeOnBridge(86.5, y, direction);
        if (!walkOff(direction)) continue;
        falls++;
        expect(isUnhurt(), `y = ${y} から ${direction} の向き`).toBe(true);
        expect(game.player.z).toBeLessThan(6);
      }
    expect(falls).toBeGreaterThan(60);
  });

  test('回避で飛び出しても、向こう側へは渡れず、傷も受けない', () => {
    startGame();
    let falls = 0;
    for (const y of acrossBridge(0.45))
      for (const x of range(83.6, 86.95, 0.3))
        for (const direction of range(-0.6, 0.61, 0.3)) {
          placeOnBridge(x, y, direction);
          let hasFallen = false;
          play(300, (count) => {
            hasFallen ||= game.player.z < 7;
            return {
              tilt: hasFallen && count > 90 ? 0 : 1,
              angle: direction,
              dash: count === 2 || (x < 84.5 && count === 24),
            };
          });
          if (game.player.z > 7.5 && game.player.x < 87) continue;
          falls++;
          expect(isUnhurt(), `(${x}, ${y}) から ${direction} の向き`).toBe(true);
          expect(game.player.z).toBeLessThan(6);
        }
    expect(falls).toBeGreaterThan(100);
  });

  test('向こう側から落ちても、傷を受けない', () => {
    startGame();
    let falls = 0;
    for (const y of acrossBridge(0.5))
      for (const direction of [WEST, 2.6, -2.6]) {
        placeOnBridge(92.6, y, direction);
        if (!walkOff(direction)) continue;
        falls++;
        expect(isUnhurt(), `y = ${y} から ${direction} の向き`).toBe(true);
        expect(game.player.z).toBeLessThan(6);
      }
    expect(falls).toBeGreaterThan(5);
  });

  test('下の足場の縁は落ちても安全だと示し、谷底まで傷を受けずに降りられる', () => {
    const player = startGame({ position: [87.7, 83.4, -4], facing: SOUTH });
    play(12, { tilt: 1, angle: SOUTH });
    expect((player.edge ?? player.look)?.loss).toBe(0);
    play(260, () => (player.z < -5 ? {} : { tilt: 1, angle: SOUTH }));
    expect(player.z).toBeLessThan(-11.4);
    expect(isUnhurt()).toBe(true);
  });

  test('着いた所から、足場の縁まで歩ける', () => {
    const player = startGame({ position: [89.5, 76.2, -4], facing: SOUTH });
    play(500, () => {
      const [x, y] = player.y < 80.6 ? [88.6, 81.2] : [87.7, 84.5];
      return { tilt: 1, angle: Math.atan2(y - player.y, x - player.x) };
    });
    expect(player.z).toBeLessThan(-11);
  });
});

test('橋が下りると、渡れるようになり、どこからも落ちない', () => {
  const player = startGame({ flags: ['plank'] });
  for (const y of acrossBridge(0.4))
    for (const direction of range(NORTH, 1.58, 0.3)) {
      placeOnBridge(86.6, y, direction);
      play(100, (count) => ({ tilt: 1, angle: direction, dash: count % 40 === 4 }));
      expect(player.z, `y = ${y} から ${direction} の向き`).toBeGreaterThan(7.5);
    }
  for (const direction of [NORTH, SOUTH])
    for (const x of range(87.4, 92, 0.5)) {
      placeOnBridge(x, 77.5, direction);
      play(120, (count) => ({ tilt: 1, angle: direction, dash: count === 20 }));
      expect(player.z, `x = ${x} から ${direction} の向き`).toBeGreaterThan(7.5);
    }
  placeOnBridge(86, 77.5, EAST);
  play(120, { tilt: 1, angle: EAST });
  tick();
  expect(player.x).toBeGreaterThan(92);
  expect(player.z).toBeGreaterThan(7.5);
});
