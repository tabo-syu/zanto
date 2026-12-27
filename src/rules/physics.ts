// 体の動きと、足元の地面、水、きのこ
import { PLACES as PL } from '../stage/places';
import { game } from './game_state';
import type { Body, MoveResult } from './types';
import type { Solid, Prop } from '../stage/types';
import type { Point3 } from '../math/vector';

export const GRAVITY = 30;
const STEP = 0.42;

export const addSolid = (s: Solid): Solid => {
  const x0 = Math.floor(s.x - s.radius),
    x1 = Math.floor(s.x + s.radius),
    y0 = Math.floor(s.y - s.radius),
    y1 = Math.floor(s.y + s.radius);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) (game.solidsAt[y * game.geometry.width + x] ??= []).push(s);
  return s;
};
const hitSolids = (e: Body) => {
  const W = game.geometry.width;
  let hit: Solid | null = null;
  const seen: Solid[] = [];
  for (let ty = Math.floor(e.y - e.radius - 0.1); ty <= Math.floor(e.y + e.radius + 0.1); ty++)
    for (let tx = Math.floor(e.x - e.radius - 0.1); tx <= Math.floor(e.x + e.radius + 0.1); tx++) {
      const l = game.solidsAt[ty * W + tx];
      if (!l) continue;
      for (const s of l) {
        if (s.dead || seen.includes(s)) continue;
        seen.push(s);
        if (e.z > s.z + s.height - 0.3 || e.z + e.height < s.z) continue;
        const dx = e.x - s.x,
          dy = e.y - s.y,
          d = Math.hypot(dx, dy),
          m = e.radius + s.radius;
        if (d < m) {
          if (d < 1e-4) {
            e.y += 0.01;
            continue;
          }
          e.x += (dx / d) * (m - d);
          e.y += (dy / d) * (m - d);
          hit = s;
        }
      }
    }
  return hit;
};
export const gearAt = (x: number, y: number, z: number) => {
  for (const g of game.gears || []) if (Math.abs(z - g.z) < 0.5 && Math.hypot(x - g.x, y - g.y) < g.radius) return g;
  return null;
};
export const groundAt = (x: number, y: number, z: number, step = STEP) => {
  let g = game.geometry.ground(x, y, z, step);
  const sp = game.geometry.lastSpan;
  for (const q of game.gears || [])
    if (q.z <= z + step && q.z > g && Math.hypot(x - q.x, y - q.y) < q.radius) {
      g = q.z;
      game.geometry.lastSpan = null;
      return g;
    }
  game.geometry.lastSpan = sp;
  return g;
};
// move with sub-steps. A body with `guard` refuses to walk over an edge. returns { edge: the direction of that edge or null, wall: whether it touched one }
export const moveBody = (e: Body, dt: number): MoveResult => {
  const out: MoveResult = { edge: null, wall: 0, land: 0 };
  const L = Math.hypot(e.velocityX, e.velocityY) * dt,
    n = Math.max(1, Math.ceil(L / 0.2));
  const sd = dt / n;
  for (let i = 0; i < n; i++) {
    const ox = e.x,
      oy = e.y;
    e.x += e.velocityX * sd;
    e.y += e.velocityY * sd;
    if (game.geometry.collide(e)) out.wall = 1;
    const so = hitSolids(e);
    if (so) {
      out.wall = 1;
      out.solid = so;
      if (game.geometry.collide(e)) out.wall = 1;
    }
    if (e.guard && !e.air) {
      const pl = e === game.player,
        ok = (x: number, y: number) => {
          const g = groundAt(x, y, e.z);
          return g > e.z - 0.62 && !(pl && deepWaterAt(x, y, g + 0.01) !== null);
        }; // deep water counts as an edge: you have to mean it
      if (!ok(e.x, e.y)) {
        const mx = e.x - ox,
          my = e.y - oy;
        let nx = 0,
          ny = 0;
        if (ok(e.x, oy) && Math.abs(mx) > 1e-5) {
          e.y = oy;
          ny = Math.sign(my);
        } else if (ok(ox, e.y) && Math.abs(my) > 1e-5) {
          e.x = ox;
          nx = Math.sign(mx);
        } else {
          e.x = ox;
          e.y = oy;
          nx = Math.sign(mx);
          ny = Math.sign(my);
        }
        out.edge = [nx, ny];
      }
    }
    // vertical
    const g = groundAt(e.x, e.y, e.z);
    if (!e.air) {
      if (g > e.z - 0.5) {
        e.z = g;
        e.velocityZ = 0;
      } else if (e.float) {
        /* dashing over a gap */
      } else {
        e.air = 1;
        e.fallStartZ = e.z;
        e.velocityZ = Math.min(e.velocityZ || 0, 0);
      }
    }
    if (e.air) {
      e.velocityZ -= GRAVITY * sd;
      if (e.velocityZ < -26) e.velocityZ = -26;
      const nz = e.z + e.velocityZ * sd;
      const g2 = groundAt(e.x, e.y, e.z, 0.12);
      if (e.velocityZ <= 0 && nz <= g2) {
        e.z = g2;
        e.air = 0;
        out.land = Math.max(0.001, e.fallStartZ! - g2);
        out.velocityZ = e.velocityZ;
        e.velocityZ = 0;
      } else {
        e.z = nz;
        if (e.velocityZ > 0) {
          const c = game.geometry.ceiling(e.x, e.y, e.z + e.height * 0.8);
          if (c < e.z + e.height) e.velocityZ = 0;
        }
      }
    }
  }
  if (!e.air) {
    const gr = gearAt(e.x, e.y, e.z);
    if (gr) {
      const a = gr.spinSpeed * dt,
        dx = e.x - gr.x,
        dy = e.y - gr.y,
        c = Math.cos(a),
        s = Math.sin(a);
      e.x = gr.x + dx * c - dy * s;
      e.y = gr.y + dx * s + dy * c;
      if (e.dir !== undefined) e.dir += a;
    }
  }
  return out;
};
export const deepWaterAt = (x: number, y: number, z: number): number | null => {
  if (z < PL.graveRoof) return null;
  /* the graves lie under the river */ const id = game.level.wet.get(
    Math.floor(y) * game.geometry.width + Math.floor(x),
  );
  if (id === undefined) return null;
  const w = game.water;
  if (!w.filled[id] || id === 3) return null;
  const f = game.geometry.ground(x, y, z, 0.5);
  return z < w.z[id] - 0.2 && w.z[id] - f > 1.1 ? w.z[id] : null;
};
export const wadingDepth = (x: number, y: number, z: number) => {
  let id = game.level.wet.get(Math.floor(y) * game.geometry.width + Math.floor(x));
  if (id !== 2 && z < PL.river + 1 && z > PL.river - 0.2) id = game.level.shore(x, y) > 0.5 ? 0 : undefined;
  if (id === undefined || !game.water.filled[id] || (id === 3 && z < 1.4)) return 0;
  const d = game.water.z[id] - z;
  return d > 0.02 && d < 1.3 ? d : 0;
};

// what a drop costs
// the big mushrooms of the gorge catch whoever falls on them, and throw him up once more
export const mushroomAt = (x: number, y: number, z: number): Prop | null => {
  for (const q of game.level.mushrooms || [])
    if (Math.hypot(x - q.x, y - q.y) < 1.25 && z > q.z - 0.3 && z < q.z + 2.7) return q;
  return null;
};
export const mushroomAhead = (p: Point3, nx: number, ny: number): Prop | null => {
  for (const q of game.level.mushrooms || []) {
    const dx = q.x - p.x,
      dy = q.y - p.y,
      f = dx * nx + dy * ny;
    if (
      q.z + 2.4 < p.z &&
      p.z - q.z < (q.catchHeight || 11) &&
      f > 0.7 &&
      f < 4.1 &&
      Math.abs(dx * ny - dy * nx) < 0.95
    )
      return q;
  }
  return null;
};
// the gorge lies under mist for whoever looks down from the west: no mark, no promise. After the first visit the marks tell the truth there too
export const isHiddenByMist = (p: Point3, g: number) =>
  !game.region && !game.seen.canyon && p.x < PL.pastBridge && p.z > -7.5 && g < -10;
export const fallDamage = (h: number, x: number, y: number, z: number) => {
  const isSoft = (game.level.soft || []).some(
    (q) => x >= q.minX && x < q.maxX && y >= q.minY && y < q.maxY && Math.abs(z - q.z) < 0.6,
  );
  if (isSoft || mushroomAt(x, y, z)) return 0;
  const free = 3.2 + (wadingDepth(x, y, z) > 0.1 ? 1.2 : 0);
  return h > free ? Math.round(14 * (h - free)) : 0;
};

const SURF: Record<string, string> = {
  slab: 'stone',
  street: 'stone',
  roof: 'tile',
  planky: 'wood',
  plankx: 'wood',
  metal: 'metal',
  grass: 'grass',
  rock: 'stone',
  sand: 'dirt',
  dirt: 'dirt',
  mud: 'mud',
  intile: 'stone',
};
export const surfaceUnder = (e: Point3) => {
  if (wadingDepth(e.x, e.y, e.z) > 0.02) return 'water';
  if (isInMud(e.x, e.y, e.z)) return 'mud';
  game.geometry.ground(e.x, e.y, e.z);
  const s = game.geometry.lastSpan;
  return s ? SURF[s.topTile!] || 'stone' : 'metal';
};
export const isInMud = (x: number, y: number, z: number) =>
  Math.abs(z - PL.river) < 0.3 &&
  game.level.mud.some(
    (m) => !(y < m[4] && Math.abs(x - m[0]) < 2) && Math.hypot((x - m[0]) / m[2], (y - m[1]) / m[3]) < 0.92,
  );
