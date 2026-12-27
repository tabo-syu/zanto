import { describe, expect, test } from 'vitest';
import { G, makeLevel } from '..';
import { NORTH, SOUTH, startGame, tick } from '../testing';
import type { Ladder } from '../../stage/types';

const ladders = makeLevel().objs.filter((object): object is Ladder => object.t === 'ladder');

describe('はしご', () => {
  /** はしごへ向かって歩き続ける。登り降りが終わった高さを返す。つかまらなければ null */
  const climb = (x: number, y: number, z: number, direction: number) => {
    const { player } = G;
    player.set('idle');
    player.place(x, y, z, direction);
    let climbing = 0;
    for (let ticks = 0; ticks < 400; ticks++) {
      tick({ mag: 1, ang: direction });
      if (player.act === 'climb') climbing++;
      else if (climbing) break;
    }
    return climbing > 10 ? player.z : null;
  };
  const start = () => {
    startGame({ flags: ['s1'] });
    G.god = 1;
    for (const item of G.items) item.got = 1;
  };

  // lH は、下に足場がない。降りることだけができる
  test.each(ladders.filter((ladder) => ladder.id !== 'lH'))('$id を、正面からも少し横からも登れる', (ladder) => {
    start();
    for (const distance of [1.7, 0.9, 0.45, 0.15])
      for (const side of [-1, -0.7, -0.4, -0.2, 0, 0.2, 0.4, 0.7, 1])
        expect(
          climb(ladder.x + 0.5 + side, ladder.y + distance, ladder.z0, NORTH),
          `横に ${side}、手前に ${distance}`,
        ).toBeCloseTo(ladder.z1, 0);
  });

  test.each(ladders)('$id を、上から降りられる', (ladder) => {
    start();
    for (const side of [-0.4, -0.2, 0, 0.2, 0.4])
      expect(climb(ladder.x + 0.5 + side, ladder.y - 1.4, ladder.z1, SOUTH), `横に ${side}`).toBeCloseTo(ladder.z0, 0);
  });
});
