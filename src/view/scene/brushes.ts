// 描く物を描画へ渡す、共通の道具
import { clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { view } from './view_state';
import { EFFECT_SHAPES } from '../webgl/shaders';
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
