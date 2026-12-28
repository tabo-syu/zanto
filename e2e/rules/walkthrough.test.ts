import { expect, test, vi } from 'vitest';
import type * as Foes from '../../src/rules/foes/foes';
import { game, makeLevel, setUpGame } from '../../src/rules';
import { EAST, NORTH, SOUTH, WEST } from '../../src/rules/testing';
import { expectSameHistory, tick } from './session';
import { climb, dodge, interact, ride, wait, walk, walkTo } from './walker';

// 途中の敵は出さない。ボスだけは出す
vi.mock('../../src/rules/foes/foes', async (importOriginal) => {
  const original = await importOriginal<typeof Foes>();
  const spawnFoes = (first?: number) => {
    original.spawnFoes(first);
    game.foes = game.foes.filter((foe) => foe.type === 'boss');
  };
  return { ...original, spawnFoes };
});

test('最初からボスまでの道を、すべて実際に歩ける', () => {
  setUpGame(makeLevel());
  game.god = 1;
  game.foes = [];
  const { player, flags } = game;

  // 広場の灯籠
  walkTo(74.5, 67.9, 0);
  interact('広場の灯籠');
  wait(330);
  game.lock = 0;
  game.panTower = 0;

  // 門番小屋の屋根から、はしごを下ろす
  walkTo(57, 57.5, 5);
  walkTo(60.5, 61.2, 5);
  interact('巻き上げてあるはしご');
  climb(SOUTH, 0);
  walk(NORTH, 20);
  climb(NORTH, 5);

  // 跳ね橋の壊れた端から谷へ落ちて、反対側へ登る
  walkTo(56.5, 64.5, 5);
  walkTo(56.5, 75.8, 8);
  walkTo(86.2, 77.5, 8);
  walk(EAST, 45);
  wait(190);
  walkTo(87.7, 83.3, -4);
  walk(SOUTH, 40);
  wait(170);
  walkTo(98.5, 91.2, -12);
  walk(NORTH, 20);
  climb(NORTH, -4);
  walkTo(113.5, 88.8, -4);
  walk(NORTH, 20);
  climb(NORTH, 2);

  // 水車小屋で水門の取っ手を拾い、跳ね橋を下ろす
  walkTo(125, 83, 5);
  walkTo(112.5, 82, 8);
  walkTo(107.5, 77.5, 8);
  walkTo(95.6, 77.8, 8);
  expect(player.has.handle).toBeTruthy();
  walkTo(94.8, 77.4, 8);
  wait(3);
  interact('橋の看板');
  walkTo(93.6, 77.5, 8);
  for (let ticks = 0; !flags.plank && ticks < 200; ticks++) tick({ tilt: 0.1, angle: WEST, attack: ticks % 20 === 0 });
  wait(60);
  walkTo(84, 77.5, 8);
  expect(flags.plank).toBeTruthy();

  // 谷を降りて、洞窟を通り、井戸の庭へ
  walkTo(107.5, 77.5, 8);
  walkTo(125, 83, 5);
  walkTo(113.5, 86.5, 2);
  walk(SOUTH, 20);
  climb(SOUTH, -4);
  walkTo(98.5, 88.4, -4);
  walk(SOUTH, 20);
  climb(SOUTH, -12);
  walkTo(46.5, 71.5, -12);
  walkTo(26.6, 62.2, -12);
  interact('縄の留め具');
  walkTo(27, 62.6, -12);
  walk(NORTH, 20);
  climb(NORTH, 2.4);
  walkTo(27, 59.2, 2);
  expect(flags.s5).toBeTruthy();

  // 縄を下り、広場の井戸の昇降機で広場へ戻る
  walk(SOUTH, 20);
  climb(SOUTH, -12);
  walkTo(70, 63.5, -12);
  walkTo(84.3, 64.3, -12);
  interact('井戸のふた');
  walkTo(82.5, 66.5, -12);
  wait(3);
  interact('井戸の台');
  ride(0);
  expect(flags.s2).toBeTruthy();
  wait(200);

  // 井戸から貯水槽へ降りて、水を抜く
  walkTo(82.5, 66.5, 0);
  interact('井戸の台');
  ride(-12);
  walkTo(82.9, 56, -9.2);
  walkTo(77.3, 45.5, -9);
  dodge(EAST);
  walkTo(95.2, 38.5, -9);
  interact('水門');
  expect(game.water.filled[2]).toBe(0);
  walkTo(80.6, 45.5, -9);
  dodge(WEST);

  // 水のなくなった貯水槽から、大階段を上がって塔に入る
  walkTo(66.5, 50.5, -9.2);
  walkTo(90.8, 37, -15);
  walkTo(91, 31.5, -15);
  walkTo(102.2, 28.5, -7.5);
  walkTo(87.5, 29, 0);
  walkTo(70.5, 57.2, 0);
  interact('大きな門');
  walkTo(74.5, 64.2, 0);
  expect(flags.s3).toBeTruthy();

  // 塔を屋上まで登る
  walkTo(65, 57, 0);
  walkTo(65.5, 43, 6);
  walkTo(83, 55.5, 6);
  walkTo(83, 42.4, 12);
  walkTo(74, 47, 12);
  walkTo(66, 50, 12);
  walkTo(63.3, 50, 12);
  walkTo(77.5, 55, 12);
  walkTo(77.5, 58.5, 12);
  walkTo(69, 60.5, 12);
  walkTo(69.5, 63.2, 12);
  walkTo(84, 63, 18);

  // 屋上の昇降機で広場へ降りて、また昇る
  walkTo(69.6, 59.4, 18);
  interact('昇降機のレバー');
  walkTo(66.5, 61.3, 18);
  walk(SOUTH, 22);
  interact('昇降機');
  ride(0.06);
  wait(30);
  interact('昇降機');
  ride(18);
  expect(flags.s4).toBeTruthy();

  // 霧を抜けて、ボスを倒し、大灯の前に立つ
  walk(NORTH, 22);
  walkTo(74.5, 58.6, 18);
  interact('霧');
  expect(game.bossOn).toBeTruthy();
  wait(60);
  game.boss?.hurt(9999, 0, {});
  wait(400);
  expect(flags.bossDead).toBeTruthy();
  game.objectById.fog.span.ghost = 1;
  walkTo(74.5, 48.2, 18);
  wait(2);
  expect(game.prompt).toBeTruthy();

  expectSameHistory('最初からボスまでの道');
});
