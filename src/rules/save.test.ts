import { expect, test } from 'vitest';
import { game } from '.';
import { saveAndLoad, startGame } from './testing';

test.each([
  { ground: '前と同じ', dropped: [70, 75, 0] as const, found: [70, 75, 0] },
  { ground: '低くなった', dropped: [103.5, 91.5, -8] as const, found: [103.5, 91.5, -12] },
])('地面が$ground所に落とした火の粉は、読み込むと地面の上にある', ({ dropped: [x, y, z], found }) => {
  startGame();
  game.lost = { x, y, z, amount: 50, age: 0 };
  saveAndLoad();
  expect([game.lost.x, game.lost.y, game.lost.z]).toEqual(found);
});

test.each([
  { place: '下に何もない岩', x: 97.5, y: 80.5, z: 0 },
  { place: '下に洞窟がある岩', x: 96.5, y: 80.5, z: 2 },
  { place: '井戸のそばの噴水の底があった、深い穴', x: 27.5, y: 62.5, z: 1.6 },
])('$placeの中になった所の記録を読み込むと、主人公も火の粉も灯籠のそばにいる', ({ x, y, z }) => {
  startGame();
  game.lost = { x, y, z, amount: 50, age: 0 };
  game.safe = { x, y, z, dir: 0 };
  saveAndLoad();
  const { lamp } = game.level;
  for (const point of [game.lost, game.player]) {
    expect(Math.hypot(point.x - lamp.x, point.y - lamp.y)).toBeLessThan(2);
    expect(point.z).toBe(0);
  }
});

test('欄干でふさいだ切れ目の記録を読み込むと、主人公も火の粉も、下の墓地ではなく、となりの通りにいる', () => {
  startGame();
  game.lost = { x: 23.5, y: 69.5, z: 2, amount: 50, age: 0 };
  game.safe = { x: 23.5, y: 69.5, z: 2, dir: 0 };
  saveAndLoad();
  for (const point of [game.lost, game.player]) {
    expect(point.y).toBeLessThan(69);
    expect(point.z).toBe(2);
  }
});

test('灯籠に火を灯す前なら、岩の中になった所の記録を読み込むと、始まりの場所にいる', () => {
  startGame();
  game.lampLit = 0;
  game.safe = { x: 97.5, y: 80.5, z: 0, dir: 0 };
  saveAndLoad();
  expect(game.player).toMatchObject({ x: game.level.spawn.x, y: game.level.spawn.y, z: game.level.spawn.z });
});
