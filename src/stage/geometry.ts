// World geometry: every tile is a column of solid spans [bottom, top] (top may slope). All collision, sight,
// cut-away maps, navigation and the render mesh come from this one structure.
import { clamp } from '../math/numbers';
import type { Collider, Column, NavNode, Region, RegionCell, Span } from './types';

export const FAR_AWAY = 1e6;
type Side = 'n' | 'e' | 's' | 'w';

export class Geometry {
  width: number;
  height: number;
  columns: Column[];
  regions: Region[];
  regionByName: Record<string, Region>;
  emptyColumn: Column;
  roomWalls: Map<number, { bottom: number; top: number; sideTile: string }[]>;
  /** 列ごとの、いちばん高い所。finish が作る */
  declare highest: Float32Array;
  // 敵の歩ける面。buildNav が作る
  declare navNodes: NavNode[];
  declare navNodesAt: (NavNode[] | null)[];
  declare directions: number[][];
  /** ground が最後に見つけた区間 */
  declare lastSpan: Span | null;
  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.columns = Array.from({ length: width * height }, () => []);
    this.regions = [];
    this.regionByName = {};
    this.emptyColumn = [];
    this.roomWalls = new Map(); // index → wall material seen from inside a room
  }
  columnAt(x: number, y: number) {
    return x < 0 || y < 0 || x >= this.width || y >= this.height ? this.emptyColumn : this.columns[y * this.width + x];
  }
  each(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    visit: (x: number, y: number, column: Column, i: number) => void,
  ) {
    for (let y = Math.max(0, minY); y <= Math.min(this.height - 1, maxY); y++)
      for (let x = Math.max(0, minX); x <= Math.min(this.width - 1, maxX); x++)
        visit(x, y, this.columns[y * this.width + x], y * this.width + x);
  }

  // ---- constructive ops
  subtract(column: Span[], bottom: number, top: number, floorTile?: string, wallTile?: string) {
    // remove the volume from bottom to top from a column
    for (let i = column.length - 1; i >= 0; i--) {
      const span = column[i],
        spanTop = span.top + Math.max(0, span.slopeX) + Math.max(0, span.slopeY);
      if (span.bottom >= top - 1e-6 || spanTop <= bottom + 1e-6) continue;
      column.splice(i, 1);
      if (span.bottom < bottom - 1e-6)
        column.push({
          bottom: span.bottom,
          top: bottom,
          slopeX: 0,
          slopeY: 0,
          topTile: floorTile ?? span.topTile,
          sideTile: wallTile ?? span.sideTile,
        });
      if (spanTop > top + 1e-6) column.push({ ...span, bottom: top });
    }
  }
  sort(column: Span[]) {
    column.sort((first, second) => first.bottom - second.bottom);
  }
  box(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    bottom: number,
    top: number,
    topTile: string,
    sideTile: string,
  ) {
    this.each(minX, minY, maxX, maxY, (x, y, column) => {
      this.subtract(column, bottom, top);
      column.push({ bottom, top, slopeX: 0, slopeY: 0, topTile, sideTile });
      this.sort(column);
    });
    return this;
  }
  solid(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    top: number,
    topTile: string,
    sideTile: string,
    base = -34,
  ) {
    return this.box(minX, minY, maxX, maxY, base, top, topTile, sideTile);
  }
  clear(minX: number, minY: number, maxX: number, maxY: number) {
    this.each(minX, minY, maxX, maxY, (x, y, column) => {
      column.length = 0;
    });
    return this;
  }
  carve(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    bottom: number,
    top: number,
    floorTile?: string,
    wallTile?: string,
  ) {
    this.each(minX, minY, maxX, maxY, (x, y, column) => {
      this.subtract(column, bottom, top, floorTile, wallTile);
      this.sort(column);
    });
    return this;
  }
  paint(minX: number, minY: number, maxX: number, maxY: number, z: number, topTile: string, sideTile?: string) {
    this.each(minX, minY, maxX, maxY, (x, y, column) => {
      for (const span of column)
        if (Math.abs(span.top - z) < 0.51) {
          if (topTile) span.topTile = topTile;
          if (sideTile) span.sideTile = sideTile;
        }
    });
    return this;
  }
  // slope rising towards dir from startZ (near edge) to endZ (far edge)
  ramp(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    startZ: number,
    endZ: number,
    dir: Side,
    topTile: string,
    sideTile: string,
    base = -34,
    thickness = 0,
  ) {
    if (topTile === 'slab' || topTile === 'street') topTile = dir === 'n' || dir === 's' ? 'steps' : 'stepsx';
    const length = dir === 'e' || dir === 'w' ? maxX - minX + 1 : maxY - minY + 1,
      slope = (endZ - startZ) / length;
    this.each(minX, minY, maxX, maxY, (x, y, column) => {
      let top = 0,
        slopeX = 0,
        slopeY = 0;
      if (dir === 'e') {
        top = startZ + (x - minX) * slope;
        slopeX = slope;
      }
      if (dir === 'w') {
        top = endZ - (x - minX) * slope;
        slopeX = -slope;
      }
      if (dir === 's') {
        top = startZ + (y - minY) * slope;
        slopeY = slope;
      }
      if (dir === 'n') {
        top = endZ - (y - minY) * slope;
        slopeY = -slope;
      }
      const lowest = Math.min(top, top + slopeX, top + slopeY),
        highest = Math.max(top, top + slopeX, top + slopeY);
      const bottom = thickness ? lowest - thickness : base;
      this.subtract(column, bottom, highest);
      column.push({ bottom, top, slopeX, slopeY, topTile, sideTile });
      this.sort(column);
    });
    return this;
  }

  // ---- interiors (cut-away regions)
  region(name: string, options: Partial<Region> = {}) {
    const region = { id: this.regions.length + 1, name, cells: new Map(), extra: [], dark: 1, ...options };
    this.regions.push(region);
    this.regionByName[name] = region;
    return region;
  }
  room(
    name: string,
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    floor: number,
    ceiling: number,
    floorTile: string,
    wallTile: string,
  ) {
    this.carve(minX, minY, maxX, maxY, floor, ceiling, floorTile);
    if (wallTile)
      this.each(minX, minY, maxX, maxY, (x, y, column, i) => {
        if (!this.roomWalls.has(i)) this.roomWalls.set(i, []);
        this.roomWalls.get(i)!.push({ bottom: floor, top: ceiling, sideTile: wallTile });
      });
    this.addCells(name, minX, minY, maxX, maxY, ceiling, floor);
    return this;
  }
  addCells(name: string, minX: number, minY: number, maxX: number, maxY: number, ceiling: number, bottom = -FAR_AWAY) {
    const region = this.regionByName[name];
    this.each(minX, minY, maxX, maxY, (x, y, column, i) => region.cells.set(i, { ceiling, bottom, floor: 0 }));
    return this;
  }

  // ---- queries (all in tile units, continuous)
  surfaceAt(span: Span, offsetX: number, offsetY: number) {
    return span.top + span.slopeX * offsetX + span.slopeY * offsetY;
  }
  ground(x: number, y: number, z: number, step = 0.42) {
    // highest surface not above z+step
    const tileX = Math.floor(x),
      tileY = Math.floor(y),
      column = this.columnAt(tileX, tileY),
      offsetX = x - tileX,
      offsetY = y - tileY;
    let best = -FAR_AWAY,
      bestSpan = null;
    for (const span of column) {
      if (span.ghost) continue;
      const surface = span.top + span.slopeX * offsetX + span.slopeY * offsetY;
      if (surface <= z + step && surface > best) {
        best = surface;
        bestSpan = span;
      }
    }
    this.lastSpan = bestSpan;
    return best;
  }
  ceiling(x: number, y: number, z: number) {
    // lowest span bottom above z
    const column = this.columnAt(Math.floor(x), Math.floor(y));
    let best = FAR_AWAY;
    for (const span of column) if (!span.ghost && span.bottom >= z - 0.05 && span.bottom < best) best = span.bottom;
    return best;
  }
  isSolid(x: number, y: number, bottom: number, top: number) {
    // is there matter between bottom and top at this point
    const tileX = Math.floor(x),
      tileY = Math.floor(y),
      column = this.columnAt(tileX, tileY),
      offsetX = x - tileX,
      offsetY = y - tileY;
    for (const span of column)
      if (!span.ghost && span.bottom < top && span.top + span.slopeX * offsetX + span.slopeY * offsetY > bottom)
        return true;
    return false;
  }
  hasLineOfSight(fromX: number, fromY: number, fromZ: number, toX: number, toY: number, toZ: number, stepLength = 0.3) {
    const distance = Math.hypot(toX - fromX, toY - fromY, toZ - fromZ),
      steps = Math.ceil(distance / stepLength);
    for (let i = 1; i < steps; i++) {
      const ratio = i / steps;
      const z = fromZ + (toZ - fromZ) * ratio;
      if (this.isSolid(fromX + (toX - fromX) * ratio, fromY + (toY - fromY) * ratio, z - 0.02, z + 0.02)) return false;
    }
    return true;
  }
  // push a vertical cylinder out of walls. returns true if touched
  collide(body: Collider, step = 0.42) {
    let hit = false;
    const radius = body.radius;
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      const minX = Math.floor(body.x - radius),
        maxX = Math.floor(body.x + radius),
        minY = Math.floor(body.y - radius),
        maxY = Math.floor(body.y + radius);
      let deepest = 0,
        pushX = 0,
        pushY = 0;
      for (let tileY = minY; tileY <= maxY; tileY++)
        for (let tileX = minX; tileX <= maxX; tileX++) {
          const nearestX = clamp(body.x, tileX, tileX + 1),
            nearestY = clamp(body.y, tileY, tileY + 1);
          const deltaX = body.x - nearestX,
            deltaY = body.y - nearestY,
            squaredDistance = deltaX * deltaX + deltaY * deltaY;
          if (squaredDistance >= radius * radius) continue;
          const column = this.columnAt(tileX, tileY);
          let blocked = false;
          for (const span of column) {
            if (span.ghost) continue;
            const surface = span.top + span.slopeX * (nearestX - tileX) + span.slopeY * (nearestY - tileY);
            if (span.bottom < body.z + body.height && surface > body.z + step) {
              blocked = true;
              break;
            }
          }
          if (!blocked) continue;
          if (squaredDistance > 1e-9) {
            const distance = Math.sqrt(squaredDistance),
              depth = radius - distance;
            if (depth > deepest) {
              deepest = depth;
              pushX = (deltaX / distance) * depth;
              pushY = (deltaY / distance) * depth;
            }
          } else {
            // centre inside the tile: leave by the nearest open side
            const exits = [
              [tileX - radius - body.x, 0],
              [tileX + 1 + radius - body.x, 0],
              [0, tileY - radius - body.y],
              [0, tileY + 1 + radius - body.y],
            ];
            let nearestExit = null,
              nearestDistance = 9;
            for (const exit of exits) {
              const exitDistance = Math.abs(exit[0] + exit[1]);
              const exitX = body.x + exit[0],
                exitY = body.y + exit[1];
              if (exitDistance < nearestDistance && !this.isSolid(exitX, exitY, body.z + step, body.z + body.height)) {
                nearestDistance = exitDistance;
                nearestExit = exit;
              }
            }
            if (nearestExit) {
              deepest = 9;
              pushX = nearestExit[0];
              pushY = nearestExit[1];
            }
          }
        }
      if (deepest > 0) {
        body.x += pushX;
        body.y += pushY;
        moved = hit = true;
        body.pushX = pushX;
        body.pushY = pushY;
      }
      if (!moved) break;
    }
    return hit;
  }

  // ---- finishing: sky exposure, region floors
  finish() {
    const { width, height } = this;
    for (const region of this.regions)
      for (const [i, cell] of region.cells) {
        let floor = -FAR_AWAY,
          groundFloor = -FAR_AWAY;
        for (const span of this.columns[i]) {
          const surface = this.surfaceAt(span, 0.5, 0.5);
          if (surface < cell.ceiling - 0.3 && surface > floor) floor = surface;
          if (
            surface < cell.ceiling - 0.3 &&
            surface > groundFloor &&
            (span.bottom < -30 || span.bottom < groundFloor + 1.2)
          )
            groundFloor = surface;
        }
        cell.floor = floor;
        cell.groundFloor = groundFloor > -FAR_AWAY ? groundFloor : floor;
      }
    // open sky per column top: height of the highest thing
    this.highest = new Float32Array(width * height).fill(-FAR_AWAY);
    for (let i = 0; i < width * height; i++)
      for (const span of this.columns[i])
        if (!span.dynamic)
          this.highest[i] = Math.max(this.highest[i], span.top + Math.max(0, span.slopeX) + Math.max(0, span.slopeY));
  }
  sky(x: number, y: number, z: number) {
    // 0..1, how much sky a surface point sees
    let visible = 0,
      total = 0;
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        const tileX = x + i,
          tileY = y + j;
        if (tileX < 0 || tileY < 0 || tileX >= this.width || tileY >= this.height) continue;
        const weight = 1 / (1 + i * i + j * j),
          wallHeight = this.highest[tileY * this.width + tileX] - z;
        total += weight;
        visible +=
          wallHeight < 0.6
            ? weight
            : weight * clamp(1 - (wallHeight - 0.6) / (3 + Math.hypot(i, j) * 4), 0, 1) * (i || j ? 0.8 : 0);
      }
    return total ? clamp((visible / total) * 1.12, 0, 1) : 1;
  }
  regionAt(x: number, y: number, z: number) {
    const i = Math.floor(y) * this.width + Math.floor(x);
    let best = null,
      lowestCeiling = FAR_AWAY;
    for (const region of this.regions) {
      const cell = region.cells.get(i);
      if (
        cell &&
        z < cell.ceiling + 0.3 &&
        z > (region.deep ? cell.bottom : Math.max(cell.bottom, cell.floor - 6)) - 1.2 &&
        cell.ceiling < lowestCeiling
      ) {
        lowestCeiling = cell.ceiling;
        best = region;
      }
    }
    return best;
  }
  // 切り口と部屋の床の境目に、ふちの線を引く向き
  cutEdges(width: number, height: number, out: Uint8Array, visible: Uint8Array, cells: Map<number, RegionCell>) {
    // edge mask between cut wall and room floor: N,E,S,W
    // (pillars inside a room that go up through its ceiling get the same outline as the walls)
    const pillars = new Uint8Array(width * height);
    for (const [i, cell] of cells)
      if (
        this.columns[i].some(
          (span) => !span.dynamic && !span.ghost && span.bottom < cell.ceiling - 0.3 && span.top > cell.ceiling - 0.05,
        )
      )
        pillars[i] = 1;
    const isRoom = (index: number) => visible[index] && !pillars[index];
    for (let y = 1; y < height - 1; y++)
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        if (isRoom(i)) continue;
        out[i * 4 + 2] =
          (isRoom(i - width) ? 1 : 0) |
          (isRoom(i + 1) ? 2 : 0) |
          (isRoom(i + width) ? 4 : 0) |
          (isRoom(i - 1) ? 8 : 0) |
          (isRoom(i - width - 1) ? 16 : 0) |
          (isRoom(i - width + 1) ? 32 : 0) |
          (isRoom(i + width + 1) ? 64 : 0) |
          (isRoom(i + width - 1) ? 128 : 0);
      }
  }

  // 部屋の南の岩の切り口は、どれも画面の同じ行に重なり、いちばん手前だけが見える。床に接する切り口の線を、手前にも引く
  lineAlongFloor(out: Uint8Array, visible: Uint8Array, firstCut: Int32Array, limitAt: (index: number) => number) {
    for (let i = 0; i < firstCut.length; i++)
      if (firstCut[i] && !visible[i] && !visible[firstCut[i]] && out[i * 4] === limitAt(i))
        out[i * 4 + 2] |= out[firstCut[i] * 4 + 2] & 49;
  }

  // 部屋の外の空き。部屋から空きをたどって 4 マスまで
  openAir(
    width: number,
    height: number,
    visible: Uint8Array,
    seen: Uint8Array,
    cells: Map<number, RegionCell>,
    airAt: (index: number, z: number) => boolean,
    topAt: (index: number, z: number) => number,
  ) {
    let queue = [];
    for (const [i, cell] of cells) if (airAt(i, cell.floor + 1)) queue.push([i, cell.floor + 1]);
    for (let step = 0; step < 4 && queue.length; step++) {
      const next = [];
      for (const [i, z] of queue)
        for (const index of [i - 1, i + 1, i - width, i + width])
          if (index >= 0 && index < width * height && !visible[index] && !seen[index] && airAt(index, z)) {
            seen[index] = topAt(index, z) > z - 4.2 ? 2 : 1;
            next.push([index, z]);
          }
      queue = next;
    }
  }

  // clip height + reveal per tile, RGBA8: R = clip z*4+128, G = reveal, B = edge mask of cut surface, A = light blocker height
  clipMap(region: Region | null, flags: Record<string, number>) {
    const { width, height } = this,
      out = new Uint8Array(width * height * 4);
    const encode = (z: number) => clamp(Math.floor(z * 4 + 128 + 1e-3), 0, 255);
    if (!region) {
      for (let i = 0; i < width * height; i++) {
        out[i * 4] = 255;
        out[i * 4 + 1] = 249;
        out[i * 4 + 3] = 255;
      }
      return out;
    }
    const heightLimit = new Float32Array(width * height).fill(FAR_AWAY),
      reveal = new Float32Array(width * height),
      ceilingLimit = new Float32Array(width * height).fill(FAR_AWAY);
    const visible = new Uint8Array(width * height),
      eyeHeight = new Float32Array(width * height),
      seen = new Uint8Array(width * height),
      wall = new Uint8Array(width * height),
      firstCut = new Int32Array(width * height);
    let lowestFloor = FAR_AWAY;
    // a rock pillar that reaches the ceiling is wall like any other wall: cut at the floor and outlined, so that it cannot be taken for a pit
    const cells = region.pillars
      ? new Map(
          [...region.cells].filter(
            ([i, cell]) =>
              !this.columns[i].some(
                (span) =>
                  !span.dynamic && !span.ghost && span.bottom < cell.floor + 0.5 && span.top > cell.ceiling - 0.3,
              ),
          ),
        )
      : region.cells;
    for (const [i, cell] of cells) {
      visible[i] = 1;
      lowestFloor = Math.min(lowestFloor, cell.floor);
    }
    for (const [i, cell] of cells) {
      const x = i % width,
        y = (i / width) | 0;
      for (
        let step = 1, stepCount = Math.max(12, Math.ceil(cell.ceiling - cell.floor) + 1);
        step <= stepCount && y + step < height;
        step++
      ) {
        const index = i + step * width;
        if (visible[index]) continue;
        const limit = Math.max(cell.floor, region.floor ?? -99) + step - 1 + 0.3;
        if (limit < heightLimit[index]) {
          heightLimit[index] = limit;
          firstCut[index] = i + width;
        }
      }
      for (let offsetY = -4; offsetY <= 4; offsetY++)
        for (let offsetX = -4; offsetX <= 4; offsetX++) {
          const tileX = x + offsetX,
            tileY = y + offsetY;
          if (tileX < 0 || tileY < 0 || tileX >= width || tileY >= height) continue;
          const index = tileY * width + tileX;
          if (visible[index]) continue;
          const distance = Math.max(Math.abs(offsetX), Math.abs(offsetY));
          const strength = distance <= 1 ? 1 : distance === 2 ? 0.55 : distance === 3 ? 0.22 : 0.06;
          if (strength > reveal[index]) {
            reveal[index] = strength;
            eyeHeight[index] = cell.floor + 1;
          }
          if (distance <= 2 || ceilingLimit[index] === FAR_AWAY)
            ceilingLimit[index] = Math.min(ceilingLimit[index], cell.ceiling);
        }
    }
    // open air next to a room belongs to the picture only where the room really opens onto it: walk outwards through the air, four tiles at most
    const airAt = (index: number, z: number) => {
        for (const span of this.columns[index])
          if (!span.ghost && !span.lift && span.bottom < z && span.top > z) return false;
        return true;
      },
      topAt = (index: number, z: number) => {
        let top = -99;
        for (const span of this.columns[index])
          if (!span.ghost && !span.lift && span.top <= z + 0.01 && span.top > top) top = span.top;
        return top;
      };
    {
      this.openAir(width, height, visible, seen, cells, airAt, topAt);
    }
    for (let index = 0; index < width * height; index++)
      if (!visible[index] && reveal[index] > 0 && seen[index] !== 2) {
        if (airAt(index, eyeHeight[index])) reveal[index] = 0;
        else {
          const top = Math.max(
            ...this.columns[index]
              .filter((span) => !span.ghost && span.bottom < eyeHeight[index] && span.top > eyeHeight[index])
              .map((span) => span.top),
          );
          if (top < Math.min(heightLimit[index], ceilingLimit[index]) - 0.3) reveal[index] = 0;
          else wall[index] = 2;
        }
      }
    for (let i = 0; i < width * height; i++) {
      let clip, revealHere;
      if (visible[i]) {
        clip = region.cells.get(i)!.ceiling;
        revealHere = 1;
      } else {
        revealHere = reveal[i];
        clip = Math.min(heightLimit[i], revealHere > 0 ? ceilingLimit[i] : lowestFloor);
      }
      out[i * 4] = encode(clip);
      out[i * 4 + 1] = Math.round(revealHere * 255);
      // blocker: top of the span that stands in the room at this tile
      out[i * 4 + 3] = visible[i]
        ? encode(
            region.solid || region.cells.get(i)!.solid ? region.cells.get(i)!.floor : region.cells.get(i)!.groundFloor!,
          )
        : seen[i] === 2
          ? encode(topAt(i, eyeHeight[i] || 0))
          : 255;
    }
    for (const area of region.extra)
      if (!area.flag || flags[area.flag])
        this.each(area.minX, area.minY, area.maxX, area.maxY, (x, y, cell, i) => {
          if (!visible[i]) {
            seen[i] = 3;
            wall[i] = 0;
            out[i * 4] = encode(area.clip ?? 31);
            out[i * 4 + 1] = Math.round((area.reveal ?? 1) * 255);
            out[i * 4 + 3] = encode(area.z ?? 0);
          }
        });
    this.cutEdges(width, height, out, visible, cells);
    this.lineAlongFloor(out, visible, firstCut, (index) => encode(heightLimit[index]));
    // the two lowest bits of the reveal. 1: the south face of this column may be seen, 2: solid wall at room height, only its cut is drawn and nothing below it, 4: nothing below the floor (channel A) either
    for (let i = 0; i < width * height; i++) {
      const southFace = i + width < width * height && (visible[i + width] || seen[i + width] > 1) ? 1 : 0;
      out[i * 4 + 1] =
        (out[i * 4 + 1] & 248) |
        southFace |
        wall[i] |
        ((visible[i] && (region.solid || region.cells.get(i)!.solid)) || seen[i] === 2 ? 4 : 0);
    }
    return out;
  }

  // ---- navigation: one node per standable surface
  buildNav(clear = 1.7) {
    const { width, height } = this;
    const nodes: NavNode[] = [];
    const nodesAt: (NavNode[] | null)[] = Array.from({ length: width * height }, () => null);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const column = this.columns[y * width + x];
        for (const span of column) {
          if (span.dynamic && !span.navigable) continue;
          if ((span.ghost && !(span.dynamic && span.navigable)) || span.noWalk)
            continue; /* a bridge that is still up gets its nodes too: they are blocked until it lies */
          const z = this.surfaceAt(span, 0.5, 0.5);
          let isClear = true;
          for (const other of column)
            if (
              other !== span &&
              !other.dynamic &&
              !other.ghost &&
              other.bottom < z + clear &&
              this.surfaceAt(other, 0.5, 0.5) > z + 0.05
            ) {
              isClear = false;
              break;
            }
          if (!isClear) continue;
          const node = { id: nodes.length, x, y, z, span, neighbours: [-1, -1, -1, -1], blocked: 0 };
          nodes.push(node);
          (nodesAt[y * width + x] ??= []).push(node);
        }
      }
    const directions = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ];
    for (const node of nodes)
      for (let direction = 0; direction < 4; direction++) {
        const x = node.x + directions[direction][0],
          y = node.y + directions[direction][1];
        if (x < 0 || y < 0 || x >= width || y >= height) continue;
        const candidates = nodesAt[y * width + x];
        if (!candidates) continue;
        const heightHere = this.surfaceAt(
          node.span,
          0.5 + directions[direction][0] * 0.5,
          0.5 + directions[direction][1] * 0.5,
        );
        for (const neighbour of candidates) {
          const heightThere = this.surfaceAt(
            neighbour.span,
            0.5 - directions[direction][0] * 0.5,
            0.5 - directions[direction][1] * 0.5,
          );
          if (Math.abs(heightHere - heightThere) <= 0.42) {
            node.neighbours[direction] = neighbour.id;
            break;
          }
        }
      }
    this.navNodes = nodes;
    this.navNodesAt = nodesAt;
    this.directions = directions;
    return nodes;
  }
  nodeAt(x: number, y: number, z: number, tolerance = 1.2) {
    const tileX = Math.floor(x),
      tileY = Math.floor(y);
    if (tileX < 0 || tileY < 0 || tileX >= this.width || tileY >= this.height) return null;
    const nodes = this.navNodesAt[tileY * this.width + tileX];
    if (!nodes) return null;
    let best = null,
      bestDistance = tolerance;
    for (const node of nodes) {
      const distance = Math.abs(this.surfaceAt(node.span, x - tileX, y - tileY) - z);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = node;
      }
    }
    return best;
  }
}
