import { describe, expect, test } from 'vitest';
import { G, makeLevel } from '..';
import {
  EAST,
  itemsOf,
  NORTH,
  placeChasingFoe,
  play,
  playWhile,
  saveAndLoad,
  SOUTH,
  startGame,
  tick,
  WEST,
} from '../testing';
import type { Ladder, Post } from '../../stage/types';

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

describe('道の灯籠', () => {
  const posts = () => G.objs.filter((object): object is Post => object.t === 'post');
  const roadPosts = () => posts().filter((post) => post.flag);

  test('どの灯籠も、調べると火が灯り、体力が戻り、もう調べられなくなる', () => {
    const player = startGame();
    for (const post of roadPosts()) {
      player.place(post.x, post.y + 0.9, post.z, NORTH);
      // 手前に床がない灯籠は、横から調べる
      if (Math.abs(G.groundAt(player.x, player.y, player.z + 0.3, 0.3) - post.z) > 0.3)
        player.place(post.x + 0.9, post.y, post.z, WEST);
      play(3);
      player.hp = 20;
      G.foes = [];
      expect(G.prompt?.o, `${post.id} を調べられる`).toBe(post);
      tick({ use: 1 });
      play(70);
      expect(post.on, `${post.id} が灯る`).toBeTruthy();
      expect(player.hp).toBe(player.hpMax);
      expect(player.act).toBe('idle');
      play(4);
      expect(G.prompt?.o).not.toBe(post);
    }
    expect(roadPosts()).toHaveLength(G.L.nPost);

    saveAndLoad();
    expect(
      roadPosts().every((post) => post.on),
      '読み込み直しても灯っている',
    ).toBe(true);
    expect(
      posts().some((post) => post.auto && post.on),
      '近道の灯籠は消えている',
    ).toBe(false);
  });

  test('広場の灯籠は、開いた近道の分だけ灯る', () => {
    startGame({ flags: ['s1', 's5'] });
    expect(['a_s1', 'a_s2', 'a_s5'].map((id) => !!G.ob[id].on)).toEqual([true, false, true]);
    expect(G.flags.s5open).toBeTruthy();
  });

  test('敵に追われている間は、火を灯せない', () => {
    startGame({ at: [44.3, 74.3, 0], facing: WEST });
    placeChasingFoe({ type: 'soldier', x: 46.6, y: 74.4, z: 0 });
    tick();
    G.player.x = 43.9;
    tick({ use: 1 });
    expect(G.ob.t1.on).toBeFalsy();
  });

  test('火打ち石の炎は、離れた灯籠を灯す', () => {
    const player = startGame({ at: [31.4, 65.3, 2], items: { flint: 1 } });
    player.hp = 40;
    play(140, (count) => ({ atk: count === 0, atkHeld: count < 62, aim: 0 }));
    expect(G.ob.t2.on).toBe(1);
  });
});

describe('枯れたつた', () => {
  test.each([
    { name: '火打ち石の炎で燃えて、奥に隠れていた敵が出てくる', items: { flint: 1 }, burnt: true },
    { name: '火打ち石がなければ、溜め攻撃でも燃えない', items: {}, burnt: false },
  ])('$name', ({ items, burnt }) => {
    startGame({ at: [41, 49.6, 2], items });
    play(200, (count) => ({ atk: count === 0, atkHeld: count < 62, aim: NORTH }));
    const vine = G.ob.v_yard;
    expect('sp' in vine && !!vine.sp.ghost).toBe(burnt);
    expect(G.foes.some((foe) => foe.d.after === 'v_yard')).toBe(burnt);
  });
});

describe('井戸', () => {
  const well = () => G.ob.well;
  /** 乗った台が止まるまで進める */
  const ride = () => {
    tick({ use: 1 });
    playWhile(() => !!well().mov);
  };
  const standOnLift = () => {
    const player = startGame({ at: [82.5, 66.5, 0], flags: ['s1', 's2', 's2lid'] });
    play(5);
    return player;
  };

  test('降りて、また昇れる。止まると、地面の断面は元に戻る', () => {
    const player = standOnLift();
    ride();
    expect(G.slice).toBeFalsy();
    play(20);
    expect(player.z).toBeCloseTo(-12, 1);
    ride();
    expect(player.z).toBeCloseTo(0, 1);
    play(240);
    expect(G.slice).toBeFalsy();
  });

  test('途中の窓から降りると、滝の裏の洞窟に入る', () => {
    const player = standOnLift();
    tick({ use: 1 });
    for (let ticks = 0; ticks < 900 && G.region?.name !== 'fallcave'; ticks++)
      tick(player.z < -2 ? { mag: 1, ang: EAST } : {});
    play(20, { mag: 1, ang: EAST });
    expect(G.region?.name).toBe('fallcave');
    expect(G.slice).toBeFalsy();
  });
});

test('広場に初めて入ると、カメラがしばらく広場全体を写す', () => {
  startGame({ at: [57, 67.5, 1.1] });
  G.lampLit = 0;
  G.hubShot = 0;
  play(45, { mag: 1, ang: EAST });
  const seconds = playWhile(() => !!G.camTo);
  expect(seconds).toBeGreaterThan(1.6);
  expect(seconds).toBeLessThan(5);
});

describe('帰りの火種', () => {
  const start = () => {
    const player = startGame({ at: [46.5, 98, -12], items: { ember: 1 } });
    player.sparks = 777;
    player.hp = 33;
    return player;
  };
  const isHome = () => Math.hypot(G.player.x - G.L.lamp.x, G.player.y - G.L.lamp.y) < 2;

  test('灯籠へ帰る。火の粉と体力は変わらず、残りの回数が 1 減る', () => {
    const player = start();
    G.goHome();
    play(40);
    expect(player.act).toBe('home');
    play(90);
    expect(isHome()).toBe(true);
    expect(player.sparks).toBe(777);
    expect(player.hp).toBe(33);
    expect(G.ember).toBe(2);
  });

  test('途中で攻撃を受けると、帰れない。残りの回数は減らない', () => {
    const player = start();
    G.goHome();
    play(20);
    player.inv = 0;
    player.hurt(10, 0, {});
    play(120);
    expect(isHome()).toBe(false);
    expect(G.ember).toBe(3);
  });

  test('残りがなければ、帰れない', () => {
    start();
    G.ember = 0;
    expect(G.canHome()).toBeTruthy();
    G.goHome();
    play(120);
    expect(isHome()).toBe(false);
  });

  test('残りの回数は記録に残り、次の周では 3 回に戻る', () => {
    start();
    G.ember = 2;
    const save = saveAndLoad();
    expect(G.ember).toBe(2);
    G.init(makeLevel(), G.nextLoop(save));
    expect(G.ember).toBe(3);
  });
});

describe('町の記憶', () => {
  test('14 個すべてに歩いて近づけて、集めたことが記録に残る', () => {
    const player = startGame({ flags: ['dead_watch1', 'dead_golem', 'dead_watch2', 'drain'] });
    const memories = itemsOf('mem');
    expect(memories).toHaveLength(14);
    for (const memory of memories) {
      G.foes = [];
      player.set('idle');
      player.air = 0;
      player.hp = 100;
      for (const [dx, dy] of [
        [0, 0],
        [0, 1],
        [1, 0],
        [-1, 0],
        [0, -1],
      ]) {
        const x = memory.x + dx;
        const y = memory.y + dy;
        const ground = G.groundAt(x, y, memory.z, 0.5);
        if (Math.abs(ground - memory.z) > 0.5 || G.geo.solid3(x, y, memory.z + 0.4, memory.z + 1.2)) continue;
        player.place(x, y, ground, 0);
        play(3);
        if (memory.got) break;
      }
      expect(memory.got, memory.id).toBeTruthy();
      play(420);
    }

    // 11 番目の記憶を見ると、敵の灯籠がその場に残る
    expect(G.flags.rem_m11).toBeTruthy();
    player.place(96, 69.8, 4, 0);
    play(5);
    expect(player.has.mask).toBeTruthy();

    saveAndLoad();
    expect(G.memN()[0]).toBe(14);
    expect(G.player.has.mask).toBeTruthy();
  });
});
