// Turns the column geometry (plus painted decals) into one static vertex buffer, split in chunks for culling.
import { clamp } from '../../math/numbers';
import { MATERIALS } from '../art/tiles';
import { FAR_AWAY } from '../../stage/geometry';
import { PLACES } from '../../stage/places';
import type { Atlas } from '../art/tiles';
import type { Geometry } from '../../stage/geometry';
import type { Decal } from '../../stage/types';
import type { Vec2, Vec3 } from '../../math/vector';

const CHUNK_SIZE = 12;

export class Quads {
  // growing vertex store, 28 bytes per vertex
  /** 頂点の数と、置ける数 */
  count = 0;
  capacity!: number;
  buffer!: ArrayBuffer;
  // buffer を、値の種類ごとに読み書きする窓
  float32!: Float32Array;
  uint16!: Uint16Array;
  int16!: Int16Array;
  uint8!: Uint8Array;
  constructor(capacity = 4096) {
    this.allocate(capacity);
  }
  allocate(capacity: number) {
    const buffer = new ArrayBuffer(capacity * 28);
    if (this.buffer) new Uint8Array(buffer).set(new Uint8Array(this.buffer));
    this.buffer = buffer;
    this.float32 = new Float32Array(buffer);
    this.uint16 = new Uint16Array(buffer);
    this.int16 = new Int16Array(buffer);
    this.uint8 = new Uint8Array(buffer);
    this.capacity = capacity;
  }
  addVertex(
    x: number,
    y: number,
    z: number,
    textureX: number,
    textureY: number,
    tileX: number,
    tileY: number,
    kind: number,
    sky: number,
    baseZ: number,
    edges: number,
    walls: number,
    spare: number,
    spanTop: number,
    spanBottom: number,
  ) {
    if (this.count >= this.capacity) this.allocate(this.capacity * 2);
    const index = this.count++,
      floatIndex = index * 7,
      shortIndex = index * 14,
      byteIndex = index * 28;
    this.float32[floatIndex] = x;
    this.float32[floatIndex + 1] = y;
    this.float32[floatIndex + 2] = z;
    this.uint16[shortIndex + 6] = textureX;
    this.uint16[shortIndex + 7] = textureY;
    this.uint8[byteIndex + 16] = tileX;
    this.uint8[byteIndex + 17] = tileY;
    this.uint8[byteIndex + 18] = kind;
    this.uint8[byteIndex + 19] = clamp(sky * 255, 0, 255);
    this.uint8[byteIndex + 20] = clamp(Math.round(baseZ * 4) + 160, 0, 255);
    this.uint8[byteIndex + 21] = edges;
    this.uint8[byteIndex + 22] = walls;
    this.uint8[byteIndex + 23] = spare;
    this.int16[shortIndex + 12] = Math.round(clamp(spanTop, -500, 500) * 64);
    this.int16[shortIndex + 13] = Math.round(clamp(spanBottom, -500, 500) * 64);
  }
}

// push a horizontal quad with four corner heights
export const addTopQuad = (
  quads: Quads,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
  heights: number[],
  textureX: number,
  textureY: number,
  textureWidth: number,
  textureHeight: number,
  tileX: number,
  tileY: number,
  kind: number,
  sky: number[],
  baseZ: number,
  edges: number,
  walls: number,
) => {
  const spanTop = Math.max(heights[0], heights[1], heights[2], heights[3]);
  quads.addVertex(
    minX,
    minY,
    heights[0],
    textureX,
    textureY,
    tileX,
    tileY,
    kind,
    sky[0],
    baseZ,
    edges,
    walls,
    0,
    spanTop,
    baseZ,
  );
  quads.addVertex(
    maxX,
    minY,
    heights[1],
    textureX + textureWidth,
    textureY,
    tileX,
    tileY,
    kind,
    sky[1],
    baseZ,
    edges,
    walls,
    0,
    spanTop,
    baseZ,
  );
  quads.addVertex(
    maxX,
    maxY,
    heights[2],
    textureX + textureWidth,
    textureY + textureHeight,
    tileX,
    tileY,
    kind,
    sky[2],
    baseZ,
    edges,
    walls,
    0,
    spanTop,
    baseZ,
  );
  quads.addVertex(
    minX,
    maxY,
    heights[3],
    textureX,
    textureY + textureHeight,
    tileX,
    tileY,
    kind,
    sky[3],
    baseZ,
    edges,
    walls,
    0,
    spanTop,
    baseZ,
  );
};
export const addFaceQuad = (
  quads: Quads,
  minX: number,
  maxX: number,
  y: number,
  leftZ: number,
  rightZ: number,
  bottomZ: number,
  textureX: number,
  textureY: number,
  textureWidth: number,
  leftHeight: number,
  rightHeight: number,
  tileX: number,
  tileY: number,
  kind: number,
  sky: number,
  baseZ: number,
  edges: number,
  spanTop: number,
  spanBottom: number,
) => {
  quads.addVertex(minX, y, leftZ, textureX, textureY, tileX, tileY, kind, sky, baseZ, edges, 0, 0, spanTop, spanBottom);
  quads.addVertex(
    maxX,
    y,
    rightZ,
    textureX + textureWidth,
    textureY + (leftHeight - rightHeight),
    tileX,
    tileY,
    kind,
    sky,
    baseZ,
    edges,
    0,
    0,
    spanTop,
    spanBottom,
  );
  quads.addVertex(
    maxX,
    y,
    bottomZ,
    textureX + textureWidth,
    textureY + leftHeight,
    tileX,
    tileY,
    kind,
    sky,
    baseZ,
    edges,
    0,
    0,
    spanTop,
    spanBottom,
  );
  quads.addVertex(
    minX,
    y,
    bottomZ,
    textureX,
    textureY + leftHeight,
    tileX,
    tileY,
    kind,
    sky,
    baseZ,
    edges,
    0,
    0,
    spanTop,
    spanBottom,
  );
};

/** 頂点の列のうち、一区画の分。残りは画面の上での範囲 */
interface Chunk {
  start: number;
  count: number;
  minX: number;
  maxX: number;
}
export interface MeshData {
  vertices: Uint8Array;
  indices: Uint32Array;
  chunks: (Chunk & { minScreenY: number; maxScreenY: number })[];
  /** 日の影のための三角形 */
  shadowVertices: Float32Array;
  shadowChunks: (Chunk & { minY: number; maxY: number })[];
  vertexCount: number;
}
export const buildMesh = (geometry: Geometry, decals: Decal[], atlas: Atlas): MeshData => {
  const { width, height } = geometry,
    chunks: { base: Quads; decals: Quads; shadow: number[] }[] = [],
    chunksAcross = Math.ceil(width / CHUNK_SIZE),
    chunksDown = Math.ceil(height / CHUNK_SIZE);
  for (let i = 0; i < chunksAcross * chunksDown; i++)
    chunks.push({ base: new Quads(1024), decals: new Quads(256), shadow: [] });
  const chunkOf = (x: number, y: number) =>
    chunks[
      Math.floor(clamp(y, 0, height - 1) / CHUNK_SIZE) * chunksAcross + Math.floor(clamp(x, 0, width - 1) / CHUNK_SIZE)
    ];
  let shadow: number[]; // triangles for the sun map, kept per block
  const addShadowQuad = (first: Vec3, second: Vec3, third: Vec3, fourth: Vec3) => {
    shadow.push(...first, ...second, ...third, ...first, ...third, ...fourth);
  };
  const skyCache = new Map<number, number>();
  const skyAt = (x: number, y: number, z: number) => {
    const key = (y * width + x) * 1024 + Math.round((z + 40) * 4);
    let sky = skyCache.get(key);
    if (sky === undefined) {
      sky = geometry.sky(x, y, z);
      skyCache.set(key, sky);
    }
    return sky;
  };
  const relationAt = (x: number, y: number, edgeX: number, edgeY: number, z: number) => {
    // neighbour relation at a shared edge point: 1 = wall, -1 = drop, 0 = level
    const column = geometry.columnAt(x, y);
    let ground = -FAR_AWAY;
    for (const span of column) {
      if (span.dynamic || span.ghost) continue;
      const top = geometry.surfaceAt(span, edgeX, edgeY);
      if (span.bottom < z + 1.2 && top > z + 0.45) return 1;
      if (top <= z + 0.45 && top > ground) ground = top;
    }
    return ground < z - 0.3 ? -1 : 0;
  };
  const isOverhead = (x: number, y: number) =>
    [PLACES.overhead.bridgeTiles, PLACES.overhead.stairTiles].some(
      ([minX, minY, maxX, maxY]) => x >= minX && x <= maxX && y >= minY && y <= maxY,
    );
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const column = geometry.columns[y * width + x];
      if (!column.length) continue;
      const chunk = chunkOf(x, y),
        quads = chunk.base;
      shadow = chunk.shadow;
      for (let spanIndex = 0; spanIndex < column.length; spanIndex++) {
        const span = column[spanIndex];
        if (span.dynamic || span.ghost) continue;
        const corners = [
            span.top,
            span.top + span.slopeX,
            span.top + span.slopeX + span.slopeY,
            span.top + span.slopeY,
          ],
          highest = Math.max(...corners);
        // top surface (hidden when another span rests on it)
        let covered = false;
        for (const other of column)
          if (
            other !== span &&
            !other.dynamic &&
            !other.ghost &&
            other.bottom <= span.top + 0.01 &&
            geometry.surfaceAt(other, 0.5, 0.5) > span.top + 0.01
          )
            covered = true;
        if (span.top > -33) {
          const tile = MATERIALS[span.topTile ?? 'slab'] || MATERIALS.slab,
            textureX = tile.atlasX + (x & 7) * 16,
            textureY = tile.atlasY + (y & 7) * 16;
          let drops = 0,
            walls = 0;
          const centerZ = geometry.surfaceAt(span, 0.5, 0.5),
            north = relationAt(x, y - 1, 0.5, 1, geometry.surfaceAt(span, 0.5, 0)),
            east = relationAt(x + 1, y, 0, 0.5, geometry.surfaceAt(span, 1, 0.5)),
            south = relationAt(x, y + 1, 0.5, 0, geometry.surfaceAt(span, 0.5, 1)),
            west = relationAt(x - 1, y, 1, 0.5, geometry.surfaceAt(span, 0, 0.5));
          if (north < 0) drops |= 1;
          if (east < 0) drops |= 2;
          if (south < 0) drops |= 4;
          if (west < 0) drops |= 8;
          if (north > 0) walls |= 1;
          if (east > 0) walls |= 2;
          if (south > 0) walls |= 4;
          if (west > 0) walls |= 8;
          if (relationAt(x - 1, y - 1, 1, 1, centerZ) > 0) walls |= 16;
          if (relationAt(x + 1, y - 1, 0, 1, centerZ) > 0) walls |= 32;
          const skies = [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ].map(([i, j]) => {
            let sum = 0,
              count = 0;
            for (let offsetY = -1; offsetY < 1; offsetY++)
              for (let offsetX = -1; offsetX < 1; offsetX++) {
                const tileX = x + i + offsetX,
                  tileY = y + j + offsetY;
                if (tileX < 0 || tileY < 0 || tileX >= width || tileY >= height) continue;
                sum += skyAt(tileX, tileY, centerZ);
                count++;
              }
            return count ? sum / count : 1;
          });
          addTopQuad(
            quads,
            x,
            y,
            x + 1,
            y + 1,
            corners,
            textureX,
            textureY,
            16,
            16,
            x,
            y,
            0,
            skies,
            span.bottom < -32 ? -60 : span.bottom,
            drops,
            walls,
          );
          if (!covered)
            addShadowQuad(
              [x, y, corners[0]],
              [x + 1, y, corners[1]],
              [x + 1, y + 1, corners[2]],
              [x, y + 1, corners[3]],
            );
        }
        // south face
        const leftZ = corners[3],
          rightZ = corners[2];
        let neighbors = geometry.columnAt(x, y + 1);
        // what spans the plaza is taken away while one walks beneath it (cut_away.ts): the wall it leans on keeps its face
        if (isOverhead(x, y + 1) && !isOverhead(x, y))
          neighbors = neighbors.filter((other) => other.bottom < PLACES.overhead.below);
        let isSlanted = Math.abs(leftZ - rightZ) > 0.01;
        let segments: Vec2[];
        if (!isSlanted) {
          segments = [[Math.max(span.bottom, -33), leftZ]];
          for (const other of neighbors) {
            if (other.dynamic || other.ghost) continue;
            const otherTop = Math.min(other.top, other.top + other.slopeX),
              remaining: Vec2[] = [];
            for (const [bottom, top] of segments) {
              if (other.bottom >= top || otherTop <= bottom) {
                remaining.push([bottom, top]);
                continue;
              }
              if (bottom < other.bottom - 0.01) remaining.push([bottom, other.bottom]);
              if (otherTop < top - 0.01) remaining.push([otherTop, top]);
            }
            segments = remaining;
          }
        } else {
          let bottom = Math.max(span.bottom, -33);
          for (const other of neighbors)
            if (!other.dynamic && !other.ghost) {
              const otherLeft = other.top,
                otherRight = other.top + other.slopeX;
              if (Math.abs(otherLeft - leftZ) < 0.02 && Math.abs(otherRight - rightZ) < 0.02) bottom = FAR_AWAY;
              else if (other.bottom < Math.min(leftZ, rightZ))
                bottom = Math.max(bottom, Math.min(otherLeft, otherRight));
            }
          segments = bottom < Math.max(leftZ, rightZ) - 0.01 ? [[bottom, Math.max(leftZ, rightZ)]] : [];
          if (!segments.length) {
            isSlanted = false;
            segments = [[Math.max(span.bottom, -33), Math.min(leftZ, rightZ)]];
            for (const other of neighbors) {
              if (other.dynamic || other.ghost) continue;
              const otherTop = Math.min(other.top, other.top + other.slopeX),
                remaining: Vec2[] = [];
              for (const [bottom, top] of segments) {
                if (other.bottom >= top || otherTop <= bottom) {
                  remaining.push([bottom, top]);
                  continue;
                }
                if (bottom < other.bottom - 0.01) remaining.push([bottom, other.bottom]);
                if (otherTop < top - 0.01) remaining.push([otherTop, top]);
              }
              segments = remaining;
            }
          }
        }
        const roomWalls = geometry.roomWalls.get((y + 1) * width + x);
        for (const [bottom, top] of segments) {
          if (top - bottom < 0.02) continue;
          let tileName = span.sideTile;
          if (roomWalls)
            for (const wall of roomWalls)
              if (wall.bottom < (bottom + top) / 2 && wall.top > (bottom + top) / 2) tileName = wall.sideTile;
          const tile = MATERIALS[tileName ?? 'brick'] || MATERIALS.brick;
          const hasFaceAt = (tileX: number, z: number) => {
            for (const other of geometry.columnAt(tileX, y))
              if (!other.dynamic && !other.ghost && other.bottom <= z && geometry.surfaceAt(other, 0.5, 1) >= z) {
                let isCovered = false;
                for (const cover of geometry.columnAt(tileX, y + 1))
                  if (!cover.dynamic && !cover.ghost && cover.bottom <= z && geometry.surfaceAt(cover, 0.5, 0) >= z)
                    isCovered = true;
                return !isCovered;
              }
            return false;
          };
          const edgesAt = (z: number) => (hasFaceAt(x - 1, z) ? 0 : 8) | (hasFaceAt(x + 1, z) ? 0 : 2);
          const sky =
            0.25 +
            0.75 * skyAt(x, Math.min(height - 1, y + 1), top - 0.6 > bottom ? Math.max(bottom, top - 2) : bottom);
          if (isSlanted) {
            const wallTop = top;
            const wallBottom = bottom;
            const textureOffset = (((-wallTop * 16) % 128) + 128) % 128;
            const textureY = tile.atlasY + Math.min(textureOffset, 128 - Math.min(128, (wallTop - wallBottom) * 16));
            addFaceQuad(
              quads,
              x,
              x + 1,
              y + 1,
              leftZ,
              rightZ,
              wallBottom,
              tile.atlasX + (x & 7) * 16,
              textureY + Math.round((wallTop - leftZ) * 16),
              16,
              Math.round((leftZ - wallBottom) * 16),
              Math.round((rightZ - wallBottom) * 16),
              x,
              y,
              1,
              sky,
              span.bottom < -32 ? -60 : span.bottom,
              edgesAt((bottom + top) / 2),
              wallTop,
              wallBottom,
            );
          } else {
            // where the ground beside the wall ends, the wall gets a corner: only below that height
            const cornerHeights = [x - 1, x + 1]
              .flatMap((tileX) => geometry.columnAt(tileX, y + 1).map((cover) => geometry.surfaceAt(cover, 0.5, 0)))
              .filter((z) => z > bottom + 0.1 && z < top - 0.1 && edgesAt(z - 0.05) !== edgesAt(z + 0.05));
            let pieceTop = top;
            while (pieceTop > bottom + 0.001) {
              const pieceBottom = Math.max(
                bottom,
                Math.ceil(pieceTop / 8 - 1e-6) * 8 - 8,
                ...cornerHeights.filter((z) => z < pieceTop - 0.001),
              );
              const textureOffset = Math.round((((-pieceTop * 16) % 128) + 128) % 128);
              addFaceQuad(
                quads,
                x,
                x + 1,
                y + 1,
                pieceTop,
                pieceTop,
                pieceBottom,
                tile.atlasX + (x & 7) * 16,
                tile.atlasY + textureOffset,
                16,
                Math.round((pieceTop - pieceBottom) * 16),
                Math.round((pieceTop - pieceBottom) * 16),
                x,
                y,
                1,
                sky,
                span.bottom < -32 ? -60 : span.bottom,
                edgesAt((pieceTop + pieceBottom) / 2),
                top,
                bottom,
              );
              pieceTop = pieceBottom;
            }
          }
          addShadowQuad([x, y + 1, leftZ], [x + 1, y + 1, rightZ], [x + 1, y + 1, bottom], [x, y + 1, bottom]);
        }
        // west side, only for the sun
        {
          let ground = Math.max(span.bottom, -33);
          for (const other of geometry.columnAt(x - 1, y))
            if (!other.dynamic && !other.ghost && other.bottom <= ground + 0.01)
              ground = Math.max(ground, Math.min(other.top + other.slopeX, other.top + other.slopeX + other.slopeY));
          if (ground < highest - 0.02)
            addShadowQuad([x, y, corners[0]], [x, y + 1, corners[3]], [x, y + 1, ground], [x, y, ground]);
        }
      }
    }
  // decals: positions in tiles; tops anchor top-left, faces anchor (x, plane y, top z)
  // up to the next tile, but at least one pixel: never past the end of the picture, where another one begins in the atlas
  const pixelsTo = (tiles: number) => Math.max(1, Math.round(tiles * 16));
  for (const decal of decals) {
    const cell = atlas.cells[decal.name];
    if (!cell) throw new Error('decal? ' + decal.name);
    const heightPixels = decal.heightPixels || cell.height,
      heightTiles = heightPixels / 16,
      givenSky = decal.sky ?? null;
    if (decal.face) {
      let offsetX = 0;
      while (offsetX < cell.width) {
        const partX = decal.x + (offsetX - (cell.padding || 0)) / 16,
          tileX = Math.floor(partX + 1e-4),
          partWidth = Math.min(cell.width - offsetX, pixelsTo(tileX + 1 - partX));
        const tileY = Math.round(decal.y) - 1;
        const quads = chunkOf(tileX, tileY).decals,
          sky =
            givenSky ??
            0.25 + 0.75 * skyAt(clamp(tileX, 0, width - 1), clamp(tileY + 1, 0, height - 1), decal.z - heightTiles / 2);
        const bottomZ = decal.z - heightTiles;
        const textureX = decal.flip ? cell.atlasX + cell.width - offsetX : cell.atlasX + offsetX,
          textureWidth = decal.flip ? -partWidth : partWidth;
        addFaceQuad(
          quads,
          partX,
          partX + partWidth / 16,
          decal.y,
          decal.z,
          decal.z,
          bottomZ,
          textureX,
          cell.atlasY,
          textureWidth,
          heightPixels,
          heightPixels,
          clamp(tileX, 0, width - 1),
          clamp(tileY, 0, height - 1),
          3,
          sky,
          decal.bottomZ ?? -60,
          cell.swayWidth || 0,
          decal.z,
          bottomZ,
        );
        offsetX += partWidth;
      }
    } else {
      for (let offsetY = 0; offsetY < cell.height;) {
        const partY = decal.y + offsetY / 16,
          tileY = Math.floor(partY + 1e-4),
          partHeight = Math.min(cell.height - offsetY, pixelsTo(tileY + 1 - partY));
        for (let offsetX = 0; offsetX < cell.width;) {
          const partX = decal.x + offsetX / 16,
            tileX = Math.floor(partX + 1e-4),
            partWidth = Math.min(cell.width - offsetX, pixelsTo(tileX + 1 - partX));
          let support = null;
          for (const span of geometry.columnAt(tileX, tileY))
            if (!span.dynamic && Math.abs(geometry.surfaceAt(span, 0.5, 0.5) - decal.z) < 0.3) support = span;
          if (support || decal.force) {
            const quads = chunkOf(tileX, tileY).decals;
            const heights = support
              ? [
                  [partX, partY],
                  [partX + partWidth / 16, partY],
                  [partX + partWidth / 16, partY + partHeight / 16],
                  [partX, partY + partHeight / 16],
                ].map(([x, y]) => geometry.surfaceAt(support, x - tileX, y - tileY))
              : [decal.z, decal.z, decal.z, decal.z];
            const sky = skyAt(clamp(tileX, 0, width - 1), clamp(tileY, 0, height - 1), decal.z);
            addTopQuad(
              quads,
              partX,
              partY,
              partX + partWidth / 16,
              partY + partHeight / 16,
              heights,
              decal.flip ? cell.atlasX + cell.width - offsetX : cell.atlasX + offsetX,
              cell.atlasY + offsetY,
              decal.flip ? -partWidth : partWidth,
              partHeight,
              tileX,
              tileY,
              2,
              [sky, sky, sky, sky],
              support ? (support.bottom < -32 ? -60 : support.bottom) : -60,
              0,
              0,
            );
          }
          offsetX += partWidth;
        }
        offsetY += partHeight;
      }
    }
  }
  // merge
  let vertexCount = 0;
  for (const chunk of chunks) vertexCount += chunk.base.count + chunk.decals.count;
  const vertices = new Uint8Array(vertexCount * 28),
    indices = new Uint32Array((vertexCount / 4) * 6),
    list: MeshData['chunks'] = [];
  let vertex = 0,
    i = 0;
  for (const chunk of chunks) {
    const firstIndex = i,
      firstVertex = vertex;
    for (const quads of [chunk.base, chunk.decals]) {
      vertices.set(new Uint8Array(quads.buffer, 0, quads.count * 28), vertex * 28);
      for (let corner = 0; corner < quads.count; corner += 4) {
        indices[i++] = vertex + corner;
        indices[i++] = vertex + corner + 1;
        indices[i++] = vertex + corner + 2;
        indices[i++] = vertex + corner;
        indices[i++] = vertex + corner + 2;
        indices[i++] = vertex + corner + 3;
      }
      vertex += quads.count;
    }
    if (i > firstIndex) {
      const floats = new Float32Array(vertices.buffer, firstVertex * 28, (vertex - firstVertex) * 7);
      let minX = 1e9,
        maxX = -1e9,
        minScreenY = 1e9,
        maxScreenY = -1e9;
      for (let offset = 0; offset < floats.length; offset += 7) {
        minX = Math.min(minX, floats[offset]);
        maxX = Math.max(maxX, floats[offset]);
        const screenY = floats[offset + 1] - floats[offset + 2];
        minScreenY = Math.min(minScreenY, screenY);
        maxScreenY = Math.max(maxScreenY, screenY);
      }
      list.push({ start: firstIndex, count: i - firstIndex, minX, maxX, minScreenY, maxScreenY });
    }
  }
  const shadowVertices = new Float32Array(chunks.reduce((total, chunk) => total + chunk.shadow.length, 0)),
    shadowChunks: MeshData['shadowChunks'] = [];
  let offset = 0; // position on the sun map: x + z, y - 1.25 z (Gfx.drawSunMap)
  for (const { shadow: triangles } of chunks)
    if (triangles.length) {
      let minX = 1e9,
        maxX = -1e9,
        minY = 1e9,
        maxY = -1e9;
      for (let corner = 0; corner < triangles.length; corner += 3) {
        const mapX = triangles[corner] + triangles[corner + 2],
          mapY = triangles[corner + 1] - 1.25 * triangles[corner + 2];
        minX = Math.min(minX, mapX);
        maxX = Math.max(maxX, mapX);
        minY = Math.min(minY, mapY);
        maxY = Math.max(maxY, mapY);
      }
      shadowVertices.set(triangles, offset);
      shadowChunks.push({ start: offset / 3, count: triangles.length / 3, minX, maxX, minY, maxY });
      offset += triangles.length;
    }
  return {
    vertices,
    indices,
    chunks: list,
    shadowVertices,
    shadowChunks,
    vertexCount,
  };
};
