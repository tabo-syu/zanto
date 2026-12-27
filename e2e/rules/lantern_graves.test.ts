import { expect, test } from 'vitest';
import { game, makeLevel, setUpGame } from '../../src/rules';
import { NORTH, SOUTH } from '../../src/rules/testing';
import { expectSameHistory, said, tick } from './session';
import { climb, interact, wait, walk, walkTo, walkUntil } from './walker';

test('谷の縁から灯籠の墓地へ降り、長いはしごで町の家へ登って、中から扉を開けられる', () => {
  setUpGame(makeLevel());
  game.foes = [];
  game.god = 0;
  game.lampLit = 1;
  const { player } = game;

  // 町の側からは、かんぬきがかかっていて入れない
  player.place(43, 66, 2, NORTH);
  wait(4);
  expect(game.prompt?.label).toBe('調べる');
  tick({ use: 1 });
  walk(NORTH, 40);
  expect(said[0]).toContain('かんぬき');
  expect(player.y).toBeGreaterThan(64.8);

  // 縁のはしごは途中で切れているが、落ちても傷を受けない。登っては戻れない
  player.place(46.5, 96.6, -12, SOUTH);
  walk(SOUTH, 30);
  walkUntil(() => player.action === 'climb', SOUTH, 200);
  walkUntil(() => player.action !== 'climb' && !player.air, SOUTH, 900);
  wait(30);
  expect(player.z).toBeCloseTo(-20, 1);
  expect(player.health).toBe(player.maxHealth);
  walk(NORTH, 60);
  expect(player.z).toBeLessThan(-19.9);

  // 墓地で銅の鏡を拾う
  walkTo(46.5, 97, -20);
  expect(game.region?.name).toBe('grave');
  expect(game.zone).toBe('grave');
  walkTo(46.9, 89, -20);
  walkTo(46.9, 76, -20);
  walkTo(35, 73.4, -20);
  walkTo(27.5, 74, -20);
  walkTo(27.5, 69.1, -19.2);
  wait(5);
  expect(player.has.mirror).toBeTruthy();
  for (let ticks = 0; game.lock && ticks < 300; ticks++) tick({ use: 1 });

  // 長いはしごを登る間は、地面を切って断面を見せる
  walkTo(25, 65, -20);
  walkTo(36, 61.4, -20);
  walkTo(39.5, 61.4, -20);
  walk(NORTH, 20);
  let slicedTicks = 0;
  for (let ticks = 0; player.action === 'climb' && ticks < 2000; ticks++) {
    tick({ tilt: 1, angle: NORTH });
    if (game.slice) slicedTicks++;
  }
  expect(player.z).toBeCloseTo(2, 1);
  expect(slicedTicks).toBeGreaterThan(100);
  expect(game.slice).toBeFalsy();
  expect(game.region?.name).toBe('house');
  expect(game.zone).toBe('town');

  // 家の中からかんぬきを外して、町へ出る
  player.place(42.9, 63.6, 2, SOUTH);
  wait(4);
  expect(game.prompt?.label).toContain('かんぬき');
  interact('かんぬき');
  expect(game.flags.house).toBeTruthy();
  walkTo(43, 66.5, 2);
  expect(game.region).toBeFalsy();

  // はしごは、降りることもできる
  walkTo(43, 62.6, 2);
  walkTo(39.5, 59.4, 2);
  walk(SOUTH, 16);
  climb(SOUTH, -20);
  expect(player.z).toBeCloseTo(-20, 1);

  expectSameHistory('灯籠の墓地を通る道');
});
