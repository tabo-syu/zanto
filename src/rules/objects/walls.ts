// 動く壁と足場。地形に足して、開いたら敵の通り道に戻す
import { game } from '../game_state';
import type { StageObject, ObjectKind, Span, SpanObject, Spanned } from '../../stage/types';
import type { Vec2 } from '../../math/vector';

// 動く足場や壁を、列の並びに 1 枚足す
export const addSpan = (
  o: Partial<Spanned>,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  a: number,
  b: number,
  x: Partial<Span> = {},
) => {
  const geo = game.geometry,
    sp: Span = {
      bottom: a,
      top: b,
      slopeX: 0,
      slopeY: 0,
      topTile: x.topTile || 'slab',
      sideTile: x.sideTile || 'brick',
      dynamic: 1,
      ...x,
    };
  o.span = sp;
  geo.each(x0, y0, x1, y1, (X, Y, c) => {
    c.push(sp);
    geo.sort(c);
  });
  o.cells = [x0, y0, x1, y1];
  return sp;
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
export const setPathBlocked = (o: StageObject, v: number) => {
  const blocker = PATH_BLOCKERS[o.type];
  if (!blocker) return;
  const { cells, span: sp } = o as SpanObject,
    geo = game.geometry;
  geo.each(...cells, (x, y, c, i) => {
    for (const n of geo.navNodesAt[i] || [])
      if (blocker === 'floor' ? n.span === sp : n.z < sp.top - 0.2 && n.z > sp.bottom - 1) n.blocked = v;
  });
};

// 壁や床の形が変わった。at があれば、描画の切り口はそこから広がる
export const markTerrainChanged = (at?: Vec2) => {
  game.terrainVersion++;
  if (at) game.reveal = [...at];
};

// もう開いた後の姿にする
export const openWall = (o: SpanObject) => {
  o.progress = 1;
  o.span.ghost = 1;
  setPathBlocked(o, 0);
};
