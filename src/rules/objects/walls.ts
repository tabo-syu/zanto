// 動く壁と足場。地形に足して、開いたら敵の通り道に戻す
import { G } from '../game_state';
import type { Obj, ObjKind, Span, SpanObj, Spanned } from '../../stage/types';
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
  const geo = G.geo,
    sp: Span = { a, b, gx: 0, gy: 0, m: x.m || 'slab', f: x.f || 'brick', dyn: 1, ...x };
  o.sp = sp;
  geo.each(x0, y0, x1, y1, (X, Y, c) => {
    c.push(sp);
    geo.sort(c);
  });
  o.cells = [x0, y0, x1, y1];
  return sp;
};
/** 敵の通り道をふさぐ仕掛け。wall: 壁、floor: 下りるまで渡れない足場 */
const PATH_BLOCKERS: Partial<Record<ObjKind, 'wall' | 'floor'>> = {
  gate: 'wall',
  crackwall: 'wall',
  vine: 'wall',
  fog: 'wall',
  plank: 'floor',
};
// 敵の通り道をふさぐ・あける。通り道をふさがない仕掛けなら、何もしない
export const setPathBlocked = (o: Obj, v: number) => {
  const blocker = PATH_BLOCKERS[o.t];
  if (!blocker) return;
  const { cells, sp } = o as SpanObj,
    geo = G.geo;
  geo.each(...cells, (x, y, c, i) => {
    for (const n of geo.navAt[i] || [])
      if (blocker === 'floor' ? n.s === sp : n.z < sp.b - 0.2 && n.z > sp.a - 1) n.block = v;
  });
};

// 壁や床の形が変わった。at があれば、描画の切り口はそこから広がる
export const markTerrainChanged = (at?: Vec2) => {
  G.clipN++;
  if (at) G.reveal = [...at];
};

// もう開いた後の姿にする
export const openWall = (o: SpanObj) => {
  o.k = 1;
  o.sp.ghost = 1;
  setPathBlocked(o, 0);
};
