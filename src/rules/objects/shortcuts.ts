// 灯籠へ戻る近道が開いた時に、広場の溝を光らせ、記録を残す
import { game } from '../game_state';
import { saveGame } from '../save';
import type { Shortcut } from '../../stage/types';

export const openShortcut = (shortcut: Shortcut) => {
  game.flags[shortcut] = 1;
  if (game.grooves[shortcut] === undefined) {
    game.grooves[shortcut] = 0;
    game.sfx('groove', game.level.lamp.x, game.level.lamp.y, 0);
  }
  game.sfx('shortcut', game.player.x, game.player.y, game.player.z);
  game.stats.cuts = ['s1', 's2', 's3', 's4', 's5'].filter((id) => game.flags[id]).length;
  saveGame();
};
