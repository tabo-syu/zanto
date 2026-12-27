// 保存のテスト。実際のページで遊び、読み込み直して、続きが同じになるかを確かめる。
// node test/save.js
const assert = require('assert/strict');
const { serve, launch, Game } = require('./browser');

const KEY = 'zanto.save.v1';
const near = (a, b, d, what) =>
  assert.ok(
    a.every((v, i) => Math.abs(v - b[i]) <= d),
    `${what}: ${JSON.stringify(b)} のはずが ${JSON.stringify(a)}`,
  );

// 続きに引き継がれるべき値
const kept = (g) =>
  g.eval(() => {
    const G = Z.G;
    const P = G.player;
    const on = (o) =>
      Object.keys(o)
        .filter((k) => o[k])
        .sort();
    return {
      flags: on(G.flags),
      got: G.items.filter((i) => i.got).map((i) => i.id),
      has: on(P.has),
      lv: { ...P.lv },
      sparks: P.sparks,
      lit: G.lampLit,
      loop: G.loop,
      ember: G.ember,
      deaths: G.stats.deaths,
      kills: G.stats.kills,
      dropMax: P.dropMax,
      lost: G.lost && { x: G.lost.x, y: G.lost.y, z: G.lost.z, n: G.lost.n },
      seen: on(G.seen),
      path: G.path.length,
    };
  });
const pos = (g) => g.eval(() => [Z.G.player.x, Z.G.player.y, Z.G.player.z]);
const begin = async (g) => {
  await g.step(200);
  await g.tap('KeyJ', 70);
  assert.equal(await g.mode(), 'play', '遊びが始まる');
};
const lightLamp = (g) =>
  g.eval(() => {
    const G = Z.G;
    G.lampLit = 1;
    G.flags.s1 = 1;
    G.flags.court = 1;
    G.applyFlags();
  });
// 保存 → ページを開き直す → 「つづきから」
const again = async (g, save = true) => {
  if (save)
    await g.eval(() => {
      Z.G.save();
    });
  await g.boot();
  await g.step(200);
  assert.equal(await g.eval(() => Z.UI.hasSave), true, '記録がある');
  await g.tap('Enter', 10);
  assert.equal(await g.mode(), 'play', '「つづきから」で遊びに戻る');
};
const stored = (g) => g.eval((k) => JSON.parse(localStorage.getItem(k)), KEY);

// G の中身をすべて書き出す。遊びをまたいで進み続ける乱数・コマ数・敵の通し番号だけは除く
const everything = (g) =>
  g.eval(() => {
    const seen = new Map();
    const lines = [];
    const walk = (v, name) => {
      if (typeof v === 'function') return;
      if (typeof v !== 'object' || v === null) {
        lines.push(`${name} = ${typeof v === 'number' ? Math.round(v * 1e6) / 1e6 || 0 : v}`);
        return;
      }
      if (seen.has(v)) return;
      seen.set(v, name);
      if (ArrayBuffer.isView(v)) lines.push(`${name} = ${[...v]}`);
      else for (const k of Object.keys(v).sort()) if (k !== 'uid' && !/^e\d+$/.test(v[k])) walk(v[k], `${name}.${k}`);
    };
    const skip = ['L', 'geo', 'rng', 'frame', 'flow'];
    const rest = Object.fromEntries(Object.entries(Z.G).filter(([k]) => !skip.includes(k)));
    walk(rest, 'G');
    return lines;
  });
const same = (a, b, what) => {
  const A = new Set(a);
  const B = new Set(b);
  const diff = [
    ...b.filter((l) => !A.has(l)).map((l) => '最初: ' + l),
    ...a.filter((l) => !B.has(l)).map((l) => '今回: ' + l),
  ];
  assert.equal(diff.length, 0, `${what}\n${diff.slice(0, 12).join('\n')}`);
};
const seed = (g) =>
  g.eval(() => {
    Z.G.rng.s = 12345;
    Z.G.frame = 1000;
  });
// できるだけ多くの値が変わるように遊ぶ
const mess = async (g) => {
  await lightLamp(g);
  await g.place(84.5, 77.5, 8, 0); // 跳ね橋の端
  await g.step(30);
  await g.place(70, 75, 0, 0);
  await g.tap('KeyJ', 10);
  await g.eval(() => {
    const G = Z.G;
    G.player.sparks = 90;
    G.stop = 0.1;
    G.slow = 5;
    G.quake(4, 3);
    G.sliceUp = 1;
    G.gush = 0.5;
    G.after(0.5, () => {
      G.late = 1;
      G.player.sparks += 999;
    });
    G.after(9, () => {
      G.player.sparks += 999;
    });
    G.lipT = 500;
    G.explode(72, 75, 0, 2, 5, { fire: 2 });
  });
  await g.step(8);
};

const tests = {
  async '遊んだあとに始め直した状態が、最初に始めた状態と同じ'(open) {
    const g = await open();
    await g.step(200);
    await seed(g);
    await g.eval(() => Z.UI.newGame());
    const first = await everything(g);
    await g.step(200);
    await mess(g);
    await g.eval(() => Z.UI.go('pause'));
    await g.eval(() => Z.UI.toTitle());
    await g.step(20);
    await seed(g);
    await g.eval(() => Z.UI.newGame());
    same(await everything(g), first, '始め直した状態');
    await g.step(120);
    assert.equal(await g.eval(() => Z.G.player.sparks), 0, '前の遊びの予約が動かない');
    await g.close();
  },

  async '続きと二周目も、前の遊びの値が混ざらない'(open) {
    const g = await open();
    await begin(g);
    await mess(g);
    const save = await g.eval(() => JSON.stringify({ ...Z.G.save(), flags: { won: 1, s1: 1 } }));
    const load = (loop) =>
      g.eval(
        ([k, s, l]) => {
          localStorage.setItem(k, s);
          Z.UI.toTitle();
          Z.dbg.store.set(k, JSON.parse(s));
          Z.G.rng.s = 12345;
          Z.G.frame = 1000;
          if (l) Z.UI.loop();
          else {
            Z.UI.mode = 'title';
            Z.dbg.world(JSON.parse(s));
            Z.dbg.start();
          }
        },
        [KEY, save, loop],
      );
    for (const loop of [0, 1]) {
      await g.boot();
      await load(loop);
      const first = await everything(g);
      await g.step(60);
      await mess(g);
      await load(loop);
      same(await everything(g), first, loop ? '二周目の状態' : '続きの状態');
    }
    await g.close();
  },

  async '続きから始めると、進み具合が同じ'(open) {
    const g = await open();
    await begin(g);
    await lightLamp(g);
    await g.eval(() => {
      const G = Z.G;
      const P = G.player;
      P.sparks = 777;
      P.lv.hp = 2;
      P.lv.at = 1;
      G.ember = 1;
      G.stats.deaths = 3;
      G.stats.kills = 9;
      G.lost = { x: 40, y: 67, z: 2, n: 55 };
      for (const k of ['ember', 'mirror', 'drop', 'handle']) G.items.find((i) => i.kind === k).got = 1;
      G.own();
    });
    const before = await kept(g);
    await again(g);
    assert.deepEqual(await kept(g), before);
    await g.close();
  },

  async '続きは、最後に立っていた場所から始まる'(open) {
    const g = await open();
    await begin(g);
    await lightLamp(g);
    await g.place(28, 67.4, 2, 0);
    await g.eval(() => {
      const P = Z.G.player;
      Z.G.foes = [];
      P.hp = 41;
      P.drops = 1;
      P.ammo = 2;
    });
    await g.hold('KeyD', 40);
    await g.step(30);
    const [x, y, z] = await pos(g);
    assert.ok(x > 29, '歩いた');
    await again(g);
    near(await pos(g), [x, y, z], 0.6, '続きの場所');
    const p = await g.eval(() => ({ hp: Math.round(Z.G.player.hp), drops: Z.G.player.drops }));
    assert.deepEqual(p, { hp: 41, drops: 1 });
    await g.close();
  },

  async '倒した敵は、続きから始めても倒れたまま'(open) {
    const g = await open();
    await begin(g);
    await lightLamp(g);
    await g.place(28, 67.4, 2, 0);
    await g.step(30);
    const n = await g.eval(() => {
      const G = Z.G;
      for (const f of G.foes.filter((f) => !f.d.once && f.type === 'soldier').slice(0, 3)) f.kill(0, {});
      return G.foes.filter((f) => !f.dead).length;
    });
    await g.step(5);
    await again(g);
    assert.equal(await g.eval(() => Z.G.foes.filter((f) => !f.dead).length), n);
    await g.close();
  },

  async '倒れると火の粉がその場に残り、開き直しても残っている'(open) {
    const g = await open();
    await begin(g);
    await lightLamp(g);
    await g.place(28, 67.4, 2, 0);
    await g.eval(() => {
      Z.G.foes = [];
      Z.G.player.sparks = 300;
    });
    await g.step(40);
    await g.eval(() => Z.G.player.hurt(9999, 0, { pierce: 1 }));
    await g.step(300);
    const after = await kept(g);
    assert.equal(after.deaths, 1);
    assert.equal(after.sparks, 0);
    assert.equal(after.lost.n, 300);
    near([after.lost.x, after.lost.y, after.lost.z], [28, 67.4, 2], 1, '火の粉の場所');
    near(await pos(g), [74.5, 68, 0], 3, '灯籠へ戻る');
    await again(g, false);
    assert.deepEqual((await kept(g)).lost, after.lost);
    await g.close();
  },

  async 'はじめからやり直すと、前の進み具合は残らない'(open) {
    const g = await open();
    await begin(g);
    const first = await kept(g);
    await lightLamp(g);
    await g.eval(() => {
      Z.G.player.sparks = 500;
      Z.G.save();
    });
    await g.boot();
    await g.step(200);
    await g.tap('ArrowDown');
    await g.tap('Enter');
    await g.tap('ArrowUp');
    await g.tap('Enter', 72);
    assert.equal(await g.mode(), 'play');
    assert.deepEqual(await kept(g), first);
    await g.close();
  },

  async '二周目は、持ち物と成長だけを引き継ぐ'(open) {
    const g = await open();
    await begin(g);
    await lightLamp(g);
    await g.eval(() => {
      const G = Z.G;
      G.flags.won = 1;
      G.player.lv.at = 4;
      for (const k of ['mirror', 'handle']) G.items.find((i) => i.kind === k).got = 1;
      G.own();
      G.save();
    });
    await g.boot();
    await g.step(200);
    await g.tap('ArrowDown');
    await g.tap('Enter');
    await g.tap('Enter', 40);
    const k = await kept(g);
    assert.equal(await g.mode(), 'play');
    assert.equal(k.loop, 1);
    assert.equal(k.lv.at, 4);
    assert.deepEqual(k.has, ['mirror']);
    assert.deepEqual(k.flags, []);
    assert.equal(k.lit, 0);
    await g.close();
  },

  async 一時停止から題名へ戻ると保存される(open) {
    const g = await open();
    await begin(g);
    await lightLamp(g);
    await g.eval(() => {
      Z.G.player.sparks = 123;
    });
    await g.tap('Escape');
    await g.tap('ArrowUp');
    await g.tap('Enter', 30);
    assert.equal(await g.mode(), 'title');
    assert.equal((await stored(g)).sparks, 123);
    await g.close();
  },

  async 設定が残る(open) {
    const g = await open();
    await begin(g);
    await g.eval(() => {
      Z.UI.opt.lum = 2;
      Z.UI.opt.vol = 0.3;
      Z.UI.saveOpt();
    });
    await g.boot();
    assert.deepEqual(await g.eval(() => [Z.UI.opt.lum, Z.UI.opt.vol]), [2, 0.3]);
    await g.close();
  },

  async 壊れた記録があっても始められる(open) {
    const g = await open();
    await g.eval((k) => localStorage.setItem(k, '{"v":3,"flags":'), KEY);
    await g.boot();
    await begin(g);
    await g.close();
  },

  async 保存の仕組みが使えない設定でも遊べる(open) {
    const g = await open({
      init: () => {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new DOMException('blocked', 'SecurityError');
          },
        });
      },
    });
    await begin(g);
    await g.eval(() => {
      Z.G.save();
    });
    await g.step(30);
    assert.equal(await g.mode(), 'play');
    await g.close();
  },
};

(async () => {
  const server = await serve();
  const browser = await launch();
  let bad = 0;
  const list = Object.entries(tests);
  const worker = async () => {
    while (list.length) {
      const [name, f] = list.shift();
      const games = [];
      let why = null;
      try {
        await f(async (o) => {
          const g = await Game.open(browser, server.url, o);
          games.push(g);
          return g;
        });
      } catch (e) {
        why = String(e.message || e);
      }
      const errors = games.flatMap((g) => g.errors);
      if (errors.length) why = (why ? why + '\n' : '') + 'ページのエラー: ' + errors.join('\n');
      if (why) bad++;
      console.log(
        `${why ? 'FAIL' : 'ok  '}  保存: ${name}${why ? '\n      ' + why.slice(0, 1200).replace(/\n/g, '\n      ') : ''}`,
      );
      for (const g of games) await g.close().catch(() => {});
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
