import { describe, expect, test } from 'vitest';
import { DT, FOE_ATTACKS, G } from '..';
import { NORTH, placeChasingFoe, play, startGame, tick, WEST } from '../testing';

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
      foe.windK = windupScale;
      foe.begin(FOE_ATTACKS[type][attack]);
      player.inv = 99;
      let glintTime: number | null = null;
      for (let ticks = 0; foe.st === 'wind' && ticks < 200; ticks++) {
        tick();
        if (foe.gl) glintTime ??= G.time;
      }
      return G.time - (glintTime ?? 0);
    });
    expect(Math.max(...seconds) - Math.min(...seconds)).toBeLessThan(0.03);
  });

  test('兵士は、上からの一撃の 2 割から 4 割を、長く構えてから振る', () => {
    const windups: number[] = [];
    const player = startGame();
    for (let round = 0; round < 300; round++) {
      G.foes = [];
      G.tokens = 0;
      G.lastStrike = 0;
      player.place(70, 75, 0, 0);
      player.inv = 9;
      const soldier = placeChasingFoe({ type: 'soldier', x: 72.2, y: 75, z: 0, dir: WEST });
      soldier.cd = 0;
      play(2);
      if (soldier.st === 'wind' && soldier.atk.k === 0) windups.push(soldier.wt);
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
      soldier.hp = soldier.hpMax = 999;
      soldier.windK = windupScale;
      soldier.begin(FOE_ATTACKS.soldier[0]);
      soldier.t = ticks * DT;
      soldier.hurt(20, 0, { kind: 'atk', push: 6 });
      if (soldier.st === 'stun') lastStopped = ticks * DT;
    }
    expect(lastStopped).toBeGreaterThan(0.15);
    expect(lastStopped).toBeLessThanOrEqual(0.21);
  });
});

describe('灯籠に化けた石の敵', () => {
  const start = (y: number, facing: number) => {
    const player = startGame({ at: [70.5, y, -12], facing, keepFoes: true });
    G.foes = G.foes.filter((foe) => foe.id === 'golem');
    return { player, golem: G.foes[0] };
  };

  test('まわりを歩くだけでは、起き上がらない', () => {
    const { golem } = start(66.2, 1);
    play(200, (count) => ({ mag: count < 100 ? 1 : 0, ang: count < 50 ? 0 : WEST }));
    expect(golem.st).toBe('sit');
  });

  test('休もうとすると、起き上がって、強い一撃を受ける', () => {
    const { player, golem } = start(66, NORTH);
    play(4);
    expect(G.prompt?.label).toBe('休む');
    tick({ use: 1 });
    play(70);
    expect(golem.st).not.toBe('sit');
    expect(player.hp).toBeGreaterThan(0);
    expect(player.hp).toBeLessThan(50);
  });

  test('先に斬ると、鎧が欠けた状態で起き上がる', () => {
    const { player, golem } = start(66, 1);
    play(2, { atk: 1, aim: NORTH });
    play(20);
    expect(golem.st).toBe('rising');
    expect(golem.armor).toBeLessThan(0.6);
    expect(player.hp).toBe(100);
  });
});
