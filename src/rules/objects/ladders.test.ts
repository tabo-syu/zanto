import { describe, expect, test } from 'vitest';
import { game, makeLevel } from '..';
import { NORTH, SOUTH, startGame, tick } from '../testing';
import type { Ladder } from '../../stage/types';

const ladders = makeLevel().objects.filter((object): object is Ladder => object.type === 'ladder');

describe('はしご', () => {
  /** はしごへ向かって歩き続ける。登り降りが終わった高さを返す。つかまらなければ null */
  const climb = (x: number, y: number, z: number, direction: number) => {
    const { player } = game;
    player.set('idle');
    player.place(x, y, z, direction);
    let climbing = 0;
    for (let ticks = 0; ticks < 400; ticks++) {
      tick({ tilt: 1, angle: direction });
      if (player.action === 'climb') climbing++;
      else if (climbing) break;
    }
    return climbing > 10 ? player.z : null;
  };
  const start = () => {
    startGame({ flags: ['s1', 's5'] });
    game.god = 1;
    for (const item of game.items) item.got = 1;
  };

  // lH は、下に足場がない。降りることだけができる
  test.each(ladders.filter((ladder) => ladder.id !== 'lH'))('$id を、正面からも少し横からも登れる', (ladder) => {
    start();
    for (const distance of [1.7, 0.9, 0.45, 0.15])
      for (const side of [-1, -0.7, -0.4, -0.2, 0, 0.2, 0.4, 0.7, 1])
        expect(
          climb(ladder.x + 0.5 + side, ladder.y + distance, ladder.bottomZ, NORTH),
          `横に ${side}、手前に ${distance}`,
        ).toBeCloseTo(ladder.topZ, 0);
  });

  test.each(ladders)('$id を、上から降りられる', (ladder) => {
    start();
    for (const side of [-0.4, -0.2, 0, 0.2, 0.4])
      expect(climb(ladder.x + 0.5 + side, ladder.y - 1.4, ladder.topZ, SOUTH), `横に ${side}`).toBeCloseTo(
        ladder.bottomZ,
        0,
      );
  });
});
