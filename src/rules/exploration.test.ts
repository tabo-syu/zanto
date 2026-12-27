import { expect, test } from 'vitest';
import { game } from '.';
import { EAST, play, playWhile, startGame } from './testing';

test('広場に初めて入ると、カメラがしばらく広場全体を写す', () => {
  startGame({ position: [57, 67.5, 1.1] });
  game.lampLit = 0;
  game.hubShot = 0;
  play(45, { tilt: 1, angle: EAST });
  const seconds = playWhile(() => !!game.cameraTarget);
  expect(seconds).toBeGreaterThan(1.6);
  expect(seconds).toBeLessThan(5);
});
