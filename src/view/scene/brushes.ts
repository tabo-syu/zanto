// 描く物を描画へ渡す、共通の道具
import { clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { groundAt } from '../../rules/physics';
import { view } from './view_state';
import { AREA_TILE, EFFECT_SHAPES } from '../webgl/shaders';
import type { Cell } from '../art/tiles';
import type { Sprite } from '../webgl/renderer';
import type { Vec3 } from '../../math/vector';

/** 0xrrggbb を 3 つの値に分ける */
export const rgb = (color: number): Vec3 => [(color >> 16) & 255, (color >> 8) & 255, color & 255];

/** 用意してある絵を置く */
export const drawSprite = (cell: Cell, x: number, y: number, z: number, options: Partial<Sprite> = {}) =>
  view.gfx.addSprite({
    x,
    y,
    z,
    atlasX: cell.atlasX,
    atlasY: cell.atlasY,
    width: cell.width,
    height: cell.height,
    offsetX: -cell.anchorX,
    offsetY: -cell.anchorY,
    flags: 0,
    ...options,
  });
/** 小さな四角（size はドットの数） */
export const drawDot = (
  x: number,
  y: number,
  z: number,
  size: number,
  color: number,
  opacity = 255,
  additive = 1,
  bias = 6,
) => {
  view.gfx.addEffect(
    EFFECT_SHAPES.dot,
    x,
    y,
    z,
    size,
    size,
    (color >> 16) & 255,
    (color >> 8) & 255,
    color & 255,
    opacity,
    0,
    0,
    0,
    0,
    -1,
    bias,
    additive,
  );
};
/** 攻撃が届いた所の床の高さ。段差が大きい所、壁の中、床のない所なら null */
export const struckGroundAt = (x: number, y: number, z: number) => {
  const geometry = game.geometry;
  let ground = groundAt(x, y, z + 0.35, 0.8);
  if (Math.abs(ground - z) > 1.15) return null;
  const span = geometry.lastSpan;
  if (span) ground += (Math.abs(span.slopeX || 0) + Math.abs(span.slopeY || 0)) / 2;
  return geometry.isSolid(x, y, ground + 0.45, ground + 1) ? null : ground;
};
/** 攻撃が通った床に、風や衝撃波を描く。タイルごとに置くので、段差に沿い、床の終わりで切れる */
export const drawStruckGround = (
  shape: typeof EFFECT_SHAPES.sweep | typeof EFFECT_SHAPES.shock | typeof EFFECT_SHAPES.thrust,
  x: number,
  y: number,
  z: number,
  radius: number,
  color: Vec3,
  opacity: number,
  param1: number,
  param2: number,
  param3: number,
  param4: number,
) => {
  for (let j = Math.floor(y - radius); j <= Math.floor(y + radius); j++)
    for (let i = Math.floor(x - radius); i <= Math.floor(x + radius); i++) {
      const centerX = i + 0.5,
        centerY = j + 0.5;
      if (Math.hypot(centerX - x, centerY - y) > radius + 0.72) continue;
      const ground = struckGroundAt(centerX, centerY, z);
      if (ground === null) continue;
      view.gfx.addEffect(
        shape + AREA_TILE,
        centerX,
        centerY,
        ground + 0.03,
        8,
        8,
        ...color,
        opacity,
        param1,
        param2,
        param3,
        param4,
        1,
        x,
        y,
      );
    }
};
/** その場所から見える空の広さ 0..255 */
export const skyAt = (x: number, y: number, z: number) =>
  Math.round(
    255 *
      game.geometry.sky(
        clamp(Math.floor(x), 0, game.level.width - 1),
        clamp(Math.floor(y), 0, game.level.height - 1),
        z,
      ),
  );

/** にじむ光の丸。plane が 1 なら床に寝かせる */
export const drawGlow = (
  x: number,
  y: number,
  z: number,
  radius: number,
  color: number,
  opacity: number,
  plane = -1,
  bias = 8,
) => {
  view.gfx.addEffect(
    EFFECT_SHAPES.glow,
    x,
    y,
    z,
    radius,
    radius,
    (color >> 16) & 255,
    (color >> 8) & 255,
    color & 255,
    opacity,
    0,
    0,
    0,
    0,
    plane,
    bias,
    1,
  );
};
