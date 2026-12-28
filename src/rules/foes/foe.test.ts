import { describe, expect, test } from 'vitest';
import { TICK_SECONDS, FOE_ATTACKS, game } from '..';
import { EAST, NORTH, placeChasingFoe, play, playWhile, SOUTH, startGame, tick, WEST } from '../testing';
import { isBeyondRock } from './foes';

describe('構え', () => {
  const attacks: { type: keyof typeof FOE_ATTACKS; attack: number; windupScale: number }[] = [
    { type: 'soldier', attack: 0, windupScale: 1 },
    { type: 'soldier', attack: 0, windupScale: 1.65 },
    { type: 'soldier', attack: 1, windupScale: 1 },
    { type: 'shield', attack: 0, windupScale: 1 },
    { type: 'watch', attack: 0, windupScale: 1 },
    { type: 'watch', attack: 2, windupScale: 1 },
    { type: 'golem', attack: 0, windupScale: 1 },
  ];

  test('光ってから当たるまでの時間は、どの敵のどの攻撃でも同じ', () => {
    const seconds = attacks.map(({ type, attack, windupScale }) => {
      const player = startGame();
      const foe = placeChasingFoe({ type, x: 72.4, y: 75, z: 0, dir: WEST });
      if (type === 'golem') {
        foe.fake = 0;
        foe.rise = 1;
      }
      foe.windupScale = windupScale;
      foe.begin(FOE_ATTACKS[type][attack]);
      player.invincible = 99;
      let glintTime: number | null = null;
      for (let ticks = 0; foe.state === 'wind' && ticks < 200; ticks++) {
        tick();
        if (foe.glintDone) glintTime ??= game.time;
      }
      return game.time - (glintTime ?? 0);
    });
    expect(Math.max(...seconds) - Math.min(...seconds)).toBeLessThan(0.03);
  });

  test('兵士は、上からの一撃の 2 割から 4 割を、長く構えてから振る', () => {
    const windups: number[] = [];
    const player = startGame();
    for (let round = 0; round < 300; round++) {
      game.foes = [];
      game.tokens = 0;
      game.lastStrike = 0;
      player.place(70, 75, 0, 0);
      player.invincible = 9;
      const soldier = placeChasingFoe({ type: 'soldier', x: 72.2, y: 75, z: 0, dir: WEST });
      soldier.cooldown = 0;
      play(2);
      if (soldier.state === 'wind' && soldier.blow.index === 0) windups.push(soldier.windupTime);
    }
    const held = windups.filter((seconds) => seconds > 0.85);
    expect(windups.length).toBeGreaterThan(100);
    expect(held.length / windups.length).toBeGreaterThan(0.18);
    expect(held.length / windups.length).toBeLessThan(0.4);
  });

  test.each([1, 1.65])('構えの長さが %s 倍でも、軽い攻撃で止められるのは、はじめの 0.2 秒まで', (windupScale) => {
    let lastStopped = 0;
    startGame();
    for (let ticks = 1; ticks < 50; ticks++) {
      const soldier = placeChasingFoe({ type: 'soldier', x: 72, y: 75, z: 0, dir: WEST });
      soldier.health = soldier.maxHealth = 999;
      soldier.windupScale = windupScale;
      soldier.begin(FOE_ATTACKS.soldier[0]);
      soldier.stateTime = ticks * TICK_SECONDS;
      soldier.hurt(20, 0, { kind: 'attack', push: 6 });
      if (soldier.state === 'stun') lastStopped = ticks * TICK_SECONDS;
    }
    expect(lastStopped).toBeGreaterThan(0.15);
    expect(lastStopped).toBeLessThanOrEqual(0.21);
  });
});

describe('攻撃が出た瞬間に描く範囲', () => {
  /** 敵の攻撃を 1 回受け、当たったかどうかと、描かれた範囲を返す */
  const strikeAt = (type: 'soldier' | 'shield' | 'watch' | 'golem', attack: number, forward: number, turn: number) => {
    const player = startGame();
    const foe = placeChasingFoe({ type, x: 74, y: 75, z: 0, dir: WEST });
    foe.fake = 0;
    foe.rise = 1;
    foe.begin(FOE_ATTACKS[type][attack]);
    let drawn: { radius: number; half?: number } | null = null;
    playWhile(() => {
      // 避けずに、敵から見て決まった所に立ち続ける
      player.place(foe.x + Math.cos(foe.dir + turn) * forward, foe.y + Math.sin(foe.dir + turn) * forward, 0, EAST);
      const effect = game.effects.find(({ kind }) => kind === 'eslash' || kind === 'impact');
      if (effect && (effect.kind === 'eslash' || effect.kind === 'impact')) drawn ??= effect;
      return foe.state === 'wind' || foe.state === 'hit';
    });
    return { isHit: player.health < 100, drawn: drawn as { radius: number; half?: number } | null };
  };

  test.each([
    ['soldier', 0],
    ['soldier', 1],
    ['shield', 0],
    ['watch', 0],
    ['golem', 1],
  ] as const)('%s の %i 番目の横払いは、描いた扇の中にいる時だけ当たる', (type, attack) => {
    const { drawn } = strikeAt(type, attack, 1.2, 0);
    const half = drawn!.half!;
    expect(strikeAt(type, attack, 1.2, half - 0.2).isHit).toBe(true);
    expect(strikeAt(type, attack, 1.2, half + 0.2).isHit).toBe(false);
  });
});

describe('灯籠に化けた石の敵', () => {
  const start = (y: number, facing: number) => {
    const player = startGame({ position: [70.5, y, -12], facing, keepFoes: true });
    game.foes = game.foes.filter((foe) => foe.id === 'golem');
    return { player, golem: game.foes[0] };
  };

  test('まわりを歩くだけでは、起き上がらない', () => {
    const { golem } = start(66.2, 1);
    play(200, (count) => ({ tilt: count < 100 ? 1 : 0, angle: count < 50 ? 0 : WEST }));
    expect(golem.state).toBe('sit');
  });

  test('休もうとすると、起き上がって、強い一撃を受ける', () => {
    const { player, golem } = start(66, NORTH);
    play(4);
    expect(game.prompt?.label).toBe('休む');
    tick({ use: 1 });
    play(70);
    expect(golem.state).not.toBe('sit');
    expect(player.health).toBeGreaterThan(0);
    expect(player.health).toBeLessThan(50);
  });

  test('先に斬ると、鎧が欠けた状態で起き上がる', () => {
    const { player, golem } = start(66, 1);
    play(2, { attack: 1, aim: NORTH });
    play(20);
    expect(golem.state).toBe('rising');
    expect(golem.armor).toBeLessThan(0.6);
    expect(player.health).toBe(100);
  });
});

test('周回するたびに、敵の体力と、落とす火の粉が増える', () => {
  startGame();
  const first = placeChasingFoe({ type: 'soldier', x: 72, y: 75, z: 0, dir: WEST });
  game.loop = 1;
  const second = placeChasingFoe({ type: 'soldier', x: 74, y: 75, z: 0, dir: WEST });
  expect(second.health).toBe(Math.round(first.health * 1.55));
  expect(second.gain).toBe(Math.round(first.gain * 1.5));
});

test('墓場の入口の、上が空いた所では、谷の敵が動いて見える。墓場の中では、谷の敵は止まる', () => {
  const player = startGame({ position: [46.5, 101, -20] });
  const archer = { type: 'archer', x: 46.5, y: 94, z: -12, dir: SOUTH };
  expect(isBeyondRock(archer)).toBe(false);
  player.place(46.5, 90, -20, NORTH);
  expect(isBeyondRock(archer)).toBe(true);
  // 谷の縁からは、入口の灯籠は見え、野原の灯籠は見えない
  player.place(46.5, 97.6, -12, SOUTH);
  expect([101, 76].map((y) => isBeyondRock({ x: 46.5, y, z: -20 }))).toEqual([false, true]);
});
