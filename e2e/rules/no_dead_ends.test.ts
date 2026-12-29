// 歩く、縁から落ちる、回避で隙間を越える、はしごや台に乗る、のどれかで行ける所をすべて調べる。
// 近道や扉が 1 つずつ開いていくどの時点でも、行ける所から広場の灯籠へ必ず戻れることを確かめる
import { expect, test } from 'vitest';
import { game, deepWaterAt, applyFlags } from '../../src/rules';
import { startGame } from '../../src/rules/testing';
import type { NavNode, StageObject } from '../../src/stage/types';
import type { Point3 } from '../../src/math/vector';

/** これより高い所から落ちると、助からない */
const DEADLY_HEIGHT = 10.3;
/** 回避で越えられる隙間の幅 */
const DODGE_GAP = 3.25;
/** 開く順番。途中の扉や水門の印 */
const OPENING_ORDER = ['s1', 'court', 's5', 'dugdoor', 's2', 'cw1', 'v_yard', 'drain', 'v_face', 's3', 'cell', 's4'];

const canStand = (node: NavNode) => !node.blocked && deepWaterAt(node.x + 0.5, node.y + 0.5, node.z + 0.01) === null;
const nodesNear = (x: number, y: number, z: number, radius: number) =>
  game.geometry.navNodes
    .filter((node) => Math.abs(node.z - z) < 0.8 && Math.hypot(node.x + 0.5 - x, node.y + 0.5 - y) < radius)
    .filter(canStand)
    .map((node) => node.id);

/** 2 つの場所の間に、体がぶつかる物があるか */
const isWalled = (fromX: number, fromY: number, toX: number, toY: number, z: number) => {
  const samples = Math.ceil(Math.hypot(toX - fromX, toY - fromY) / 0.2);
  for (let i = 0; i <= samples; i++) {
    const x = fromX + ((toX - fromX) * i) / samples;
    const y = fromY + ((toY - fromY) * i) / samples;
    if (game.geometry.isSolid(x, y, z + 0.5, z + 1.2)) return true;
  }
  return false;
};

/** 縁に立つ node から、落ちるか回避で越えるかして着ける所 */
const leapTargets = (node: NavNode) => {
  const { geometry: geo } = game;
  const targets: number[] = [];
  if (node.neighbours.every((neighbour) => neighbour >= 0)) return targets;
  for (let deltaY = -5; deltaY <= 5; deltaY++)
    for (let deltaX = -5; deltaX <= 5; deltaX++) {
      const x = node.x + deltaX;
      const y = node.y + deltaY;
      if ((!deltaX && !deltaY) || x < 0 || y < 0 || x >= geo.width || y >= geo.height) continue;
      if (Math.hypot(Math.max(0, Math.abs(deltaX) - 1), Math.max(0, Math.abs(deltaY) - 1)) > DODGE_GAP) continue;
      const fromX = node.x + 0.5 + Math.sign(deltaX) * 0.42;
      const fromY = node.y + 0.5 + Math.sign(deltaY) * 0.42;
      if (isWalled(fromX, fromY, x + 0.5 - Math.sign(deltaX) * 0.3, y + 0.5 - Math.sign(deltaY) * 0.3, node.z))
        continue;
      const ground = geo.ground(x + 0.5, y + 0.5, node.z, 0.42);
      const height = node.z - ground;
      if (height < -0.45 || height >= DEADLY_HEIGHT) continue;
      const target = geo.navNodesAt[y * geo.width + x]?.find((candidate) => Math.abs(candidate.z - ground) < 0.3);
      if (target && canStand(target)) targets.push(target.id);
    }
  return targets;
};

/** 仕掛けを使って行き来できる所の組。[出る所, 着く所] */
const objectLinks = (object: StageObject): [from: number[], to: number[]][] => {
  if (object.type === 'ladder' && (!object.rolled || game.flags[object.rope ? 's5' : 's1'])) {
    const foot = nodesNear(object.x + 0.5, object.y + 0.5, object.bottomZ, 1);
    const top = nodesNear(object.x + 0.5, object.y - 0.5, object.topZ, 1);
    return [
      [foot, top],
      [top, foot],
    ];
  }
  // かんぬきのかかった扉は、北側からだけ開けられる
  if (object.type === 'gate' && object.kind === 'door' && !game.flags[object.flag])
    return [
      [
        nodesNear(object.minX + 1, object.y - 0.4, object.bottomZ, 1.2),
        nodesNear(object.minX + 1, object.y + 1.6, object.bottomZ, 1.2),
      ],
    ];
  if (object.type === 'lift' && game.flags[object.id === 's4' ? 's4' : 's2']) {
    const [lower, upper] = object.stops.map((z) => nodesNear(object.minX + 1.5, object.minY + 1.5, z, 2.6));
    const links: [number[], number[]][] = [
      [lower, upper],
      [upper, lower],
    ];
    // 塔の昇降機は、途中の窓の台へも降りられる
    if (object.id === 's4') links.push([lower, nodesNear(68.5, 62.5, 6, 0.9)]);
    return links;
  }
  return [];
};

const findExits = () => {
  const exits = game.geometry.navNodes.map((node) =>
    canStand(node)
      ? [...node.neighbours.filter((next) => next >= 0 && canStand(game.geometry.navNodes[next])), ...leapTargets(node)]
      : [],
  );
  for (const object of game.objects)
    for (const [from, to] of objectLinks(object)) for (const node of from) exits[node].push(...to);
  return exits;
};
const reverse = (exits: number[][]) => {
  const entrances = exits.map((): number[] => []);
  exits.forEach((targets, node) => targets.forEach((target) => entrances[target].push(node)));
  return entrances;
};
const reachableFrom = (starts: number[], exits: number[][]) => {
  const reached = new Set(starts);
  for (const node of reached) for (const next of exits[node]) reached.add(next);
  return reached;
};

test('どの順で進んでも、行ける所から広場の灯籠へ戻れる。最後には、すべての物を拾える', () => {
  const { spawn, lamp } = startGame() && game.level;
  const isReached = (reached: Set<number>, { x, y, z }: Point3) =>
    nodesNear(x, y, z, 1.6).some((id) => reached.has(id));
  let reached = new Set<number>();
  for (const flag of [null, ...OPENING_ORDER]) {
    if (flag) game.flags[flag] = 1;
    applyFlags();
    const exits = findExits();
    reached = reachableFrom(nodesNear(spawn.x, spawn.y, 0, 1), exits);
    const canReturn = reachableFrom(nodesNear(lamp.x, lamp.y, 0, 1.2), reverse(exits));
    const deadEnds = [...reached]
      .filter((id) => !canReturn.has(id))
      .map((id) => game.geometry.navNodes[id])
      .map(({ x, y, z }) => `(${x}, ${y}, ${z.toFixed(1)})`);
    expect(deadEnds, flag ? `${flag} が開いた時` : '始めた時').toEqual([]);
  }
  expect(game.items.filter((item) => !isReached(reached, item)).map((item) => item.id)).toEqual([]);
});
