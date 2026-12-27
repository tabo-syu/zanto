import { describe, expect, test } from 'vitest';
import { placeFoe, play, startGame, tick, WEST, saveAndLoad } from '../testing';
import { wearMask, startGoingHome, whyCannotGoHome } from './belongings';
import { game, makeLevel } from '..';
import { setUpGame } from '../game';
import { nextLoopSave } from '../save';

describe('敵の灯籠', () => {
  const walkPastSoldier = (worn: boolean) => {
    const player = startGame({ position: [36, 66.8, 2], items: { mask: 1 } });
    const soldier = placeFoe({ type: 'soldier', x: 43, y: 66.6, z: 2, dir: WEST, still: 1 });
    if (worn) wearMask(1);
    play(300, () => ({ tilt: 1, angle: player.x > 42 && player.x < 44 ? 0.12 : 0 }));
    return { player, soldier };
  };

  test('かぶらずに通ると、敵に気づかれる', () => {
    expect(walkPastSoldier(false).soldier.alert).toBe(1);
  });

  test('かぶると、敵のすぐ横を通っても気づかれない。体力は減る', () => {
    const { player, soldier } = walkPastSoldier(true);
    expect(player.x).toBeGreaterThan(46);
    expect(soldier.alert).toBe(0);
    expect(player.health).toBeGreaterThan(80);
    expect(player.health).toBeLessThan(88);
  });

  test('かぶっていても、見張りには気づかれる', () => {
    const player = startGame({ position: [50, 66.8, 2], items: { mask: 1 } });
    wearMask(1);
    const watch = placeFoe({ type: 'watch', x: player.x + 4, y: player.y, z: 2, dir: WEST });
    play(60);
    expect(watch.alert).toBe(1);
  });

  test('攻撃のボタンを押すと、斬らずに外す', () => {
    const player = startGame({ items: { mask: 1 } });
    wearMask(1);
    tick({ attack: 1 });
    play(3);
    expect(player.mask).toBeFalsy();
    expect(player.action).not.toBe('attack');
  });

  test('かぶったままでいると、体力が尽きて倒れる', () => {
    const player = startGame({ items: { mask: 1 } });
    wearMask(1);
    player.health = 2;
    play(80);
    expect(player.dead).toBeTruthy();
    expect(player.deathCause).toBe('mask');
  });
});

describe('帰りの火種', () => {
  const start = () => {
    const player = startGame({ position: [46.5, 98, -12], items: { ember: 1 } });
    player.sparks = 777;
    player.health = 33;
    return player;
  };
  const isHome = () => Math.hypot(game.player.x - game.level.lamp.x, game.player.y - game.level.lamp.y) < 2;

  test('灯籠へ帰る。火の粉と体力は変わらず、残りの回数が 1 減る', () => {
    const player = start();
    startGoingHome();
    play(40);
    expect(player.action).toBe('home');
    play(90);
    expect(isHome()).toBe(true);
    expect(player.sparks).toBe(777);
    expect(player.health).toBe(33);
    expect(game.ember).toBe(2);
  });

  test('途中で攻撃を受けると、帰れない。残りの回数は減らない', () => {
    const player = start();
    startGoingHome();
    play(20);
    player.invincible = 0;
    player.hurt(10, 0, {});
    play(120);
    expect(isHome()).toBe(false);
    expect(game.ember).toBe(3);
  });

  test('残りがなければ、帰れない', () => {
    start();
    game.ember = 0;
    expect(whyCannotGoHome()).toBeTruthy();
    startGoingHome();
    play(120);
    expect(isHome()).toBe(false);
  });

  test('残りの回数は記録に残り、次の周では 3 回に戻る', () => {
    start();
    game.ember = 2;
    const save = saveAndLoad();
    expect(game.ember).toBe(2);
    setUpGame(makeLevel(), nextLoopSave(save));
    expect(game.ember).toBe(3);
  });
});
