// 位置と範囲の型

// ------------------------------------------------------------------ 位置と数
export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];
export interface XY {
  x: number;
  y: number;
}
export interface XYZ extends XY {
  z: number;
}
export interface Area {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
/** [x0, x1, y0, y1, z0, z1]。z は省ける */
export type Box = readonly [number, number, number, number, number?, number?];
