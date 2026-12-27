import { expect, test } from 'vitest';
import { G, isBoss, makeFoe, makeLevel, RNG, updatePathsToPlayer, startBossFight, setUpGame } from '../../src/rules';
import { startGame, WEST } from '../../src/rules/testing';
import type { FoeType, ItemKind } from '../../src/stage/types';
import type { Growth } from '../../src/rules/types';
import type { Vec3 } from '../../src/math/vector';
import { Fighter } from './fighter';
import { expectSameHistory, tick } from './session';

interface Encounter {
  /** 主人公の場所。敵の場所は、ここからのずれ */
  at: Vec3;
  foes: [type: FoeType, dx: number, dy: number, dz?: number][];
}
const PLAZA: Vec3 = [70, 75, 0];
const encounters: Record<string, Encounter> = {
  '兵士 1 人': { at: PLAZA, foes: [['soldier', 5, 0]] },
  '兵士 3 人': {
    at: PLAZA,
    foes: [
      ['soldier', 5, -1],
      ['soldier', 5.5, 1.5],
      ['soldier', -5, 1],
    ],
  },
  盾: { at: PLAZA, foes: [['shield', 5, 0]] },
  盾と投げ手: {
    at: PLAZA,
    foes: [
      ['shield', 4.5, 0],
      ['thrower', 8, -1],
    ],
  },
  弓: { at: PLAZA, foes: [['archer', 9, 0]] },
  弓と兵士: {
    at: PLAZA,
    foes: [
      ['archer', 9, 0],
      ['soldier', 5, 1],
    ],
  },
  '提灯持ち 2 人': {
    at: PLAZA,
    foes: [
      ['angler', 5, 0],
      ['angler', 5, 3],
    ],
  },
  '蛾 4 匹': {
    at: PLAZA,
    foes: [
      ['moth', 4, 0, 1.4],
      ['moth', 5, 1, 1.4],
      ['moth', 4, -2, 1.4],
      ['moth', 6, 0, 1.4],
    ],
  },
  見張り: { at: PLAZA, foes: [['watch', 5, 0]] },
  石の体の敵: { at: [68.6, 66.5, -12], foes: [['golem', 1.9, -2.7]] },
  ボス: { at: [74.5, 55.5, 18], foes: [['boss', 0, 0]] },
};

/** どちらかが倒れるまで戦う。勝てば true */
const fightEncounter = (
  { at, foes }: Encounter,
  { skill, items, growth }: { skill: number; items: Partial<Record<ItemKind, number>>; growth: Record<Growth, number> },
) => {
  const player = startGame({ at, items });
  updatePathsToPlayer(1);
  Object.assign(player.lv, growth);
  player.hp = player.hpMax;
  player.st = player.stMax;
  for (const [type, dx, dy, dz = 0] of foes) {
    // 石の敵とボスは、ステージに置かれている所で戦う
    const definition =
      type === 'golem' || type === 'boss'
        ? G.L.enemies.find((foe) => foe.type === type)
        : { type, x: at[0] + dx, y: at[1] + dy, z: at[2] + dz, dir: WEST };
    if (!definition) throw new Error(`ステージに ${type} がいない`);
    const foe = makeFoe(definition);
    G.foes.push(foe);
    if (isBoss(foe)) {
      G.bossOn = 1;
      startBossFight();
    } else if (type === 'golem') foe.wakeGolem();
    else {
      foe.alert = 1;
      foe.lit = 1;
      foe.st = foe.fly ? 'idle' : 'chase';
    }
  }
  const fighter = new Fighter(skill, 7);
  for (let ticks = 0; ticks < 240 * 60; ticks++) {
    // 敵が主人公を見失ったら、こちらから近づく
    const [remaining] = G.foes.filter((foe) => !foe.dead);
    tick(fighter.decide() ?? { mag: 1, ang: Math.atan2(remaining.y - player.y, remaining.x - player.x) });
    if (player.dead) return false;
    if (G.foes.every((foe) => foe.dead)) return true;
  }
  throw new Error('4 分たっても終わらない');
};

test('敵の種類ごとに、決着がつくまで戦える', () => {
  G.rng = new RNG(1);
  setUpGame(makeLevel());
  const wins: Record<string, boolean[]> = {};
  for (const [name, encounter] of Object.entries(encounters))
    wins[name] = [
      fightEncounter(encounter, { skill: 0.7, items: {}, growth: { hp: 0, st: 0, at: 0 } }),
      fightEncounter(encounter, { skill: 1, items: { flint: 1, mirror: 1 }, growth: { hp: 2, st: 1, at: 2 } }),
    ];
  // 石の体の敵とボスには、この腕前では勝てない
  expect(Object.keys(wins).filter((name) => wins[name].every(Boolean))).toEqual(
    Object.keys(encounters).filter((name) => !['石の体の敵', 'ボス'].includes(name)),
  );
  expectSameHistory('敵の種類ごとの戦い');
});
