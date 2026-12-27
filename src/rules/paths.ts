// 敵が主人公を追う道
import { G } from './game_state';
import type { XYZ, Vec2 } from '../math/vector';

const F = G.flow;
export const updatePathsToPlayer = (dt: number) => {
  F.t -= dt;
  const p = G.player,
    n = G.geo.nodeAt(p.x, p.y, p.z, 1.3);
  if (!n || (n.id === F.node && F.t > 0)) return;
  F.t = 0.5;
  F.node = n.id;
  const N = G.geo.nav;
  if (!F.d) {
    F.d = new Int16Array(N.length);
    F.s = new Int32Array(N.length);
    F.k = 0;
    F.q = new Int32Array(N.length);
  }
  F.k++;
  let h = 0,
    t = 0;
  F.q[t++] = n.id;
  F.d[n.id] = 0;
  F.s[n.id] = F.k;
  while (h < t && t < 2600) {
    const a = N[F.q[h++]],
      da = F.d[a.id];
    if (da > 34) break;
    for (let i = 0; i < 4; i++) {
      const b = a.e[i];
      if (b < 0 || F.s[b] === F.k || N[b].block) continue;
      F.s[b] = F.k;
      F.d[b] = da + 1;
      F.q[t++] = b;
    }
  }
};
export const stepsToPlayer = (e: XYZ) => {
  const n = G.geo.nodeAt(e.x, e.y, e.z, 1.3);
  return n && F.d && F.s[n.id] === F.k ? F.d[n.id] : 999;
};
export const directionToPlayer = (e: XYZ): Vec2 | null => {
  // unit step towards the player along walkable ground
  const n = G.geo.nodeAt(e.x, e.y, e.z, 1.3);
  if (!n || !F.d || F.s[n.id] !== F.k) return null;
  let b = null,
    bd = F.d[n.id];
  const N = G.geo.nav;
  for (let i = 0; i < 4; i++) {
    const m = n.e[i];
    if (m >= 0 && !N[m].block && F.s[m] === F.k && F.d[m] < bd) {
      bd = F.d[m];
      b = N[m];
    }
  }
  if (!b) return null;
  const dx = b.x + 0.5 - e.x,
    dy = b.y + 0.5 - e.y,
    d = Math.hypot(dx, dy) || 1;
  return [dx / d, dy / d];
};
export const canSee = (a: XYZ, b: XYZ, h = 1) => G.geo.los(a.x, a.y, a.z + h, b.x, b.y, b.z + 0.8);
