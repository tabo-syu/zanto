import { afterEach, describe, expect, test, vi } from 'vitest';
import { game } from '..';
import { NORTH, play, playWhile, saveAndLoad, SOUTH, startGame, tick } from '../testing';
import { countMemories } from '../player/belongings';
import { isBurning } from '../objects/old_lanterns';
import { FOE_ATTACKS, FOE_STATS } from './foe_config';
import type { Vec3 } from '../../math/vector';

afterEach(() => vi.restoreAllMocks());

const [chop, sweep, , , hurl] = FOE_ATTACKS.sexton;
/** 墓守の間で、墓守と向き合う。2 回目からの戦いなので、登場の場面はない */
const meetSexton = (position: Vec3 = [75, 55, -30.5]) => {
  startGame({ keepFoes: true });
  game.seen.sexton = 1;
  game.player.place(...position, NORTH);
  game.foes = game.foes.filter((foe) => foe.type === 'sexton');
  const [sexton] = game.foes;
  play(2);
  expect(sexton.state).toBe('chase');
  return sexton;
};
const lanternAt = (x: number, y: number) => game.oldLanterns.find((lantern) => lantern.x === x && lantern.y === y)!;

test('登場の場面があるのは 1 回目の戦いだけで、2 回目からはすぐに戦う', () => {
  startGame({ keepFoes: true });
  const sexton = game.foes.find((foe) => foe.type === 'sexton')!;
  const secondsToFight = () => {
    sexton.set('idle');
    sexton.alert = 0;
    game.player.place(75, 55, -30.5, NORTH);
    play(2);
    return playWhile(() => !!game.sequence);
  };
  expect(secondsToFight()).toBeCloseTo(4.2, 1);
  expect(game.cameraTarget).toBeNull();
  expect(secondsToFight()).toBe(0);
  expect(sexton.state).toBe('chase');
});

/** 音が鳴った回数を数える */
const countSounds = (name: string) => {
  const { sfx } = game;
  let count = 0;
  game.sfx = (...sound) => {
    if (sound[0] === name) count++;
  };
  return () => {
    game.sfx = sfx;
    return count;
  };
};

test('登場の場面では、振り向くだけで、攻撃を構えない', () => {
  startGame({ position: [75, 68, -30.5], keepFoes: true });
  play(180);
  game.player.place(75, 50, -30.5, NORTH);
  const stopCounting = countSounds('ewind');
  play(2);
  playWhile(() => !!game.sequence);
  expect(stopCounting()).toBe(0);
});

test('火の残る部屋を離れると、持ち場へ帰って、主人公が戻るまで待つ', () => {
  const sexton = meetSexton();
  for (const [x, y] of [
    [69.6, 53],
    [80.4, 53],
    [69, 45.5],
  ])
    lanternAt(x, y).litAt = 0;
  game.player.place(75, 68, -30.5, SOUTH);
  const stopCounting = countSounds('sextonWake');
  play(60 * 40);
  expect(sexton.state).toBe('idle');
  expect(stopCounting()).toBe(0);
});

test('通路から撃つか、灯籠に火を入れても、先に登場の場面がある', () => {
  const lantern = [69.6, 53] as const;
  for (const isShot of [true, false]) {
    startGame({ keepFoes: true });
    const sexton = game.foes.find((foe) => foe.type === 'sexton')!;
    game.player.place(75, 59, -30.5, NORTH);
    play(60);
    expect(sexton.state).toBe('idle');
    if (isShot) sexton.hurt(20, NORTH, {});
    else lanternAt(...lantern).litAt = 0;
    play(2);
    expect(game.seen.sexton).toBeTruthy();
    expect(playWhile(() => !!game.sequence)).toBeCloseTo(4.2, 1);
    expect(sexton.alert).toBe(1);
    expect(game.shownRoom).toBeNull();
  }
});

test('墓守は部屋から出ず、灯を取り戻した後も、出口をふさがない', () => {
  const sexton = meetSexton();
  game.god = 1;
  game.player.place(75, 59.5, -30.5, NORTH);
  expect(playWhile(() => sexton.y < 55, {}, 60 * 15)).toBeLessThan(15);
  play(120);
  expect(sexton.y).toBeLessThan(56);
  sexton.health = 1;
  sexton.hurt(5, NORTH, {});
  playWhile(() => !!game.sequence, {}, 60 * 20);
  for (const x of [74.4, 75, 75.6]) {
    game.player.place(x, 59.5, -30.5, NORTH);
    playWhile(() => game.player.y > 57.6, { tilt: 1, angle: NORTH }, 60);
    play(60, { tilt: 1, angle: NORTH - 0.8 });
    expect(game.player.y).toBeLessThan(55);
  }
});

test('通路のどこに立っていても、墓守は手を止めない', () => {
  for (const [x, y] of [
    [74.3, 59.1],
    [74.3, 59.3],
    [76.6, 59.45],
  ]) {
    const sexton = meetSexton();
    game.god = 1;
    game.player.place(x, y, -30.5, NORTH);
    play(60 * 3);
    expect(playWhile(() => sexton.state !== 'wind', {}, 60 * 5)).toBeLessThan(4);
  }
});

test('墓守と戦っている間は、読み込み直した時に戻る場所を変えない', () => {
  meetSexton();
  const before = game.safe;
  game.god = 1;
  play(120);
  expect(game.safe).toBe(before);
});

test('灯籠に火がともっていても、岩の向こうの主人公には気づかない', () => {
  startGame({ keepFoes: true });
  const sexton = game.foes.find((foe) => foe.type === 'sexton')!;
  lanternAt(69.6, 53).litAt = 0;
  game.player.place(69.8, 58.3, -30.5, NORTH);
  play(120);
  expect([sexton.alert, game.seen.sexton]).toEqual([0, undefined]);
});

test('懐に入って立ち止まると、退きながらの振り下ろしが当たる', () => {
  const sexton = meetSexton([75, 48.3, -30.5]);
  const { player } = game;
  sexton.dir = SOUTH;
  sexton.begin(FOE_ATTACKS.sexton[5]);
  playWhile(() => sexton.state === 'wind');
  expect(Math.hypot(sexton.x - player.x, sexton.y - player.y)).toBeGreaterThan(2);
  play(20);
  expect(player.health).toBeLessThan(player.maxHealth);
});

test('振り下ろしの後にそばにいると、続けて土をかける。背負子を捨てると、技が長く続く', () => {
  for (const [unloaded, longest] of [
    [false, 2],
    [true, 3],
  ] as const) {
    const sexton = meetSexton([75, 49, -30.5]);
    game.god = 1;
    sexton.unloaded = unloaded;
    vi.spyOn(game.random, 'next').mockReturnValue(0);
    sexton.dir = SOUTH;
    sexton.begin(FOE_ATTACKS.sexton[0]);
    const blows = [0];
    playWhile(
      () => {
        game.player.place(75, sexton.y + 2.4, -30.5, NORTH);
        if (sexton.state === 'wind' && sexton.blow.index !== blows.at(-1)) blows.push(sexton.blow.index);
        return sexton.state !== 'chase';
      },
      {},
      60 * 12,
    );
    expect(blows).toEqual([0, 3, 0, 3].slice(0, longest + 1));
  }
});

test('雫を飲むと、離れていても、すぐに灯籠を投げる', () => {
  const sexton = meetSexton([75, 52, -30.5]);
  const { player } = game;
  player.health = 50;
  sexton.cooldown = 0;
  vi.spyOn(game.random, 'next').mockReturnValue(0.5);
  play(30);
  expect(sexton.state).toBe('chase');
  player.place(75, sexton.y + 4.8, -30.5, NORTH);
  tick({ heal: 1 });
  play(2);
  expect([sexton.state, sexton.blow.index]).toEqual(['wind', 4]);

  // 投げる灯籠がなければ、踏みこんで突く
  sexton.packed = 0;
  sexton.set('chase');
  sexton.cooldown = 0;
  play(1);
  expect([sexton.state, sexton.blow.index]).toEqual(['wind', 6]);
});

test('横払いを 2 回続けた後も、懐の相手には、退きながら振り下ろす', () => {
  const sexton = meetSexton([75, 49, -30.5]);
  game.god = 1;
  vi.spyOn(game.random, 'next').mockReturnValue(0);
  sexton.dir = SOUTH;
  sexton.begin(FOE_ATTACKS.sexton[2]);
  playWhile(
    () => {
      game.player.place(75, sexton.y + 1.3, -30.5, NORTH);
      return sexton.blow.index === 2;
    },
    {},
    60 * 3,
  );
  expect([sexton.state, sexton.blow.index]).toEqual(['wind', 5]);
});

test('鋤の届かない通路の奥へは、灯籠を低く投げ、それでも追えなければ、持ち場へ帰って体力を戻す', () => {
  const sexton = meetSexton();
  game.player.place(75, 60.5, -30.5, NORTH);
  playWhile(() => game.shots.length === 0, {}, 60 * 5);
  playWhile(() => game.shots.length > 0);
  expect(game.player.health).toBeLessThan(game.player.maxHealth);

  // 撃たれ続けても、追えないことは忘れない
  game.god = 1;
  sexton.health = 300;
  for (let i = 0; i < 20 && sexton.state !== 'idle'; i++) {
    if (sexton.state === 'chase') sexton.hurt(1, NORTH, {});
    play(60);
  }
  expect([sexton.health, sexton.packed]).toEqual([sexton.maxHealth, 3]);
});

test('逃げて持ち場へ帰らせると、体力も、背負った灯籠も、はじめに戻る', () => {
  const sexton = meetSexton();
  sexton.health = FOE_STATS.sexton.health * 0.49;
  playWhile(() => !sexton.unloaded);
  game.player.place(48, 77, -30.5, SOUTH);
  playWhile(() => sexton.state !== 'idle', {}, 60 * 20);
  expect([sexton.health, sexton.packed, sexton.unloaded]).toEqual([sexton.maxHealth, 3, false]);
});

test('墓守が灯を取り戻すのと同時に倒れても、灯籠へ戻ると、カメラは主人公を映す', () => {
  const sexton = meetSexton();
  sexton.health = 1;
  game.player.hurt(9999, NORTH);
  play(5);
  sexton.hurt(5, NORTH, {});
  playWhile(() => !!game.player.dead, {}, 60 * 20);
  play(30);
  expect(game.cameraTarget).toBeNull();
  expect(game.shownRoom).toBeNull();
  expect(game.oldLanterns.every(isBurning)).toBe(true);
});

describe('墓守は、灯籠に火が入ると、土をかけに行く', () => {
  const lure = () => {
    const sexton = meetSexton();
    game.god = 1;
    const lantern = lanternAt(69.6, 53);
    lantern.litAt = 0;
    playWhile(() => sexton.state !== 'bury');
    return { sexton, lantern };
  };

  test('土をかけ終わると、その灯籠には、もう火が入らない', () => {
    const { lantern } = lure();
    expect(playWhile(() => isBurning(lantern))).toBeCloseTo(2.4, 1);
    expect(lantern.buried).toBeTruthy();
    game.foes = [];
    game.player.place(lantern.x, lantern.y + 3, lantern.z, NORTH);
    play(40, { tilt: 1, angle: NORTH, shoot: 1 });
    expect(isBurning(lantern)).toBe(false);
  });

  test('背中を斬られ続けると、残りの土を一度にかけて、振り向く', () => {
    const { sexton, lantern } = lure();
    const { health } = sexton;
    for (let hits = 0; hits < 4; hits++) sexton.hurt(20, NORTH, {});
    // 背中は、いつもより深く斬れる
    expect(health - sexton.health).toBeCloseTo(4 * 20 * 1.35);
    play(2);
    expect(isBurning(lantern)).toBe(false);
    expect(sexton.state).toBe('wind');
  });
});

test('横払いは、離れていると当たり、懐に入ると当たらない', () => {
  const isHitFrom = (distance: number) => {
    const sexton = meetSexton();
    game.player.place(sexton.x, sexton.y + distance, sexton.z, NORTH);
    sexton.dir = SOUTH;
    sexton.velocityX = sexton.velocityY = 0;
    sexton.begin({ ...sweep, lunge: 0 });
    playWhile(() => sexton.state === 'wind' || sexton.state === 'hit');
    return game.player.health < game.player.maxHealth;
  };
  expect([1.3, 2.6, 5].map(isHitFrom)).toEqual([false, true, false]);
});

test('体力が半分を切ると、背負子を捨てて、灯籠を投げなくなり、速くなる', () => {
  const sexton = meetSexton();
  expect(sexton.packed).toBe(3);
  sexton.health = FOE_STATS.sexton.health * 0.49;
  playWhile(() => !sexton.unloaded);
  expect(sexton.packed).toBe(0);
  playWhile(() => sexton.state === 'unload');
  expect(sexton.state).toBe('chase');
});

test('投げた石灯籠は、落ちた所にいる主人公を傷つける。跳ね返した物は、墓守を傷つける', () => {
  const throwLantern = (reflected: boolean) => {
    const sexton = meetSexton([75, 56, -30.5]);
    sexton.begin(hurl);
    playWhile(() => game.shots.length === 0);
    expect(sexton.packed).toBe(2);
    const [stone] = game.shots;
    if (reflected) Object.assign(stone, { mine: 1, x: sexton.x, y: sexton.y, velocityX: 0, velocityY: 0 });
    playWhile(() => game.shots.length > 0);
    return [game.player.health < game.player.maxHealth, sexton.health < sexton.maxHealth];
  };
  expect(throwLantern(false)).toEqual([true, false]);
  expect(throwLantern(true)).toEqual([false, true]);
});

test('墓守は、倒れずに灯を取り戻してその場に残り、墓の灯籠がすべてともる', () => {
  const sexton = meetSexton();
  const { sparks } = game.player;
  sexton.begin(chop);
  sexton.health = 1;
  sexton.hurt(5, NORTH, {});
  expect(game.foes).not.toContain(sexton);
  const { sexton: resting } = game.objectById;
  expect([resting.x, resting.y]).toEqual([sexton.x, sexton.y]);
  play(60);
  expect(game.shownRoom).toBe('keep');
  playWhile(() => !!game.sequence, {}, 60 * 20);
  expect(game.oldLanterns.every(isBurning)).toBe(true);
  expect(game.shownRoom).toBeNull();
  expect(game.cameraTarget).toBeNull();
  play(240);
  expect(game.player.sparks - sparks).toBe(FOE_STATS.sexton.gain);

  // 町の記憶が 1 つ増える
  const [seen] = countMemories();
  const memory = game.items.find((item) => item.id === 'm15')!;
  game.player.place(memory.x, memory.y, memory.z, SOUTH);
  play(5);
  expect(countMemories()[0]).toBe(seen + 1);

  saveAndLoad();
  expect(game.objectById.sexton.activated).toBeTruthy();
  expect(game.foes.some((foe) => foe.type === 'sexton')).toBe(false);
});
