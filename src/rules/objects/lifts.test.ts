import { describe, expect, test } from 'vitest';
import { game } from '..';
import { EAST, play, playWhile, startGame, tick } from '../testing';

describe('井戸', () => {
  const well = () => game.objectById.well;
  /** 乗った台が止まるまで進める */
  const ride = () => {
    tick({ use: 1 });
    playWhile(() => !!well().moving);
  };
  const standOnLift = () => {
    const player = startGame({ position: [82.5, 66.5, 0], flags: ['s1', 's2', 's2lid'] });
    play(5);
    return player;
  };

  test('降りて、また昇れる。止まると、地面の断面は元に戻る', () => {
    const player = standOnLift();
    ride();
    expect(game.slice).toBeFalsy();
    play(20);
    expect(player.z).toBeCloseTo(-12, 1);
    ride();
    expect(player.z).toBeCloseTo(0, 1);
    play(240);
    expect(game.slice).toBeFalsy();
  });

  test('途中の窓から降りると、滝の裏の洞窟に入る', () => {
    const player = standOnLift();
    tick({ use: 1 });
    for (let ticks = 0; ticks < 900 && game.region?.name !== 'fallcave'; ticks++)
      tick(player.z < -2 ? { tilt: 1, angle: EAST } : {});
    play(20, { tilt: 1, angle: EAST });
    expect(game.region?.name).toBe('fallcave');
    expect(game.slice).toBeFalsy();
  });
});
