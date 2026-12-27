// 動く壁と足場。地形に足して、開いたら敵の通り道に戻す
import { game } from '../game_state';
import type { StageObject, ObjectKind, Span, SpanObject, Spanned } from '../../stage/types';
import type { Vec2 } from '../../math/vector';

// 動く足場や壁を、列の並びに 1 枚足す
export const addSpan = (
  object: Partial<Spanned>,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
  bottom: number,
  top: number,
  options: Partial<Span> = {},
) => {
  const geometry = game.geometry,
    span: Span = {
      bottom,
      top,
      slopeX: 0,
      slopeY: 0,
      topTile: options.topTile || 'slab',
      sideTile: options.sideTile || 'brick',
      dynamic: 1,
      ...options,
    };
  object.span = span;
  geometry.each(minX, minY, maxX, maxY, (tileX, tileY, column) => {
    column.push(span);
    geometry.sort(column);
  });
  object.cells = [minX, minY, maxX, maxY];
  return span;
};
/** 敵の通り道をふさぐ仕掛け。wall: 壁、floor: 下りるまで渡れない足場 */
const PATH_BLOCKERS: Partial<Record<ObjectKind, 'wall' | 'floor'>> = {
  gate: 'wall',
  crackwall: 'wall',
  vine: 'wall',
  fog: 'wall',
  plank: 'floor',
};
// 敵の通り道をふさぐ・あける。通り道をふさがない仕掛けなら、何もしない
export const setPathBlocked = (object: StageObject, blocked: number) => {
  const blocker = PATH_BLOCKERS[object.type];
  if (!blocker) return;
  const { cells, span } = object as SpanObject,
    geometry = game.geometry;
  geometry.each(...cells, (x, y, column, i) => {
    for (const node of geometry.navNodesAt[i] || [])
      if (blocker === 'floor' ? node.span === span : node.z < span.top - 0.2 && node.z > span.bottom - 1)
        node.blocked = blocked;
  });
};

// 壁や床の形が変わった。at があれば、描画の切り口はそこから広がる
export const markTerrainChanged = (place?: Vec2) => {
  game.terrainVersion++;
  if (place) game.reveal = [...place];
};

// もう開いた後の姿にする
export const openWall = (object: SpanObject) => {
  object.progress = 1;
  object.span.ghost = 1;
  setPathBlocked(object, 0);
};
