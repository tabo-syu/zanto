// 保存のテスト。実際のページで遊び、読み込み直して、続きが同じになるかを確かめる
import { describe, expect } from 'vitest';
import { EAST } from '../../src/rules/testing';
import type { ItemKind } from '../../src/stage/types';
import type { Vec3 } from '../../src/math/vector';
import { type GamePage, test } from './game_page';

const SAVE_KEY = 'zanto.save.v1';
/** 町の、敵のいる場所 */
const TOWN: Vec3 = [28, 67.4, 2];

/** 続きに引き継がれるべき値 */
const progress = (game: GamePage) =>
  game.evaluate(() => {
    const state = zanto.game;
    const { player } = state;
    const namesOfTrue = (marks: object) =>
      Object.entries(marks)
        .filter(([, value]) => value)
        .map(([name]) => name)
        .sort();
    return {
      flags: namesOfTrue(state.flags),
      foundItems: state.items.filter((item) => item.got).map((item) => item.id),
      belongings: namesOfTrue(player.has),
      growth: { ...player.upgrades },
      sparks: player.sparks,
      lanternLit: state.lampLit,
      loop: state.loop,
      ember: state.ember,
      deaths: state.stats.deaths,
      kills: state.stats.kills,
      dropMax: player.dropMax,
      lostSparks: state.lost && { x: state.lost.x, y: state.lost.y, z: state.lost.z, count: state.lost.amount },
      seen: namesOfTrue(state.seen),
      pathLength: state.path.length,
    };
  });
const position = (game: GamePage) =>
  game.evaluate((): [number, number, number] => [zanto.game.player.x, zanto.game.player.y, zanto.game.player.z]);
const expectNear = (actual: Vec3, expected: Vec3, tolerance: number) => {
  for (const [axis, value] of actual.entries()) expect(Math.abs(value - expected[axis])).toBeLessThanOrEqual(tolerance);
};
const lightLantern = (game: GamePage) =>
  game.evaluate(() => {
    const state = zanto.game;
    state.lampLit = 1;
    state.flags.s1 = 1;
    state.flags.court = 1;
    zanto.applyFlags();
  });
const save = (game: GamePage) =>
  game.evaluate(() => {
    zanto.saveGame();
  });
/** ページを開き直して、「つづきから」を選ぶ */
const continueAfterReload = async (game: GamePage) => {
  await game.reload();
  await game.step(200);
  expect(await game.evaluate(() => zanto.ui.hasSave)).toBe(true);
  await game.tap('Enter', 10);
  expect(await game.mode()).toBe('play');
};
const findItems = (game: GamePage, kinds: ItemKind[]) =>
  game.evaluate((found) => {
    const state = zanto.game;
    for (const kind of found) state.items.find((item) => item.kind === kind)!.got = 1;
    zanto.updateBelongings();
  }, kinds);

/** game の中身をすべて書き出す。遊びをまたいで進み続ける乱数・コマ数・敵の通し番号だけは除く */
const everything = (game: GamePage) =>
  game.evaluate(() => {
    const seen = new Set<object>();
    const lines: string[] = [];
    const write = (value: unknown, name: string) => {
      if (typeof value === 'function') return;
      if (typeof value !== 'object' || value === null) {
        lines.push(`${name} = ${JSON.stringify(testing.rounded(value))}`);
        return;
      }
      if (seen.has(value)) return;
      seen.add(value);
      if (ArrayBuffer.isView(value)) {
        lines.push(`${name} = ${(value as Uint8Array).join()}`);
        return;
      }
      for (const [key, child] of Object.entries(value).sort(([first], [second]) => (first < second ? -1 : 1)))
        if (key !== 'uid' && !/^e\d+$/.test(String(child))) write(child, `${name}.${key}`);
    };
    for (const [name, value] of Object.entries(zanto.game))
      if (!['level', 'geometry', 'random', 'frame', 'flow'].includes(name)) write(value, name);
    return lines;
  });
/** 乱数とコマ数を、決まった値から始める */
const resetRandom = (game: GamePage) =>
  game.evaluate(() => {
    zanto.game.random.state = 12345;
    zanto.game.frame = 1000;
  });
/** できるだけ多くの値が変わるように遊ぶ */
const playRoughly = async (game: GamePage) => {
  await lightLantern(game);
  await game.place(84.5, 77.5, 8, EAST); // 跳ね橋の端
  await game.step(30);
  await game.place(70, 75, 0, EAST);
  await game.tap('KeyJ', 10);
  await game.evaluate(() => {
    const state = zanto.game;
    state.player.sparks = 90;
    state.stop = 0.1;
    state.slow = 5;
    zanto.shakeScreen(4, 3);
    state.sliceUp = 1;
    state.gush = 0.5;
    // 始め直すと取り消されるはずの予約
    for (const seconds of [0.5, 9])
      zanto.runAfter(seconds, () => {
        state.player.sparks += 999;
      });
    state.bridgeEndTime = 500;
    zanto.explode(72, 75, 0, 2, 5, { fire: 2 });
  });
  await game.step(8);
};

describe.concurrent('保存', () => {
  test('遊んだあとに始め直した状態が、最初に始めた状態と同じ', async ({ openGame }) => {
    const game = await openGame();
    await game.step(200);
    await resetRandom(game);
    await game.evaluate(() => zanto.ui.newGame());
    const firstTime = await everything(game);
    await game.step(200);
    await playRoughly(game);
    await game.evaluate(() => zanto.openScreen('pause'));
    await game.evaluate(() => zanto.ui.toTitle());
    await game.step(20);
    await resetRandom(game);
    await game.evaluate(() => zanto.ui.newGame());
    expect(await everything(game)).toEqual(firstTime);
    await game.step(120);
    // 前の遊びの予約は動かない
    expect(await game.evaluate(() => zanto.game.player.sparks)).toBe(0);
  });

  test.for([
    { name: '続き', loop: false },
    { name: '二周目', loop: true },
  ])('$nameに、前の遊びの値が混ざらない', async ({ loop }, { openGame }) => {
    const game = await openGame();
    await game.startPlaying();
    await playRoughly(game);
    const saved = await game.evaluate(() => JSON.stringify({ ...zanto.saveGame(), flags: { won: 1, s1: 1 } }));
    const load = async () => {
      await game.evaluate(() => zanto.ui.toTitle());
      await resetRandom(game);
      await game.evaluate(
        ([key, text, startsLoop]) => {
          const record = JSON.parse(text) as NonNullable<Parameters<typeof zanto.startWorld>[0]>;
          zanto.store.set(key, record);
          if (startsLoop) zanto.ui.startNextLoop();
          else {
            zanto.ui.mode = 'title';
            zanto.startWorld(record);
            zanto.startPlaying();
          }
        },
        [SAVE_KEY, saved, loop] as const,
      );
    };
    await game.reload();
    await load();
    const firstTime = await everything(game);
    await game.step(60);
    await playRoughly(game);
    await load();
    expect(await everything(game)).toEqual(firstTime);
  });

  test('続きから始めると、進み具合が同じ', async ({ openGame }) => {
    const game = await openGame();
    await game.startPlaying();
    await lightLantern(game);
    await game.evaluate(() => {
      const state = zanto.game;
      const { player, stats } = state;
      player.sparks = 777;
      player.upgrades.health = 2;
      player.upgrades.attack = 1;
      state.ember = 1;
      stats.deaths = 3;
      stats.kills = 9;
      state.lost = { x: 40, y: 67, z: 2, amount: 55, age: 0 };
    });
    await findItems(game, ['ember', 'mirror', 'drop', 'handle']);
    const before = await progress(game);
    await save(game);
    await continueAfterReload(game);
    expect(await progress(game)).toEqual(before);
  });

  test('続きは、最後に立っていた場所から始まる', async ({ openGame }) => {
    const game = await openGame();
    await game.startPlaying();
    await lightLantern(game);
    await game.place(...TOWN, EAST);
    await game.evaluate(() => {
      const state = zanto.game;
      state.foes = [];
      state.player.health = 41;
      state.player.drops = 1;
      state.player.ammo = 2;
    });
    await game.hold('KeyD', 40);
    await game.step(30);
    const lastPosition = await position(game);
    expect(lastPosition[0]).toBeGreaterThan(29);
    await save(game);
    await continueAfterReload(game);
    expectNear(await position(game), lastPosition, 0.6);
    expect(
      await game.evaluate(() => ({ health: Math.round(zanto.game.player.health), drops: zanto.game.player.drops })),
    ).toEqual({
      health: 41,
      drops: 1,
    });
  });

  test('倒した敵は、続きから始めても倒れたまま', async ({ openGame }) => {
    const game = await openGame();
    const countLivingFoes = () => game.evaluate(() => zanto.game.foes.filter((foe) => !foe.dead).length);
    await game.startPlaying();
    await lightLantern(game);
    await game.place(...TOWN, EAST);
    await game.step(30);
    const before = await countLivingFoes();
    await game.evaluate(() => {
      const soldiers = zanto.game.foes.filter((foe) => !foe.definition.once && foe.type === 'soldier');
      for (const soldier of soldiers.slice(0, 3)) soldier.kill(0, {});
    });
    expect(await countLivingFoes()).toBe(before - 3);
    await game.step(5);
    await save(game);
    await continueAfterReload(game);
    expect(await countLivingFoes()).toBe(before - 3);
  });

  test('倒れると火の粉がその場に残り、開き直しても残っている', async ({ openGame }) => {
    const game = await openGame();
    await game.startPlaying();
    await lightLantern(game);
    await game.place(...TOWN, EAST);
    await game.evaluate(() => {
      zanto.game.foes = [];
      zanto.game.player.sparks = 300;
    });
    await game.step(40);
    await game.evaluate(() => zanto.game.player.hurt(9999, 0, { pierce: 1 }));
    await game.step(300);
    const { lostSparks, deaths, sparks } = await progress(game);
    expect({ deaths, sparks, count: lostSparks?.count }).toEqual({ deaths: 1, sparks: 0, count: 300 });
    expectNear([lostSparks!.x, lostSparks!.y, lostSparks!.z], TOWN, 1);
    // 主人公は灯籠へ戻る
    expectNear(await position(game), [74.5, 68, 0], 3);
    await continueAfterReload(game);
    expect((await progress(game)).lostSparks).toEqual(lostSparks);
  });

  test('はじめからやり直すと、前の進み具合は残らない', async ({ openGame }) => {
    const game = await openGame();
    await game.startPlaying();
    const firstTime = await progress(game);
    await lightLantern(game);
    await game.evaluate(() => {
      zanto.game.player.sparks = 500;
    });
    await save(game);
    await game.reload();
    await game.step(200);
    await game.tap('ArrowDown');
    await game.tap('Enter');
    await game.tap('ArrowUp');
    await game.tap('Enter', 72);
    expect(await game.mode()).toBe('play');
    expect(await progress(game)).toEqual(firstTime);
  });

  test('二周目は、持ち物と成長だけを引き継ぐ', async ({ openGame }) => {
    const game = await openGame();
    await game.startPlaying();
    await lightLantern(game);
    await game.evaluate(() => {
      zanto.game.flags.won = 1;
      zanto.game.player.upgrades.attack = 4;
    });
    await findItems(game, ['mirror', 'handle']);
    await save(game);
    await game.reload();
    await game.step(200);
    await game.tap('ArrowDown');
    await game.tap('Enter');
    await game.tap('Enter', 40);
    expect(await game.mode()).toBe('play');
    const { loop, growth, belongings, flags, lanternLit } = await progress(game);
    expect({ loop, attack: growth.attack, belongings, flags, lanternLit }).toEqual({
      loop: 1,
      attack: 4,
      belongings: ['mirror'],
      flags: [],
      lanternLit: 0,
    });
  });

  test('一時停止から題名へ戻ると保存される', async ({ openGame }) => {
    const game = await openGame();
    await game.startPlaying();
    await lightLantern(game);
    await game.evaluate(() => {
      zanto.game.player.sparks = 123;
    });
    await game.tap('Escape');
    await game.tap('ArrowUp');
    await game.tap('Enter', 30);
    expect(await game.mode()).toBe('title');
    const saved = await game.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
    expect(JSON.parse(saved ?? 'null')).toMatchObject({ sparks: 123 });
  });

  test('設定が残る', async ({ openGame }) => {
    const game = await openGame();
    await game.startPlaying();
    await game.evaluate(() => {
      zanto.ui.options.brightness = 2;
      zanto.ui.options.volume = 0.3;
      zanto.ui.saveOptions();
    });
    await game.reload();
    expect(await game.evaluate(() => [zanto.ui.options.brightness, zanto.ui.options.volume])).toEqual([2, 0.3]);
  });

  test('壊れた記録があっても始められる', async ({ openGame }) => {
    const game = await openGame();
    await game.evaluate((key) => localStorage.setItem(key, '{"v":3,"flags":'), SAVE_KEY);
    await game.reload();
    await game.startPlaying();
  });

  test('保存の仕組みが使えない設定でも遊べる', async ({ openGame }) => {
    const game = await openGame({
      before: () => {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new DOMException('blocked', 'SecurityError');
          },
        });
      },
    });
    await game.startPlaying();
    await save(game);
    await game.step(30);
    expect(await game.mode()).toBe('play');
  });
});
