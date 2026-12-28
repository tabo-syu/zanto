import { expect, test, vi } from 'vitest';
import { startGame } from '../testing';
import { game } from '..';
import { recordDeath, respawn } from './death';
import type { DeathCause } from '../types';

const dieAndListen = (sparks: number, why: DeathCause = 'hit') => {
  const say = vi.spyOn(game, 'say').mockImplementation(() => {});
  game.player.sparks = sparks;
  recordDeath(why);
  respawn();
  const words = say.mock.calls.map(([text]) => text);
  say.mockRestore();
  return words;
};

test('初めて倒れた時だけ、灯籠へ帰れることと、火の粉が残ることを伝える', () => {
  startGame();
  game.seen = {};
  game.lampLit = 1;
  expect(dieAndListen(50)).toEqual(['灯籠に火がある間は 倒れても ここへ帰れる\n火の粉は 倒れた場所に残っている']);
  expect(dieAndListen(50)).toEqual([]);
});

test('灯籠に火を入れる前に倒れた時は何も言わず、火を入れた後に倒れた時に伝える', () => {
  startGame();
  game.seen = {};
  game.lampLit = 0;
  expect(dieAndListen(50)).toEqual([]);
  game.lampLit = 1;
  expect(dieAndListen(50)).toEqual(['灯籠に火がある間は 倒れても ここへ帰れる\n火の粉は 倒れた場所に残っている']);
});

test('落ちて倒れた時は、火の粉のことを言わない', () => {
  startGame();
  game.seen = { returned: 1 };
  game.lampLit = 1;
  expect(dieAndListen(50, 'fall')).toEqual([]);
  expect(dieAndListen(50)).toEqual(['火の粉は 倒れた場所に残っている']);
});
