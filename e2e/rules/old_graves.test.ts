import { expect, test } from 'vitest';
import { applyFlags, game, restAtLamp } from '../../src/rules';
import { EAST, NORTH, SOUTH, WEST } from '../../src/rules/testing';
import { Fighter } from './fighter';
import { startJourney, travel } from './journey';
import { expectSameHistory, tick } from './session';
import { climb, dodge, fight, interact, land, ride, wait, walk, walkTo, walkUntil } from './walker';

/** 墓守の間で戦う。離れている間に、消えた灯籠へ光弾を撃ち、墓守が土をかけに行く間に斬る */
const fightSexton = () => {
  const { player } = game;
  const fighter = new Fighter(0.7, 11);
  const sexton = game.foes.find((foe) => foe.type === 'sexton')!;
  const lanterns = game.oldLanterns.filter((lantern) => lantern.name === 'lantern');
  for (let ticks = 0; ticks < 60 * 180 && !player.dead && !sexton.dead; ticks++) {
    const distance = Math.hypot(sexton.x - player.x, sexton.y - player.y);
    const dark = lanterns.filter((lantern) => lantern.litAt === undefined && !lantern.buried);
    const canShoot =
      dark.length > 0 &&
      lanterns.every((lantern) => lantern.litAt === undefined) &&
      player.ammo >= 1 &&
      distance > 3 &&
      sexton.state !== 'wind';
    if (canShoot) {
      const [nearest] = dark.sort(
        (one, other) =>
          Math.hypot(one.x - player.x, one.y - player.y) - Math.hypot(other.x - player.x, other.y - player.y),
      );
      tick({ tilt: 1, angle: Math.atan2(nearest.y - player.y, nearest.x - player.x), shoot: 1 });
    } else tick(fighter.decide() ?? { tilt: 1, angle: Math.atan2(sexton.y - player.y, sexton.x - player.x) });
  }
};

test('灯籠の墓場から段の墓を下り、墓守に灯を取り戻させて、昇降機で広場へ戻れる', () => {
  startJourney({ skill: 0.7, seed: 5 });
  const { player } = game;
  game.lampLit = 1;
  applyFlags();
  game.seen = { breath: 1, mud: 1, sexton: 1 };
  Object.assign(player.upgrades, { health: 3, attack: 3 });
  player.health = player.maxHealth;
  let deaths = -2;
  travel([
    {
      name: '段の墓を下りて、昇降機のレバーを引く',
      isDone: () => !!game.flags.gravelift,
      play: () => {
        deaths++;
        player.place(46.5, 97.6, -12, SOUTH);
        wait(5);
        walk(SOUTH, 20);
        climb(SOUTH, -20);
        wait(30);
        for (const [x, y] of [
          [46.8, 89],
          [46.8, 80],
          [52, 74.5],
          [61.5, 73.4],
        ]) {
          walkTo(x, y, -20);
          fight();
        }
        walkTo(77.5, 73.6, -20);
        walk(SOUTH, 15);
        climb(SOUTH, -23.5);
        fight();
        // 2 段目の抜けた床から、3 段目へ落ちる
        walkTo(71.6, 77.5, -23.5);
        walkUntil(() => player.z < -24, WEST);
        land();
        expect(player.z).toBeCloseTo(-27, 1);
        fight();
        walkTo(69.5, 83.6, -27);
        walk(SOUTH, 15);
        climb(SOUTH, -30.5);
        fight();
        // 掘りかけの墓の底を抜けて、川の根へ出る
        for (const [x, y] of [
          [61, 86],
          [52, 86],
          [52, 81],
          [47, 73],
          [47, 60],
          [59, 60],
          [66, 63.4],
          [79.4, 62.7],
        ]) {
          walkTo(x, y, -30.5);
          fight();
        }
        interact('昇降機のレバー');
      },
    },
    {
      name: '広場から昇降機で下りて、墓守に灯を取り戻させる',
      isDone: () => !!game.flags.dead_sexton,
      play: () => {
        deaths++;
        if (player.z < -30) {
          walkTo(82.5, 66.5, -30.5);
          interact('井戸の台');
          ride(0);
          wait(80);
        }
        walkTo(74.5, 67.9, 0);
        restAtLamp();
        wait(10);
        const start = game.time;
        for (const z of [-12, -30.5]) {
          walkTo(82.5, 66.5, z === -12 ? 0 : -12);
          wait(5);
          interact('井戸の台');
          ride(z);
          wait(30);
        }
        walkTo(75, 57, -30.5);
        expect(game.time - start).toBeLessThan(25);
        fightSexton();
      },
    },
  ]);
  expect(deaths).toBeLessThan(10);
  expect(game.flags.s2 && game.flags.s2lid).toBeTruthy();
  expect(game.zone).toBe('grave');

  expectSameHistory('墓場の奥を通る道');
});

test('段の墓は、2 段目の抜けた床を回避で越えて、西側のはしごからも下りられる', () => {
  startJourney({ skill: 0.7, seed: 5 });
  const { player } = game;
  game.foes = [];
  player.place(71.6, 77.5, -23.5, WEST);
  wait(5);
  dodge(WEST);
  if (player.z < -24) throw new Error('抜けた床を越えられない');
  walkTo(62.5, 78.8, -23.5);
  walk(SOUTH, 15);
  climb(SOUTH, -27);
  walkTo(69.5, 83.6, -27);
  walkUntil(() => player.z < -28, EAST);
  land();
  // 3 段目の東の縁から落ちても、底に着く
  expect(player.z).toBeCloseTo(-30.5, 1);
  expect(player.dead).toBeFalsy();
  walkTo(69.5, 86, -30.5);
  walk(NORTH, 15);
  climb(NORTH, -27);

  // 抜けた床へ落ちても、傷は浅い
  player.health = player.maxHealth;
  player.place(71.6, 77.5, -23.5, WEST);
  walkUntil(() => player.z < -24, WEST);
  land();
  expect(player.z).toBeCloseTo(-27, 1);
  expect(player.health).toBeGreaterThan(player.maxHealth - 10);
});

test('掘りかけの墓は、足場、底、墓掘りの寝床、川の根の岩棚へつながり、寝床の扉から前の間へ戻れる', () => {
  startJourney({ skill: 0.7, seed: 5 });
  const { player } = game;
  game.foes = [];
  const follow = (points: [x: number, y: number, z: number][]) => {
    for (const point of points) walkTo(...point);
  };
  // 段の墓の 3 段目から東の足場へ出て、縁から底へ下りる
  player.place(66, 80, -27, WEST);
  wait(5);
  follow([[55, 80, -27]]);
  walkUntil(() => player.z < -28, WEST);
  land();
  expect(player.z).toBeCloseTo(-30.5, 1);
  expect(player.dead).toBeFalsy();

  // 扉は、前の間の側からは開かない。野原への通路からも回りこめない
  player.place(46.5, 83, -20, WEST);
  wait(5);
  walk(WEST, 60);
  expect(player.x).toBeGreaterThan(46);
  walkTo(46.3, 84.2, -20);
  expect(game.prompt).toBeNull();
  walkTo(44, 85.6, -20);
  walk(NORTH, 30);
  expect(player.y).toBeGreaterThan(85);

  // はしごで北の足場へ上り、寝床を通って、扉のかんぬきを内側から外す
  player.place(43.5, 73, -30.5, NORTH);
  wait(5);
  walk(NORTH, 15);
  climb(NORTH, -27);
  follow([
    [34, 71, -27],
    [34, 82.5, -23.5],
    [44, 83, -20],
  ]);
  interact('かんぬき');
  wait(120);
  expect(game.flags.dugdoor).toBeTruthy();
  follow([[46, 88, -20]]);

  // 前の間から岩棚へ出て、川の根へ飛びおりる
  follow([
    [44, 83, -20],
    [34, 74, -27],
    [52, 66, -27],
    [60, 54.5, -27],
  ]);
  walkUntil(() => player.z < -28, SOUTH);
  land();
  expect(player.z).toBeCloseTo(-30.5, 1);
  follow([[66, 63.4, -30.5]]);
});

test('運び道は、井戸の底から、灯籠の山を見下ろす穴へ出る。飛びおりると浅い傷ですむ', () => {
  startJourney({ skill: 0.7, seed: 5 });
  const { player } = game;
  game.foes = [];
  player.place(85, 67.5, -30.5, EAST);
  wait(5);
  walkTo(89.5, 54, -23.5);
  walkTo(86, 72, -23.5);
  walkTo(78, 78.5, -27);
  walkUntil(() => player.z < -28, SOUTH);
  land();
  expect(player.z).toBeLessThan(-29.5);
  expect(player.y).toBeGreaterThan(80);
  expect(player.health).toBeGreaterThan(player.maxHealth - 10);
});
