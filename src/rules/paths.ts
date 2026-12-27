// 敵が主人公を追う道
import { game } from './game_state';
import type { Point3, Vec2 } from '../math/vector';

const flow = game.flow;
export const updatePathsToPlayer = (dt: number) => {
  flow.time -= dt;
  const player = game.player,
    target = game.geometry.nodeAt(player.x, player.y, player.z, 1.3);
  if (!target || (target.id === flow.node && flow.time > 0)) return;
  flow.time = 0.5;
  flow.node = target.id;
  const nodes = game.geometry.navNodes;
  if (!flow.distance) {
    flow.distance = new Int16Array(nodes.length);
    flow.stamp = new Int32Array(nodes.length);
    flow.currentStamp = 0;
    flow.queue = new Int32Array(nodes.length);
  }
  flow.currentStamp++;
  let head = 0,
    tail = 0;
  flow.queue[tail++] = target.id;
  flow.distance[target.id] = 0;
  flow.stamp[target.id] = flow.currentStamp;
  while (head < tail && tail < 2600) {
    const node = nodes[flow.queue[head++]],
      distance = flow.distance[node.id];
    if (distance > 34) break;
    for (let i = 0; i < 4; i++) {
      const next = node.neighbours[i];
      if (next < 0 || flow.stamp[next] === flow.currentStamp || nodes[next].blocked) continue;
      flow.stamp[next] = flow.currentStamp;
      flow.distance[next] = distance + 1;
      flow.queue[tail++] = next;
    }
  }
};
export const stepsToPlayer = (point: Point3) => {
  const node = game.geometry.nodeAt(point.x, point.y, point.z, 1.3);
  return node && flow.distance && flow.stamp[node.id] === flow.currentStamp ? flow.distance[node.id] : 999;
};
export const directionToPlayer = (point: Point3): Vec2 | null => {
  // unit step towards the player along walkable ground
  const node = game.geometry.nodeAt(point.x, point.y, point.z, 1.3);
  if (!node || !flow.distance || flow.stamp[node.id] !== flow.currentStamp) return null;
  let best = null,
    bestDistance = flow.distance[node.id];
  const nodes = game.geometry.navNodes;
  for (let i = 0; i < 4; i++) {
    const next = node.neighbours[i];
    if (
      next >= 0 &&
      !nodes[next].blocked &&
      flow.stamp[next] === flow.currentStamp &&
      flow.distance[next] < bestDistance
    ) {
      bestDistance = flow.distance[next];
      best = nodes[next];
    }
  }
  if (!best) return null;
  const deltaX = best.x + 0.5 - point.x,
    deltaY = best.y + 0.5 - point.y,
    distance = Math.hypot(deltaX, deltaY) || 1;
  return [deltaX / distance, deltaY / distance];
};
export const canSee = (from: Point3, to: Point3, eyeHeight = 1) =>
  game.geometry.hasLineOfSight(from.x, from.y, from.z + eyeHeight, to.x, to.y, to.z + 0.8);
