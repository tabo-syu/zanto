// 位置と範囲の型

// ------------------------------------------------------------------ 位置と数
export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];
export interface Point2 {
  x: number;
  y: number;
}
export interface Point3 extends Point2 {
  z: number;
}
export interface Area {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
/** [minX, maxX, minY, maxY, minZ, maxZ]。z は省ける */
export type Box = readonly [number, number, number, number, number?, number?];
