import { expect, test } from 'vitest';
import { game, makeLevel, setUpGame } from '../../src/rules';
import { NORTH, SOUTH } from '../../src/rules/testing';
import { expectSameHistory, play, tick } from './session';

test('広場の下のくぼみには、上からきのこで跳ねて入り、回避で出られる。下からは入れない', () => {
  setUpGame(makeLevel());
  game.foes = [];
  game.lampLit = 1;
  const { player } = game;
  const place = (x: number, y: number, z: number, direction: number) => {
    Object.assign(player, { health: 100, dead: 0, action: 'idle' });
    player.place(x, y, z, direction);
  };

  for (const x of [76.1, 76.5, 76.9]) {
    place(x, 80.4, 0, SOUTH);
    let bounced = false;
    let isInside = false;
    for (let ticks = 0; ticks < 280; ticks++) {
      game.foes = [];
      bounced ||= player.velocityZ > 5 && player.z < -6;
      isInside ||= player.y < 81.9 && player.z < -11.5;
      tick({ tilt: isInside ? 0 : 1, angle: bounced ? NORTH : SOUTH });
    }
    expect(isInside, `広場の縁の x = ${x} から`).toBe(true);
    expect(player.dead).toBeFalsy();
    expect(player.y).toBeLessThan(82);
  }

  place(75.6, 80.9, -12, SOUTH);
  play(5);
  tick({ tilt: 1, angle: SOUTH, dash: 1 });
  play(40, { tilt: 1, angle: SOUTH });
  expect(player.dead).toBeFalsy();
  expect(player.y).toBeGreaterThan(83.9);
  expect(player.z).toBeGreaterThan(-12.5);

  place(76.5, 85, -12, NORTH);
  play(5);
  for (let ticks = 0; ticks < 200; ticks++) {
    tick({ tilt: 1, angle: NORTH, dash: ticks % 30 === 0 });
    expect(player.y < 82.95 && player.z > -12.6).toBe(false);
  }

  expectSameHistory('広場の下のくぼみ');
});
