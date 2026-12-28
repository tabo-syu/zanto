// 画面のテスト。実際のページを決まった手順で動かし、全コマの状態と描き方、主な画面の画像を、基準と比べる
import { describe } from 'vitest';
import { EAST, NORTH, SOUTH, WEST } from '../../src/rules/testing';
import type { FoeType } from '../../src/stage/types';
import type { Vec3 } from '../../src/math/vector';
import { type GamePage, test } from './game_page';
import { ScreenRecorder } from './recorder';

/** 初めての物への説明と、場所の名前を出さない */
const hideFirstTimeNotes = (game: GamePage) =>
  game.evaluate(() => {
    zanto.game.seen = new Proxy({}, { get: () => 1, set: () => true, ownKeys: () => [] });
  });

describe.concurrent('画面', () => {
  test('コードで作る地形の形と、ドット絵の部品', async ({ openGame }) => {
    const game = await openGame();
    const screen = new ScreenRecorder(game, '地形と絵の部品');
    screen.recordValue(
      '地形',
      await game.evaluate(() => {
        const { vertices: verts, indices: idx, shadowVertices: shadow } = zanto.view.gfx.mesh;
        return [verts, idx, shadow].map(testing.hashOfArray).join(' ');
      }),
    );
    screen.recordValue(
      '絵の部品',
      await game.evaluate(() => {
        const atlas = new zanto.Atlas(2048, 2048);
        zanto.buildMaterials(atlas);
        zanto.buildProps(atlas);
        return testing.hashOfArray(atlas.image.pixels);
      }),
    );
    screen.expectSameAsBaseline();
  });

  test('キーボードとマウスで、題名の画面から遊び始める', async ({ openGame }) => {
    const game = await openGame();
    const screen = new ScreenRecorder(game, 'キーボード');
    await game.step(240);
    await screen.recordWithPicture('題名の画面');
    await game.tap('ArrowDown');
    await game.tap('Enter', 20);
    await screen.record('題名からの設定');
    await game.tap('Escape', 20);
    await game.evaluate(() => {
      zanto.ui.selected = 0;
    });
    await game.tap('KeyJ', 120);
    await screen.recordWithPicture('遊び始め');
    await game.hold('KeyD', 60);
    await game.hold('KeyW', 30);
    await game.tap('Space', 20);
    await game.tap('KeyJ', 8);
    await game.tap('KeyJ', 8);
    await game.tap('KeyJ', 30);
    await game.hold('KeyJ', 70);
    await game.step(40);
    const { mouse } = game.page;
    await mouse.move(400, 60);
    await mouse.down();
    await game.step(2);
    await mouse.up();
    await game.step(20);
    await mouse.down({ button: 'right' });
    await game.step(2);
    await mouse.up({ button: 'right' });
    await game.step(10);
    await screen.recordWithPicture('歩く・斬る・撃つ');
    await game.place(74.5, 67.9, 0, NORTH);
    await game.step(20);
    await screen.recordWithPicture('灯籠の前');
    await game.tap('KeyE', 90);
    await screen.recordWithPicture('火を灯す');
    await game.step(420);
    await screen.record('塔を見上げたあと');
    screen.expectSameAsBaseline();
  });

  test('ゲームパッドで遊び、メニューを開く', async ({ openGame }) => {
    const game = await openGame({ gamepad: true });
    const screen = new ScreenRecorder(game, 'ゲームパッド');
    await game.step(240);
    await game.pressGamepad(0, 80);
    await game.tiltStick(1, 0);
    await game.step(60);
    await game.pressGamepad(2, 20);
    await game.pressGamepad(0, 20);
    await game.pressGamepad(4, 20);
    await game.tiltStick(0, 0.5);
    await game.step(30);
    await game.tiltStick(0, 0);
    await screen.record('スティックで歩く');
    await game.pressGamepad(9, 20);
    await game.pressGamepad(13);
    await game.pressGamepad(13);
    await game.pressGamepad(0, 20);
    await screen.recordWithPicture('パッドの操作の説明');
    await game.pressGamepad(1, 20);
    await game.pressGamepad(1, 20);
    await screen.record('パッドで戻る');
    screen.expectSameAsBaseline();
  });

  test('休む・成長・一時停止・持ち物・記憶・設定・操作のメニュー', async ({ openGame }) => {
    const game = await openGame();
    const screen = new ScreenRecorder(game, 'メニュー');
    await game.startPlaying();
    await game.lightLantern();
    await game.place(74.5, 67.9, 0, NORTH);
    await game.evaluate(() => {
      const state = zanto.game;
      state.player.sparks = 900;
      for (const item of state.items)
        if (['ember', 'mask', 'drop', 'handle'].includes(item.kind) || /^m[125]$/.test(item.id)) item.got = 1;
      zanto.updateBelongings();
    });
    await game.step(20);
    await game.tap('KeyE', 60);
    await screen.recordWithPicture('休む');
    await game.tap('ArrowUp');
    await game.tap('Enter');
    await game.tap('ArrowUp');
    await game.tap('Enter');
    await screen.record('成長させる');
    await game.tap('Escape', 40);
    await game.tap('Escape', 20);
    await screen.recordWithPicture('一時停止');
    await game.tap('ArrowDown');
    await game.tap('Enter', 20);
    await screen.recordWithPicture('持ち物');
    await game.tap('ArrowRight', 20);
    await screen.record('持ち物の2つ目');
    await game.evaluate(() => zanto.openScreen('mem', 1));
    await game.step(90);
    await screen.recordWithPicture('町の記憶');
    await game.tap('ArrowRight', 90);
    await game.evaluate(() => zanto.openScreen('controls'));
    await game.step(10);
    await screen.recordWithPicture('操作の説明');
    await game.evaluate(() => zanto.openScreen('pause', 3));
    await game.step(5);
    await game.tap('Enter', 10);
    for (let i = 0; i < 6; i++) {
      await game.tap('ArrowRight', 5);
      await game.tap('ArrowDown', 5);
    }
    await screen.recordWithPicture('設定');
    await game.tap('Escape', 10);
    await game.tap('Escape', 10);
    await screen.record('遊びに戻る');
    await game.evaluate(() => zanto.game.found!('mirror'));
    await game.step(100);
    await screen.recordWithPicture('見つけた物');
    await game.tap('KeyE', 30);
    await game.evaluate(() => {
      zanto.game.say('ためしの せりふ\n二行目');
      zanto.game.pop('身代わり人形', '身代わりになった', 'drop');
    });
    await game.step(40);
    await screen.record('せりふと知らせ');
    screen.expectSameAsBaseline();
  });

  test('ステージの主な場所を、敵もいる状態で回る', async ({ openGame }) => {
    const game = await openGame();
    const screen = new ScreenRecorder(game, '場所');
    /** 行く順に並べる。flags は、そこへ行く前に立てる進み具合の印 */
    const places: { name: string; position: [...Vec3, number]; flags?: string[]; withoutPicture?: true }[] = [
      { name: '開始地点', position: [21.5, 74.5, 0, EAST] },
      { name: '町の屋根', position: [30, 67.4, 2, NORTH] },
      { name: '町の奥', position: [16.5, 41.5, 7, EAST], withoutPicture: true },
      { name: '門番小屋の屋根', position: [57, 57.5, 5, EAST], withoutPicture: true },
      { name: '水道橋', position: [86, 77.5, 8, EAST] },
      { name: '水車小屋', position: [112.5, 82, 8, WEST] },
      { name: '谷の足場', position: [98.5, 88.4, -4, WEST], withoutPicture: true },
      { name: '谷底', position: [98.5, 91.2, -12, NORTH] },
      { name: '洞窟の入口', position: [46.5, 71.5, -12, WEST] },
      { name: '洞窟の部屋', position: [70, 63.5, -12, EAST] },
      { name: '井戸の庭', position: [24.2, 64.8, 2, EAST] },
      { name: '井戸の底', position: [28.2, 63.8, -12, WEST], flags: ['s5'] },
      { name: '貯水槽', position: [77.3, 45.5, -9, EAST] },
      { name: '水を抜いた貯水槽', position: [90.8, 37, -15, SOUTH], flags: ['drain'] },
      { name: '大階段', position: [87.5, 29, 0, SOUTH], withoutPicture: true },
      { name: '歯車の部屋', position: [65.5, 43, 6, SOUTH], flags: ['s3'] },
      { name: '鐘のある階', position: [74, 47, 12, SOUTH] },
      { name: '塔の屋上', position: [69.6, 59.4, 18, EAST], flags: ['s4'] },
      { name: '広場の下', position: [60.5, 88, -12, WEST], withoutPicture: true },
      { name: '灯籠の墓地', position: [46.8, 86, -20, NORTH] },
      { name: '祠', position: [43, 66, 2, SOUTH], flags: ['house'], withoutPicture: true },
    ];
    await game.startPlaying();
    await game.lightLantern();
    await game.evaluate(() => {
      zanto.game.god = 1;
    });
    await hideFirstTimeNotes(game);
    for (const { name, position, flags, withoutPicture } of places) {
      if (flags) await game.setFlags(flags);
      await game.place(...position);
      await game.step(45);
      await game.hold('KeyJ', 2);
      await game.step(43);
      await (withoutPicture ? screen.record(name) : screen.recordWithPicture(name));
    }
    screen.expectSameAsBaseline();
  });

  test('敵の種類ごとに、画面の中で戦う', async ({ openGame }) => {
    const game = await openGame();
    const screen = new ScreenRecorder(game, '敵');
    const plaza: Vec3 = [70, 75, 0];
    /** foes は、敵の種類と、主人公からのずれ */
    const encounters: { name: string; position: Vec3; foes: [FoeType, number, number][]; withoutPicture?: true }[] = [
      {
        name: '兵士',
        position: plaza,
        foes: [
          ['soldier', 5, -1],
          ['soldier', 5.5, 1.5],
        ],
      },
      { name: '盾', position: plaza, foes: [['shield', 4, 0]] },
      { name: '弓', position: plaza, foes: [['archer', 8, 0]] },
      // 弓と投げ物は、画面に入っている時だけ攻撃する
      { name: '弓 画面の外', position: [74, 70, 0], foes: [['archer', 1, 10.6]], withoutPicture: true },
      { name: '投げ手', position: plaza, foes: [['thrower', 6, -1]] },
      {
        name: '提灯持ちと蛾',
        position: plaza,
        foes: [
          ['angler', 5, 0],
          ['moth', 4, 2],
        ],
      },
      { name: '見張り', position: plaza, foes: [['watch', 5, 0]] },
    ];
    await game.startPlaying();
    await game.lightLantern();
    await hideFirstTimeNotes(game);
    for (const { name, position, foes, withoutPicture } of encounters) {
      await game.place(...position, EAST);
      await game.step(5);
      await game.evaluate((list) => {
        const state = zanto.game;
        const { player } = state;
        player.health = player.maxHealth;
        state.foes = list.map(([type, offsetX, offsetY]) => {
          const foe = zanto.makeFoe({ type, x: player.x + offsetX, y: player.y + offsetY, z: 0, dir: Math.PI });
          foe.alert = 1;
          foe.lit = 1;
          foe.state = foe.fly ? 'idle' : 'chase';
          return foe;
        });
      }, foes);
      await game.step(60);
      for (let i = 0; i < 4; i++) {
        await game.tap('KeyJ', 25);
        await game.hold('KeyD', 8);
        await game.tap('Space', 20);
      }
      await (withoutPicture ? screen.record(name) : screen.recordWithPicture(name));
      await game.step(60);
    }
    await game.place(68.6, 66.5, -12, EAST);
    await game.evaluate(() => {
      const state = zanto.game;
      state.player.health = 100;
      const golem = zanto.makeFoe(state.level.enemies.find((foe) => foe.type === 'golem')!);
      state.foes = [golem];
      golem.wakeGolem();
    });
    await game.step(200);
    await screen.recordWithPicture('石の体の敵');
    screen.expectSameAsBaseline();
  });

  test('倒れて、灯籠へ戻る', async ({ openGame }) => {
    const game = await openGame();
    const screen = new ScreenRecorder(game, '倒れる');
    await game.startPlaying();
    await game.lightLantern();
    await game.place(41, 67.3, 2, WEST);
    await game.evaluate(() => {
      zanto.game.player.sparks = 340;
      zanto.game.player.health = 25;
    });
    await game.step(30);
    await screen.recordWithPicture('残りわずか');
    await game.evaluate(() => zanto.game.player.hurt(9999, 0, { pierce: 1 }));
    await game.step(130);
    await screen.recordWithPicture('倒れた');
    await game.step(200);
    await screen.recordWithPicture('灯籠へ戻った');
    await game.hold('KeyA', 90);
    await screen.record('落とした火の粉の方向');
    screen.expectSameAsBaseline();
  });

  test('ボスと戦って倒す', async ({ openGame }) => {
    const game = await openGame();
    const screen = new ScreenRecorder(game, 'ボス');
    const fight = async (rounds: number) => {
      for (let round = 0; round < rounds; round++) {
        await game.hold(['KeyW', 'KeyA', 'KeyW', 'KeyD'][round % 4], 20);
        await game.tap('KeyJ', 20);
        await game.tap('Space', 25);
        await game.evaluate(() => {
          zanto.game.player.health = Math.max(60, zanto.game.player.health);
        });
      }
    };
    await game.startPlaying();
    await game.lightLantern();
    await game.setFlags(['s1', 's2', 's3', 's4', 's5', 'drain', 'plank', 'court']);
    await game.place(74.5, 58.6, 18, NORTH);
    await game.step(30);
    await game.tap('KeyE', 200);
    await screen.recordWithPicture('霧を抜ける');
    await fight(8);
    await screen.recordWithPicture('ボスと戦う');
    await game.evaluate(() => {
      zanto.game.boss!.health = zanto.game.boss!.maxHealth * 0.45;
    });
    await fight(10);
    await screen.recordWithPicture('ボスの後半');
    await game.evaluate(() => zanto.game.boss!.hurt(9999, 0, {}));
    await game.step(240);
    await screen.recordWithPicture('ボスを倒した');
    screen.expectSameAsBaseline();
  });

  test('結末', async ({ openGame }) => {
    const game = await openGame();
    const screen = new ScreenRecorder(game, '結末');
    /** 最後の絵に描かれる、歩いた道 */
    const corners: Vec3[] = [
      [21, 74, 0],
      [60, 74, 0],
      [74, 68, 0],
      [28, 67, 2],
      [17, 42, 7],
      [57, 58, 5],
      [100, 77, 8],
      [113, 87, -4],
      [60, 88, -12],
      [46, 76, -20],
      [82, 66, -12],
      [95, 45, -9],
      [102, 28, -7],
      [74, 64, 0],
      [83, 55, 6],
      [74, 48, 12],
      [84, 63, 18],
      [74, 49, 18],
    ];
    await game.startPlaying();
    await game.lightLantern();
    await game.setFlags(['s1', 's2', 's3', 's4', 's5', 'court', 'drain', 'plank', 'bossDead']);
    await game.evaluate((points) => {
      const state = zanto.game;
      state.stats.time = 2712;
      state.stats.deaths = 14;
      const between = (from: number, to: number, step: number) => from + ((to - from) * step) / 12;
      state.path = points.slice(1).flatMap(([toX, toY, toZ], index) => {
        const [fromX, fromY, fromZ] = points[index];
        return Array.from({ length: 12 }, (_, step): [number, number, number] => [
          between(fromX, toX, step),
          between(fromY, toY, step),
          between(fromZ, toZ, step),
        ]);
      });
      state.deaths = [
        [40, 67, 2],
        [72, 77, 8],
        [90, 46, -9],
      ];
    }, corners);
    await game.place(74.5, 48.6, 18, NORTH);
    await game.step(30);
    await game.evaluate(() => zanto.startEnding());
    await game.step(180);
    await screen.recordWithPicture('明かりが戻る');
    for (let i = 0; i < 40 && !(await game.evaluate(() => !!zanto.game.ending?.pictureDone)); i++) await game.step(20);
    await game.step(300);
    await screen.recordWithPicture('全体の絵');
    await game.step(600);
    await screen.recordWithPicture('歩いた道と結果');
    screen.expectSameAsBaseline();
  });
});
