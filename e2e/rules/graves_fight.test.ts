import { expect, test } from 'vitest';
import { game, levelUp } from '../../src/rules';
import { NORTH, SOUTH } from '../../src/rules/testing';
import { startJourney, travel } from './journey';
import { expectSameHistory, tick } from './session';
import { climb, fight, interact, wait, walk, walkTo } from './walker';

test('少し強くなった主人公が、灯籠の墓地の敵と戦いながら、町の家まで抜けられる', () => {
  startJourney({ skill: 0.7, seed: 3 });
  const { player } = game;
  game.lampLit = 1;
  levelUp('health');
  levelUp('attack');
  levelUp('health');
  player.health = player.maxHealth;
  travel([
    {
      name: '灯籠の墓地を抜ける',
      isDone: () => !!game.flags.house,
      play: () => {
        player.place(46.5, 97.6, -12, SOUTH);
        wait(5);
        walk(SOUTH, 20);
        climb(SOUTH, -20);
        wait(30);
        walkTo(46.8, 90, -20);
        fight();
        walkTo(46.8, 80, -20);
        fight();
        walkTo(46.6, 74.5, -20);
        fight();
        walkTo(35, 73.3, -20);
        walkTo(29.5, 73.4, -20);
        fight();
        walkTo(27.5, 69.2, -19.2);
        wait(20);
        for (let ticks = 0; game.lock && ticks < 200; ticks++) tick({ use: 1 });
        walkTo(25, 65, -20);
        walkTo(26, 61.4, -20);
        walkTo(33, 61.4, -20);
        fight();
        walkTo(39.5, 61.5, -20);
        walk(NORTH, 20);
        climb(NORTH, 2);
        walkTo(43, 63.4, 2);
        interact('かんぬき');
      },
    },
  ]);
  expect(player.has.mirror).toBeTruthy();
  expectSameHistory('灯籠の墓地で戦う');
});
