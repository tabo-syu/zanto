import { describe, expect, test } from 'vitest';
import { game } from '..';
import { startGoingHome } from '../player/belongings';
import { EAST, NORTH, play, playWhile, startGame, tick } from '../testing';
import type { Vec3 } from '../../math/vector';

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

  const NEAR_GRAVE_LEVER: Vec3 = [79.4, 62.6, -30.5];
  test('墓場のレバーを引くと、石のふたが開いて、昇降機が底まで下りてくる', () => {
    const player = startGame({ position: NEAR_GRAVE_LEVER, facing: NORTH });
    tick({ use: 1 });
    play(60 * 6);
    expect(well().z).toBe(-30.5);
    expect(game.objectById.welllid.span.ghost).toBe(1);

    player.place(82.5, 66.5, -30.5);
    ride();
    expect(player.z).toBeCloseTo(0, 1);
    expect(game.flags.s2).toBe(1);
  });

  test('上から乗ったまま動かすと底まで下り、途中で降りて乗り直すと上がる', () => {
    const player = startGame({ position: [82.5, 66.5, 0], flags: ['s1', 's2', 's2lid', 'gravelift'] });
    play(5);
    ride();
    expect(player.z).toBeCloseTo(-12, 1);
    ride();
    expect(player.z).toBeCloseTo(-30.5, 1);
    ride();
    expect(player.z).toBeCloseTo(0, 1);

    ride();
    player.place(80, 66.5, -12);
    play(5);
    player.place(82.5, 66.5, -12);
    ride();
    expect(player.z).toBeCloseTo(0, 1);
  });

  test('墓場から帰りの火種で帰ると、広場の井戸の台は、もう上がっている', () => {
    const player = startGame({
      position: [82.5, 66.5, 0],
      flags: ['s1', 's2', 's2lid', 'gravelift'],
      items: { ember: 1 },
    });
    play(5);
    ride();
    ride();
    expect(well().z).toBe(-30.5);
    startGoingHome();
    playWhile(() => player.z < -1);
    expect([well().z, well().moving, player.z]).toEqual([0, 0, 0]);
  });

  test('墓場まで下りる間、外の谷に出たことにならない', () => {
    const player = startGame({ position: [82.5, 66.5, 0], flags: ['s1', 's2', 's2lid', 'gravelift'] });
    play(5);
    ride();
    tick({ use: 1 });
    const zones = new Set<string | null>();
    playWhile(() => {
      zones.add(game.zone);
      return player.z > -30.4;
    });
    expect([...zones]).toEqual(['cave', 'grave']);
  });
});
