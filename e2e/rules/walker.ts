// 主人公を、決めた場所まで実際の入力で歩かせる。道を調べる時は、敵と同じ通り道の情報（G.geo.nav）を使う
import { G, deepWaterAt } from '../../src/rules';
import { NORTH } from '../../src/rules/testing';
import type { Input } from '../../src/rules/types';
import type { NavNode } from '../../src/stage/types';
import { tick } from './session';

export const position = () => {
  const { player } = G;
  const [x, y, z] = [player.x, player.y, player.z].map((value) => value.toFixed(1));
  return `(${x}, ${y}, ${z}) ${player.act} ${G.zone}`;
};

const nearestNode = (x: number, y: number, z: number) => {
  let nearest: NavNode | null = null;
  let nearestDistance = Infinity;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const node = G.geo.nodeAt(x + dx, y + dy, z, 1.2);
      if (!node || node.block) continue;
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
  const { nav } = G.geo;
  const start = nearestNode(G.player.x, G.player.y, G.player.z);
  const goal = nearestNode(x, y, z);
  if (!start || !goal) return null;
  const cameFrom = new Map<number, number>([[start.id, -1]]);
  const queue = [start.id];
  for (const id of queue) {
    if (id === goal.id) break;
    for (const next of nav[id].e) {
      if (next < 0 || nav[next].block || cameFrom.has(next)) continue;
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
  if (G.player.dead) throw new Halted(`${position()} で倒れた。原因は ${G.stats.killer ?? G.player.why}`);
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
  const { player } = G;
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
  const startTime = G.time;
  while (step < path.length) {
    if (G.time - startTime > 180) throw new Halted(`3 分たっても (${x}, ${y}, ${z}) に着かない。今は ${position()}`);
    const reaction = react();
    if (reaction) {
      act(reaction);
      if (G.frame % 20 === 0) findWay();
      continue;
    }
    const isLast = step === path.length - 1;
    const dx = (isLast ? x : path[step].x + 0.5) - player.x;
    const dy = (isLast ? y : path[step].y + 0.5) - player.y;
    const distance = Math.hypot(dx, dy);
    if (distance < (isLast ? 0.22 : 0.42) || (isLast && distance < 0.75 && stuckCount > 0)) {
      step++;
      continue;
    }
    const direction = Math.atan2(dy, dx);
    act({ mag: isLast && distance < 0.6 ? 0.5 : 1, ang: direction });
    // 途中で落ちたら、着いた所から道を探し直す
    if (Math.abs(path[Math.max(0, step - 1)].z - player.z) > 2.5) findWay();
    // 0.5 秒ごとに、進んでいるかを見る。引っかかっていたら、斜めに回避して抜ける
    if (++walkedTicks % 30 !== 0) continue;
    const moved = Math.hypot(player.x - checkedX, player.y - checkedY);
    if (moved < 0.12 && !G.lock && player.act !== 'light') {
      if (++stuckCount > 12) throw new Halted(`${position()} で動けない。行き先は (${x}, ${y}, ${z})`);
      act({ dash: 1, mag: 1, ang: direction + (stuckCount % 2 ? 0.8 : -0.8) });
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
  for (let ticks = 0; ticks < 300 && (G.player.air || ticks < 30); ticks++) act();
};
export const walk = (direction: number, ticks: number) => {
  for (let i = 0; i < ticks; i++) act({ mag: 1, ang: direction });
};
/** condition になるまで歩く */
export const walkUntil = (condition: () => boolean, direction: number, limit = 300) => {
  for (let ticks = 0; !condition() && ticks < limit; ticks++) act({ mag: 1, ang: direction });
};
/** 回避して、少し走る */
export const dodge = (direction: number) => {
  act({ mag: 1, ang: direction, dash: 1 });
  walk(direction, 14);
};

/** 調べて、動きが終わるまで待つ */
export const interact = (what: string) => {
  wait(2);
  if (!G.prompt) throw new Halted(`${position()} で、${what}を調べられない`);
  act({ use: 1 });
  for (let ticks = 0; (G.lock || G.seq || G.player.act === 'kick') && ticks < 900; ticks++) act();
};

/** はしごを、高さ z まで登るか降りる。direction は NORTH で登り、SOUTH で降り */
export const climb = (direction: number, z: number) => {
  for (let ticks = 0; Math.abs(G.player.z - z) > 0.3 || G.player.act === 'climb'; ticks++) {
    act({ mag: 1, ang: direction });
    if (ticks > 900) throw new Halted(`${position()} から、${direction === NORTH ? '登れない' : '降りられない'}`);
  }
  wait(3);
};

/** 乗っている台が、高さ z に着くまで待つ */
export const ride = (z: number) => {
  for (let ticks = 0; Math.abs(G.player.z - z) > 0.2; ticks++) {
    act();
    if (ticks > 1500) throw new Halted(`台が高さ ${z} に着かない。今は ${position()}`);
  }
  wait(5);
};
