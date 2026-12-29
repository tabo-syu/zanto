import { expect, test, vi } from 'vitest';
import { game } from '../../rules';
import { startGame } from '../../rules/testing';
import { Audio } from './audio';
import { playSoundAt } from './game_sound';

test('場所を決めない音にも、曲の何番目の音かが伝わる', () => {
  startGame();
  const played = vi.spyOn(Audio, 'sfx').mockImplementation(() => {});
  playSoundAt('memo', undefined, 0, 0, 3);
  playSoundAt('memo', game.player.x, game.player.y, game.player.z, 4);
  expect(played.mock.calls.map(([name, options]) => [name, options?.variant])).toEqual([
    ['memo', 3],
    ['memo', 4],
  ]);
});
