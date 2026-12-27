// 画面のテストの筋書き。shot(名前) を呼ぶたびに、その前の shot からの全コマの記録と、その時の画像を基準と比べる。
const E = 0;
const S = Math.PI / 2;
const W = Math.PI;
const N = -Math.PI / 2;

const flags = (g, list) =>
  g.eval((l) => {
    for (const k of l) Z.G.flags[k] = 1;
    Z.G.applyFlags();
  }, list);
const lamp = (g) =>
  g.eval(() => {
    const G = Z.G;
    G.lampLit = 1;
    G.panTower = 0;
    G.lock = 0;
    G.camTo = null;
  });
const start = async (g) => {
  await g.step(200);
  await g.tap('KeyJ', 70);
};

// ステージの主な場所。[名前, x, y, z, 向き, 事前に立てる進行の印, 絵を残すか]
const PLACES = [
  ['開始地点', 21.5, 74.5, 0, E, [], 1],
  ['町の屋根', 30, 67.4, 2, N, [], 1],
  ['町の奥', 16.5, 41.5, 7, E, [], 0],
  ['門番小屋の屋根', 57, 57.5, 5, E, [], 0],
  ['水道橋', 86, 77.5, 8, E, [], 1],
  ['水車小屋', 112.5, 82, 8, W, [], 1],
  ['谷の足場', 98.5, 88.4, -4, W, [], 0],
  ['谷底', 98.5, 91.2, -12, N, [], 1],
  ['洞窟の入口', 46.5, 71.5, -12, W, [], 1],
  ['洞窟の部屋', 70, 63.5, -12, E, [], 1],
  ['噴水の庭', 27.5, 58.6, 2, S, ['s5'], 1],
  ['貯水槽', 77.3, 45.5, -9, E, [], 1],
  ['水を抜いた貯水槽', 90.8, 37, -15, S, ['drain'], 1],
  ['大階段', 87.5, 29, 0, S, ['drain'], 0],
  ['歯車の部屋', 65.5, 43, 6, S, ['s3'], 1],
  ['鐘のある階', 74, 47, 12, S, ['s3'], 1],
  ['塔の屋上', 69.6, 59.4, 18, E, ['s3', 's4'], 1],
  ['広場の下', 60.5, 88, -12, W, [], 0],
  ['灯籠の墓地', 46.8, 86, -20, N, [], 1],
  ['祠', 43, 66, 2, S, ['house'], 0],
];

const scenes = {
  // コードで作る地形の形と、ドット絵の部品。描いた結果の全部を値にして比べる
  async 地形と絵の部品(g, shot, check) {
    await check('地形', () => {
      const m = Z.V.g.mesh;
      return [m.verts, m.idx, m.shadow].map(hashOf).join(' ');
    });
    await check('絵の部品', () => {
      const a = new Z.Atlas(2048, 2048);
      Z.buildMaterials(a);
      Z.buildProps(a);
      return hashOf(a.pix.d);
    });
  },

  // キーボードとマウスで、最初の画面から遊び始める
  async キーボード(g, shot) {
    await g.step(240);
    await shot('題名の画面');
    await g.tap('ArrowDown');
    await g.tap('Enter', 20);
    await shot('題名からの設定', { picture: 0 });
    await g.tap('Escape', 20);
    await g.eval(() => {
      Z.UI.sel = 0;
    });
    await g.tap('KeyJ', 120);
    await shot('遊び始め');
    await g.hold('KeyD', 60);
    await g.hold('KeyW', 30);
    await g.tap('Space', 20);
    await g.tap('KeyJ', 8);
    await g.tap('KeyJ', 8);
    await g.tap('KeyJ', 30);
    await g.hold('KeyJ', 70);
    await g.step(40);
    await g.page.mouse.move(400, 60);
    await g.page.mouse.down();
    await g.step(2);
    await g.page.mouse.up();
    await g.step(20);
    await g.page.mouse.down({ button: 'right' });
    await g.step(2);
    await g.page.mouse.up({ button: 'right' });
    await g.step(10);
    await shot('歩く・斬る・撃つ');
    await g.place(74.5, 67.9, 0, N);
    await g.step(20);
    await shot('灯籠の前');
    await g.tap('KeyE', 90);
    await shot('火を灯す');
    await g.step(420);
    await shot('塔を見上げたあと', { picture: 0 });
  },

  // 休む・成長・一時停止・持ち物・記憶・設定・操作
  async メニュー(g, shot) {
    await start(g);
    await lamp(g);
    await g.place(74.5, 67.9, 0, N);
    await g.eval(() => {
      const G = Z.G;
      G.player.sparks = 900;
      for (const i of G.items)
        if (['ember', 'mask', 'drop', 'handle'].includes(i.kind) || /^m[125]$/.test(i.id)) i.got = 1;
      G.own();
    });
    await g.step(20);
    await g.tap('KeyE', 60);
    await shot('休む');
    await g.tap('ArrowUp');
    await g.tap('Enter');
    await g.tap('ArrowUp');
    await g.tap('Enter');
    await shot('成長させる', { picture: 0 });
    await g.tap('Escape', 40);
    await g.tap('Escape', 20);
    await shot('一時停止');
    await g.tap('ArrowDown');
    await g.tap('Enter', 20);
    await shot('持ち物');
    await g.tap('ArrowRight', 20);
    await shot('持ち物の2つ目', { picture: 0 });
    await g.eval(() => Z.UI.go('mem', 1));
    await g.step(90);
    await shot('町の記憶');
    await g.tap('ArrowRight', 90);
    await g.eval(() => Z.UI.go('controls'));
    await g.step(10);
    await shot('操作の説明');
    await g.eval(() => Z.UI.go('pause', 3));
    await g.step(5);
    await g.tap('Enter', 10);
    for (let i = 0; i < 6; i++) {
      await g.tap('ArrowRight', 5);
      await g.tap('ArrowDown', 5);
    }
    await shot('設定');
    await g.tap('Escape', 10);
    await g.tap('Escape', 10);
    await shot('遊びに戻る', { picture: 0 });
    await g.eval(() => Z.G.found('mirror'));
    await g.step(100);
    await shot('見つけた物');
    await g.tap('KeyE', 30);
    await g.eval(() => {
      Z.G.say('ためしの せりふ\n二行目');
      Z.G.pop('身代わり人形', '身代わりになった', 'drop');
    });
    await g.step(40);
    await shot('せりふと知らせ', { picture: 0 });
  },

  // 主な場所を回る。敵もいる
  async 場所(g, shot) {
    await start(g);
    await lamp(g);
    await g.eval(() => {
      Z.G.god = 1;
      Z.G.seen = new Proxy({}, { get: () => 1, set: () => true, ownKeys: () => [] });
    });
    let done = new Set();
    for (const [name, x, y, z, dir, need, picture] of PLACES) {
      const add = need.filter((k) => !done.has(k));
      if (add.length) {
        await flags(g, add);
        done = new Set([...done, ...add]);
      }
      await g.place(x, y, z, dir);
      await g.step(45);
      await g.hold('KeyJ', 2);
      await g.step(43);
      await shot(name, { picture });
    }
  },

  // 敵の種類ごとに、画面の中で戦う（弓と投げ物は、画面に入っている時だけ攻撃する）
  async 敵(g, shot) {
    await start(g);
    await lamp(g);
    await g.eval(() => {
      Z.G.seen = new Proxy({}, { get: () => 1, set: () => true, ownKeys: () => [] });
    });
    const put = (list) =>
      g.eval((l) => {
        const G = Z.G;
        G.foes = [];
        G.player.hp = G.player.hpMax;
        for (const [type, dx, dy] of l) {
          const f = Z.makeFoe({ type, x: G.player.x + dx, y: G.player.y + dy, z: 0, dir: Math.PI });
          f.alert = 1;
          f.lit = 1;
          f.st = f.fly ? 'idle' : 'chase';
          G.foes.push(f);
        }
      }, list);
    for (const [name, list, picture, at = [70, 75, 0]] of [
      [
        '兵士',
        [
          ['soldier', 5, -1],
          ['soldier', 5.5, 1.5],
        ],
        1,
      ],
      ['盾', [['shield', 4, 0]], 1],
      ['弓', [['archer', 8, 0]], 1],
      ['弓 画面の外', [['archer', 1, 10.6]], 0, [74, 70, 0]],
      ['投げ手', [['thrower', 6, -1]], 1],
      [
        '提灯持ちと蛾',
        [
          ['angler', 5, 0],
          ['moth', 4, 2],
        ],
        1,
      ],
      ['見張り', [['watch', 5, 0]], 1],
    ]) {
      await g.place(...at, E);
      await g.step(5);
      await put(list);
      await g.step(60);
      for (let i = 0; i < 4; i++) {
        await g.tap('KeyJ', 25);
        await g.hold('KeyD', 8);
        await g.tap('Space', 20);
      }
      await shot(name, { picture });
      await g.step(60);
    }
    await g.place(68.6, 66.5, -12, E);
    await g.eval(() => {
      const G = Z.G;
      G.player.hp = 100;
      const f = Z.makeFoe(G.L.enemies.find((e) => e.type === 'golem'));
      G.foes = [f];
      f.wakeGolem();
    });
    await g.step(200);
    await shot('石の体の敵');
  },

  // 倒れて、灯籠へ戻る
  async 倒れる(g, shot) {
    await start(g);
    await lamp(g);
    await g.place(41, 67.3, 2, W);
    await g.eval(() => {
      Z.G.player.sparks = 340;
      Z.G.player.hp = 25;
    });
    await g.step(30);
    await shot('残りわずか');
    await g.eval(() => Z.G.player.hurt(9999, 0, { pierce: 1 }));
    await g.step(130);
    await shot('倒れた');
    await g.step(200);
    await shot('灯籠へ戻った');
    await g.hold('KeyA', 90);
    await shot('落とした火の粉の方向', { picture: 0 });
  },

  // 最後の敵
  async ボス(g, shot) {
    await start(g);
    await lamp(g);
    await flags(g, ['s1', 's2', 's3', 's4', 's5', 'drain', 'plank', 'court']);
    await g.place(74.5, 58.6, 18, N);
    await g.step(30);
    await g.tap('KeyE', 200);
    await shot('霧を抜ける');
    const fight = async (n) => {
      for (let i = 0; i < n; i++) {
        await g.hold(['KeyW', 'KeyA', 'KeyW', 'KeyD'][i % 4], 20);
        await g.tap('KeyJ', 20);
        await g.tap('Space', 25);
        await g.eval(() => {
          Z.G.player.hp = Math.max(60, Z.G.player.hp);
        });
      }
    };
    await fight(8);
    await shot('ボスと戦う');
    await g.eval(() => {
      Z.G.boss.hp = Z.G.boss.hpMax * 0.45;
    });
    await fight(10);
    await shot('ボスの後半');
    await g.eval(() => Z.G.boss.hurt(9999, 0, {}));
    await g.step(240);
    await shot('ボスを倒した');
  },

  // 結末
  async 結末(g, shot) {
    await start(g);
    await lamp(g);
    await flags(g, ['s1', 's2', 's3', 's4', 's5', 'court', 'drain', 'plank', 'bossDead']);
    await g.eval(() => {
      const G = Z.G;
      G.stats.time = 2712;
      G.stats.deaths = 14;
      const P = [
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
      G.path = P.flatMap((a, i) =>
        P[i + 1] ? Array.from({ length: 12 }, (_, k) => a.map((v, j) => v + ((P[i + 1][j] - v) * k) / 12)) : [],
      );
      G.deaths = [
        [40, 67, 2],
        [72, 77, 8],
        [90, 46, -9],
      ];
    });
    await g.place(74.5, 48.6, 18, N);
    await g.step(30);
    await g.eval(() => Z.G.ending());
    await g.step(180);
    await shot('明かりが戻る');
    for (let i = 0; i < 40 && !(await g.eval(() => Z.G.endS.pic)); i++) await g.step(20);
    await g.step(300);
    await shot('全体の絵');
    await g.step(600);
    await shot('歩いた道と結果');
  },

  // ゲームパッド
  async ゲームパッド(g, shot) {
    await g.step(240);
    await g.button(0, 80);
    await g.eval(() => {
      pad.axes = [1, 0, 0, 0];
    });
    await g.step(60);
    await g.button(2, 20);
    await g.button(0, 20);
    await g.button(4, 20);
    await g.eval(() => {
      pad.axes = [0, 0.5, 0, 0];
    });
    await g.step(30);
    await g.eval(() => {
      pad.axes = [0, 0, 0, 0];
    });
    await shot('スティックで歩く', { picture: 0 });
    await g.button(9, 20);
    await g.button(13);
    await g.button(13);
    await g.button(0, 20);
    await shot('パッドの操作の説明');
    await g.button(1, 20);
    await g.button(1, 20);
    await shot('パッドで戻る', { picture: 0 });
  },
};

// タッチの画面（縦と横）
const touch = async (g, shot) => {
  const cdp = await g.ctx.newCDPSession(g.page);
  await g.eval(() => {
    window.touched = 0;
    for (const t of ['pointerdown', 'pointermove', 'pointerup'])
      addEventListener(
        t,
        () => {
          window.touched++;
        },
        true,
      );
  });
  // 指の動きは遅れてページに届くことがあるので、届いたのを確かめてから次へ進む
  const send = async (type, pts) => {
    const n = await g.eval(() => window.touched);
    await cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: pts.map(([x, y, id = 1]) => ({ x: Math.round(x), y: Math.round(y), id })),
    });
    await g.page.waitForFunction((k) => window.touched > k, n, { polling: 5, timeout: 5000 });
  };
  const mid = (sel) =>
    g.eval((s) => {
      const r = document.querySelector(s).getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, sel);
  const press = async (sel, n = 12, id = 5) => {
    const [x, y] = await mid(sel);
    await send('touchStart', [[x, y, id]]);
    await g.step(3);
    await send('touchEnd', []);
    await g.step(n);
  };
  const item = async (i) => {
    const p = await g.eval((k) => {
      const h = Z.UI.hits[k];
      const r = document.getElementById('u').getBoundingClientRect();
      return [r.left + (h.x + h.w / 2) * Z.UI.k, r.top + (h.y + h.h / 2) * Z.UI.k];
    }, i);
    await send('touchStart', [[...p, 9]]);
    await g.step(2);
    await send('touchEnd', []);
    await g.step(12);
  };
  // 横に持っている時だけ、触れると全画面になる。切り替わりは遅れて届くので待つ
  const wide = await g.eval(() => innerWidth > innerHeight);
  const full = (on) =>
    g.page.waitForFunction((k) => !!document.fullscreenElement === k, on, { polling: 20, timeout: 10000 });
  await g.step(240);
  await shot('題名の画面');
  await item(0);
  await full(wide);
  await g.step(90);
  await shot('遊び始め');
  const [x, y] = await mid('#pad');
  await send('touchStart', [[x, y]]);
  for (let i = 1; i <= 6; i++) {
    await send('touchMove', [[x + i * 9, y - i * 2]]);
    await g.step(8);
  }
  await send('touchEnd', []);
  await g.step(5);
  await press('.atk');
  await press('.dash', 25);
  await press('.shoot', 20);
  await press('.heal', 60);
  await shot('指で動かす');
  await lamp(g);
  await g.place(74.5, 67.9, 0, N);
  await g.eval(() => {
    Z.G.player.sparks = 900;
  });
  await g.step(30);
  await press('#use', 60);
  await shot('休む');
  await g.eval(() => Z.UI.leaveRest());
  await g.step(10);
  await press('#pause', 20);
  await shot('一時停止');
  await item(1);
  await shot('持ち物');
  await g.eval(() => Z.UI.back());
  await g.step(5);
  await item(2);
  await shot('操作の説明', { picture: 0 });
  await g.eval(() => Z.UI.back());
  await g.step(5);
  await item(3);
  await shot('設定');
  await item(16); // 横持ちで全画面: なし
  await full(false);
  await item(16); // 横持ちで全画面: あり
  await full(wide);
};
scenes['タッチ 縦'] = touch;
scenes['タッチ 横'] = touch;

const SETUP = {
  ゲームパッド: { pad: true },
  'タッチ 縦': { w: 390, h: 700, touch: true },
  'タッチ 横': { w: 640, h: 320, touch: true },
};

module.exports = { scenes, SETUP };
