import { describe, expect, test, vi } from 'vitest';
import { EAST, play, SOUTH, startGame, tick, WEST } from './testing';
import { game } from './game_state';
import { groundAt } from './physics';

describe('縁から落ちる', () => {
  /** 縁から direction の方へ歩いて落ち、着地するまで進める */
  const stepOff = (position: [number, number, number], direction: number, items = {}) => {
    const player = startGame({ position, facing: direction, items });
    play(4);
    let bounced = false;
    for (let ticks = 0; ticks < 260 && !(bounced && !player.air); ticks++) {
      tick(player.air || bounced ? {} : { tilt: 1, angle: direction });
      bounced ||= !!player.air && player.velocityZ > 6;
    }
    return { player, bounced };
  };

  test.each([
    { name: '広場の下の足場', position: [87.6, 83.6, -4] as const },
    { name: '通路の下の足場', position: [38.3, 79.6, -4] as const },
  ])('$name から落ちると、きのこで跳ねて傷を受けない', ({ position }) => {
    const { player, bounced } = stepOff([...position], SOUTH);
    expect(bounced).toBe(true);
    expect(player.health).toBe(100);
  });

  test('折れた杭の上へ落ちると、初めの体力では助からない', () => {
    const { player, bounced } = stepOff([16.5, 90.7, -6], SOUTH);
    expect(bounced).toBe(false);
    expect(player.dead).toBeTruthy();
  });

  test('きのこのない所へ落ちると、傷を受ける', () => {
    const { player, bounced } = stepOff([19.6, 90.6, -6], 0);
    expect(bounced).toBe(false);
    expect(player.health).toBeLessThan(100);
  });

  test('下に地面のない縁では、着地する所を、偽の高さで伝えない', () => {
    const player = startGame({ position: [21.5, 99.5, -12], facing: SOUTH });
    expect(player.look?.z).toBeLessThan(-90);
    play(14, { tilt: 1, angle: SOUTH });
    expect(player.edge?.z).toBeLessThan(-90);
  });

  test('縁に寄った時の音と振動は、落ちて無傷の所でも、けがをする所でも、死ぬ所でも同じ', () => {
    const signsAt = (position: [number, number, number], direction: number) => {
      const player = startGame({ position, facing: direction });
      const signs: string[] = [];
      vi.spyOn(game, 'sfx').mockImplementation((name) => signs.push(name));
      vi.spyOn(game, 'vib').mockImplementation(() => signs.push('vib'));
      play(14, { tilt: 1, angle: direction });
      vi.restoreAllMocks();
      expect(player.edge).toBeTruthy();
      return signs;
    };
    const harmless = signsAt([37.5, 64.5, 5], SOUTH);
    expect(signsAt([59.5, 65.5, 5], EAST)).toEqual(harmless);
    expect(signsAt([106.5, 86.5, 2], EAST)).toEqual(harmless);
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
