import { describe, expect, test } from 'vitest';
import { game } from '..';
import { itemsOf, play, saveAndLoad, startGame } from '../testing';
import { countMemories } from '../player/belongings';
import { groundAt } from '../physics';

describe('町の記憶', () => {
  test('15 個すべてに歩いて近づけて、集めたことが記録に残る', () => {
    const player = startGame({ flags: ['dead_watch1', 'dead_golem', 'dead_watch2', 'dead_sexton', 'drain'] });
    const memories = itemsOf('mem');
    expect(memories).toHaveLength(15);
    for (const memory of memories) {
      game.foes = [];
      player.set('idle');
      player.air = 0;
      player.health = 100;
      for (const [deltaX, deltaY] of [
        [0, 0],
        [0, 1],
        [1, 0],
        [-1, 0],
        [0, -1],
      ]) {
        const x = memory.x + deltaX;
        const y = memory.y + deltaY;
        const ground = groundAt(x, y, memory.z, 0.5);
        if (Math.abs(ground - memory.z) > 0.5 || game.geometry.isSolid(x, y, memory.z + 0.4, memory.z + 1.2)) continue;
        player.place(x, y, ground, 0);
        play(3);
        if (memory.got) break;
      }
      expect(memory.got, memory.id).toBeTruthy();
      play(420);
    }

    // 11 番目の記憶を見ると、敵の灯籠がその場に残る
    expect(game.flags.rem_m11).toBeTruthy();
    player.place(96, 69.8, 4, 0);
    play(5);
    expect(player.has.mask).toBeTruthy();

    saveAndLoad();
    expect(countMemories()[0]).toBe(15);
    expect(game.player.has.mask).toBeTruthy();
  });
});
