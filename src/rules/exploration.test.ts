import { expect, test } from 'vitest';
import { G } from '.';
import { EAST, play, playWhile, startGame } from './testing';

test('広場に初めて入ると、カメラがしばらく広場全体を写す', () => {
  startGame({ at: [57, 67.5, 1.1] });
  G.lampLit = 0;
  G.hubShot = 0;
  play(45, { mag: 1, ang: EAST });
  const seconds = playWhile(() => !!G.camTo);
  expect(seconds).toBeGreaterThan(1.6);
  expect(seconds).toBeLessThan(5);
});
