// 敵が主人公を追う道
import { game } from './game_state';
import type { Point3, Vec2 } from '../math/vector';

const F = game.flow;
export const updatePathsToPlayer = (dt: number) => {
  F.time -= dt;
  const p = game.player,
    n = game.geometry.nodeAt(p.x, p.y, p.z, 1.3);
  if (!n || (n.id === F.node && F.time > 0)) return;
  F.time = 0.5;
  F.node = n.id;
  const N = game.geometry.navNodes;
  if (!F.distance) {
    F.distance = new Int16Array(N.length);
    F.stamp = new Int32Array(N.length);
    F.currentStamp = 0;
    F.queue = new Int32Array(N.length);
  }
  F.currentStamp++;
  let h = 0,
    t = 0;
  F.queue[t++] = n.id;
  F.distance[n.id] = 0;
  F.stamp[n.id] = F.currentStamp;
  while (h < t && t < 2600) {
    const a = N[F.queue[h++]],
      da = F.distance[a.id];
    if (da > 34) break;
    for (let i = 0; i < 4; i++) {
      const b = a.neighbours[i];
      if (b < 0 || F.stamp[b] === F.currentStamp || N[b].blocked) continue;
      F.stamp[b] = F.currentStamp;
      F.distance[b] = da + 1;
      F.queue[t++] = b;
    }
  }
};
export const stepsToPlayer = (e: Point3) => {
  const n = game.geometry.nodeAt(e.x, e.y, e.z, 1.3);
  return n && F.distance && F.stamp[n.id] === F.currentStamp ? F.distance[n.id] : 999;
};
export const directionToPlayer = (e: Point3): Vec2 | null => {
  // unit step towards the player along walkable ground
  const n = game.geometry.nodeAt(e.x, e.y, e.z, 1.3);
  if (!n || !F.distance || F.stamp[n.id] !== F.currentStamp) return null;
  let b = null,
    bd = F.distance[n.id];
  const N = game.geometry.navNodes;
  for (let i = 0; i < 4; i++) {
    const m = n.neighbours[i];
    if (m >= 0 && !N[m].blocked && F.stamp[m] === F.currentStamp && F.distance[m] < bd) {
      bd = F.distance[m];
      b = N[m];
    }
  }
  if (!b) return null;
  const dx = b.x + 0.5 - e.x,
    dy = b.y + 0.5 - e.y,
    d = Math.hypot(dx, dy) || 1;
  return [dx / d, dy / d];
};
export const canSee = (a: Point3, b: Point3, h = 1) =>
  game.geometry.hasLineOfSight(a.x, a.y, a.z + h, b.x, b.y, b.z + 0.8);
