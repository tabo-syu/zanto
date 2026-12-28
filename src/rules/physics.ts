// 体の動きと、足元の地面、水、きのこ
import { PLACES } from '../stage/places';
import { game } from './game_state';
import type { Body, MoveResult } from './types';
import type { Solid, Prop } from '../stage/types';
import type { Area, Point3 } from '../math/vector';

export const GRAVITY = 30;
const STEP = 0.42;

export const addSolid = (solid: Solid): Solid => {
  const minX = Math.floor(solid.x - solid.radius),
    maxX = Math.floor(solid.x + solid.radius),
    minY = Math.floor(solid.y - solid.radius),
    maxY = Math.floor(solid.y + solid.radius);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) (game.solidsAt[y * game.geometry.width + x] ??= []).push(solid);
  return solid;
};
const hitSolids = (body: Body) => {
  const width = game.geometry.width;
  let hit: Solid | null = null;
  const checked: Solid[] = [];
  for (let tileY = Math.floor(body.y - body.radius - 0.1); tileY <= Math.floor(body.y + body.radius + 0.1); tileY++)
    for (let tileX = Math.floor(body.x - body.radius - 0.1); tileX <= Math.floor(body.x + body.radius + 0.1); tileX++) {
      const solids = game.solidsAt[tileY * width + tileX];
      if (!solids) continue;
      for (const solid of solids) {
        if (solid.dead || checked.includes(solid)) continue;
        checked.push(solid);
        if (body.z > solid.z + solid.height - 0.3 || body.z + body.height < solid.z) continue;
        const deltaX = body.x - solid.x,
          deltaY = body.y - solid.y,
          distance = Math.hypot(deltaX, deltaY),
          reach = body.radius + solid.radius;
        if (distance < reach) {
          if (distance < 1e-4) {
            body.y += 0.01;
            continue;
          }
          body.x += (deltaX / distance) * (reach - distance);
          body.y += (deltaY / distance) * (reach - distance);
          hit = solid;
        }
      }
    }
  return hit;
};
export const gearAt = (x: number, y: number, z: number) => {
  for (const gear of game.gears || [])
    if (Math.abs(z - gear.z) < 0.5 && Math.hypot(x - gear.x, y - gear.y) < gear.radius) return gear;
  return null;
};
export const groundAt = (x: number, y: number, z: number, step = STEP) => {
  let ground = game.geometry.ground(x, y, z, step);
  const span = game.geometry.lastSpan;
  for (const gear of game.gears || [])
    if (gear.z <= z + step && gear.z > ground && Math.hypot(x - gear.x, y - gear.y) < gear.radius) {
      ground = gear.z;
      game.geometry.lastSpan = null;
      return ground;
    }
  game.geometry.lastSpan = span;
  return ground;
};
// move with sub-steps. A body with `guard` refuses to walk over an edge. returns { edge: the direction of that edge or null, wall: whether it touched one }
export const moveBody = (body: Body, dt: number): MoveResult => {
  const result: MoveResult = { edge: null, wall: 0, land: 0 };
  const distance = Math.hypot(body.velocityX, body.velocityY) * dt,
    steps = Math.max(1, Math.ceil(distance / 0.2));
  const stepTime = dt / steps;
  for (let i = 0; i < steps; i++) {
    const oldX = body.x,
      oldY = body.y;
    body.x += body.velocityX * stepTime;
    body.y += body.velocityY * stepTime;
    if (game.geometry.collide(body)) result.wall = 1;
    const solid = hitSolids(body);
    if (solid) {
      result.wall = 1;
      result.solid = solid;
      if (game.geometry.collide(body)) result.wall = 1;
    }
    if (body.guard && !body.air) {
      const isPlayer = body === game.player,
        canStand = (x: number, y: number) => {
          const ground = groundAt(x, y, body.z);
          return ground > body.z - 0.62 && !(isPlayer && deepWaterAt(x, y, ground + 0.01) !== null);
        }; // deep water counts as an edge: you have to mean it
      if (!canStand(body.x, body.y)) {
        const movedX = body.x - oldX,
          movedY = body.y - oldY;
        let normalX = 0,
          normalY = 0;
        if (canStand(body.x, oldY) && Math.abs(movedX) > 1e-5) {
          body.y = oldY;
          normalY = Math.sign(movedY);
        } else if (canStand(oldX, body.y) && Math.abs(movedY) > 1e-5) {
          body.x = oldX;
          normalX = Math.sign(movedX);
        } else {
          body.x = oldX;
          body.y = oldY;
          normalX = Math.sign(movedX);
          normalY = Math.sign(movedY);
        }
        result.edge = [normalX, normalY];
      }
    }
    // vertical
    const ground = groundAt(body.x, body.y, body.z);
    if (!body.air) {
      if (ground > body.z - 0.5) {
        body.z = ground;
        body.velocityZ = 0;
      } else if (body.float) {
        /* dashing over a gap */
      } else {
        body.air = 1;
        body.fallStartZ = body.z;
        body.velocityZ = Math.min(body.velocityZ || 0, 0);
      }
    }
    if (body.air) {
      body.velocityZ -= GRAVITY * stepTime;
      if (body.velocityZ < -26) body.velocityZ = -26;
      const nextZ = body.z + body.velocityZ * stepTime;
      const landing = groundAt(body.x, body.y, body.z, 0.12);
      if (body.velocityZ <= 0 && nextZ <= landing) {
        body.z = landing;
        body.air = 0;
        result.land = Math.max(0.001, body.fallStartZ! - landing);
        result.velocityZ = body.velocityZ;
        body.velocityZ = 0;
      } else {
        body.z = nextZ;
        if (body.velocityZ > 0) {
          const ceiling = game.geometry.ceiling(body.x, body.y, body.z + body.height * 0.8);
          if (ceiling < body.z + body.height) body.velocityZ = 0;
        }
      }
    }
  }
  if (!body.air) {
    const gear = gearAt(body.x, body.y, body.z);
    if (gear) {
      const angle = gear.spinSpeed * dt,
        offsetX = body.x - gear.x,
        offsetY = body.y - gear.y,
        cos = Math.cos(angle),
        sin = Math.sin(angle);
      body.x = gear.x + offsetX * cos - offsetY * sin;
      body.y = gear.y + offsetX * sin + offsetY * cos;
      if (body.dir !== undefined) body.dir += angle;
    }
  }
  return result;
};
export const deepWaterAt = (x: number, y: number, z: number): number | null => {
  if (z < PLACES.graveRoof) return null;
  /* the graves lie under the river */ const id = game.level.wet.get(
    Math.floor(y) * game.geometry.width + Math.floor(x),
  );
  if (id === undefined) return null;
  const water = game.water;
  if (!water.filled[id] || id === 3) return null;
  const bed = game.geometry.ground(x, y, z, 0.5);
  return z < water.z[id] - 0.2 && water.z[id] - bed > 1.1 ? water.z[id] : null;
};
export const wadingDepth = (x: number, y: number, z: number) => {
  let id = game.level.wet.get(Math.floor(y) * game.geometry.width + Math.floor(x));
  if (id !== 2 && z < PLACES.river + 1 && z > PLACES.river - 0.2) id = game.level.shore(x, y) > 0.5 ? 0 : undefined;
  if (id === undefined || !game.water.filled[id] || (id === 3 && z < 1.4)) return 0;
  const depth = game.water.z[id] - z;
  return depth > 0.02 && depth < 1.3 ? depth : 0;
};

// what a drop costs
// the big mushrooms of the gorge catch whoever falls on them, and throw him up once more
export const mushroomAt = (x: number, y: number, z: number): Prop | null => {
  for (const mushroom of game.level.mushrooms || [])
    if (Math.hypot(x - mushroom.x, y - mushroom.y) < 1.25 && z > mushroom.z - 0.3 && z < mushroom.z + 2.7)
      return mushroom;
  return null;
};
export const mushroomAhead = (point: Point3, directionX: number, directionY: number): Prop | null => {
  for (const mushroom of game.level.mushrooms || []) {
    const deltaX = mushroom.x - point.x,
      deltaY = mushroom.y - point.y,
      forward = deltaX * directionX + deltaY * directionY;
    if (
      mushroom.z + 2.4 < point.z &&
      point.z - mushroom.z < (mushroom.catchHeight || 11) &&
      forward > 0.7 &&
      forward < 4.1 &&
      Math.abs(deltaX * directionY - deltaY * directionX) < 0.95
    )
      return mushroom;
  }
  return null;
};
// the gorge lies under mist for whoever looks down from the west: no mark, no promise. After the first visit the marks tell the truth there too
export const isHiddenByMist = (point: Point3, ground: number) =>
  !game.region && !game.seen.canyon && point.x < PLACES.pastBridge && point.z > -7.5 && ground < -10;
const isInArea = (areas: (Area & { z: number })[], x: number, y: number, z: number) =>
  areas.some(
    (area) => x >= area.minX && x < area.maxX && y >= area.minY && y < area.maxY && Math.abs(z - area.z) < 0.6,
  );
export const isOnStakes = (x: number, y: number, z: number) => isInArea(game.level.stakes, x, y, z);
/** 厚いこけか、滝つぼの深い水の上。どんな高さから落ちても無傷ですむ */
export const isOnSoftGround = (x: number, y: number, z: number) => isInArea(game.level.soft, x, y, z);
/** 折れた杭の上に落ちた時の、いちばん小さい被害。体力を 1 度も伸ばしていないと助からない */
const STAKE_DAMAGE = 100;
export const fallDamage = (height: number, x: number, y: number, z: number) => {
  if (isOnSoftGround(x, y, z) || mushroomAt(x, y, z)) return 0;
  const free = 3.2 + (wadingDepth(x, y, z) > 0.1 ? 1.2 : 0);
  if (height <= free) return 0;
  const damage = Math.round(14 * (height - free));
  return isOnStakes(x, y, z) ? Math.max(STAKE_DAMAGE, damage) : damage;
};

const SURFACE_SOUNDS: Record<string, string> = {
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
export const surfaceUnder = (point: Point3) => {
  if (wadingDepth(point.x, point.y, point.z) > 0.02) return 'water';
  if (isInMud(point.x, point.y, point.z)) return 'mud';
  game.geometry.ground(point.x, point.y, point.z);
  const span = game.geometry.lastSpan;
  return span ? SURFACE_SOUNDS[span.topTile!] || 'stone' : 'metal';
};
export const isInMud = (x: number, y: number, z: number) =>
  Math.abs(z - PLACES.river) < 0.3 &&
  game.level.mud.some(
    (pool) =>
      !(y < pool[4] && Math.abs(x - pool[0]) < 2) &&
      Math.hypot((x - pool[0]) / pool[2], (y - pool[1]) / pool[3]) < 0.92,
  );
