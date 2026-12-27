import { expect, test } from 'vitest';
import {
  game,
  isBoss,
  makeFoe,
  makeLevel,
  Random,
  updatePathsToPlayer,
  startBossFight,
  setUpGame,
} from '../../src/rules';
import { startGame, WEST } from '../../src/rules/testing';
import type { FoeType, ItemKind } from '../../src/stage/types';
import type { Growth } from '../../src/rules/types';
import type { Vec3 } from '../../src/math/vector';
import { Fighter } from './fighter';
import { expectSameHistory, tick } from './session';

interface Encounter {
  /** 主人公の場所。敵の場所は、ここからのずれ */
  position: Vec3;
  foes: [type: FoeType, deltaX: number, deltaY: number, deltaZ?: number][];
}
const PLAZA: Vec3 = [70, 75, 0];
const encounters: Record<string, Encounter> = {
  '兵士 1 人': { position: PLAZA, foes: [['soldier', 5, 0]] },
  '兵士 3 人': {
    position: PLAZA,
    foes: [
      ['soldier', 5, -1],
      ['soldier', 5.5, 1.5],
      ['soldier', -5, 1],
    ],
  },
  盾: { position: PLAZA, foes: [['shield', 5, 0]] },
  盾と投げ手: {
    position: PLAZA,
    foes: [
      ['shield', 4.5, 0],
      ['thrower', 8, -1],
    ],
  },
  弓: { position: PLAZA, foes: [['archer', 9, 0]] },
  弓と兵士: {
    position: PLAZA,
    foes: [
      ['archer', 9, 0],
      ['soldier', 5, 1],
    ],
  },
  '提灯持ち 2 人': {
    position: PLAZA,
    foes: [
      ['angler', 5, 0],
      ['angler', 5, 3],
    ],
  },
  '蛾 4 匹': {
    position: PLAZA,
    foes: [
      ['moth', 4, 0, 1.4],
      ['moth', 5, 1, 1.4],
      ['moth', 4, -2, 1.4],
      ['moth', 6, 0, 1.4],
    ],
  },
  見張り: { position: PLAZA, foes: [['watch', 5, 0]] },
  石の体の敵: { position: [68.6, 66.5, -12], foes: [['golem', 1.9, -2.7]] },
  ボス: { position: [74.5, 55.5, 18], foes: [['boss', 0, 0]] },
};

/** どちらかが倒れるまで戦う。勝てば true */
const fightEncounter = (
  { position, foes }: Encounter,
  { skill, items, growth }: { skill: number; items: Partial<Record<ItemKind, number>>; growth: Record<Growth, number> },
) => {
  const player = startGame({ position, items });
  updatePathsToPlayer(1);
  Object.assign(player.upgrades, growth);
  player.health = player.maxHealth;
  player.stamina = player.maxStamina;
  for (const [type, deltaX, deltaY, deltaZ = 0] of foes) {
    // 石の敵とボスは、ステージに置かれている所で戦う
    const definition =
      type === 'golem' || type === 'boss'
        ? game.level.enemies.find((foe) => foe.type === type)
        : { type, x: position[0] + deltaX, y: position[1] + deltaY, z: position[2] + deltaZ, dir: WEST };
    if (!definition) throw new Error(`ステージに ${type} がいない`);
    const foe = makeFoe(definition);
    game.foes.push(foe);
    if (isBoss(foe)) {
      game.bossOn = 1;
      startBossFight();
    } else if (type === 'golem') foe.wakeGolem();
    else {
      foe.alert = 1;
      foe.lit = 1;
      foe.state = foe.fly ? 'idle' : 'chase';
    }
  }
  const fighter = new Fighter(skill, 7);
  for (let ticks = 0; ticks < 240 * 60; ticks++) {
    // 敵が主人公を見失ったら、こちらから近づく
    const [remaining] = game.foes.filter((foe) => !foe.dead);
    tick(fighter.decide() ?? { tilt: 1, angle: Math.atan2(remaining.y - player.y, remaining.x - player.x) });
    if (player.dead) return false;
    if (game.foes.every((foe) => foe.dead)) return true;
  }
  throw new Error('4 分たっても終わらない');
};

test('敵の種類ごとに、決着がつくまで戦える', () => {
  game.random = new Random(1);
  setUpGame(makeLevel());
  const wins: Record<string, boolean[]> = {};
  for (const [name, encounter] of Object.entries(encounters))
    wins[name] = [
      fightEncounter(encounter, { skill: 0.7, items: {}, growth: { health: 0, stamina: 0, attack: 0 } }),
      fightEncounter(encounter, {
        skill: 1,
        items: { flint: 1, mirror: 1 },
        growth: { health: 2, stamina: 1, attack: 2 },
      }),
    ];
  // 石の体の敵とボスには、この腕前では勝てない
  expect(Object.keys(wins).filter((name) => wins[name].every(Boolean))).toEqual(
    Object.keys(encounters).filter((name) => !['石の体の敵', 'ボス'].includes(name)),
  );
  expectSameHistory('敵の種類ごとの戦い');
});
