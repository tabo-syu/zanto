import { describe, expect, test } from 'vitest';
import { game } from '..';
import { NORTH, placeChasingFoe, play, saveAndLoad, startGame, tick, WEST } from '../testing';
import { groundAt } from '../physics';
import type { Post } from '../../stage/types';

describe('道の灯籠', () => {
  const posts = () => game.objects.filter((object): object is Post => object.type === 'post');
  const roadPosts = () => posts().filter((post) => post.flag);

  test('どの灯籠も、調べると火が灯り、体力が戻り、もう調べられなくなる', () => {
    const player = startGame();
    for (const post of roadPosts()) {
      player.place(post.x, post.y + 0.9, post.z, NORTH);
      // 手前に床がない灯籠は、横から調べる
      if (Math.abs(groundAt(player.x, player.y, player.z + 0.3, 0.3) - post.z) > 0.3)
        player.place(post.x + 0.9, post.y, post.z, WEST);
      play(3);
      player.health = 20;
      game.foes = [];
      expect(game.prompt?.object, `${post.id} を調べられる`).toBe(post);
      tick({ use: 1 });
      play(70);
      expect(post.activated, `${post.id} が灯る`).toBeTruthy();
      expect(player.health).toBe(player.maxHealth);
      expect(player.action).toBe('idle');
      play(4);
      expect(game.prompt?.object).not.toBe(post);
    }
    expect(roadPosts()).toHaveLength(game.level.postCount);

    saveAndLoad();
    expect(
      roadPosts().every((post) => post.activated),
      '読み込み直しても灯っている',
    ).toBe(true);
    expect(
      posts().some((post) => post.auto && post.activated),
      '近道の灯籠は消えている',
    ).toBe(false);
  });

  test('広場の灯籠は、開いた近道の分だけ灯る', () => {
    startGame({ flags: ['s1', 's5'] });
    expect(['a_s1', 'a_s2', 'a_s5'].map((id) => !!game.objectById[id].activated)).toEqual([true, false, true]);
    expect(game.objectById.wellrope).toMatchObject({ rolled: 0, progress: 1 });
  });

  test('敵に追われている間は、火を灯せない', () => {
    startGame({ position: [44.3, 74.3, 0], facing: WEST });
    placeChasingFoe({ type: 'soldier', x: 46.6, y: 74.4, z: 0 });
    tick();
    game.player.x = 43.9;
    tick({ use: 1 });
    expect(game.objectById.t1.activated).toBeFalsy();
  });

  test('火打ち石の炎は、離れた灯籠を灯す', () => {
    const player = startGame({ position: [31.4, 65.3, 2], items: { flint: 1 } });
    player.health = 40;
    play(140, (count) => ({ attack: count === 0, attackHeld: count < 62, aim: 0 }));
    expect(game.objectById.t2.activated).toBe(1);
  });
});

describe('枯れたつた', () => {
  test.each([
    { name: '火打ち石の炎で燃えて、奥に隠れていた敵が出てくる', items: { flint: 1 }, burnt: true },
    { name: '火打ち石がなければ、溜め攻撃でも燃えない', items: {}, burnt: false },
  ])('$name', ({ items, burnt }) => {
    startGame({ position: [41, 49.6, 2], items });
    play(200, (count) => ({ attack: count === 0, attackHeld: count < 62, aim: NORTH }));
    const vine = game.objectById.v_yard;
    expect('span' in vine && !!vine.span.ghost).toBe(burnt);
    expect(game.foes.some((foe) => foe.definition.after === 'v_yard')).toBe(burnt);
  });
});
