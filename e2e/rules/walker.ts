// 主人公を、決めた場所まで実際の入力で歩かせる。道を調べる時は、敵と同じ通り道の情報（game.geometry.navNodes）を使う
import { game, deepWaterAt } from '../../src/rules';
import { NORTH } from '../../src/rules/testing';
import type { Input } from '../../src/rules/types';
import type { NavNode } from '../../src/stage/types';
import { tick } from './session';

export const position = () => {
  const { player } = game;
  const [x, y, z] = [player.x, player.y, player.z].map((value) => value.toFixed(1));
  return `(${x}, ${y}, ${z}) ${player.action} ${game.zone}`;
};

const nearestNode = (x: number, y: number, z: number) => {
  let nearest: NavNode | null = null;
  let nearestDistance = Infinity;
  for (let deltaY = -1; deltaY <= 1; deltaY++)
    for (let deltaX = -1; deltaX <= 1; deltaX++) {
      const node = game.geometry.nodeAt(x + deltaX, y + deltaY, z, 1.2);
      if (!node || node.blocked) continue;
      const distance = Math.hypot(node.x + 0.5 - x, node.y + 0.5 - y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = node;
      }
    }
  return nearest;
};

/** 主人公のいる所から (x, y, z) までの、いちばん短い道。落ちたり泳いだりしないと行けなければ null */
export const findPath = (x: number, y: number, z: number): NavNode[] | null => {
  const { navNodes: nav } = game.geometry;
  const start = nearestNode(game.player.x, game.player.y, game.player.z);
  const goal = nearestNode(x, y, z);
  if (!start || !goal) return null;
  const cameFrom = new Map<number, number>([[start.id, -1]]);
  const queue = [start.id];
  for (const id of queue) {
    if (id === goal.id) break;
    for (const next of nav[id].neighbours) {
      if (next < 0 || nav[next].blocked || cameFrom.has(next)) continue;
      const node = nav[next];
      if (deepWaterAt(node.x + 0.5, node.y + 0.5, node.z + 0.01) !== null) continue;
      cameFrom.set(next, id);
      queue.push(next);
    }
  }
  if (!cameFrom.has(goal.id)) return null;
  const path: NavNode[] = [];
  for (let id = goal.id; id !== -1; id = cameFrom.get(id) ?? -1) path.push(nav[id]);
  return path.reverse();
};

/** 歩いている間、敵や飛んでくる物にどう反応するか。戦う必要がなければ null を返す */
let react: () => Partial<Input> | null = () => null;
export const fightWith = (fighter: { decide: () => Partial<Input> | null }) => {
  react = () => fighter.decide();
};

/** 決めた道を進めなくなった。倒れた、道を外れた、引っかかったなど */
export class Halted extends Error {}
const act = (input: Partial<Input> = {}) => {
  tick(input);
  if (game.player.dead)
    throw new Halted(`${position()} で倒れた。原因は ${game.stats.killer ?? game.player.deathCause}`);
};

/** 敵がいなくなるまで戦う。1 分たっても終わらなければ、そのまま先へ進む */
export const fight = () => {
  for (let ticks = 0; ticks < 60 * 60; ticks++) {
    const reaction = react();
    if (!reaction) return;
    act(reaction);
  }
};

/** (x, y, z) まで歩く。着けなければ、例外を投げる */
export const walkTo = (x: number, y: number, z: number) => {
  const { player } = game;
  let path: NavNode[] = [];
  let step = 0;
  const findWay = () => {
    let found = findPath(x, y, z);
    // 落ちている間や、回避で隙間を越えている間は道がないので、足が着くのを待つ
    for (let ticks = 0; !found && ticks < 200; ticks++) {
      act(react() ?? {});
      found = findPath(x, y, z);
    }
    if (!found) throw new Halted(`${position()} から (${x}, ${y}, ${z}) への道がない`);
    path = found;
    step = 0;
  };
  findWay();
  let walkedTicks = 0;
  let stuckCount = 0;
  let checkedX = 0;
  let checkedY = 0;
  const startTime = game.time;
  while (step < path.length) {
    if (game.time - startTime > 180) throw new Halted(`3 分たっても (${x}, ${y}, ${z}) に着かない。今は ${position()}`);
    const reaction = react();
    if (reaction) {
      act(reaction);
      if (game.frame % 20 === 0) findWay();
      continue;
    }
    const isLast = step === path.length - 1;
    const deltaX = (isLast ? x : path[step].x + 0.5) - player.x;
    const deltaY = (isLast ? y : path[step].y + 0.5) - player.y;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance < (isLast ? 0.22 : 0.42) || (isLast && distance < 0.75 && stuckCount > 0)) {
      step++;
      continue;
    }
    const direction = Math.atan2(deltaY, deltaX);
    act({ tilt: isLast && distance < 0.6 ? 0.5 : 1, angle: direction });
    // 途中で落ちたら、着いた所から道を探し直す
    if (Math.abs(path[Math.max(0, step - 1)].z - player.z) > 2.5) findWay();
    // 0.5 秒ごとに、進んでいるかを見る。引っかかっていたら、斜めに回避して抜ける
    if (++walkedTicks % 30 !== 0) continue;
    const moved = Math.hypot(player.x - checkedX, player.y - checkedY);
    if (moved < 0.12 && !game.lock && player.action !== 'light') {
      if (++stuckCount > 12) throw new Halted(`${position()} で動けない。行き先は (${x}, ${y}, ${z})`);
      act({ dash: 1, tilt: 1, angle: direction + (stuckCount % 2 ? 0.8 : -0.8) });
      for (let ticks = 0; ticks < 12; ticks++) act();
      findWay();
    }
    checkedX = player.x;
    checkedY = player.y;
  }
};

export const wait = (ticks: number) => {
  for (let i = 0; i < ticks; i++) act();
};
/** 落ちて着地するまで待つ */
export const land = () => {
  for (let ticks = 0; ticks < 300 && (game.player.air || ticks < 30); ticks++) act();
};
export const walk = (direction: number, ticks: number) => {
  for (let i = 0; i < ticks; i++) act({ tilt: 1, angle: direction });
};
/** condition になるまで歩く */
export const walkUntil = (condition: () => boolean, direction: number, limit = 300) => {
  for (let ticks = 0; !condition() && ticks < limit; ticks++) act({ tilt: 1, angle: direction });
};
/** 回避して、少し走る */
export const dodge = (direction: number) => {
  act({ tilt: 1, angle: direction, dash: 1 });
  walk(direction, 14);
};

/** 調べて、動きが終わるまで待つ */
export const interact = (what: string) => {
  wait(2);
  if (!game.prompt) throw new Halted(`${position()} で、${what}を調べられない`);
  act({ use: 1 });
  for (let ticks = 0; (game.lock || game.sequence || game.player.action === 'kick') && ticks < 900; ticks++) act();
};

/** はしごを、高さ z まで登るか降りる。direction は NORTH で登り、SOUTH で降り */
export const climb = (direction: number, z: number) => {
  for (let ticks = 0; Math.abs(game.player.z - z) > 0.3 || game.player.action === 'climb'; ticks++) {
    act({ tilt: 1, angle: direction });
    if (ticks > 900) throw new Halted(`${position()} から、${direction === NORTH ? '登れない' : '降りられない'}`);
  }
  wait(3);
};

/** 乗っている台が、高さ z に着くまで待つ */
export const ride = (z: number) => {
  for (let ticks = 0; Math.abs(game.player.z - z) > 0.2; ticks++) {
    act();
    if (ticks > 1500) throw new Halted(`台が高さ ${z} に着かない。今は ${position()}`);
  }
  wait(5);
};
