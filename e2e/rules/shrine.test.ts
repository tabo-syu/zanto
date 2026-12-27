import { expect, test, vi } from 'vitest';
import type * as Foes from '../../src/rules/foes/foes';
import { game, makeLevel, setUpGame } from '../../src/rules';
import { NORTH, saveAndLoad, SOUTH } from '../../src/rules/testing';
import { expectSameHistory, said, seconds, tick } from './session';
import { climb, interact, wait, walk, walkTo } from './walker';

// 続きから始めても、敵を出さない
const foesSpawn = vi.hoisted(() => ({ enabled: true }));
vi.mock('../../src/rules/foes/foes', async (importOriginal) => {
  const original = await importOriginal<typeof Foes>();
  return { ...original, spawnFoes: (first?: number) => foesSpawn.enabled && original.spawnFoes(first) };
});

test('滝の裏の足場から祠へ登り、中からかんぬきを外して広場へ出られる', () => {
  setUpGame(makeLevel());
  game.foes = [];
  foesSpawn.enabled = false;
  game.god = 1;
  game.lampLit = 1;
  const { player } = game;

  // 広場の側からは、かんぬきがかかっていて入れない
  player.place(84.6, 79.6, 0, NORTH);
  wait(4);
  expect(game.prompt?.label).toBe('調べる');
  tick({ use: 1 });
  walk(NORTH, 60);
  expect(said.at(-1)).toContain('かんぬき');
  expect(player.y).toBeGreaterThan(78.9);

  // 谷底の足場から、滝の裏の洞窟を通って登る
  const start = seconds();
  player.place(98.5, 90.6, -12, Math.PI);
  walkTo(93.5, 82.6, -12);
  walk(NORTH, 12);
  climb(NORTH, -6);
  expect(game.region?.name).toBe('fallcave');
  walkTo(84.5, 76.6, -6);
  walk(NORTH, 8);
  climb(NORTH, 0);
  expect(game.region?.name).toBe('shrine');
  walkTo(85.4, 77.4, 0);
  expect(game.prompt?.label).toContain('かんぬき');
  interact('かんぬき');
  expect(game.flags.shrine).toBeTruthy();
  walkTo(74.5, 68, 0);
  expect(seconds() - start).toBeLessThan(60);

  // 開けた扉は、読み込み直しても開いている
  saveAndLoad();
  game.foes = [];
  game.player.place(85.5, 79.7, 0, NORTH);
  walk(NORTH, 40);
  expect(game.player.y).toBeLessThan(78.5);

  // 同じ道を、逆にも降りられる
  walkTo(84.5, 75.6, 0);
  walk(SOUTH, 16);
  climb(SOUTH, -6);
  walkTo(93.5, 80.4, -6);
  walk(SOUTH, 16);
  climb(SOUTH, -12);
  expect(game.player.z).toBeCloseTo(-12, 0);

  expectSameHistory('祠を通る近道');
});
