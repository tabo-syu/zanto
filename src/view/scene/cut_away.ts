// 切り口。部屋の天井や、頭上の橋など、主人公を隠すものを消す
import { clamp, damp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLACES, inBox } from '../../stage/places';
import { view } from './view_state';
import type { Geometry } from '../../stage/geometry';
import type { Player } from '../../rules/player/player';
import type { Slice } from '../../rules/types';
import type { Region } from '../../stage/types';
import type { Sprite } from '../webgl/renderer';
import type { Point3, Vec2 } from '../../math/vector';
import type { Overhead } from './view_state';

// is something at this place part of the picture? same rules as the shaders: inside the wave the new cut counts, outside still the old one
export const isShown = (x: number, y: number, z: number) => {
  const wave = view.wave,
    tileX = Math.floor(x),
    tileY = Math.floor(y),
    clip =
      view.region === 'slice'
        ? view.sliceClip!
        : Math.hypot(tileX + 0.5 - wave[0], tileY + 0.5 - wave[1]) < wave[2] - 2.5
          ? view.currentClip
          : view.previousClip || view.currentClip,
    index = (tileY * game.level.width + tileX) * 4;
  return (
    !(index >= 0 && index < clip.length) ||
    (z < (clip[index] - 128) / 4 + 0.1 &&
      clip[index + 1] >= 128 &&
      !(clip[index + 1] & 4 && z < (clip[index + 3] - 128) / 4 - 0.8))
  );
};

// Whoever stands close to the side wall of a room leans over its edge, and the wall, cut off higher than he is tall, would slice off his shoulder.
// The strip over the wall is drawn in front of it
export const addFigure = (sprite: Sprite) => {
  const tileX = Math.floor(sprite.x),
    tileY = Math.floor(sprite.y),
    scaleX = sprite.scaleX ?? 1,
    baseX = Math.floor(sprite.x * 16 + 0.5) + sprite.offsetX;
  let from = 0;
  const addUpTo = (to: number, wallTop?: number) => {
    to = clamp(Math.round(to), from, sprite.width);
    if (to > from)
      view.gfx.addSprite({
        ...sprite,
        atlasX: sprite.atlasX + from,
        width: to - from,
        offsetX: sprite.offsetX + from * scaleX,
        wallTop,
      });
    from = to;
  };
  if (view.isIndoors)
    for (const side of [-1, 1]) {
      const index = (tileY * game.level.width + tileX + side) * 4,
        cutHeight = (view.currentClip[index] - 128) / 4;
      // the second bit: a wall of this room, only its cut is drawn
      if (!(view.currentClip[index + 1] & 2) || cutHeight <= sprite.z) continue;
      addUpTo(((tileX + side) * 16 - baseX) / scaleX);
      addUpTo(((tileX + side + 1) * 16 - baseX) / scaleX, cutHeight);
    }
  addUpTo(sprite.width);
};

// Does the ground hide one of these heights over the feet?
export const isOccluded = (point: Point3, heights = [0.4, 1.1]) => {
  const fog = game.objectById.fog;
  for (const offset of [0, -0.22, 0.22])
    for (const height of heights)
      for (let distance = 0.5; distance < 15; distance += 0.5) {
        const x = point.x + offset,
          y = point.y + distance,
          z = point.z + height + distance;
        if (Math.floor(y) === fog.y && z > fog.z + 1.5 && x > fog.minX && x < fog.maxX + 1) continue;
        /* the fog gate is solid but not seen */ if (game.geometry.isSolid(x, y, z - 0.1, z + 0.1) && isShown(x, y, z))
          return true;
      }
  return false;
};

// ------------------------------------------------------------------ the cut-away
// what spans the plaza overhead (the aqueduct, the stairs that lead up to it) is taken away while you walk beneath or behind it, as a ceiling would be. Its shadow stays on the ground
export const OVERHEAD: Overhead = { name: 'over' };
const isBeneathOverhead = (player: Player) => {
  if (game.region || player.dead) return false;
  const isCut = view.region === OVERHEAD,
    margin = isCut ? 0.9 : 0;
  const overhead = PLACES.overhead,
    [minX, maxX, minY, maxY] = overhead.plaza;
  if (player.z > overhead.pit[4] && player.z < overhead.pit[5]) return inBox(player, overhead.pit, margin);
  if (player.z > overhead.below) return false;
  return (
    inBox(player, [minX, maxX, minY - margin * 0.6, maxY], margin) ||
    inBox(player, [overhead.stairs[0] - margin, overhead.stairs[1], overhead.stairs[2], overhead.stairs[3]])
  );
};
const overheadClip = () => {
  if (view.overheadClip) return view.overheadClip;
  const { width, height } = game.level,
    clip = (view.overheadClip = view.outdoorClip.slice()),
    marks = new Uint8Array(width * height),
    encode = (height: number) => Math.floor(height * 4 + 128 + 1e-3),
    isPier = (index: number) =>
      game.geometry.columns[index].some((span) => !span.dynamic && !span.ghost && span.bottom < 2 && span.top > 6);
  game.geometry.each(...PLACES.overhead.bridgeTiles, (x, y, column, index) => {
    marks[index] = isPier(index) ? 2 : 1;
    clip[index * 4] = encode(column.some((span) => !span.dynamic && span.top > 2.5 && span.top < 6.5) ? 6.75 : 2.5);
  }); // the small house under it stays whole
  game.geometry.each(...PLACES.overhead.stairTiles, (x, y, column, index) => {
    marks[index] = isPier(index) || (y < PLACES.overhead.stairWall[1] && y > PLACES.overhead.stairWall[0]) ? 2 : 1;
    clip[index * 4] = encode(2.5);
  });
  for (let index = width; index < width * height - width; index++)
    if (marks[index] === 2) {
      const edgeBit = (index: number, bit: number) => (marks[index] === 2 ? 0 : bit);
      clip[index * 4 + 2] =
        edgeBit(index - width, 1) |
        edgeBit(index + 1, 2) |
        edgeBit(index + width, 4) |
        edgeBit(index - 1, 8) |
        edgeBit(index - width - 1, 16) |
        edgeBit(index - width + 1, 32) |
        edgeBit(index + width + 1, 64) |
        edgeBit(index + width - 1, 128);
    }
  return clip;
};
const stateKey = () => {
  let key = '';
  for (const object of game.objects) if ('span' in object) key += object.span.ghost ? 1 : 0;
  return key + (game.flags.gateOpen ? 1 : 0) + (game.flags.fallLook ? 1 : 0);
};
const clipOf = (region: Region) => {
  const key = stateKey();
  if (view.clipKey !== key) {
    view.clipKey = key;
    view.clips = {};
    view.waitingRegions = game.geometry.regions.slice();
  }
  return (view.clips[region.name] ||= game.geometry.clipMap(region, game.flags));
};
const isRoom = (region: Region | Overhead | null): region is Region => !!region && region !== OVERHEAD;
const storeyOf = (region: Region | Overhead | null): Vec2 =>
  isRoom(region) && region.floor ? [region.last! + 1 - region.floor, region.floor] : [0, 0];
// The heights at which one layer of ground ends and the next begins, in quarters of a tile. Such a seam has no surface of its own: cut exactly there,
// the ground would be missing for a moment and the walls far below would show
const findSeams = (geometry: Geometry) => {
  const seams = new Set<number>();
  for (const column of geometry.columns)
    for (const span of column)
      for (const other of column)
        if (other !== span && Math.abs(other.bottom - span.top) < 0.01) seams.add(span.top * 4);
  return seams;
};
// はしごや昇降台で地下へ移る間は、高さで切る
const cutBySlice = (geometry: Geometry, slice: Slice, high: boolean) => {
  const z = slice.z + 0.9,
    tileCount = game.level.width * game.level.height,
    clip = (view.sliceClip ||= new Uint8Array(tileCount * 4));
  view.seams ||= findSeams(geometry);
  let quarters = Math.floor(z * 4);
  while (view.seams.has(quarters)) quarters--;
  const encodedZ = clamp(quarters + 128, 0, 255);
  for (let i = 0; i < tileCount; i++) {
    clip[i * 4] = encodedZ;
    clip[i * 4 + 1] = 249;
    clip[i * 4 + 2] = 0;
    clip[i * 4 + 3] = 255;
  }
  for (const name of ['fallcave', 'cist', 'shaft', 'grave', 'deep', 'root', 'den', 'burrow', 'drift', 'haul', 'keep'])
    if (!game.seen['r_' + name])
      for (const [i, cell] of geometry.regionByName[name].cells) if (quarters / 4 <= cell.ceiling) clip[i * 4 + 1] = 0;
  /* rooms he has not found yet stay earth where the cut would open them */ if (high)
    for (const [minX, minY, maxX, maxY, top] of PLACES.closedHouses)
      for (let y = minY; y <= maxY; y++) {
        const index = (y * game.level.width + minX) * 4;
        if (top)
          for (let x = 0; x <= maxX - minX; x++) clip[index + x * 4] = Math.max(encodedZ, Math.floor(top * 4 + 128));
        else clip.set(view.outdoorClip.subarray(index, index + (maxX - minX + 1) * 4), index);
      }
  view.gfx.setClip(clip, clip);
  view.wave = [0, 0, 9999, 0];
  view.region = 'slice';
  view.clipped = true;
  view.currentClip = view.previousClip = view.outdoorClip;
};

// 部屋に出入りした時、見せる範囲を切り替える
const switchClip = (region: Region | Overhead | null) => {
  const revealPlace = game.reveal !== view.revealed ? game.reveal : null;
  const clip = isRoom(region) ? clipOf(region) : region ? overheadClip() : view.outdoorClip;
  if (region === view.region && !revealPlace) {
    view.currentClip = clip;
    view.gfx.setClip(clip, null);
  } else {
    const player = game.player;
    view.previousClip = view.quick ? clip : view.currentClip;
    view.previousStorey = view.quick ? storeyOf(region) : view.storey;
    view.wasIndoors = view.quick ? isRoom(region) : view.isIndoors;
    view.storey = storeyOf(region);
    view.isIndoors = isRoom(region);
    view.gfx.setClip(clip, view.previousClip);
    view.quick = 0;
    view.currentClip = clip;
    view.wave = revealPlace ? [...revealPlace, 0, 0] : [player.x, player.y, 0, 0];
    view.revealed = game.reveal;
    view.waveTime = 0;
    if (view.jump) {
      view.wave[2] = 9999;
      view.gfx.setClip(clip, clip);
      view.previousClip = clip;
      view.jump = 0;
    }
  }
  view.region = region;
  view.clipVersion = game.terrainVersion;
};

export const updateClip = (dt: number) => {
  const geometry = game.geometry,
    slice = game.slice,
    high = !!slice && !slice.onLadder && slice.z > -0.95;
  /* above ground the cut must not show the inside of tower and houses before one has been there: on the way down it begins below the pavement, on the way up those stay whole */ if (
    slice &&
    !(high && !slice.rising && !game.sliceUp)
  ) {
    return cutBySlice(geometry, slice, high);
  }
  const region = game.region || (isBeneathOverhead(game.player) ? OVERHEAD : null);
  if (view.region === 'slice') {
    view.region = undefined;
    view.quick = 1;
  }
  if (region !== view.region || game.terrainVersion !== view.clipVersion) {
    switchClip(region);
  } else if (view.jump) view.jump = 0;
  else {
    // これから入る部屋の切り口を、少しずつ作っておく。also on the title, where the world stands still
    view.tick++;
    if (view.waitingRegions.length) {
      if (!(view.tick & 7)) clipOf(view.waitingRegions.pop()!);
    } else if (!(view.tick & 63) && view.clipKey !== stateKey()) clipOf(geometry.regions[0]);
  }
  if (view.wave[2] < 400) {
    view.waveTime += dt;
    view.wave[2] += dt * (10 + view.waveTime * 90);
  }
  view.clipped = !!region || view.wave[2] < 90;
};

export const updateSplit = (playerX: number, playerY: number, playerZ: number, dt: number) => {
  const split = game.level.split,
    isOutside = !game.region,
    isInside =
      isOutside &&
      playerX > split.minX - 0.3 &&
      playerX < split.maxX + 0.3 &&
      playerY > split.minY - 0.4 &&
      playerY < split.maxY + 3.2 &&
      playerZ < 7.9,
    elapsed = view.jumped ? 9 : dt;
  view.splitOpening = damp(view.splitOpening, isInside || game.atBridgeEnd ? 1 : 0, isInside ? 6 : 1.9, elapsed);
  view.splitMist = damp(view.splitMist, isOutside && !isInside && playerZ > -1.6 && playerZ < 6.4 ? 1 : 0, 4, elapsed);
};
