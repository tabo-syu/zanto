import { expect, test } from 'vitest';
import { game } from '../../src/rules';
import { journey, startJourney, travel } from './journey';
import { expectSameHistory } from './session';

test('ふつうの腕前の人が、敵と戦いながら、塔の昇降機が動く所まで進める', () => {
  startJourney({ skill: 0.5, seed: 1 });
  travel(journey);
  expect(game.stats.kills).toBeGreaterThan(50);
  expectSameHistory('通しで遊ぶ');
});
