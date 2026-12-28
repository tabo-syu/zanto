import { describe, expect, test } from 'vitest';
import { play, SOUTH, startGame, tick, WEST } from './testing';
import { groundAt } from './physics';

describe('縁から落ちる', () => {
  /** 縁から direction の方へ歩いて落ち、着地するまで進める */
  const stepOff = (position: [number, number, number], direction: number, items = {}) => {
    const player = startGame({ position, facing: direction, items });
    play(4);
    const lossShownAtEdge = player.look?.loss;
    let bounced = false;
    for (let ticks = 0; ticks < 260 && !(bounced && !player.air); ticks++) {
      tick(player.air || bounced ? {} : { tilt: 1, angle: direction });
      bounced ||= !!player.air && player.velocityZ > 6;
    }
    return { player, bounced, lossShownAtEdge };
  };

  test.each([
    { name: '広場の下の足場', position: [87.6, 83.6, -4] as const },
    { name: '通路の下の足場', position: [38.3, 79.6, -4] as const },
  ])('$name から落ちると、きのこで跳ねて傷を受けない', ({ position }) => {
    const { player, bounced, lossShownAtEdge } = stepOff([...position], SOUTH);
    expect(lossShownAtEdge).toBe(0);
    expect(bounced).toBe(true);
    expect(player.health).toBe(100);
  });

  test('折れた杭の上へ落ちると、初めの体力では助からない。縁に立つと、その被害がわかる', () => {
    const { player, bounced, lossShownAtEdge } = stepOff([16.5, 90.7, -6], SOUTH);
    expect(lossShownAtEdge).toBe(100);
    expect(bounced).toBe(false);
    expect(player.dead).toBeTruthy();
  });

  test('きのこのない所へ落ちると、傷を受ける', () => {
    const { player, bounced } = stepOff([19.6, 90.6, -6], 0);
    expect(bounced).toBe(false);
    expect(player.health).toBeLessThan(100);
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
