// 体の動きと、足元の地面、水、きのこ
import { PLACES as PL } from '../stage/places';
import { G } from './game_state';
import type { Body, MoveResult } from './types';
import type { Solid, Prop } from '../stage/types';
import type { XYZ } from '../math/vector';

export const GRAV = 30;
const STEP = 0.42;

export const addSolid = (s: Solid): Solid => {
  const x0 = Math.floor(s.x - s.r),
    x1 = Math.floor(s.x + s.r),
    y0 = Math.floor(s.y - s.r),
    y1 = Math.floor(s.y + s.r);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) (G.solidAt[y * G.geo.W + x] ??= []).push(s);
  return s;
};
const hitSolids = (e: Body) => {
  const W = G.geo.W;
  let hit: Solid | null = null;
  const seen: Solid[] = [];
  for (let ty = Math.floor(e.y - e.r - 0.1); ty <= Math.floor(e.y + e.r + 0.1); ty++)
    for (let tx = Math.floor(e.x - e.r - 0.1); tx <= Math.floor(e.x + e.r + 0.1); tx++) {
      const l = G.solidAt[ty * W + tx];
      if (!l) continue;
      for (const s of l) {
        if (s.dead || seen.includes(s)) continue;
        seen.push(s);
        if (e.z > s.z + s.h - 0.3 || e.z + e.h < s.z) continue;
        const dx = e.x - s.x,
          dy = e.y - s.y,
          d = Math.hypot(dx, dy),
          m = e.r + s.r;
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
  for (const g of G.gears || []) if (Math.abs(z - g.z) < 0.5 && Math.hypot(x - g.x, y - g.y) < g.r) return g;
  return null;
};
export const groundAt = (x: number, y: number, z: number, step = STEP) => {
  let g = G.geo.ground(x, y, z, step);
  const sp = G.geo.lastSpan;
  for (const q of G.gears || [])
    if (q.z <= z + step && q.z > g && Math.hypot(x - q.x, y - q.y) < q.r) {
      g = q.z;
      G.geo.lastSpan = null;
      return g;
    }
  G.geo.lastSpan = sp;
  return g;
};
// move with sub-steps. e.guard: refuse to walk over an edge. returns {edge:[nx,ny]|null, wall:bool}
export const moveBody = (e: Body, dt: number): MoveResult => {
  const out: MoveResult = { edge: null, wall: 0, land: 0 };
  const L = Math.hypot(e.vx, e.vy) * dt,
    n = Math.max(1, Math.ceil(L / 0.2));
  const sd = dt / n;
  for (let i = 0; i < n; i++) {
    const ox = e.x,
      oy = e.y;
    e.x += e.vx * sd;
    e.y += e.vy * sd;
    if (G.geo.collide(e)) out.wall = 1;
    const so = hitSolids(e);
    if (so) {
      out.wall = 1;
      out.solid = so;
      if (G.geo.collide(e)) out.wall = 1;
    }
    if (e.guard && !e.air) {
      const pl = e === G.player,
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
        e.vz = 0;
      } else if (e.float) {
        /* dashing over a gap */
      } else {
        e.air = 1;
        e.fz = e.z;
        e.vz = Math.min(e.vz || 0, 0);
      }
    }
    if (e.air) {
      e.vz -= GRAV * sd;
      if (e.vz < -26) e.vz = -26;
      const nz = e.z + e.vz * sd;
      const g2 = groundAt(e.x, e.y, e.z, 0.12);
      if (e.vz <= 0 && nz <= g2) {
        e.z = g2;
        e.air = 0;
        out.land = Math.max(0.001, e.fz! - g2);
        out.vz = e.vz;
        e.vz = 0;
      } else {
        e.z = nz;
        if (e.vz > 0) {
          const c = G.geo.ceiling(e.x, e.y, e.z + e.h * 0.8);
          if (c < e.z + e.h) e.vz = 0;
        }
      }
    }
  }
  if (!e.air) {
    const gr = gearAt(e.x, e.y, e.z);
    if (gr) {
      const a = gr.w * dt,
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
  /* the graves lie under the river */ const id = G.L.wet.get(Math.floor(y) * G.geo.W + Math.floor(x));
  if (id === undefined) return null;
  const w = G.water;
  if (!w.on[id] || id === 3) return null;
  const f = G.geo.ground(x, y, z, 0.5);
  return z < w.z[id] - 0.2 && w.z[id] - f > 1.1 ? w.z[id] : null;
};
export const wadingDepth = (x: number, y: number, z: number) => {
  let id = G.L.wet.get(Math.floor(y) * G.geo.W + Math.floor(x));
  if (id !== 2 && z < PL.river + 1 && z > PL.river - 0.2) id = G.L.shore(x, y) > 0.5 ? 0 : undefined;
  if (id === undefined || !G.water.on[id] || (id === 3 && z < 1.4)) return 0;
  const d = G.water.z[id] - z;
  return d > 0.02 && d < 1.3 ? d : 0;
};

// what a drop costs
// the big mushrooms of the gorge catch whoever falls on them, and throw him up once more
export const mushroomAt = (x: number, y: number, z: number): Prop | null => {
  for (const q of G.L.mushes || []) if (Math.hypot(x - q.x, y - q.y) < 1.25 && z > q.z - 0.3 && z < q.z + 2.7) return q;
  return null;
};
export const mushroomAhead = (p: XYZ, nx: number, ny: number): Prop | null => {
  for (const q of G.L.mushes || []) {
    const dx = q.x - p.x,
      dy = q.y - p.y,
      f = dx * nx + dy * ny;
    if (q.z + 2.4 < p.z && p.z - q.z < (q.hi || 11) && f > 0.7 && f < 4.1 && Math.abs(dx * ny - dy * nx) < 0.95)
      return q;
  }
  return null;
};
// the gorge lies under mist for whoever looks down from the west: no mark, no promise. After the first visit the marks tell the truth there too
export const isHiddenByMist = (p: XYZ, g: number) =>
  !G.region && !G.seen.canyon && p.x < PL.pastBridge && p.z > -7.5 && g < -10;
export const fallDamage = (h: number, x: number, y: number, z: number) => {
  const isSoft = (G.L.soft || []).some(
    (q) => x >= q.x0 && x < q.x1 && y >= q.y0 && y < q.y1 && Math.abs(z - q.z) < 0.6,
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
export const surfaceUnder = (e: XYZ) => {
  if (wadingDepth(e.x, e.y, e.z) > 0.02) return 'water';
  if (isInMud(e.x, e.y, e.z)) return 'mud';
  G.geo.ground(e.x, e.y, e.z);
  const s = G.geo.lastSpan;
  return s ? SURF[s.m!] || 'stone' : 'metal';
};
export const isInMud = (x: number, y: number, z: number) =>
  Math.abs(z - PL.river) < 0.3 &&
  G.L.mud.some((m) => !(y < m[4] && Math.abs(x - m[0]) < 2) && Math.hypot((x - m[0]) / m[2], (y - m[1]) / m[3]) < 0.92);
