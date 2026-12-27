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
/** 向き（directionX, directionY, directionZ）へ伸びる点線。length はタイルの数 */
export const drawDottedLine = (
  x: number,
  y: number,
  z: number,
  directionX: number,
  directionY: number,
  directionZ: number,
  length: number,
  color: number,
  opacity: number,
  size = 1,
  dotSpacing = 2,
) => {
  const count = (length * 16) / dotSpacing;
  for (let i = 0; i < count; i++) {
    const distance = (i * dotSpacing) / 16;
    drawDot(
      x + directionX * distance,
      y + directionY * distance,
      z + directionZ * distance,
      size,
      color,
      opacity,
      0.6,
      5,
    );
  }
};

/** 攻撃が来る所の床の印。shape は disc（円）、cone（扇）、line（帯）のどれか。タイルごとに置くので、段差に沿い、床の終わりで切れる */
export const drawArea = (
  shape: number,
  x: number,
  y: number,
  z: number,
  radius: number,
  opacity: number,
  param1: number,
  param2: number,
  param3 = 0,
  param4 = 0,
) => {
  const geometry = game.geometry;
  for (let j = Math.floor(y - radius); j <= Math.floor(y + radius); j++)
    for (let i = Math.floor(x - radius); i <= Math.floor(x + radius); i++) {
      const centerX = i + 0.5,
        centerY = j + 0.5,
        offsetX = centerX - x,
        offsetY = centerY - y;
      if (offsetX * offsetX + offsetY * offsetY > (radius + 0.72) * (radius + 0.72)) continue;
      if (shape === EFFECT_SHAPES.line) {
        const cos = Math.cos(param1),
          sin = Math.sin(param1),
          forward = offsetX * cos + offsetY * sin;
        if (forward < -0.72 || Math.abs(offsetY * cos - offsetX * sin) > param3 / 16 + 0.72) continue;
      }
      let ground = groundAt(centerX, centerY, z + 0.35, 0.8);
      if (Math.abs(ground - z) > 1.15) continue;
      const span = geometry.lastSpan;
      if (span) ground += (Math.abs(span.slopeX || 0) + Math.abs(span.slopeY || 0)) / 2;
      if (geometry.isSolid(centerX, centerY, ground + 0.45, ground + 1)) continue;
      view.gfx.addEffect(
        shape + AREA_TILE,
        centerX,
        centerY,
        ground + 0.03,
        8,
        8,
        255,
        50,
        110,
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
